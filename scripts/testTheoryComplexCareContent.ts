import assert from "node:assert/strict";
import { assessAnswer, answerReady } from "../src/features/theory/learning/assessment";
import { geriatricsSubject } from "../src/features/theory/learning/geriatricsContent";
import { psychiatrySubject } from "../src/features/theory/learning/psychiatryContent";
import { communicationSubject } from "../src/features/theory/learning/communicationContent";
import { courseLessons, lessonById, type CourseId } from "../src/features/theory/lessons";
import type { Answer } from "../src/features/patientCases/caseEngine";
import type { LearningQuestion, LearningSubject } from "../src/features/theory/learning/types";

// Developmental communication and rituals have separate fixtures for new topics.
// Keep the original counts, linked lessons and answer keys intact.
const geriatricsBaselineIds = ["ger-reserves", "ger-atypical", "ger-delirium", "ger-medication", "ger-palliation"];
const geriatricsBaseline = geriatricsSubject.topics.filter(topic => geriatricsBaselineIds.includes(topic.id));
assert.deepEqual(geriatricsBaseline.map(topic => topic.id), geriatricsBaselineIds);
// Psychology methods is covered separately by testTheoryPsychologyMethods.
const psychiatryBaselineIds = ["psy-symptoms", "psy-somatic", "psy-contact", "psy-suicide"];
const psychiatryBaseline = psychiatrySubject.topics.filter(topic => psychiatryBaselineIds.includes(topic.id));
assert.deepEqual(psychiatryBaseline.map(topic => topic.id), psychiatryBaselineIds);
const communicationBaselineIds = ["com-dialogue", "com-development", "com-crisis", "com-crm", "com-handover"];
const communicationBaseline = communicationSubject.topics.filter(topic => communicationBaselineIds.includes(topic.id));
assert.deepEqual(communicationBaseline.map(topic => topic.id), communicationBaselineIds);
const batches: { subject: LearningSubject; courseId: CourseId; topics: number; steps: number; questions: number }[] = [
  { subject: { ...geriatricsSubject, topics: geriatricsBaseline }, courseId: "geriatrics", topics: 5, steps: 25, questions: 25 },
  { subject: { ...psychiatrySubject, topics: psychiatryBaseline }, courseId: "psychiatry", topics: 4, steps: 22, questions: 20 },
  { subject: { ...communicationSubject, topics: communicationBaseline }, courseId: "communication", topics: 5, steps: 26, questions: 25 },
];
const questions = new Map<string, LearningQuestion>();
const steps = new Set<string>();
const allTopics = new Set<string>();
for (const batch of batches) {
  const { subject, courseId } = batch;
  const subjectTopics = new Set(subject.topics.map(topic => topic.id));
  assert.equal(subjectTopics.size, batch.topics);
  assert.equal(subject.topics.reduce((total, topic) => total + topic.steps.length, 0), batch.steps);
  assert.deepEqual([...new Set(subject.topics.flatMap(topic => topic.legacyLessonIds))].sort(), courseLessons(courseId).map(lesson => lesson.id).sort(), courseId + " must retain all legacy lesson links");
  let questionCount = 0;
  for (const topic of subject.topics) {
    assert.ok(!allTopics.has(topic.id));
    allTopics.add(topic.id);
    assert.equal(topic.review.status, "independent-review-required");
    for (const id of topic.legacyLessonIds) {
      assert.ok(lessonById(id));
      assert.equal(topic.level, lessonById(id)?.level ?? "Elev", "Preserve scope for " + id);
    }
    for (const prerequisite of topic.prerequisites ?? []) assert.ok(subjectTopics.has(prerequisite));
    const sourceIds = new Set(topic.sources.map(source => source.id));
    for (const source of topic.sources) assert.equal(source.checked, "2026-12-14");
    assert.equal(topic.assessment.length, 4);
    assert.ok(topic.assessment.some(question => question.kind === "oral"));
    assert.ok(new Set(topic.assessment.map(question => question.kind)).size >= 3);
    for (const step of topic.steps) {
      assert.ok(!steps.has(step.id));
      steps.add(step.id);
      assert.ok(step.body.length <= 2);
      assert.ok(step.illustration || step.diagram || step.check, "Meaningful visual or question missing: " + step.id);
      assert.ok(step.sourceIds.length > 0);
      for (const id of step.sourceIds) assert.ok(sourceIds.has(id), "Missing step source " + id);
      if (step.diagram) assert.ok(step.diagram.items.length >= 2 && step.diagram.items.length <= 4);
    }
    for (const question of [...topic.steps.flatMap(step => step.check ? [step.check] : []), ...topic.assessment]) {
      assert.ok(!questions.has(question.id));
      questions.set(question.id, question);
      questionCount += 1;
      assert.ok(topic.steps.some(step => step.id === question.revisitStepId));
      assert.ok(question.sourceIds.length > 0);
      for (const id of question.sourceIds) assert.ok(sourceIds.has(id), "Missing answer source " + id);
    }
  }
  assert.equal(questionCount, batch.questions);
}

// Answers and misconceptions were stated separately from the course's answer keys.
// No fixture reads correct/answer from a question to derive its expected result.
const fixtures: { id: string; accepted: Answer; misconception: Answer }[] = [
  { id: "theory-ger-baseline-choice", accepted: "function", misconception: "age" },
  { id: "theory-ger-reserve-match", accepted: { frailty: "vulnerability", adl: "daily", baseline: "before" }, misconception: { frailty: "before", adl: "daily", baseline: "vulnerability" } },
  { id: "theory-ger-baseline-multi", accepted: ["time", "source"], misconception: ["time", "now-only"] },
  { id: "theory-ger-frailty-classify", accepted: { different: "supported", acute: "unsupported", automatic: "unsupported" }, misconception: { different: "supported", acute: "supported", automatic: "unsupported" } },
  { id: "theory-ger-new-function", accepted: "assess", misconception: "excluded" },
  { id: "theory-ger-fall-classify", accepted: { dizzy: "cause", pain: "injury", medicine: "cause" }, misconception: { dizzy: "injury", pain: "injury", medicine: "cause" } },
  { id: "theory-ger-atypical-order", accepted: ["load", "reserve", "function"], misconception: ["function", "reserve", "load"] },
  { id: "theory-ger-atypical-multi", accepted: ["change", "mismatch"], misconception: ["change", "record"] },
  { id: "theory-ger-quiet-delirium", accepted: "delirium", misconception: "normal" },
  { id: "theory-ger-delirium-match", accepted: { hours: "onset", thread: "attention", varies: "fluctuation" }, misconception: { hours: "attention", thread: "onset", varies: "fluctuation" } },
  { id: "theory-ger-delirium-multi", accepted: ["cause", "orient"], misconception: ["cause", "stop"] },
  { id: "theory-ger-delirium-classify", accepted: { both: "supported", quiet: "unsupported", one: "unsupported" }, misconception: { both: "supported", quiet: "unsupported", one: "supported" } },
  { id: "theory-ger-med-stable", accepted: "combined", misconception: "excluded" },
  { id: "theory-ger-med-match", accepted: { box: "actual", kidney: "exposure", change: "timing" }, misconception: { box: "exposure", kidney: "actual", change: "timing" } },
  { id: "theory-ger-med-multi", accepted: ["taken", "clinical"], misconception: ["taken", "number"] },
  { id: "theory-ger-med-classify", accepted: { needed: "supported", unchanged: "unsupported", both: "supported" }, misconception: { needed: "supported", unchanged: "supported", both: "supported" } },
  { id: "theory-ger-palliation-choice", accepted: "specific", misconception: "none" },
  { id: "theory-ger-palliation-match", accepted: { pain: "physical", fear: "psychological", alone: "support" }, misconception: { pain: "physical", fear: "support", alone: "psychological" } },
  { id: "theory-ger-palliation-multi", accepted: ["condition", "plan"], misconception: ["condition", "diagnosis"] },
  { id: "theory-ger-palliation-classify", accepted: { parallel: "supported", cancer: "unsupported", family: "supported" }, misconception: { parallel: "unsupported", cancer: "unsupported", family: "supported" } },
  { id: "theory-psy-perception-match", accepted: { hallucination: "perception", delusion: "belief" }, misconception: { hallucination: "belief", delusion: "perception" } },
  { id: "theory-psy-mania-choice", accepted: "assess", misconception: "happy" },
  { id: "theory-psy-symptom-classify", accepted: { quote: "description", pace: "description", attention: "assumption" }, misconception: { quote: "description", pace: "description", attention: "description" } },
  { id: "theory-psy-symptom-multi", accepted: ["overlap", "context"], misconception: ["overlap", "voice"] },
  { id: "theory-psy-different-breathing", accepted: "new", misconception: "reuse" },
  { id: "theory-psy-somatic-match", accepted: { glucose: "metabolic", stopped: "withdrawal", fluctuates: "delirium" }, misconception: { glucose: "withdrawal", stopped: "metabolic", fluctuates: "delirium" } },
  { id: "theory-psy-somatic-multi", accepted: ["new", "limits"], misconception: ["new", "label"] },
  { id: "theory-psy-somatic-classify", accepted: { parallel: "supported", quiet: "unsupported", sugar: "supported" }, misconception: { parallel: "supported", quiet: "supported", sugar: "supported" } },
  { id: "theory-psy-contact-response", accepted: "validate", misconception: "confirm" },
  { id: "theory-psy-contact-multi", accepted: ["one", "space"], misconception: ["one", "promise"] },
  { id: "theory-psy-contact-match", accepted: { explain: "predictable", pause: "process", distance: "safety" }, misconception: { explain: "process", pause: "predictable", distance: "safety" } },
  { id: "theory-psy-contact-classify", accepted: { emotion: "support", explain: "support", threat: "escalate" }, misconception: { emotion: "support", explain: "support", threat: "support" } },
  { id: "theory-psy-suicide-score", accepted: "concrete", misconception: "calm" },
  { id: "theory-psy-suicide-multi", accepted: ["intent", "support"], misconception: ["intent", "promise"] },
  { id: "theory-psy-suicide-classify", accepted: { ask: "supported", predict: "unsupported", care: "supported" }, misconception: { ask: "supported", predict: "supported", care: "supported" } },
  { id: "theory-psy-suicide-handover", accepted: "specific", misconception: "label" },
  { id: "theory-com-teachback-choice", accepted: "own", misconception: "yes" },
  { id: "theory-com-dialogue-match", accepted: { open: "invite", time: "clarify", own: "understand" }, misconception: { open: "clarify", time: "invite", own: "understand" } },
  { id: "theory-com-teachback-order", accepted: ["notice", "explain", "check"], misconception: ["check", "explain", "notice"] },
  { id: "theory-com-dialogue-multi", accepted: ["plain", "small"], misconception: ["plain", "nod"] },
  { id: "theory-com-barrier-choice", accepted: "needs", misconception: "refusal" },
  { id: "theory-com-development-match", accepted: { child: "show", language: "interpreter", sensory: "quiet" }, misconception: { child: "quiet", language: "interpreter", sensory: "show" } },
  { id: "theory-com-development-classify", accepted: { model: "supported", age: "unsupported", patient: "supported" }, misconception: { model: "supported", age: "supported", patient: "supported" } },
  { id: "theory-com-development-multi", accepted: ["direct", "privacy"], misconception: ["direct", "only-parent"] },
  { id: "theory-com-grief-choice", accepted: "needs", misconception: "phase" },
  { id: "theory-com-crisis-match", accepted: { cold: "practical", question: "information", support: "connect" }, misconception: { cold: "information", question: "practical", support: "connect" } },
  { id: "theory-com-crisis-classify", accepted: { roles: "learning", rest: "support", plan: "learning" }, misconception: { roles: "support", rest: "support", plan: "learning" } },
  { id: "theory-com-crisis-multi", accepted: ["different", "truth"], misconception: ["different", "retell"] },
  { id: "theory-com-loop-choice", accepted: "correct", misconception: "assume" },
  { id: "theory-com-loop-order", accepted: ["send", "repeat", "confirm"], misconception: ["send", "confirm", "repeat"] },
  { id: "theory-com-crm-multi", accepted: ["condition", "resources"], misconception: ["condition", "nothing"] },
  { id: "theory-com-crm-classify", accepted: { specific: "support", silence: "undermine", load: "support" }, misconception: { specific: "support", silence: "support", load: "support" } },
  { id: "theory-com-isbar-analysis", accepted: "analysis", misconception: "data" },
  { id: "theory-com-isbar-match", accepted: { now: "situation", before: "background", next: "recommendation" }, misconception: { now: "background", before: "situation", next: "recommendation" } },
  { id: "theory-com-handover-classify", accepted: { measurement: "data", reported: "data", inference: "interpretation" }, misconception: { measurement: "interpretation", reported: "data", inference: "interpretation" } },
  { id: "theory-com-handover-multi", accepted: ["clarify", "responsibility"], misconception: ["clarify", "certainty"] },
];
for (const fixture of fixtures) {
  const question = questions.get(fixture.id);
  assert.ok(question, "Missing scenario " + fixture.id);
  assert.equal(answerReady(question, fixture.accepted), true);
  assert.equal(assessAnswer(question, fixture.accepted).correct, true, fixture.id + " rejected established response");
  assert.equal(assessAnswer(question, fixture.misconception).correct, false, fixture.id + " accepted misconception");
}
assert.deepEqual(fixtures.map(fixture => fixture.id).sort(), [...questions.values()].filter(question => question.kind !== "oral").map(question => question.id).sort());
assert.equal(answerReady(questions.get("theory-psy-perception-match")!, { hallucination: "perception" }), false);
assert.equal(answerReady(questions.get("theory-com-loop-order")!, ["send", "confirm"]), false);
for (const question of questions.values()) {
  if (question.kind !== "oral") continue;
  assert.equal(assessAnswer(question, "covered").selfAssessed, true);
  assert.equal(assessAnswer(question, "practice").correct, false);
}
console.log(`Complex-care fixtures passed: ${batches.length} subjects, ${allTopics.size} topics, ${steps.size} steps, ${questions.size} questions; ${fixtures.length} independent factual/decision scenarios.`);
