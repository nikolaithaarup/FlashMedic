import { appStorage } from "./appStorage";
import { parsePendingWeeklyResults } from "./weeklyPendingModel";

import { backupMergers, type BackupOwner } from "./backupMerges";
import { createProgressRecords } from "./progressRecords";
import { parseWeeklyLockKey, scopedWeeklyLockKey } from "../features/weekly/weeklyLockModel";
import { archiveKeyFor, deviceKeyFor, keyFor, moduleDevices, parseDevices, restoreDevices } from "../features/stats/moduleDevices";
import type { appStorage as WebStorage } from "./appStorage.web";

export type { BackupOwner };
const WEEKLY = "flashmedic_weekly_pending_results_v1";
const GUEST_SCOPE = "flashmedic:backup-guest:v2";
const maximumLength = 32 * 1024 * 1024;

const ALLOWED_EXACT_KEYS = new Set([
  "flashmedic_profile",
  "flashmedic:userProfile:v2",
  "flashmedic_card_stats",
  "flashmedic_mistakes_v1",
  "flashmedic_weekly_pending_results_v1",
]);


export type ProgressBackup = {
  app: "FlashMedic";
  schemaVersion: 1 | 2;
  owner?: BackupOwner;
  guestScope?: string;
  exportedAt: string;
  values: Record<string, string>;
};

export type ProgressBackupImportIdentity = {
  generation: string;
  occurredAt: string;
};

export function createProgressBackupImportIdentity(
  backup: ProgressBackup,
): ProgressBackupImportIdentity {
  const canonical = JSON.stringify({
    app: backup.app,
    schemaVersion: backup.schemaVersion,
    exportedAt: backup.exportedAt,
    values: Object.entries(backup.values).sort(([left], [right]) =>
      left.localeCompare(right),
    ),
  });
  let hash = 0x811c9dc5;
  for (let index = 0; index < canonical.length; index += 1) {
    hash ^= canonical.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return {
    generation: `import-${backup.exportedAt}-${(hash >>> 0).toString(16).padStart(8, "0")}`,
    occurredAt: backup.exportedAt,
  };
}

function isAllowedKey(key: string) {
  return ALLOWED_EXACT_KEYS.has(key) ||
    !!parseWeeklyLockKey(key);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function isNullableString(value: unknown) {
  return value === null || typeof value === "string";
}

function isNullableNumber(value: unknown) {
  return value === null ||
    (typeof value === "number" && Number.isFinite(value));
}

function isValidProfile(value: unknown) {
  if (!isRecord(value)) return false;
  return isNullableString(value.userId) &&
    typeof value.nickname === "string" &&
    (value.classId === undefined || isNullableNumber(value.classId)) &&
    typeof value.isAnonymous === "boolean" &&
    (value.pin === undefined || isNullableString(value.pin));
}

function isValidStats(value: unknown) {
  if (!isRecord(value)) return false;
  return Object.values(value).every((item) => {
    if (!isRecord(item)) return false;
    return [item.seen, item.correct, item.incorrect].every(
      (count) => typeof count === "number" && Number.isFinite(count) && count >= 0,
    ) && (item.lastSeen === null || typeof item.lastSeen === "string");
  });
}

function isValidMistakes(value: unknown) {
  const items = Array.isArray(value)
    ? value
    : isRecord(value) && Array.isArray(value.items)
      ? value.items
      : null;
  if (!items) return false;
  return items.every((item) =>
    isRecord(item) &&
    typeof item.cardId === "string" &&
    typeof item.subject === "string" &&
    typeof item.addedAt === "string" &&
    typeof item.incorrectCount === "number" &&
    Number.isFinite(item.incorrectCount) &&
    item.incorrectCount >= 1 &&
    ["pending", "learning", "understood"].includes(String(item.reviewStatus)),
  );
}

function isValidPendingResults(value: unknown) {
  return Array.isArray(value) && parsePendingWeeklyResults(value).length === value.length;
}

function isValidStoredValue(key: string, rawValue: string) {
  const value: unknown = safeParse(rawValue);
  if (key.startsWith("weekly_lock_")) return value === 1;
  if (key === "flashmedic_profile" || key === "flashmedic:userProfile:v2") {
    return isValidProfile(value);
  }
  if (key === "flashmedic_card_stats") return isValidStats(value);
  if (key === "flashmedic_mistakes_v1") return isValidMistakes(value);
  if (key === "flashmedic_weekly_pending_results_v1") {
    return isValidPendingResults(value);
  }
  return false;
}

function assertCurrent(owner: BackupOwner, current: () => boolean) {
  if (!owner.uid || !current()) throw Error("Kontoen er skiftet. Åbn indstillinger igen.");
}

function guestScope() {
  return appStorage.updateItem(GUEST_SCOPE, old => old ??
    (globalThis.crypto?.randomUUID?.() ?? Date.now() + "-" + Math.random().toString(36).slice(2)));
}

function validQueue(raw: string | null) {
  const values = safeParse(raw ?? "[]");
  const rows = parsePendingWeeklyResults(values);
  if (!Array.isArray(values) || values.length !== rows.length) throw Error("Ugyldig resultatkø.");
  return rows;
}

function safeParse(raw: string) {
  if (raw.length > maximumLength) throw Error("Backupfilen er for stor.");
  return JSON.parse(raw, (key, value) => {
    if (key === "prototype" || Object.hasOwn(Object.prototype, key)) throw Error("Ugyldigt felt i backupfilen.");
    return value;
  });
}

function ownsAttempt(row: ReturnType<typeof validQueue>[number], uid: string) {
  return row.uid === uid && Number.isFinite(Date.parse(row.completedAt))
    && !!parseWeeklyLockKey("weekly_lock_" + row.game + "_" + row.canonicalWeekKey)
    && [row.canonicalWeekKey, row.resultKey].some(week => row.attemptId === [week, uid, row.game].join(":"));
}

function validateV2(backup: ProgressBackup): asserts backup is ProgressBackup & { owner: BackupOwner } {
  if (Object.keys(backup).some(key => !["app", "schemaVersion", "owner", "guestScope", "exportedAt", "values"].includes(key))) {
    throw Error("Ukendt felt i backupfilen.");
  }
  const owner = backup.owner;
  if (!owner || typeof owner.uid !== "string" || !owner.uid || owner.uid.length > 128 ||
    typeof owner.guest !== "boolean" || Object.keys(owner).length !== 2 ||
    (owner.guest ? typeof backup.guestScope !== "string" || !backup.guestScope : backup.guestScope !== undefined)) {
    throw Error("Backupfilens ejer mangler.");
  }
  const mergers = backupMergers(owner);
  const prefix = scopedWeeklyLockKey("", owner.guest ? null : owner.uid);
  for (const [key, raw] of Object.entries(backup.values)) {
    if (typeof raw !== "string") throw Error("Ugyldig backupværdi.");
    if (key === WEEKLY) {
      const rows = validQueue(raw);
      const original = safeParse(raw);
      if (owner.guest || new Set(rows.map(row => row.id)).size !== rows.length ||
        rows.some((row, i) => !ownsAttempt(row, owner.uid) || row.id !== original[i].id ||
          Object.keys(original[i]).some(field => !Object.hasOwn(row, field)))) {
        throw Error("Ugyldigt forsøg eller forkert ejer i resultatkøen.");
      }
      continue;
    }
    if (key.startsWith(prefix) && parseWeeklyLockKey(key.slice(prefix.length)) && raw === "1") continue;
    const value = safeParse(raw);
    if (key === archiveKeyFor(owner.uid)) { parseDevices(raw); continue; }
    const merge = mergers.get(key);
    if (!merge || value === null) throw Error("Ukendt eller fremmed nøgle i backupfilen.");
    merge(null, raw);
  }
}

// Only exact, supported keys are read. Profiles, account credentials and
// unattributed snapshots from previous app versions never enter a new export.
export async function createProgressBackup(owner: BackupOwner, current: () => boolean): Promise<ProgressBackup> {
  assertCurrent(owner, current);
  const scope = owner.guest ? null : owner.uid;
  const prefix = scopedWeeklyLockKey("", scope);
  const [keys, pending, counters, guest] = await Promise.all([
    appStorage.getAllKeys(),
    owner.guest ? [] : appStorage.getItem(WEEKLY).then(raw => validQueue(raw).filter(row => row.uid === owner.uid)),
    moduleDevices(owner.uid),
    owner.guest ? guestScope() : undefined,
    createProgressRecords(appStorage).load(scope),
  ]);
  assertCurrent(owner, current);
  const values: Record<string, string> = {};
  const rules = backupMergers(owner);
  const locks = keys.filter(key => key.startsWith(prefix) && parseWeeklyLockKey(key.slice(prefix.length)));
  await Promise.all([...rules.keys(), ...locks].map(async key => {
    const raw = await appStorage.getItem(key);
    if (raw === null || raw === "null") return;
    const merge = rules.get(key);
    values[key] = merge ? merge(null, raw) : raw;
  }));
  values[archiveKeyFor(owner.uid)] = JSON.stringify(counters);
  if (pending.length) values[WEEKLY] = JSON.stringify(pending);
  const backup: ProgressBackup = {
    app: "FlashMedic", schemaVersion: 2, exportedAt: new Date().toISOString(), owner,
    ...(guest ? { guestScope: guest } : {}), values,
  };
  validateV2(backup);
  assertCurrent(owner, current);
  return backup;
}

export function parseProgressBackup(raw: string): ProgressBackup {
  const candidate = safeParse(raw) as ProgressBackup;
  if (candidate?.app !== "FlashMedic" || ![1, 2].includes(candidate.schemaVersion) ||
    !isRecord(candidate.values) || typeof candidate.exportedAt !== "string" || !Number.isFinite(Date.parse(candidate.exportedAt))) {
    throw new Error("Backupfilen understøttes ikke af denne version af FlashMedic.");
  }
  if (candidate.schemaVersion === 2) {
    validateV2(candidate);
  } else {
    for (const [key, value] of Object.entries(candidate.values)) {
      if (!isAllowedKey(key) || typeof value !== "string" || !isValidStoredValue(key, value)) {
        throw Error("Backupfilen indeholder beskadigede fremskridtsdata.");
      }
    }
  }
  return candidate;
}

// Compatibility for v1 only. A shared profile cannot establish ownership of
// an old aggregate, mistake list or lock. Recover only UID-bearing queue rows.
export function rebindProgressBackupUser(backup: ProgressBackup, uid: string): ProgressBackup {
  if (backup.schemaVersion !== 1) throw Error("Denne backup kan ikke flyttes mellem konti.");
  const rows = validQueue(backup.values[WEEKLY] ?? null).filter(row => ownsAttempt(row, uid));
  return {
    app: "FlashMedic", schemaVersion: 1, exportedAt: backup.exportedAt,
    values: { [WEEKLY]: JSON.stringify(rows) },
  };
}

function mergeWeekly(stored: string | null, incoming: string) {
  const rows = validQueue(stored);
  const known = new Set(rows.map(row => row.id));
  for (const row of validQueue(incoming)) {
    if (known.has(row.id)) continue;
    known.add(row.id);
    rows.push(row);
  }
  return JSON.stringify(rows);
}

export async function restoreProgressBackup(input: ProgressBackup, target: BackupOwner, current: () => boolean) {
  assertCurrent(target, current);
  const backup = parseProgressBackup(JSON.stringify(input));
  if (backup.schemaVersion === 1) {
    if (target.guest) throw Error("Den gamle backup bekræfter ingen gæsteidentitet.");
    const pending = rebindProgressBackupUser(backup, target.uid).values[WEEKLY];
    if (!validQueue(pending).length) throw Error("Denne ældre fil indeholder ingen forsøg med din kontos id.");
    await appStorage.updateItem(WEEKLY, stored => {
      assertCurrent(target, current);
      return mergeWeekly(stored, pending);
    });
    return;
  }
  if (backup.owner?.uid !== target.uid || backup.owner.guest !== target.guest ||
      (target.guest && backup.guestScope !== await guestScope())) {
    throw Error("Backupfilen tilhører en anden konto eller gæsteprofil.");
  }
  const { updateItems } = appStorage as Partial<typeof WebStorage>;
  if (!updateItems) throw Error("Import kræver webappen.");
  const scope = target.guest ? null : target.uid;
  // Seed the owner's legacy records before applying the atomic import.
  await Promise.all([createProgressRecords(appStorage).load(scope), moduleDevices(target.uid)]);
  const rules = backupMergers(target);
  const archive = archiveKeyFor(target.uid);
  const keys = Object.keys(backup.values);
  if (backup.values[archive]) keys.push(deviceKeyFor(target.uid), keyFor(target.uid));
  assertCurrent(target, current);
  await updateItems(keys, stored => {
    assertCurrent(target, current);
    const changed = new Map<string, string>();
    for (const [key, raw] of Object.entries(backup.values)) {
      const previous = stored.get(key) ?? null;
      if (key === archive) {
        for (const [name, value] of restoreDevices(target.uid, stored, parseDevices(raw))) changed.set(name, value);
      } else if (key === WEEKLY) {
        changed.set(key, mergeWeekly(previous, raw));
      } else {
        const merge = rules.get(key);
        // validateV2 permits only scoped "1" locks outside the known codecs.
        changed.set(key, merge ? merge(previous, raw) : "1");
      }
    }
    return changed;
  });
}
