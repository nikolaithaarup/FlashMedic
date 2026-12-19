import type { AssessmentAttempt, LearningProgress, LearningTopic, ProgressState, QuestionResult, TopicProgress } from "./types";

export const learningProgressKey = (owner: string) => "flashmedic:theory-course:v1:" + encodeURIComponent(owner);
export const emptyProgress = (): LearningProgress => ({ version: 1, topics: {} });
const object = (value: unknown): value is Record<string, unknown> => value !== null && typeof value === "object" && !Array.isArray(value);
const strings = (value: unknown): value is string[] => Array.isArray(value) && value.every(id => typeof id === "string" && id.length > 0);
const timestamp = (value: unknown) => typeof value === "string" && Number.isFinite(Date.parse(value));
function validResult(value: unknown): value is QuestionResult {
  return object(value) && strings([value.questionId, value.concept, value.revisitStepId]) && typeof value.correct === "boolean" && typeof value.selfAssessed === "boolean";
}
function validAttempt(value: unknown): value is AssessmentAttempt {
  return object(value) && typeof value.id === "string" && value.id.length > 0 && timestamp(value.startedAt) &&
    (value.completedAt === undefined || timestamp(value.completedAt)) && Array.isArray(value.results) && value.results.every(validResult) &&
    new Set(value.results.map(result => result.questionId)).size === value.results.length;
}
export function decodeLearningProgress(raw: string | null): LearningProgress {
  if (raw === null) return emptyProgress();
  const value: unknown = JSON.parse(raw);
  if (!object(value) || value.version !== 1 || !object(value.topics) ||
      (value.lastTopicId !== undefined && typeof value.lastTopicId !== "string")) throw new Error("Unsupported course progress");
  for (const topic of Object.values(value.topics)) {
    if (!object(topic) || !strings(topic.viewedStepIds) || !strings(topic.completedStepIds) || !timestamp(topic.updatedAt) ||
        (topic.lastStepId !== undefined && typeof topic.lastStepId !== "string") || typeof topic.bookmark !== "boolean" ||
        [topic.bookmarkAt, topic.lastStepAt].some(time => time !== undefined && (!Number.isSafeInteger(time) || Number(time) < 0)) ||
        !Array.isArray(topic.attempts) || !topic.attempts.every(validAttempt) ||
        new Set(topic.attempts.map(attempt => attempt.id)).size !== topic.attempts.length) throw new Error("Invalid course progress");
  }
  // Retain unknown topic/step IDs and extra properties; never erase newer data from another app version.
  return value as unknown as LearningProgress;
}
export const blankTopic = (now: string): TopicProgress => ({ viewedStepIds: [], completedStepIds: [], updatedAt: now, bookmark: false, attempts: [] });
export type ProgressAction =
  | { kind: "view"; topicId: string; stepId: string; now: string }
  | { kind: "complete-step"; topicId: string; stepId: string; now: string; check?: { id: string; result: QuestionResult } }
  | { kind: "bookmark"; topicId: string; value: boolean; now: string }
  | { kind: "start-assessment"; topicId: string; attemptId: string; now: string }
  | { kind: "answer"; topicId: string; attemptId: string; result: QuestionResult; questionIds: readonly string[]; priorAnswers?: readonly QuestionResult[]; now: string };

/** Runs inside appStorage.updateItem: each mutation reads the current durable value atomically. */
export function applyProgressAction(raw: string | null, action: ProgressAction): string {
  const progress = decodeLearningProgress(raw);
  const topic = progress.topics[action.topicId] ?? blankTopic(action.now);
  // A new view must never resurrect a bookmark removed on another device.
  // Freeze legacy field times before advancing this topic's activity clock.
  const prior = progress.topics[action.topicId] ? Date.parse(topic.updatedAt) : 0;
  const time = Math.max(Date.parse(action.now), prior + 1);
  let next: TopicProgress = { ...topic, updatedAt: new Date(time).toISOString(),
    bookmarkAt: topic.bookmarkAt ?? (topic.bookmark ? prior : 0),
    lastStepAt: topic.lastStepAt ?? (topic.lastStepId ? prior : 0) };
  switch (action.kind) {
    case "view":
    case "complete-step":
      next = { ...next, lastStepId: action.stepId, lastStepAt: time, viewedStepIds: [...new Set([...topic.viewedStepIds, action.stepId])],
        completedStepIds: action.kind === "complete-step" ? [...new Set([...topic.completedStepIds, action.stepId])] : topic.completedStepIds };
      // A formative check and the associated step must survive or fail together.
      if (action.kind === "complete-step" && action.check && !topic.attempts.some(a => a.id === action.check?.id)) {
        const { id, result } = action.check;
        if (result.questionId !== action.stepId) throw new Error("Unrelated step result");
        next.attempts = [...topic.attempts, { id, startedAt: action.now, completedAt: action.now, results: [result] }];
      }
      break;
    case "bookmark": next.bookmark = action.value; next.bookmarkAt = time; break;
    case "start-assessment":
      if (!topic.attempts.some(attempt => attempt.id === action.attemptId)) next.attempts = [...topic.attempts, { id: action.attemptId, startedAt: action.now, results: [] }];
      break;
    case "answer": {
      if (!action.questionIds.includes(action.result.questionId)) throw new Error("Unknown assessment question");
      const current = topic.attempts.find(attempt => attempt.id === action.attemptId);
      if (!current) throw new Error("Assessment must be started before an answer is saved");
      // A focused round stays pinned while open. Reject a stale tab before
      // showing a summary or recording points for another tab’s answer.
      if (action.priorAnswers && (current.results.length !== action.priorAnswers.length ||
        action.priorAnswers.some((prior, index) => prior.questionId !== current.results[index].questionId ||
          prior.correct !== current.results[index].correct))) throw new Error("Round has changed");
      // Repeated clicks/reconnect cannot duplicate an answer or rewrite a submitted result.
      if (current.results.some(result => result.questionId === action.result.questionId)) break;
      if (current.completedAt) throw new Error("Completed assessment is immutable");
      const results = [...current.results, action.result];
      const completed = action.questionIds.every(id => results.some(result => result.questionId === id));
      next.attempts = topic.attempts.map(attempt => attempt.id === current.id
        ? { ...attempt, results, ...(completed ? { completedAt: action.now } : {}) } : attempt);
      break;
    }
  }
  return JSON.stringify({ ...progress, lastTopicId: action.topicId, topics: { ...progress.topics, [action.topicId]: next } });
}
export function latestFinished(progress?: TopicProgress): AssessmentAttempt | undefined {
  return progress?.attempts.filter(attempt => attempt.completedAt).at(-1);
}
export function unfinishedAttempt(progress?: TopicProgress): AssessmentAttempt | undefined {
  const last = progress?.attempts.at(-1);
  return last && !last.completedAt ? last : undefined;
}
export function topicState(topic: LearningTopic, progress?: TopicProgress): ProgressState {
  if (!progress || (!progress.viewedStepIds.length && !progress.attempts.length)) return "not-started";
  const latest = latestFinished(progress);
  if (latest) {
    const allAnswered = topic.assessment.every(question => latest.results.some(result => result.questionId === question.id));
    const allCorrect = allAnswered && topic.assessment.every(question => latest.results.find(result => result.questionId === question.id)?.correct);
    const allSteps = topic.steps.every(step => progress.completedStepIds.includes(step.id));
    if (allCorrect && allSteps) return "complete";
    if (!allCorrect) return "practice";
  }
  return "learning";
}
export function topicFraction(topic: LearningTopic, progress?: TopicProgress): number {
  const completed = topic.steps.filter(step => progress?.completedStepIds.includes(step.id)).length;
  return (completed + (topicState(topic, progress) === "complete" ? 1 : 0)) / (topic.steps.length + 1);
}
export function revisionSteps(topic: LearningTopic, progress?: TopicProgress): string[] {
  return [...new Set((latestFinished(progress)?.results ?? []).filter(result => !result.correct && topic.assessment.some(question => question.id === result.questionId))
    .map(result => result.revisitStepId).filter(id => topic.steps.some(step => step.id === id)))];
}
