import type { Flashcard } from "../../../types/Flashcard";
import { isHeldEkgRecordingCard } from "../../../data/ekg/recordingHold";
import { patientCases } from "../../patientCases/cases";
import { relatedTheory } from "../../patientCases/relatedTheory";
import { gasLessons } from "../../bloodGasTraining/guidedGas";
import { drugLessons } from "../../drugCalc/guidedDrug";
import { routeLesson } from "../../guidedModules/navigation";
import { auscultationLessons } from "../../auscultation/lessons";
import { subjectById, type LearningRoute } from "./catalogue";
import { questions } from "../../questionBank/questions";
import { subjectPracticeRegistry } from "./subjectPracticeRegistry";

// Original approved Respiration pilot multi-tags (29 placements, 23 cards).
// Broad practice uses the frozen subject registry, not automatic title matching.
export const respirationCardTopicTags: Readonly<Record<string, readonly string[]>> = {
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
export const practiceDifficulties = ["easy", "medium", "hard"] as const;
export const difficultyLabels = { easy: "Let", medium: "Mellem", hard: "Svær" };
export type GuidedActivity = { kind: "vgas" | "drug" | "auscultation"; subjectId: string; lessonId: string };
export type RelatedActivity =
  | { kind: "questions"; subjectId: string }
  | { kind: "flashcards"; subjectId: string; difficulty?: Flashcard["difficulty"] }
  | { kind: "cases"; subjectId: string }
  | { kind: "ekg"; subjectId: string }
  | GuidedActivity;

function entryFor(subjectId: string) {
  return Object.prototype.hasOwnProperty.call(subjectPracticeRegistry, subjectId) && subjectById(subjectId)
    ? subjectPracticeRegistry[subjectId] : undefined;
}
export function hasSubjectPractice(subjectId?: string) {
  return !!subjectId && !!entryFor(subjectId);
}
export function practiceSubjectName(subjectId: string) {
  return hasSubjectPractice(subjectId) ? subjectById(subjectId)?.title : undefined;
}
export function practiceTitle(subjectId: string) {
  const name = practiceSubjectName(subjectId);
  return name ? "Træn " + name.charAt(0).toLocaleLowerCase("da-DK") + name.slice(1) : "Træn faget";
}
function fromIds<T extends { id: string }>(items: readonly T[], ids: readonly string[]): T[] {
  const byId = new Map(items.map(item => [item.id, item]));
  return [...new Set(ids)].flatMap(id => { const item = byId.get(id); return item ? [item] : []; });
}
export function eligibleRelatedCard(card: Flashcard) {
  return card.reviewStatus === "reviewed" && !card.imageKey && !card.image && !card.media &&
    !isHeldEkgRecordingCard(card);
}
export function eligibleRelatedCase(c: (typeof patientCases)[number]) {
  // Existing published educational cases, not clinician approval. Exclude all
  // recording-bearing variants (even simulatable ones), missing source links,
  // and missing mapped reading. Never reopen held ECG or discussion content.
  return !c.steps.some(step => step.imageKey) && c.sources.length > 0 && !relatedTheory(c).missing;
}
export function subjectPracticeOptions(cards: readonly Flashcard[], subjectId: string) {
  const entry = entryFor(subjectId);
  const subject = entry && subjectById(subjectId);
  if (!entry || !subject) return undefined;
  const selectedQuestions = fromIds(questions, entry.questionIds);
  const questionLevels = new Set(selectedQuestions.map(q => q.level));
  return {
    subject, questionFocus: { id: "subject-practice-" + subject.id, title: subject.title,
      questionIds: selectedQuestions.map(q => q.id), ...(questionLevels.size === 1 ? { level: [...questionLevels][0] } : {}) },
    cards: fromIds(cards, entry.cardIds).filter(eligibleRelatedCard),
    cases: fromIds(patientCases, entry.caseIds).filter(eligibleRelatedCase),
    gas: fromIds(gasLessons, entry.vgasIds), drug: fromIds(drugLessons, entry.drugIds),
    auscultation: fromIds(auscultationLessons, entry.auscultationIds),
    generalEkg: entry.generalEkg,
  };
}
function registeredActivity(activity: RelatedActivity) {
  const entry = entryFor(activity.subjectId);
  if (!entry) return false;
  switch (activity.kind) {
    case "questions": return entry.questionIds.length > 0;
    case "flashcards": return entry.cardIds.length > 0 && (activity.difficulty === undefined || practiceDifficulties.includes(activity.difficulty));
    case "cases": return entry.caseIds.length > 0;
    case "vgas": return entry.vgasIds.includes(activity.lessonId);
    case "drug": return entry.drugIds.includes(activity.lessonId);
    case "auscultation": return entry.auscultationIds.includes(activity.lessonId);
    case "ekg": return entry.generalEkg;
  }
}
export type RelatedPracticeContext = { owner: string; origin: LearningRoute; activity: RelatedActivity };
export function ownedRelatedPractice(context: RelatedPracticeContext | null, owner: string | null) {
  return owner && context?.owner === owner && registeredActivity(context.activity) &&
    context.origin.view === "subject" && context.origin.subject === context.activity.subjectId &&
    !context.origin.topic && !context.origin.step && !context.origin.assessment ? context : undefined;
}
const entryRoutes = {
  questionBank: { path: "#/question-bank", kind: "questions" }, patientCases: { path: "#/patient-cases", kind: "cases" },
  bloodGasLearn: { path: "#/vgas/learn", kind: "vgas" }, drugCalcLearn: { path: "#/drug-calculation/learn", kind: "drug" },
  auscultationLearn: { path: "#/auskultation/teori", kind: "auscultation" }, ekgTrainingHome: { path: "#/ekg", kind: "ekg" },
  bloodGasRound: { path: "#/vgas/round", kind: "vgas" },
  bloodGasValueTrainer: { path: "#/vgas/values", kind: "vgas" },
  bloodGasPatternTrainer: { path: "#/vgas/patterns", kind: "vgas" },
  drugCalcRound: { path: "#/drug-calculation/round", kind: "drug" },
  drugCalcPractice: { path: "#/drug-calculation/practice", kind: "drug" },
  auscultationPractice: { path: "#/auskultation/traening", kind: "auscultation" },
} as const;
// URL only carries the public subject and approved lesson IDs, never a learner's identity or answers.
export function practiceActivityFromHash(hash: string, screen: string): RelatedActivity | undefined {
  if (!Object.prototype.hasOwnProperty.call(entryRoutes, screen)) return undefined;
  const route=entryRoutes[screen as keyof typeof entryRoutes];
  const parts=hash.split("?");
  if (parts.length !== 2 || parts[0] !== route.path) return undefined;
  const params = new URLSearchParams(parts[1]);
  const subjectId = params.get("practiceSubject");
  if (!subjectId || params.getAll("practiceSubject").length !== 1) return undefined;
  const kind=route.kind;
  let activity:RelatedActivity;
  if (kind === "vgas" || kind === "drug" || kind === "auscultation") {
    const lessonId=params.get("lesson");
    if (!lessonId || params.size !== 2 || params.getAll("lesson").length !== 1 || !routeLesson(screen,lessonId)) return undefined;
    activity={kind,subjectId,lessonId};
  } else {
    if(params.size !== 1) return undefined;
    activity={kind,subjectId};
  }
  return registeredActivity(activity) ? activity : undefined;
}
export function practiceSubjectFromHash(hash: string, screen: string) {
  return practiceActivityFromHash(hash,screen)?.subjectId;
}
