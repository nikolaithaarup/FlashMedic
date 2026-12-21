import { isWeeklyEvidence, type WeeklyEvidence } from "../services/weeklyEvidence";
import type {
  ResolvedWeeklyBundle,
  WeeklyGameKind,
} from "../services/weeklyKeyResolution";

export type WeeklyUploadStatus = "pending" | "failed";
export type PendingWeeklyResult = {
  id: string;
  attemptId: string;
  uid: string;
  nickname: string;
  canonicalWeekKey: string;
  resultKey: string;
  game: WeeklyGameKind;
  score: number;
  completedAt: string;
  status: WeeklyUploadStatus;
  packVersion?: string;
  evidence?: WeeklyEvidence;
};

export type ReliableWeeklySubmission = {
  uid: string;
  nickname: string;
  resolution: ResolvedWeeklyBundle;
  game: WeeklyGameKind;
  score: number;
  completedAt?: string;
  evidence?: WeeklyEvidence;
};

function isGame(value: unknown): value is WeeklyGameKind {
  return value === "mcq" || value === "match" || value === "word";
}

export function parsePendingWeeklyResults(value: unknown): PendingWeeklyResult[] {
  if (!Array.isArray(value)) return [];
  const results: PendingWeeklyResult[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const record = item as Record<string, unknown>;
    if (
      typeof record.id !== "string" ||
      typeof record.attemptId !== "string" ||
      typeof record.uid !== "string" ||
      typeof record.nickname !== "string" ||
      typeof record.canonicalWeekKey !== "string" ||
      typeof record.resultKey !== "string" ||
      !isGame(record.game) ||
      typeof record.score !== "number" ||
      !Number.isSafeInteger(record.score) || record.score < 0 ||
      typeof record.completedAt !== "string" ||
      (record.status !== "pending" && record.status !== "failed")
    ) {
      continue;
    }
    const { packVersion, evidence } = record;
    if (packVersion !== undefined || evidence !== undefined) {
      if (typeof packVersion !== "string" || !/^[a-f0-9]{64}$/.test(packVersion)
          || !isWeeklyEvidence(evidence) || evidence.game !== record.game) continue;
    }
    // Old override uploads used the content alias in both IDs. Keep the
    // remote attempt ID for idempotent retries, but isolate its local row.
    const canonicalId = `${record.canonicalWeekKey}:${record.uid}:${record.game}`;
    results.push({
      id: record.attemptId === canonicalId ? canonicalId : canonicalId + ":" + record.attemptId,
      ...(packVersion && isWeeklyEvidence(evidence) ? { packVersion, evidence } : {}),
      attemptId: record.attemptId,
      uid: record.uid,
      nickname: record.nickname,
      canonicalWeekKey: record.canonicalWeekKey,
      resultKey: record.resultKey,
      game: record.game,
      score: record.score,
      completedAt: record.completedAt,
      status: record.status,
    });
  }
  return results;
}

export function createPendingWeeklyResult(
  input: ReliableWeeklySubmission,
): PendingWeeklyResult {
  const completedAt = input.completedAt ?? new Date().toISOString();
  const id = `${input.resolution.canonicalWeekKey}:${input.uid}:${input.game}`;
  if (input.evidence && !input.resolution.packVersion) throw new Error("Missing weekly pack version");
  return {
    id,
    attemptId: id,
    uid: input.uid,
    nickname: input.nickname,
    canonicalWeekKey: input.resolution.canonicalWeekKey,
    resultKey: input.resolution.canonicalWeekKey,
    ...(input.evidence ? { evidence: input.evidence, packVersion: input.resolution.packVersion } : {}),
    game: input.game,
    score: Math.max(0, Math.floor(input.score)),
    completedAt,
    status: "pending",
  };
}

export function replacePendingWeeklyNickname(
  results: PendingWeeklyResult[],
  uid: string,
  nickname: string,
): PendingWeeklyResult[] {
  return results.map((result) =>
    result.uid === uid ? { ...result, nickname } : result,
  );
}
