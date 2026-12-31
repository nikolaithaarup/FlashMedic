import { appStorage } from "../storage/appStorage";
import { getWeeklyLockKey, persistWeeklyAttemptLock, scopedWeeklyLockKey } from "../features/weekly/weeklyLockModel";
import {
  loadPendingWeeklyResults,
  markPendingWeeklyResultFailed,
  removePendingWeeklyResult,
  upsertPendingWeeklyResult,
  type PendingWeeklyResult,
} from "../storage/weeklyPendingResults";
import {
  createPendingWeeklyResult,
  type ReliableWeeklySubmission,
} from "../storage/weeklyPendingModel";
import { auth } from "../firebase/firebase";
import { postWeeklyScore } from "./weeklyScoreRequest";

export { createPendingWeeklyResult } from "../storage/weeklyPendingModel";

async function acknowledge(result: PendingWeeklyResult) {
  // A background retry may precede the first screen visit on this device.
  // Keep the UID-bearing attempt durable before its queue row disappears.
  const key = scopedWeeklyLockKey(getWeeklyLockKey(result.game, result.canonicalWeekKey), result.uid);
  await persistWeeklyAttemptLock(appStorage, key);
  await removePendingWeeklyResult(result.id);
}

async function uploadPendingResult(result: PendingWeeklyResult): Promise<boolean> {
  const response = await postWeeklyScore(result.uid, {
    submissionId: result.attemptId,
    weekKey: result.canonicalWeekKey,
    game: result.game,
    score: result.score,
    nickname: result.nickname,
    packVersion: result.packVersion,
    evidence: result.evidence,
  });
  if (!response) return false;
  const reply = await response.json().catch(() => null);
  if (response.ok && reply?.status === "accepted") return true;
  if (response.status === 409 && reply?.error === "already_submitted") return true;
  throw new Error(`weekly_score_${response.status}`);
}

export async function submitWeeklyResultReliably(
  input: ReliableWeeklySubmission,
): Promise<{
  status: "uploaded" | "pending" | "local";
  result: PendingWeeklyResult;
}> {
  const pending = createPendingWeeklyResult(input);
  const user = auth.currentUser;
  if (!user || user.isAnonymous || user.uid !== input.uid) {
    return { status: "local", result: pending };
  }

  await upsertPendingWeeklyResult(pending);
  try {
    if (await uploadPendingResult(pending)) {
      await acknowledge(pending);
      return { status: "uploaded", result: pending };
    }
  } catch {
    await markPendingWeeklyResultFailed(pending.id);
  }
  return { status: "pending", result: pending };
}

export async function flushPendingWeeklyResults(): Promise<{
  uploaded: number;
  remaining: PendingWeeklyResult[];
}> {
  const user = auth.currentUser;
  if (!user || user.isAnonymous) return { uploaded: 0, remaining: [] };
  const pending = (await loadPendingWeeklyResults()).filter(result => result.uid === user.uid);
  let uploaded = 0;
  for (const result of pending) {
    try {
      if (await uploadPendingResult(result)) {
        await acknowledge(result);
        uploaded += 1;
      }
    } catch {
      await markPendingWeeklyResultFailed(result.id);
    }
  }
  const remaining = (await loadPendingWeeklyResults()).filter(result => result.uid === user.uid);
  return { uploaded, remaining: auth.currentUser?.uid === user.uid ? remaining : [] };
}
