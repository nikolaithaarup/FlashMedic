import assert from "node:assert/strict";
import { assessAnswer, answerReady } from "../src/features/theory/learning/assessment";
import { paediatricsSubject as completeSubject } from "../src/features/theory/learning/paediatricsContent";
import { courseLessons, lessonById } from "../src/features/theory/lessons";
import { parseNumber, type Answer } from "../src/features/patientCases/caseEngine";
import type { LearningQuestion } from "../src/features/theory/learning/types";

// Preserve exact first-batch expectations; the new depth fixture covers subsequent additions.
const originalTopics = new Set(["child-physiology", "child-assessment", "child-fever", "child-seizures", "child-dehydration", "child-respiratory"]);
const paediatricsSubject = { ...completeSubject, topics: completeSubject.topics.filter(topic => originalTopics.has(topic.id)) };

const questions = new Map<string, LearningQuestion>();
const steps = new Set<string>();
const topicIds = new Set(paediatricsSubject.topics.map(topic => topic.id));
assert.equal(topicIds.size, 6);
assert.deepEqual(
  [...new Set(paediatricsSubject.topics.flatMap(topic => topic.legacyLessonIds))].sort(),
  courseLessons("paediatrics").map(lesson => lesson.id).sort(),
  "All four retained paediatric lessons need guided coverage; fever, seizures and fluids intentionally share their retained source lesson",
);
for (const topic of paediatricsSubject.topics) {
  assert.equal(topic.review.status, "independent-review-required");
  for (const id of topic.legacyLessonIds) assert.equal(topic.level, lessonById(id)?.level ?? "Elev");
  for (const prerequisite of topic.prerequisites ?? []) assert.ok(topicIds.has(prerequisite));
  assert.equal(topic.assessment.length, 4);
  assert.ok(topic.assessment.some(question => question.kind === "oral"));
  assert.ok(new Set(topic.assessment.map(question => question.kind)).size >= 3);
  assert.ok(new Set(topic.steps.flatMap(step => step.illustration ? [step.illustration.id] : [])).size >= 2);
  const sourceIds = new Set(topic.sources.map(source => source.id));
  for (const step of topic.steps) {
    assert.ok(!steps.has(step.id), "Duplicate teaching step " + step.id);
    steps.add(step.id);
    assert.ok(step.body.length <= 2);
    assert.ok(step.sourceIds.length > 0);
    for (const id of step.sourceIds) assert.ok(sourceIds.has(id), "Missing step source " + id);
  }
  for (const question of [...topic.steps.flatMap(step => step.check ? [step.check] : []), ...topic.assessment]) {
    assert.ok(!questions.has(question.id), "Duplicate question " + question.id);
    questions.set(question.id, question);
    assert.ok(topic.steps.some(step => step.id === question.revisitStepId));
    for (const id of question.sourceIds) assert.ok(sourceIds.has(id), "Missing answer source " + id);
  }
}

// Independently specified responses and plausible misconceptions. No fixture reads
// correct/answer from the authored question before submitting its expectation.
const fixtures: { id: string; accepted: Answer; misconception: Answer }[] = [
  { id: "theory-child-phys-match", accepted: { airway: "swelling", surface: "heat", age: "reference" }, misconception: { airway: "heat", surface: "swelling", age: "reference" } },
  { id: "theory-child-age-context", accepted: "context", misconception: "adult" },
  { id: "theory-child-airway-chain", accepted: ["swelling", "space", "work"], misconception: ["space", "swelling", "work"] },
  { id: "theory-child-heat-multi", accepted: ["evaporation", "contact"], misconception: ["contact", "blanket"] },
  { id: "theory-child-quiet-change", accepted: "fatigue", misconception: "better" },
  { id: "theory-child-observation-classify", accepted: { wet: "reported", recession: "observed", baseline: "reported" }, misconception: { wet: "observed", recession: "observed", baseline: "reported" } },
  { id: "theory-child-pressure-choice", accepted: "concern", misconception: "excluded" },
  { id: "theory-child-baseline-multi", accepted: ["normal", "change"], misconception: ["normal", "leading"] },
  { id: "theory-child-fever-response", accepted: "clinical", misconception: "response" },
  { id: "theory-child-young-fever", accepted: "risk", misconception: "diagnosis" },
  { id: "theory-child-fever-findings", accepted: ["rash", "context"], misconception: ["rash", "absence"] },
  { id: "theory-child-fever-match", accepted: { wet: "fluid", recession: "breathing", contact: "awareness" }, misconception: { wet: "breathing", recession: "fluid", contact: "awareness" } },
  { id: "theory-child-seizure-clock", accepted: 6, misconception: 3 },
  { id: "theory-child-seizure-differential", accepted: "broad", misconception: "always" },
  { id: "theory-child-seizure-record-multi", accepted: ["timing", "medicine"], misconception: ["arrival", "medicine"] },
  { id: "theory-child-seizure-match", accepted: { low: "metabolic", focal: "focality", breath: "abc" }, misconception: { low: "focality", focal: "metabolic", breath: "abc" } },
  { id: "theory-child-fluid-percent", accepted: parseNumber("5,0"), misconception: 0.4 },
  { id: "theory-child-fluid-data", accepted: ["intake", "output"], misconception: ["intake", "one"] },
  { id: "theory-child-fluid-bile", accepted: "broaden", misconception: "same" },
  { id: "theory-child-fluid-certainty", accepted: { combo: "supported", exact: "unsupported", plan: "supported" }, misconception: { combo: "supported", exact: "supported", plan: "supported" } },
  { id: "theory-child-resp-match", accepted: { bark: "croup", infant: "bronchiolitis", sudden: "foreign" }, misconception: { bark: "bronchiolitis", infant: "croup", sudden: "foreign" } },
  { id: "theory-child-resp-fatigue", accepted: "failure", misconception: "rest" },
  { id: "theory-child-resp-red-flags", accepted: ["drool", "sudden"], misconception: ["drool", "bark"] },
  { id: "theory-child-resp-classify", accepted: { contact: "improvement", quiet: "danger", apnoea: "danger" }, misconception: { contact: "improvement", quiet: "improvement", apnoea: "danger" } },
];
for (const fixture of fixtures) {
  const question = questions.get(fixture.id);
  assert.ok(question, "Missing scenario " + fixture.id);
  assert.equal(answerReady(question, fixture.accepted), true);
  assert.equal(assessAnswer(question, fixture.accepted).correct, true, fixture.id + " rejected established response");
  assert.equal(assessAnswer(question, fixture.misconception).correct, false, fixture.id + " accepted misconception");
}
assert.deepEqual(fixtures.map(fixture => fixture.id).sort(), [...questions.values()].filter(question => question.kind !== "oral").map(question => question.id).sort());
assert.equal(answerReady(questions.get("theory-child-observation-classify")!, { wet: "reported" }), false);
assert.equal(answerReady(questions.get("theory-child-phys-match")!, { airway: "swelling", surface: "swelling", age: "reference" }), false);
for (const question of questions.values()) {
  if (question.kind !== "oral") continue;
  assert.equal(assessAnswer(question, "covered").selfAssessed, true);
  assert.equal(assessAnswer(question, "practice").correct, false);
}
assert.equal(paediatricsSubject.topics.find(topic => topic.id === "child-respiratory")?.level, "Behandler");
console.log(`Paediatric fixtures passed: ${topicIds.size} topics, ${steps.size} steps, ${questions.size} questions; ${fixtures.length} independent factual/decision scenarios.`);
