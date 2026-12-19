import { appStorage } from "./appStorage";

import {
  parsePendingWeeklyResults,
  replacePendingWeeklyNickname,
  type PendingWeeklyResult,
} from "./weeklyPendingModel";

export * from "./weeklyPendingModel";

const STORAGE_KEY = "flashmedic_weekly_pending_results_v1";

export async function loadPendingWeeklyResults(): Promise<PendingWeeklyResult[]> {
  try {
    const raw = await appStorage.getItem(STORAGE_KEY);
    return raw ? parsePendingWeeklyResults(JSON.parse(raw) as unknown) : [];
  } catch (error) {
    console.warn("Failed to load pending weekly results", error);
    return [];
  }
}

// A background retry, a new game and a nickname change can finish together.
// Mutate only the affected rows in one device-local transaction.
async function updatePending(change: (rows: PendingWeeklyResult[]) => PendingWeeklyResult[]) {
  await appStorage.updateItem(STORAGE_KEY, raw => {
    const data: unknown = raw === null ? [] : JSON.parse(raw);
    const rows = parsePendingWeeklyResults(data);
    if (!Array.isArray(data) || rows.length !== data.length) throw new Error("Unrecognized weekly queue");
    return JSON.stringify(change(rows));
  });
}

export function upsertPendingWeeklyResult(result: PendingWeeklyResult) {
  return updatePending(rows => [...rows.filter(row => row.id !== result.id), result]);
}

export function removePendingWeeklyResult(id: string) {
  return updatePending(rows => rows.filter(row => row.id !== id));
}

export function markPendingWeeklyResultFailed(id: string) {
  return updatePending(rows => rows.map(row => row.id === id ? { ...row, status: "failed" } : row));
}

export function updatePendingWeeklyNickname(uid: string, nickname: string) {
  return updatePending(rows => replacePendingWeeklyNickname(rows, uid, nickname));
}
