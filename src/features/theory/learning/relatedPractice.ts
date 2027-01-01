import type { Flashcard } from "../../../types/Flashcard";
import { patientCases } from "../../patientCases/cases";
import { caseTopics, moduleTopics } from "../../stats/objectives";
import { gasLessons } from "../../bloodGasTraining/guidedGas";
import { subjectById, type LearningRoute } from "./catalogue";
import { questions } from "../../questionBank/questions";
import { topicPractice } from "./topicPractice";

// Authored stable IDs, keyed by activity rather than copied content. One card
// may support several topics; the same ID is never duplicated within a deck.
// This limited pilot maps only released Respiration theory topics.
const tags: Readonly<Record<string, readonly string[]>> = {
  resp_001: ["resp-effective-ventilation", "resp-gas-exchange"],
  resp_002: ["resp-gas-exchange", "resp-airway-structure"],
  resp_003: ["resp-gas-exchange"],
  resp_004: ["resp-oxygen-carbon-dioxide"],
  resp_005: ["resp-oxygen-carbon-dioxide"],
  resp_006: ["resp-breathing-mechanics"],
  resp_007: ["resp-breathing-mechanics"],
  resp_008: ["resp-oxygen-carbon-dioxide"],
  resp_009: ["resp-oxygen-carbon-dioxide"],
  resp_010: ["resp-oxygen-carbon-dioxide"],
  resp_011: ["resp-breathing-mechanics"],
  resp_012: ["resp-effective-ventilation"],
  resp_013: ["resp-effective-ventilation"],
  resp_014: ["resp-oxygen-carbon-dioxide"],
  resp_015: ["resp-airway-structure", "resp-breathing-mechanics"],
  resp_016: ["resp-airway-structure", "resp-breathing-mechanics"],
  resp_017: ["resp-effective-ventilation", "resp-oxygen-carbon-dioxide"],
  resp_018: ["resp-effective-ventilation"],
  resp_019: ["resp-gas-exchange"],
  resp_020: ["resp-oxygen-carbon-dioxide"],
  resp_021: ["resp-effective-ventilation"],
  resp_022: ["resp-effective-ventilation", "resp-oxygen-carbon-dioxide"],
  resp_023: ["resp-oxygen-carbon-dioxide"],
};
export const respirationSubjectId = "respiration";
export const practiceDifficulties = ["easy", "medium", "hard"] as const;
export const difficultyLabels = { easy: "Let", medium: "Mellem", hard: "Svær" };
export type RelatedActivity =
  | { kind: "questions"; subjectId: string }
  | { kind: "flashcards"; subjectId: string; difficulty?: Flashcard["difficulty"] }
  | { kind: "cases"; subjectId: string }
  | { kind: "vgas"; subjectId: string; lessonId: string };

export function respirationTopic(topicId: string) {
  return subjectById(respirationSubjectId)?.topics.find(topic => topic.id === topicId);
}
export function relatedPracticeCards(cards: readonly Flashcard[], topicId: string) {
  if (!respirationTopic(topicId)) return [];
  return [...new Map(cards.filter(card => card.subject === "Anatomi og fysiologi" && card.topic === "Respiration" &&
    card.reviewStatus === "reviewed" && !card.imageKey && !card.image && !card.media && tags[card.id]?.includes(topicId))
    .map(card => [card.id, card])).values()];
}
export function relatedPracticeCases(topicId: string) {
  if (!respirationTopic(topicId)) return [];
  // Reuse the canonical relatedTheory case-family mapping; omit any case with
  // a recording step entirely, irrespective of its existing standalone hold.
  return patientCases.filter(c => caseTopics[c.familyId ?? c.id] === topicId && !c.steps.some(step => step.imageKey));
}
export function relatedPracticeGas(topicId: string) {
  return respirationTopic(topicId) ? gasLessons.filter(lesson => moduleTopics[lesson.id] === topicId) : [];
}
export function relatedPracticeOptions(cards: readonly Flashcard[], topicId: string) {
  const topic = respirationTopic(topicId);
  if (!topic) return undefined;
  return { topic, questions: topicPractice(topic), cards: relatedPracticeCards(cards, topicId),
    cases: relatedPracticeCases(topicId), gas: relatedPracticeGas(topicId) };
}
// Aggregate the authored subtopic links, then deduplicate by stable activity ID.
// A future approved subject can reuse this mechanism without linking titles by
// substring or inventing a medical relationship.
function uniqueById<T extends { id: string }>(items: readonly T[]): T[] {
  return [...new Map(items.map(item => [item.id, item])).values()];
}
export function subjectPracticeOptions(cards: readonly Flashcard[], subjectId: string) {
  if (subjectId !== respirationSubjectId) return undefined;
  const subject = subjectById(subjectId);
  if (!subject) return undefined;
  const topics = subject.topics.flatMap(topic => {
    const options = relatedPracticeOptions(cards, topic.id);
    return options ? [options] : [];
  });
  const questionIds = [...new Set(topics.flatMap(item => item.questions?.ids ?? []))];
  const questionLevels = new Set(questions.filter(q => questionIds.includes(q.id)).map(q => q.level));
  return {
    subject, questionFocus: { id: "subject-practice-" + subject.id, title: subject.title, questionIds,
      ...(questionLevels.size === 1 ? { level: [...questionLevels][0] } : {}) },
    advanced: [...new Set(topics.flatMap(item=>item.questions?.advanced ?? []))],
    cards: uniqueById(topics.flatMap(item=>item.cards)), cases: uniqueById(topics.flatMap(item=>item.cases)),
    gas: uniqueById(topics.flatMap(item=>item.gas)),
  };
}
export type RelatedPracticeContext = { owner: string; origin: LearningRoute; activity: RelatedActivity };
export function ownedRelatedPractice(context: RelatedPracticeContext | null, owner: string | null) {
  return owner && context?.owner === owner && context.activity.subjectId === respirationSubjectId &&
    context.origin.view === "subject" && context.origin.subject === respirationSubjectId ? context : undefined;
}
// URL only carries the public subject ID, never a learner's identity or answers.
export function practiceSubjectFromHash(hash: string, screen: string) {
  if (!["questionBank","patientCases"].includes(screen)) return undefined;
  const [path, query] = hash.split("?");
  if (path !== (screen === "questionBank" ? "#/question-bank" : "#/patient-cases")) return undefined;
  const params = new URLSearchParams(query);
  return params.size === 1 && params.get("practiceSubject") === respirationSubjectId ? respirationSubjectId : undefined;
}
