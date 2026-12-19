import { grade, ready, type Answer } from "../patientCases/caseEngine";
import { drugTaskResult } from "../drugCalc/drugCheckModel";
import type { LearningProgress, TopicProgress } from "../theory/learning/types";
import type { GuidedCheck, GuidedLesson, ModuleId } from "./types";

export const moduleProgressKey = (moduleId: ModuleId, owner: string) =>
  "flashmedic:guided-module:v1:" + moduleId + ":" + encodeURIComponent(owner);

export function completedCount(lesson: GuidedLesson, saved?: TopicProgress) {
  return lesson.steps.filter(step => saved?.completedStepIds.includes(step.id)).length;
}

export function isFinished(lesson: GuidedLesson, saved?: TopicProgress) {
  return completedCount(lesson, saved) === lesson.steps.length;
}

// Only explicit Next completes a step, including the final explanation.
// A finished lesson reopens on its practice handoff until the learner chooses replay.
export function resumeIndex(lesson: GuidedLesson, saved?: TopicProgress) {
  const firstGap = lesson.steps.findIndex(step => !saved?.completedStepIds.includes(step.id));
  return firstGap < 0 ? lesson.steps.length : firstGap;
}

export function courseSummary(lessons: GuidedLesson[], progress: LearningProgress) {
  const unfinished = lessons.filter(lesson => !isFinished(lesson, progress.topics[lesson.id]));
  const next = unfinished.find(lesson => lesson.id === progress.lastTopicId) ?? unfinished[0] ?? lessons[0];
  const count = lessons.length - unfinished.length;
  const started = lessons.some(lesson => progress.topics[lesson.id]);
  const fraction = lessons.reduce((sum, lesson) => sum + completedCount(lesson, progress.topics[lesson.id]) / lesson.steps.length, 0) / lessons.length;
  return { next, count, started, fraction, complete: !unfinished.length };
}

export function checkResult(check: GuidedCheck, answer: Answer): boolean | null {
  switch (check.kind) {
    case "numeric":
    case "syringe":
      return drugTaskResult(check, answer)?.correct ?? null;
    case "printout":
      return typeof answer === "string" ? check.correct === answer : null;
    default:
      return ready(check, answer) ? grade(check, answer) : null;
  }
}
