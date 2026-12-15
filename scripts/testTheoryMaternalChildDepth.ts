import assert from "node:assert/strict";
import { assessAnswer, answerReady } from "../src/features/theory/learning/assessment";
import { paediatricsSubject } from "../src/features/theory/learning/paediatricsContent";
import { obstetricsSubject } from "../src/features/theory/learning/obstetricsContent";
import { parseNumber, type Answer } from "../src/features/patientCases/caseEngine";
import type { LearningQuestion } from "../src/features/theory/learning/types";

const expectedTopics = ["child-perfusion-shock", "child-arrest-physiology", "obs-preterm-membranes", "obs-venous-thrombosis"];
const topics = [...paediatricsSubject.topics, ...obstetricsSubject.topics].filter(topic => expectedTopics.includes(topic.id));
assert.deepEqual(topics.map(topic => topic.id), expectedTopics);
const questions = new Map<string, LearningQuestion>();
const stepIds = new Set<string>();
for (const topic of topics) {
  assert.equal(topic.level, "Elev");
  assert.equal(topic.review.status, "independent-review-required");
  assert.equal(topic.steps.length, 6);
  assert.equal(topic.assessment.length, 4);
  assert.equal(topic.assessment.filter(question => question.kind === "oral").length, 1);
  const sourceIds = new Set(topic.sources.map(source => source.id));
  for (const source of topic.sources) {
    assert.equal(source.checked, "2026-12-15", "Only newly checked sources belong in this depth batch");
    assert.ok(source.url.startsWith("https://"));
  }
  for (const step of topic.steps) {
    assert.ok(!stepIds.has(step.id), "Duplicate new step " + step.id);
    stepIds.add(step.id);
    assert.ok(step.body.length <= 2);
    assert.ok(step.body.join(" ").trim().split(/\s+/).length <= 60, "Long teaching step " + step.id);
    assert.ok(step.illustration || step.diagram || step.check, "Missing meaningful visual/interaction " + step.id);
    assert.ok(step.sourceIds.length > 0);
    for (const id of step.sourceIds) assert.ok(sourceIds.has(id), "Missing step source " + id);
    if (step.diagram) assert.ok(step.diagram.items.length >= 2 && step.diagram.items.length <= 4);
  }
  for (const question of [...topic.steps.flatMap(step => step.check ? [step.check] : []), ...topic.assessment]) {
    assert.ok(!questions.has(question.id), "Duplicate new question " + question.id);
    questions.set(question.id, question);
    assert.ok(topic.steps.some(step => step.id === question.revisitStepId));
    assert.ok(question.sourceIds.length > 0);
    for (const id of question.sourceIds) assert.ok(sourceIds.has(id), "Missing answer source " + id);
  }
}

// Responses are explicitly stated from the teaching concepts and source checks.
// These fixtures do not derive expected answers from question.correct/answer.
// They validate implementation and plausible misconceptions, not clinical approval.
const fixtures: { id: string; accepted: Answer; misconception: Answer }[] = [
  { id: "theory-child-shock-output", accepted: parseNumber("50,0"), misconception: 100 },
  { id: "theory-child-shock-pressure-mechanism", accepted: "resistance", misconception: "volume" },
  { id: "theory-child-shock-mechanism-match", accepted: { loss: "filling", dilation: "distribution", contraction: "pump" }, misconception: { loss: "distribution", dilation: "filling", contraction: "pump" } },
  { id: "theory-child-shock-reassessment", accepted: ["organs", "breathing"], misconception: ["organs", "rate"] },
  { id: "theory-child-arrest-spiral-order", accepted: ["hypoxia", "heart", "flow"], misconception: ["hypoxia", "flow", "heart"] },
  { id: "theory-child-arrest-brady-context", accepted: "failure", misconception: "relief" },
  { id: "theory-child-arrest-purpose-match", accepted: { ventilate: "air", compress: "flow", rhythm: "shock" }, misconception: { ventilate: "flow", compress: "air", rhythm: "shock" } },
  { id: "theory-child-arrest-ecg-limits", accepted: ["pea", "vf"], misconception: ["organised", "vf"] },
  { id: "theory-obs-preterm-no-contractions", accepted: "assess", misconception: "wait" },
  { id: "theory-obs-preterm-function-match", accepted: { fluid: "cushion", surfactant: "tension", stores: "heat" }, misconception: { fluid: "cushion", surfactant: "heat", stores: "tension" } },
  { id: "theory-obs-preterm-infection-signs", accepted: ["fever", "tender"], misconception: ["clear", "tender"] },
  { id: "theory-obs-preterm-surfactant-order", accepted: ["lack", "tension", "collapse"], misconception: ["tension", "lack", "collapse"] },
  { id: "theory-obs-vte-mechanism-match", accepted: { uterus: "stasis", clotting: "coagulation", injury: "damage" }, misconception: { uterus: "damage", clotting: "coagulation", injury: "stasis" } },
  { id: "theory-obs-vte-postpartum-case", accepted: "urgent", misconception: "certain" },
  { id: "theory-obs-vte-relevant-history", accepted: ["previous", "immobile"], misconception: ["previous", "normal-pressure"] },
  { id: "theory-obs-vte-certainty", accepted: { unilateral: "supported", bilateral: "unsupported", postpartum: "supported" }, misconception: { unilateral: "supported", bilateral: "supported", postpartum: "supported" } },
];
for (const fixture of fixtures) {
  const question = questions.get(fixture.id);
  assert.ok(question, "Missing new question " + fixture.id);
  assert.equal(answerReady(question, fixture.accepted), true);
  assert.equal(assessAnswer(question, fixture.accepted).correct, true, fixture.id + " rejected the reasoned response");
  assert.equal(assessAnswer(question, fixture.misconception).correct, false, fixture.id + " accepted the misconception");
}
assert.deepEqual(fixtures.map(fixture => fixture.id).sort(), [...questions.values()].filter(question => question.kind !== "oral").map(question => question.id).sort());

// Partly completed and reused pairs must remain unfinished, and selecting every
// option must not turn a two-answer clinical reasoning question into a pass.
const pairQuestion = questions.get("theory-child-arrest-purpose-match")!;
assert.equal(answerReady(pairQuestion, { ventilate: "air" }), false);
assert.equal(answerReady(pairQuestion, { ventilate: "air", compress: "air", rhythm: "shock" }), false);
assert.equal(answerReady(questions.get("theory-obs-preterm-surfactant-order")!, ["lack", "tension"]), false);
assert.equal(assessAnswer(questions.get("theory-obs-preterm-infection-signs")!, ["fever", "tender", "clear", "no-labour"]).correct, false);
for (const question of questions.values()) {
  if (question.kind !== "oral") continue;
  assert.equal(assessAnswer(question, "covered").selfAssessed, true);
  assert.equal(assessAnswer(question, "practice").correct, false);
}

// New Elev foundations do not promote the established practical depth topics.
assert.equal(paediatricsSubject.topics.find(topic => topic.id === "child-respiratory")?.level, "Behandler");
assert.equal(obstetricsSubject.topics.find(topic => topic.id === "obs-newborn")?.level, "Behandler");
assert.ok(topics.find(topic => topic.id === "obs-venous-thrombosis")?.prerequisites?.includes("cardiology-pulmonary-embolism"));
assert.equal(stepIds.size, 24);
assert.equal(questions.size, 20);
console.log(`Maternal/child depth passed: ${topics.length} Elev topics, ${stepIds.size} steps, ${questions.size} questions; ${fixtures.length} independent right/wrong fixtures and 4 oral reflections.`);
