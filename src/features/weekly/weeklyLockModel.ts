import type { appStorage } from "../../storage/appStorage";
import type { PendingWeeklyResult } from "../../storage/weeklyPendingModel";

export type WeeklyLockStorage = Pick<
  typeof appStorage,
  "getItem" | "setItem"
>;

export type WeeklyLockKind = "mcq" | "match" | "word";
export type WeeklyAttemptEvent = "view" | "start" | "complete" | "abandon";

export function getWeeklyLockKey(kind: WeeklyLockKind, weekKey: string) {
  return `weekly_lock_${kind}_${weekKey}`;
}

export function applyWeeklyAttemptEvent(
  locked: boolean,
  event: WeeklyAttemptEvent,
) {
  return locked || event !== "view";
}

export function shouldIgnoreWeeklyLocks(
  allowDevOverride: boolean,
  storedDevOverride: boolean,
) {
  return allowDevOverride && storedDevOverride;
}

export async function readWeeklyAttemptLock(
  storage: WeeklyLockStorage,
  storageKey: string,
) {
  return (await storage.getItem(storageKey)) === "1";
}

export async function persistWeeklyAttemptLock(
  storage: WeeklyLockStorage,
  storageKey: string,
) {
  await storage.setItem(storageKey, "1");
}

export function scopedWeeklyLockKey(storageKey: string, owner: string | null) {
  const scope = owner === null ? "guest" : "account:" + encodeURIComponent(owner);
  return "flashmedic:weekly-lock:v2:" + scope + ":" + storageKey;
}

export function parseWeeklyLockKey(key: string) {
  const match = /^weekly_lock_(mcq|match|word)_(\d{4}-W(?:0[1-9]|[1-4]\d|5[0-3]))$/.exec(key);
  return match ? { game: match[1] as WeeklyLockKind, week: match[2] } : null;
}

// A v1 "1" alone cannot establish who played. Recover only from records
// carrying the matching UID, original competition week and game. Zero counts.
export function ownsWeeklyAttempt(
  key: string,
  owner: string | null,
  queue: readonly PendingWeeklyResult[],
  board?: { uid?: string; weekKey?: string; gamePoints?: Partial<Record<WeeklyLockKind, number>> },
  legacy?: { uid?: string; mcqScore?: number; wordScore?: number; matchScore?: number },
) {
  const parsed = parseWeeklyLockKey(key);
  if (!parsed || !owner) return false;
  const { week, game } = parsed;
  return queue.some(row => row.uid === owner && row.canonicalWeekKey === week && row.game === game)
    || (board?.uid === owner && board.weekKey === week && Number.isSafeInteger(board.gamePoints?.[game]))
    || (legacy?.uid === owner && Number.isSafeInteger(legacy[`${game}Score`]));
}

// Two tabs may both have seen the start button. Exactly one claims the turn.
export async function claimWeeklyAttempt(
  storage: Pick<typeof appStorage, "updateItem">,
  key: string,
  current: () => boolean,
) {
  let won = false;
  await storage.updateItem(key, stored => {
    if (!current()) throw new Error("Session changed");
    won = stored === null;
    return stored ?? "1";
  });
  return won;
}
