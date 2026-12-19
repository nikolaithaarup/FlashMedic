import { Platform } from "react-native";
import { auth } from "../../firebase/firebase";
import type { AdminCapability, AdminHistory, AdminOverview, AdminRequest, AdminUsers } from "./contract";

type Results = { capability: AdminCapability; overview: AdminOverview; users: AdminUsers; history: AdminHistory };
type Operation = keyof Results;

export class AccessDenied extends Error {}

// Keep access decisions scoped to the current Firebase session. A stored profile
// can select the right UI, but cannot supply credentials or grant access.
export function isAdminCandidate(owner: string | null) {
  const user = auth.currentUser;
  return !!owner && user?.uid === owner && !user.isAnonymous;
}

const record = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && !!value && !Array.isArray(value);
const count = (value: unknown): value is number =>
  typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
const maybeCount = (value: unknown) => value === null || count(value);
const date = (value: unknown) => typeof value === "string" && Number.isFinite(Date.parse(value));
const optionalText = (value: unknown) => value === null || typeof value === "string";
const weekCounts = (week: unknown): week is Record<string, unknown> =>
  record(week) && typeof week.weekKey === "string" && /^\d{4}-W\d{2}$/.test(week.weekKey) &&
  maybeCount(week.participants) && maybeCount(week.submissions);

// Never display an absent or unverified archive entry as a week with zero participation.
function historyWeek(week: unknown) {
  if (!weekCounts(week) || !optionalText(week.title) || !maybeCount(week.legacy)) return false;
  const { participants, submissions, legacy, state } = week;
  if (state === "none") return participants === 0 && submissions === 0 && legacy === 0;
  if (state === "recorded") return count(participants) && participants > 0 && count(submissions) &&
    submissions >= participants && count(legacy);
  if (participants !== null || submissions !== null) return false;
  if (state === "legacy") return count(legacy) && legacy > 0;
  return state === "unavailable" || (state === "missing" && legacy === null);
}

function valid<T extends Operation>(op: T, value: unknown): value is Results[T] {
  if (!record(value)) return false;
  if (op === "capability") return value.allowed === true;
  if (!date(value.generatedAt)) return false;
  if (op === "users" || op === "history") {
    if (!count(value.page) || !value.page || !count(value.pageSize) || !value.pageSize || !count(value.total)) return false;
    if (op === "history") {
      return Array.isArray(value.weeks) && value.weeks.length <= value.pageSize && value.weeks.every(historyWeek);
    }
    return typeof value.partial === "boolean" &&
      Array.isArray(value.users) && value.users.length <= value.pageSize &&
      value.users.every(user => record(user) && optionalText(user.name) && optionalText(user.email) &&
        typeof user.disabled === "boolean" && (user.createdAt === null || date(user.createdAt)) &&
        (user.lastSignInAt === null || date(user.lastSignInAt)));
  }
  const { accounts, activity, weeks } = value;
  return (accounts === null || (
    record(accounts) && typeof accounts.partial === "boolean" &&
    ["registered", "likelyAnonymous", "unknown", "disabled", "newRegistered30d", "signedInRegistered30d"]
      .every(key => count(accounts[key]))
  )) && record(activity) && ["drug", "vgas", "ekg", "cases", "flashcards"].every(key => maybeCount(activity[key])) &&
    maybeCount(value.supportNew) && Array.isArray(weeks) && weeks.every(weekCounts);
}

export async function requestAdmin<T extends AdminRequest>(
  owner: string, request: T, signal: AbortSignal,
): Promise<Results[T["operation"]]> {
  const user = auth.currentUser;
  if (!user || !isAdminCandidate(owner)) throw new AccessDenied();
  const token = await user.getIdToken();
  if (signal.aborted || user !== auth.currentUser || !isAdminCandidate(owner)) throw new AccessDenied();
  const url = Platform.OS === "web" ? "/api/admin" : "https://flashmedic.synapsestudio.dk/api/admin";
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
    body: JSON.stringify(request),
    signal, cache: "no-store", credentials: "same-origin", redirect: "error",
  });
  if (response.status === 401 || response.status === 403) throw new AccessDenied();
  if (!response.ok) throw new Error("admin_unavailable");
  const payload: unknown = await response.json();
  if (signal.aborted || user !== auth.currentUser || !isAdminCandidate(owner)) throw new AccessDenied();
  if (!valid<T["operation"]>(request.operation, payload)) throw new Error("admin_invalid");
  return payload;
}
