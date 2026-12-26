import { gasLessons } from "../bloodGasTraining/guidedGas";
import { auscultationLessons } from "../auscultation/lessons";
import { drugLessons } from "../drugCalc/guidedDrug";
import type { GuidedLesson } from "./types";

export const courses = { drug: drugLessons, vgas: gasLessons };

// Never take a topic filter, answer or completion state from a URL.
export function routeLesson(screen: string, id: string | null): GuidedLesson | undefined {
  if (!id) return;
  if (screen === "auscultationLearn" || screen === "auscultationPractice") {
    return auscultationLessons.find(item => item.id === id);
  }
  if (screen === "drugCalcLearn" || screen === "drugCalcRound" || screen === "drugCalcPractice") {
    return drugLessons.find(item => item.id === id);
  }
  const lesson = gasLessons.find(item => item.id === id);
  if (screen === "bloodGasLearn" || screen === "bloodGasRound" ||
      (screen === "bloodGasValueTrainer" && lesson?.practice.mode === "values") ||
      (screen === "bloodGasPatternTrainer" && lesson?.practice.mode === "patterns")) return lesson;
}

export function moduleLessonFromHash(screen: string, hash: string) {
  return routeLesson(screen, new URLSearchParams(hash.split("?")[1]).get("lesson"));
}

export const lessonQuery = (lesson: GuidedLesson) => "?lesson=" + encodeURIComponent(lesson.id);
