import { AggregateField, type Firestore, type Query } from "@google-cloud/firestore";
import type { Auth, UserRecord } from "firebase-admin/auth";
import type { AdminHistory, AdminOverview, AdminUser, AdminUsers, AdminWeek } from "../features/admin/contract";
import { calendar2027 } from "../features/weekly/calendar2027";
import { getCurrentIsoWeekInfo, recentWeekKeys } from "../utils/week";

// listUsers includes anonymous Auth records. It has no client-style isAnonymous
// property. The Portal creates a Firebase Auth user with a verified email.
// Leave ambiguous custom identities out of both the directory and guest estimate.
type AuthDirectory = Pick<Auth, "listUsers">;
type Counts = NonNullable<AdminOverview["accounts"]>;
const MAX_AUTH_PAGES = 10;
const PAGE_SIZE = 6;
const THIRTY_DAYS = 30 * 86_400_000;

function identityKind(user: UserRecord): "registered" | "likelyAnonymous" | "unknown" {
  if (user.email || user.phoneNumber || user.providerData.length ||
      (user.customClaims?.synapse_email_verified === true &&
       user.customClaims.synapse_portal_user_id === user.uid)) return "registered";
  if (user.displayName || user.photoURL || user.emailVerified ||
      Object.keys(user.customClaims ?? {}).length || !user.metadata.lastSignInTime) return "unknown";
  return "likelyAnonymous";
}

function isoOrNull(time: string): string | null {
  const ms = Date.parse(time);
  return Number.isFinite(ms) ? new Date(ms).toISOString() : null;
}

function safeText(value: string | undefined, max: number) {
  return value?.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, "").trim().slice(0, max) || null;
}

async function scanAccounts(auth: AuthDirectory, now: Date, query?: string) {
  const counts: Counts = {
    registered: 0, likelyAnonymous: 0, unknown: 0, disabled: 0,
    newRegistered30d: 0, signedInRegistered30d: 0, partial: false,
  };
  const rows: AdminUser[] = [];
  const recent = (date: string | null) => {
    if (!date) return false;
    const age = now.getTime() - Date.parse(date);
    return age >= 0 && age <= THIRTY_DAYS;
  };
  const search = query?.trim().toLocaleLowerCase("da");
  let cursor: string | undefined;
  for (let page = 0; page < MAX_AUTH_PAGES; page++) {
    const { users, pageToken } = await auth.listUsers(1_000, cursor);
    for (const user of users) {
      const kind = identityKind(user);
      counts[kind]++;
      if (user.disabled) counts.disabled++;
      if (kind !== "registered") continue;
      const createdAt = isoOrNull(user.metadata.creationTime);
      const lastSignInAt = isoOrNull(user.metadata.lastSignInTime);
      if (recent(createdAt)) counts.newRegistered30d++;
      if (recent(lastSignInAt)) counts.signedInRegistered30d++;
      // Overview never retains or returns individual identities.
      if (search === undefined) continue;
      const name = safeText(user.displayName, 100);
      const email = safeText(user.email, 254);
      if (search && ![name, email].some(value => value?.toLocaleLowerCase("da").includes(search))) continue;
      rows.push({ name, email, createdAt, lastSignInAt, disabled: user.disabled });
    }
    cursor = pageToken;
    if (!cursor) break;
  }
  counts.partial = !!cursor;
  return { counts, rows };
}

export async function readAdminUsers(auth: AuthDirectory, page = 1, query = "", now = new Date()): Promise<AdminUsers> {
  const { counts, rows } = await scanAccounts(auth, now, query);
  // Stable order on creation ties follows Firebase's UID-ordered list.
  rows.sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));
  const start = (page - 1) * PAGE_SIZE;
  return {
    users: rows.slice(start, start + PAGE_SIZE),
    page, pageSize: PAGE_SIZE, total: rows.length, partial: counts.partial,
    generatedAt: now.toISOString(),
  };
}

async function optional<T>(read: () => Promise<T>): Promise<T | null> {
  try { return await read(); }
  catch { return null; } // A missing index or inaccessible source is not a zero.
}

const count = (query: Query) => optional(async () => (await query.count().get()).data().count);
const modules = ["drug", "vgas", "ekg", "cases"] as const;
type Module = typeof modules[number];
type Totals = Record<Module, number | null>;
const validCount = (value: number) => Number.isSafeInteger(value) && value >= 0;

// Prefer server-side sums. Missing group indexes on smaller installations can
// be handled in one bounded, unfiltered projection. Never total a partial page.
async function moduleTotals(db: Firestore): Promise<Totals> {
  const totals: Totals = { drug: null, vgas: null, ekg: null, cases: null };
  const missingIndex: Module[] = [];
  const devices = db.collectionGroup("moduleDevices");
  await Promise.all(modules.map(async key => {
    try {
      const result = await devices.aggregate({ total: AggregateField.sum(key + ".total") }).get();
      const { total } = result.data();
      if (validCount(total)) totals[key] = total;
    } catch (error) {
      if ((error as { code?: number })?.code === 9) missingIndex.push(key);
    }
  }));
  if (missingIndex.length) {
    const result = await optional(() => devices.select(...missingIndex.map(key => key + ".total")).limit(201).get());
    if (result && result.size <= 200) {
      for (const key of missingIndex) {
        const values = result.docs.map(doc => doc.get(key + ".total"));
        if (values.every(validCount)) totals[key] = values.reduce((a, b) => a + b, 0);
      }
    }
  }
  return totals;
}

// A sentinel row distinguishes a complete aggregate from a truncated prefix.
// Portal never falls back to retrieving device or progress documents.
const PORTAL_LIMIT = 10_000;
async function portalCount(query: Query) {
  const rows = await count(query.limit(PORTAL_LIMIT + 1));
  return rows !== null && validCount(rows) && rows <= PORTAL_LIMIT ? rows : null;
}

async function portalModuleTotals(db: Firestore): Promise<Totals> {
  const totals: Totals = { drug: null, vgas: null, ekg: null, cases: null };
  const devices = db.collectionGroup("moduleDevices");
  const expected = await portalCount(devices);
  if (!expected) return totals;
  await Promise.all(modules.map(async key => {
    // A sum ignores absent and nonnumeric fields. Require every device to
    // have a counter in the range enforced by the module-device rules.
    const field = key + ".total";
    totals[key] = await optional(async () => {
      const result = await devices.where(field, ">=", 0).where(field, "<=", 10_000_000)
        .limit(PORTAL_LIMIT + 1)
        .aggregate({ rows: AggregateField.count(), total: AggregateField.sum(field) }).get();
      const { rows, total } = result.data();
      return rows === expected && validCount(total) ? total : null;
    });
  }));
  return totals;
}

async function weeklyTotals(db: Firestore, weekKey: string, readCount = count) {
  const [participants, submissions] = await Promise.all([
    readCount(db.collection("weekly_leaderboards/" + weekKey + "/users")),
    readCount(db.collection("weekly_score_submissions").where("weekKey", "==", weekKey)),
  ]);
  return { weekKey, participants, submissions };
}

async function overview(auth: AuthDirectory, db: Firestore, now: Date, scope: "admin" | "portal"): Promise<AdminOverview> {
  const readCount = scope === "portal" ? portalCount : count;
  const keys = recentWeekKeys(scope === "portal" ? 1 : 4, now);
  const [accounts, totals, flashcards, supportNew, weeks] = await Promise.all([
    optional(async () => (await scanAccounts(auth, now)).counts),
    scope === "portal" ? portalModuleTotals(db) : moduleTotals(db),
    readCount(db.collectionGroup("progressEvents").where("type", "==", "attempt")),
    readCount(db.collection("support_messages").where("status", "==", "new")),
    Promise.all(keys.map(key => weeklyTotals(db, key, readCount))),
  ]);
  return { generatedAt: now.toISOString(), accounts, activity: { ...totals, flashcards }, weeks, supportNew };
}

export function readAdminOverview(auth: AuthDirectory, db: Firestore, now = new Date()) {
  return overview(auth, db, now, "admin");
}

export async function readPortalOverview(
  auth: AuthDirectory, db: Firestore, now = new Date(), includeFirestore = false,
): Promise<AdminOverview> {
  if (includeFirestore) return overview(auth, db, now, "portal");

  // Authorization to read the Firebase Auth directory is independent of
  // authorization to aggregate Firestore collections. The production route
  // explicitly opts in to the latter only after its existing IAM is verified.
  return {
    generatedAt: now.toISOString(),
    accounts: await optional(async () => (await scanAccounts(auth, now)).counts),
    activity: { drug: null, vgas: null, ekg: null, cases: null, flashcards: null },
    weeks: recentWeekKeys(1, now).map(weekKey => ({ weekKey, participants: null, submissions: null })),
    supportNew: null,
  };
}

// Dec 28 is always in the last ISO week of its year (52 or 53). Count
// completed weeks since the first archive season but only build one page.
function archivePage(page: number, now: Date) {
  const { isoYear, isoWeek } = getCurrentIsoWeekInfo(now);
  const offset = (page - 1) * PAGE_SIZE;
  const keys: string[] = [];
  let total = 0;
  for (let year = isoYear; year >= 2026; year--) {
    const completed = year === isoYear ? isoWeek - 1 : getCurrentIsoWeekInfo(new Date(Date.UTC(year, 11, 28))).isoWeek;
    const first = completed - Math.max(0, offset - total);
    for (let week = first; week > 0 && keys.length < PAGE_SIZE; week--) {
      keys.push(year + "-W" + String(week).padStart(2, "0"));
    }
    total += completed;
  }
  return { total, keys };
}

// A yearless key (e.g. week_06) could refer to a different season.
// Never combine legacy and modern counts for the same week.
export async function readAdminHistory(db: Firestore, page = 1, now = new Date()): Promise<AdminHistory> {
  const { total, keys } = archivePage(page, now);
  const titles = keys.length ? await optional(() => db.getAll(
    ...keys.map(key => db.doc("weekly_index/" + key)), { fieldMask: ["title"] },
  )) : [];
  const weeks = await Promise.all(keys.map(async (weekKey): Promise<AdminWeek> => {
    const index = titles?.find(doc => doc.id === weekKey);
    const raw = index?.get("title");
    // Built-in weeks can be played without seeding weekly_index. Never
    // infer a schedule from the week number or mask a failed database read.
    const scheduledTitle = calendar2027[weekKey]?.[0];
    const title = (typeof raw === "string" ? safeText(raw, 120) : null) ?? scheduledTitle ?? null;
    const [{ participants, submissions }, legacy] = await Promise.all([
      weeklyTotals(db, weekKey),
      count(db.collection("weekly_results/" + weekKey + "/users")),
    ]);
    const absent = { weekKey, title, legacy, participants: null, submissions: null };
    if (!index || participants === null || submissions === null || legacy === null) {
      return { ...absent, state: "unavailable" };
    }
    if (!participants && !submissions) {
      if (legacy > 0) return { ...absent, state: "legacy" };
      if (!index.exists && !scheduledTitle) return { ...absent, state: "missing", legacy: null };
      return { weekKey, title, participants, submissions, legacy, state: "none" };
    }
    // A user can submit one score per game. Inconsistent stores should not
    // suggest a low-uptake candidate, even briefly during concurrent writes.
    if (submissions < participants || submissions > participants * 3) {
      return { ...absent, state: "unavailable" };
    }
    return { weekKey, title, participants, submissions, legacy, state: "recorded" };
  }));
  return { page, pageSize: PAGE_SIZE, total, generatedAt: now.toISOString(), weeks };
}
