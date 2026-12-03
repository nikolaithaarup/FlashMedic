import { appStorage } from "./appStorage";
import { parsePendingWeeklyResults, replacePendingWeeklyNickname, type PendingWeeklyResult } from "./weeklyPendingModel";

export * from "./weeklyPendingModel";

const LEGACY_KEY = "flashmedic_weekly_pending_results_v1";
const keyFor = (uid: string) => "flashmedic:weekly-pending:v2:" + encodeURIComponent(uid);
const parse = (raw: string | null, uid: string) =>
  raw ? parsePendingWeeklyResults(JSON.parse(raw)).filter(result => result.uid === uid) : [];

export async function loadPendingWeeklyResults(uid: string): Promise<PendingWeeklyResult[]> {
  const key = keyFor(uid);
  const raw = await appStorage.getItem(key);
  if (raw !== null) return parse(raw, uid);
  const legacy = parse(await appStorage.getItem(LEGACY_KEY), uid);
  return parse(await appStorage.updateItem(key, existing => existing ?? JSON.stringify(legacy)), uid);
}

async function change(uid: string, update: (items: PendingWeeklyResult[]) => PendingWeeklyResult[]) {
  await loadPendingWeeklyResults(uid);
  await appStorage.updateItem(keyFor(uid), raw => JSON.stringify(update(parse(raw, uid))));
}

export async function upsertPendingWeeklyResult(
  result: PendingWeeklyResult,
  { preserveExisting = false } = {},
): Promise<void> {
  await change(result.uid, items => (preserveExisting && items.some(item => item.id === result.id))
    ? items : [...items.filter(item => item.id !== result.id), result]);
}

export async function removePendingWeeklyResult(uid: string, id: string): Promise<void> {
  await change(uid, items => items.filter(item => item.id !== id));
}

export async function markPendingWeeklyResultFailed(uid: string, id: string): Promise<void> {
  await change(uid, items => items.map(item => item.id === id ? { ...item, status: "failed" } : item));
}

export async function updatePendingWeeklyNickname(uid: string, nickname: string): Promise<void> {
  await change(uid, items => replacePendingWeeklyNickname(items, uid, nickname));
}
