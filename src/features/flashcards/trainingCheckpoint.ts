import type { Flashcard } from "../../types/Flashcard";
import { isHeldEkgRecordingCard, isHeldEkgRecordingKey } from "../../data/ekg/recordingHold";
import type { ExamSummary, FlashcardTrainingMode } from "../../types/Learning";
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
  const byId = new Map(cards.filter(card => !isHeldEkgRecordingCard(card)).map(card => [card.id, card]));
  const history = saved.historyIds.map(id => byId.get(id)).filter((card): card is Flashcard => !!card);
  const upcoming = saved.upcomingIds.map(id => byId.get(id)).filter((card): card is Flashcard => !!card);
  const current = byId.get(saved.currentId);
  if (current) return { current, history, upcoming, showAnswer: saved.showAnswer, mode: saved.mode };
  if (!isHeldEkgRecordingKey(saved.currentId) && !cards.some(card => card.id === saved.currentId && isHeldEkgRecordingCard(card))) return null;
  const [next, ...remaining] = upcoming;
  return next ? { current: next, history, upcoming: remaining, showAnswer: false, mode: saved.mode } : null;
}

export type OwnedExamResult = { owner: string; summary: ExamSummary };
export function visibleExamSummary(owner: string | null, result: OwnedExamResult | null) {
  return result && owner && result.owner === owner ? result.summary : null;
}

// Oral exams have no resumable checkpoint. They must never displace practice.
// Recheck the session after storage and again after a deferred native dialog.
export async function requestTrainingStart(
  mode: FlashcardTrainingMode,
  hasPause: () => Promise<boolean>,
  current: () => boolean,
  confirm: (message: string, proceed: () => void) => void,
  start: () => void,
) {
  const proceed = () => { if (current()) start(); };
  if (mode === "exam") return proceed();
  let message: string | undefined;
  try {
    if (await hasPause()) message = "Vil du erstatte træningen på pause? Dine gemte svar bliver bevaret.";
  } catch {
    message = "Din gemte træning kunne ikke kontrolleres. Vil du starte forfra og erstatte en eventuel pause?";
  }
  if (!current()) return;
  if (message) confirm(message, proceed);
  else proceed();
}
