import type { CardStats, StatsMap } from "../types/Stats";

export function parseStoredStats(parsed: unknown): StatsMap {
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};

  const stats: [string, CardStats][] = [];
  for (const [cardId, value] of Object.entries(parsed)) {
    if (!cardId.trim() || !value || typeof value !== "object") continue;

    const candidate = value as Record<string, unknown>;
    const seen = toSafeCount(candidate.seen);
    const correct = toSafeCount(candidate.correct);
    const incorrect = toSafeCount(candidate.incorrect);
    const lastSeen = typeof candidate.lastSeen === "string" ? candidate.lastSeen : null;

    stats.push([cardId, { seen, correct, incorrect, lastSeen }]);
  }
  return Object.fromEntries(stats);
}

function toSafeCount(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? Math.floor(value)
    : 0;
}

export function updateStatsForCard(
  oldStats: StatsMap,
  cardId: string,
  knew: boolean
): StatsMap {
  const prev: CardStats = Object.hasOwn(oldStats, cardId)
    ? oldStats[cardId] : { seen: 0, correct: 0, incorrect: 0, lastSeen: null };

  const now = new Date().toISOString();

  const next: CardStats = {
    seen: prev.seen + 1,
    correct: prev.correct + (knew ? 1 : 0),
    incorrect: prev.incorrect + (knew ? 0 : 1),
    lastSeen: now,
  };

  return {
    ...oldStats,
    [cardId]: next,
  };
}
