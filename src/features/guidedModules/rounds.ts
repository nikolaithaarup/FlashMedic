import { gasRound, gasSimulation } from "../bloodGasTraining/gasRounds";
import { drugRound, drugSimulation, legacyDrugSimulation } from "../drugCalc/drugRounds";
import type { AssessmentAttempt, QuestionResult, TopicProgress } from "../theory/learning/types";
import { isFinished } from "./course";
import type { GuidedLesson, GuidedStep, ModuleId } from "./types";

export type Round = {
  id: string;
  steps: GuidedStep[];
  // A retry can contain only the missed tasks. It is never a full assessment.
  subset: boolean;
  simulation: boolean;
  start: number;
};

export function simulationTitle(moduleId: ModuleId) {
  return moduleId === "drug" ? "Gør medicinen klar" : "Fra blodgas til overlevering";
}
export const uniqueSuffix = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 11);
export const outcome = (step: GuidedStep, correct: boolean): QuestionResult =>
  ({ questionId: step.id, revisitStepId: step.id, concept: step.id, correct, selfAssessed: false });

const format = /^r(\d{1,9})-m(\d{1,3})-/;
const isRound = (attempt: AssessmentAttempt) => format.test(attempt.id);
const time = (a: AssessmentAttempt) => Date.parse(a.completedAt ?? a.startedAt);
const ordered = (saved?: TopicProgress) => [...saved?.attempts ?? []].sort((a, b) => time(a) - time(b) || a.id.localeCompare(b.id));
export function pendingRound(saved?: TopicProgress) {
  // A conflicting offline attempt can survive as a fork. Keep unfinished
  // work available even if its sibling has already been completed.
  return ordered(saved).filter(a => isRound(a) && !a.completedAt).at(-1);
}

export function progressLabel(lesson: GuidedLesson, saved?: TopicProgress) {
  if (!isFinished(lesson, saved)) return saved ? "I gang" : "Ikke startet";
  const history = ordered(saved).filter(a => a.completedAt);
  const recent = history.filter(isRound).at(-1);
  // Replaying the lesson can uncover a new mistake after a successful round.
  const checks = new Map<string, boolean>();
  for (const a of history.slice(recent ? history.indexOf(recent) + 1 : 0)) {
    for (const result of a.results) checks.set(result.questionId, result.correct);
  }
  if ([...checks.values()].includes(false)) return "Skal øves";
  if (!recent) return "Gennemgået";
  if (recent.results.some(r => !r.correct)) return "Skal øves";
  // A targeted retry can clear a specific mistake. For mastery, all three
  // tasks must have been answered correctly in one complete round.
  return format.exec(recent.id)?.[2] === "7" && recent.results.length === 3 ? "Mestret" : "Gennemgået";
}

export function buildRound(moduleId: ModuleId, lesson: GuidedLesson | undefined, saved?: TopicProgress, retry?: string[]): Round {
  const all = ordered(saved).filter(isRound);
  const pending = retry ? undefined : pendingRound(saved);
  const prior = pending && format.exec(pending.id);
  const variant = prior ? Number(prior[1]) : all.length;
  // The round ID carries the scenario-data version; older in-flight attempts\n  // retain the exact original fictional case until the learner completes them.\n  const drugSimulationV2 = moduleId === "drug" && !lesson && (!prior || pending!.id.startsWith(prior[0] + "d2-"));\n  const items = lesson
    ? (moduleId === "drug" ? drugRound : gasRound)(lesson.id, variant)
    : (moduleId === "drug" ? (drugSimulationV2 ? drugSimulation : legacyDrugSimulation) : gasSimulation)(variant);
  const full = (1 << items.length) - 1;
  const desired = prior ? Number(prior[2]) : retry?.length && lesson
    ? items.reduce((mask, step, idx) => retry.includes(step.id) ? mask | 1 << idx : mask, 0) : full;
  const mask = desired > 0 && desired <= full && (lesson || desired === full) ? desired : full;
  const steps = items.filter((_, idx) => mask & (1 << idx));
  const canResume = pending && desired === mask && pending.results.length < steps.length &&
    pending.results.every((r, i) => r.questionId === steps[i].id);
  return {
    id: canResume ? pending.id : "r" + variant + "-m" + mask + "-" + (drugSimulationV2 ? "d2-" : "") + uniqueSuffix(),
    steps, simulation: !lesson, subset: mask !== full, start: canResume ? pending.results.length : 0,
  };
}

export function simulationLesson(moduleId: ModuleId, lessons: GuidedLesson[]): GuidedLesson {
  const sources = lessons.flatMap(item => item.sources);
  return {
    id: moduleId + "-final",
    title: simulationTitle(moduleId),
    steps: [],
    objective: moduleId === "drug" ? "Vælg præparat og sprøjte, træk den beregnede mængde op, og kontrollér den."
      : "Læs prøven, og giv en overlevering med fund, tolkning og det, der stadig er usikkert.",
    sources: [...new Map(sources.map(source => [source.url, source])).values()],
    // A final simulation finishes on the module overview, with no free-practice link.
    practice: lessons.at(-1)!.practice,
  };
}
