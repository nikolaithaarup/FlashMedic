// src/services/weeklyMatchService.ts
import {
  createDirectWeeklyBundle,
  loadWeeklyDocument,
  loadCurrentWeeklyGame,
  type ResolvedWeeklyBundle,
} from "./weeklyIndexService";
import type { WeeklyMatchPack } from "./weeklyPackParsing";

export type { WeeklyMatchPack, WeeklyMatchPair, WeeklyMatchRound } from "./weeklyPackParsing";

export async function loadMatchPackByWeekKey(
  weekKey: string,
): Promise<{
  weekKey: string;
  pack: WeeklyMatchPack;
  resolution: ResolvedWeeklyBundle;
} | null> {
  const pack = await loadWeeklyDocument(weekKey, "match");
  if (!pack) return null;

  return {
    weekKey,
    pack,
    resolution: createDirectWeeklyBundle(weekKey, "match"),
  };
}

export async function loadThisWeeksMatchPack(): Promise<{
  weekKey: string;
  pack: WeeklyMatchPack;
  resolution: ResolvedWeeklyBundle;
} | null> {
  return loadCurrentWeeklyGame("match");
}
