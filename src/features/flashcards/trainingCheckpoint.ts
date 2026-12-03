import type { Flashcard } from "../../types/Flashcard";
import type { FlashcardTrainingMode } from "../../types/Learning";
type ResumeMode = Exclude<FlashcardTrainingMode, "exam">;
export type TrainingCheckpoint = { version: 1; mode: ResumeMode; currentId: string; historyIds: string[]; upcomingIds: string[]; showAnswer: boolean; savedAt: string };
const modes: ResumeMode[] = ["normal", "mistakes", "weak-topics", "daily-10"];
export function parseTrainingCheckpoint(raw: string | null): TrainingCheckpoint | null {
  if (!raw) return null;
  const x = JSON.parse(raw);
  const ids = (v: unknown): v is string[] => Array.isArray(v) && v.length <= 100000 && v.every(id => typeof id === "string" && id.length > 0);
  if (!x || x.version !== 1 || !modes.includes(x.mode) || typeof x.currentId !== "string" || !x.currentId || !ids(x.historyIds) || !ids(x.upcomingIds) || typeof x.showAnswer !== "boolean" || typeof x.savedAt !== "string" || !Number.isFinite(Date.parse(x.savedAt))) throw new Error("Invalid training checkpoint");
  return x;
}
export function restoreTrainingCheckpoint(saved: TrainingCheckpoint, cards: readonly Flashcard[]) {
  const byId = new Map(cards.map(card => [card.id, card]));
  const current = byId.get(saved.currentId);
  if (!current) return null;
  const history = saved.historyIds.map(id => byId.get(id)).filter((card): card is Flashcard => !!card);
  const upcoming = saved.upcomingIds.map(id => byId.get(id)).filter((card): card is Flashcard => !!card);
  return { current, history, upcoming, showAnswer: saved.showAnswer, mode: saved.mode };
}
