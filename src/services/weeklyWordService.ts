// src/services/weeklyWordService.ts
import {
  createDirectWeeklyBundle,
  loadWeeklyDocument,
  loadCurrentWeeklyGame,
  type ResolvedWeeklyBundle,
} from "./weeklyIndexService";
import { eligibleWordIndices, type WeeklyWordPack, type WeeklyWordRound } from "./weeklyPackParsing";

export type { WeeklyWordPack, WeeklyWordRound } from "./weeklyPackParsing";

export async function loadWordPackByWeekKey(
  weekKey: string,
): Promise<{
  weekKey: string;
  pack: WeeklyWordPack;
  resolution: ResolvedWeeklyBundle;
} | null> {
  const pack = await loadWeeklyDocument(weekKey, "word");
  if (!pack) return null;

  return {
    weekKey,
    pack,
    resolution: createDirectWeeklyBundle(weekKey, "word"),
  };
}

export async function loadThisWeeksWordPack(): Promise<{
  weekKey: string;
  pack: WeeklyWordPack;
  resolution: ResolvedWeeklyBundle;
} | null> {
  return loadCurrentWeeklyGame("word");
}

export function pickWordFromRound(round: WeeklyWordRound): string | null {
  const indices = eligibleWordIndices(round);
  if (!indices.length) return null;
  return round.words[indices[Math.floor(Math.random() * indices.length)]].trim();
}
