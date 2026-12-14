import { lessonPracticePath } from "../catalogue";
import { lessonById } from "../lessons";
import type { Lesson } from "../types";
import { subjectById, type LearningRoute } from "./catalogue";

export type LearningPracticeReturn = LearningRoute & { view: "topic"; subject: string; topic: string };
export type TheoryPracticeContext = { owner: string; lessonId: string; returnTo?: LearningPracticeReturn };

/** A return destination is a known topic related to this lesson, never a free-form URL. */
export function validatedPracticeReturn(lessonId: string | null | undefined, route?: LearningRoute | null): LearningPracticeReturn | undefined {
  if (!lessonId || !lessonById(lessonId) || route?.view !== "topic") return undefined;
  const subject = subjectById(route.subject);
  const topic = subject?.topics.find(item => item.id === route.topic);
  if (!subject || !topic || !topic.legacyLessonIds.includes(lessonId)) return undefined;
  if (route.step !== undefined && !topic.steps.some(step => step.id === route.step)) return undefined;
  return { view: "topic", subject: subject.id, topic: topic.id,
    ...(route.step ? { step: route.step } : {}), ...(route.assessment === true ? { assessment: true } : {}) };
}

/** Native/in-memory context cannot follow a learner into another account. */
export function ownedPracticeReturn(context: TheoryPracticeContext | null | undefined, owner: string | null | undefined): LearningPracticeReturn | undefined {
  return owner && context?.owner === owner ? validatedPracticeReturn(context.lessonId, context.returnTo) : undefined;
}

export function practiceReturnFromHash(hash: string): LearningPracticeReturn | undefined {
  if (hash.split("?")[0] !== "#/question-bank") return undefined;
  const params = new URLSearchParams(hash.split("?")[1] ?? "");
  // Ambiguous or malformed context falls back to the original lesson navigation.
  const keys = ["lesson", "returnSubject", "returnTopic", "returnStep", "returnTest"];
  if (keys.some(key => params.getAll(key).length > 1)) return undefined;
  if (params.has("returnTest") && params.get("returnTest") !== "1") return undefined;
  return validatedPracticeReturn(params.get("lesson"), {
    view: "topic", subject: params.get("returnSubject") ?? undefined, topic: params.get("returnTopic") ?? undefined,
    ...(params.has("returnStep") ? { step: params.get("returnStep")! } : {}),
    ...(params.get("returnTest") === "1" ? { assessment: true } : {}),
  });
}

export function theoryPracticePath(lesson: Lesson, returnTo?: LearningRoute): string {
  const origin = validatedPracticeReturn(lesson.id, returnTo);
  if (!origin) return lessonPracticePath(lesson);
  const params = new URLSearchParams({ lesson: lesson.id, returnSubject: origin.subject, returnTopic: origin.topic });
  if (origin.step) params.set("returnStep", origin.step);
  if (origin.assessment) params.set("returnTest", "1");
  return "/#/question-bank?" + params.toString();
}
