// src/services/weeklyMcqService.ts
import {
  createDirectWeeklyBundle,
  loadWeeklyDocument,
  loadCurrentWeeklyGame,
  type ResolvedWeeklyBundle,
} from "./weeklyIndexService";
import type { WeeklyMcqPack } from "./weeklyPackParsing";

export type { WeeklyMcqPack, WeeklyMcqOption, WeeklyMcqQuestion } from "./weeklyPackParsing";

export async function loadThisWeeksMcqPack(): Promise<{
  weekKey: string;
  pack: WeeklyMcqPack;
  resolution: ResolvedWeeklyBundle;
} | null> {
  return loadCurrentWeeklyGame("mcq");
}

// ✅ DEV MODE / OVERRIDE (direct doc by weekKey)
export async function loadMcqPackByWeekKey(
  weekKey: string,
): Promise<{
  weekKey: string;
  pack: WeeklyMcqPack;
  resolution: ResolvedWeeklyBundle;
} | null> {
  const pack = await loadWeeklyDocument(weekKey, "mcq");
  if (!pack) return null;

  return {
    weekKey,
    pack,
    resolution: createDirectWeeklyBundle(weekKey, "mcq"),
  };
}
