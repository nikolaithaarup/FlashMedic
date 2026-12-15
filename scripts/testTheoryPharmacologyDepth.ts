import assert from "node:assert/strict";
import { assessAnswer, answerReady } from "../src/features/theory/learning/assessment";
import { pharmacologySubject } from "../src/features/theory/learning/pharmacologyContent";
import { poisoningSubject } from "../src/features/theory/learning/poisoningContent";
import type { LearningQuestion } from "../src/features/theory/learning/types";
import type { Answer } from "../src/features/patientCases/caseEngine";

const depthIds = [
  "pharm-cardiac-targets", "pharm-fibrin-balance", "pharm-pain-sedation",
  "tox-alcohol-withdrawal", "tox-corrosive-aspiration",
];
const allTopics = [...pharmacologySubject.topics, ...poisoningSubject.topics];
const topics = allTopics.filter(topic => depthIds.includes(topic.id));
assert.deepEqual(topics.map(topic => topic.id), depthIds, "Every planned depth topic is present exactly once");
const questions = new Map<string, LearningQuestion>();

for (const topic of topics) {
  assert.equal(topic.level, "Elev", topic.id);
  assert.equal(topic.review.status, "independent-review-required");
  const steps = new Set(topic.steps.map(step => step.id));
  const sources = new Map(topic.sources.map(source => [source.id, source]));
  const newSources = topic.sources.filter(source => source.id.includes("-depth-"));
  assert.ok(newSources.length > 0, topic.id + " has specifically checked sources");
  for (const source of newSources) assert.equal(source.checked, "2026-12-15", source.id);
  for (const source of topic.sources) assert.ok(source.url.startsWith("https://"));
  for (const prerequisite of topic.prerequisites ?? []) assert.ok(allTopics.some(candidate => candidate.id === prerequisite), prerequisite);
  assert.ok(new Set(topic.steps.flatMap(step => step.illustration ? [step.illustration.id] : [])).size >= 2, topic.id + " uses distinct meaningful local visuals");
  for (const step of topic.steps) {
    assert.ok(step.body.length <= 2, step.id);
    assert.ok(step.sourceIds.length > 0, step.id);
    for (const sourceId of step.sourceIds) assert.ok(sources.has(sourceId), step.id + ": " + sourceId);
    if (step.diagram) assert.ok(step.diagram.items.length >= 2 && step.diagram.items.length <= 4, step.id);
  }
  for (const question of [...topic.steps.flatMap(step => step.check ? [step.check] : []), ...topic.assessment]) {
    assert.ok(!questions.has(question.id), "Duplicate question " + question.id);
    questions.set(question.id, question);
    assert.ok(steps.has(question.revisitStepId), question.id + " returns to its own explanation");
    assert.ok(question.sourceIds.length > 0);
    for (const sourceId of question.sourceIds) assert.ok(sources.has(sourceId), question.id + ": " + sourceId);
  }
}

// These expectations are written from the mechanisms and clinical limits, never
// obtained from a question's correct/answer fields. Each counterexample is a
// complete answer representing a distinct, plausible reasoning error.
const fixtures: { id: string; expected: Answer; misconception: Answer }[] = [
  // Muscarinic antagonism removes vagal inhibition; adenosine acts at the AV
  // node; amiodarone has multiple channel and adrenergic actions.
  { id: "theory-pharm-cardiac-target-match", expected: { atropine: "muscarinic", adenosine: "av", amiodarone: "channels" }, misconception: { atropine: "av", adenosine: "muscarinic", amiodarone: "channels" } },
  { id: "theory-pharm-cardiac-av-anatomy", expected: "av", misconception: "sa" },
  { id: "theory-pharm-cardiac-response", expected: ["perfusion", "other-drugs"], misconception: ["rate-alone", "other-drugs"] },
  { id: "theory-pharm-cardiac-adenosine-limit", expected: "mechanism", misconception: "atropine" },
  // Plasmin (from plasminogen) degrades fibrin. Antifibrinolysis reduces that
  // degradation without replacing circulating volume or erythrocytes.
  { id: "theory-pharm-fibrin-match", expected: { coagulation: "build", fibrinolysis: "breakdown", antifibrinolysis: "limit-breakdown" }, misconception: { coagulation: "build", fibrinolysis: "limit-breakdown", antifibrinolysis: "breakdown" } },
  { id: "theory-pharm-fibrinolysis-order", expected: ["precursor", "active", "split"], misconception: ["active", "precursor", "split"] },
  { id: "theory-pharm-fibrin-ongoing-loss", expected: "reassess", misconception: "stopped" },
  { id: "theory-pharm-fibrin-mechanism-multi", expected: ["preserve", "renal"], misconception: ["platelet", "renal"] },
  // Pain experience, response to contact and effective ventilation are separate
  // observations. Different receptor targets do not prevent additive CNS risk.
  { id: "theory-pharm-pain-target-match", expected: { fentanyl: "opioid", midazolam: "gaba", ketamine: "nmda" }, misconception: { fentanyl: "opioid", midazolam: "nmda", ketamine: "gaba" } },
  { id: "theory-pharm-pain-quiet", expected: "separate", misconception: "memory" },
  { id: "theory-pharm-pain-observation-classify", expected: { report: "pain", voice: "contact", shallow: "breathing" }, misconception: { report: "pain", voice: "pain", shallow: "breathing" } },
  { id: "theory-pharm-pain-combination", expected: ["additive", "ketamine-risk"], misconception: ["cancel", "ketamine-risk"] },
  // Alcohol withdrawal reflects neuroadaptation when intake falls. A positive
  // alcohol result neither excludes withdrawal nor explains every finding.
  { id: "theory-tox-alcohol-process-classify", expected: { breaths: "depression", reduction: "adaptation", fasting: "glucose" }, misconception: { breaths: "depression", reduction: "depression", fasting: "glucose" } },
  { id: "theory-tox-alcohol-positive", expected: "not-exclude", misconception: "zero-only" },
  { id: "theory-tox-alcohol-history", expected: ["change", "previous"], misconception: ["measurement", "previous"] },
  { id: "theory-tox-alcohol-withdrawal-order", expected: ["adapt", "reduce", "excess"], misconception: ["reduce", "adapt", "excess"] },
  // Normal visible mucosa does not exclude deeper contact injury. Aspiration
  // names the route; chemical pneumonitis names a possible lung consequence.
  { id: "theory-tox-chemical-findings-match", expected: { drool: "airway", cough: "aspiration", "normal-mouth": "hidden" }, misconception: { drool: "aspiration", cough: "airway", "normal-mouth": "hidden" } },
  { id: "theory-tox-chemical-normal-findings", expected: "continue", misconception: "exclude" },
  { id: "theory-tox-chemical-vomiting", expected: ["contact", "aspiration"], misconception: ["contact", "bacteria"] },
  { id: "theory-tox-chemical-aspiration-short", expected: "aspiration", misconception: "kemisk pneumonitis" },
];

assert.deepEqual(fixtures.map(item => item.id).sort(), [...questions.values()].filter(question => question.kind !== "oral").map(question => question.id).sort(), "Every scored depth question has a separate expected answer");
for (const fixture of fixtures) {
  const question = questions.get(fixture.id)!;
  assert.equal(answerReady(question, fixture.expected), true, fixture.id);
  assert.equal(answerReady(question, fixture.misconception), true, fixture.id + " counterexample must be a complete answer");
  assert.equal(assessAnswer(question, fixture.expected).correct, true, fixture.id);
  assert.equal(assessAnswer(question, fixture.misconception).correct, false, fixture.id + " accepted misconception");
}

assert.equal(answerReady(questions.get("theory-pharm-cardiac-target-match")!, { atropine: "muscarinic" }), false);
assert.equal(answerReady(questions.get("theory-pharm-pain-target-match")!, { fentanyl: "opioid", midazolam: "opioid", ketamine: "nmda" }), false, "Matching needs unique completed pairs");
assert.equal(answerReady(questions.get("theory-tox-alcohol-process-classify")!, { breaths: "depression", reduction: "adaptation" }), false);
for (const text of ["fejlsynkning", " Aspiration ", "FEJLSYNKNING"]) {
  assert.equal(assessAnswer(questions.get("theory-tox-chemical-aspiration-short")!, text).correct, true, text);
}
const oral = [...questions.values()].filter(question => question.kind === "oral");
assert.equal(oral.length, 5);
for (const question of oral) {
  assert.equal(assessAnswer(question, "covered").selfAssessed, true);
  assert.equal(assessAnswer(question, "practice").correct, false);
}
assert.ok(new Set([...questions.values()].map(question => question.kind)).size >= 7);
console.log(`Pharmacology depth passed: ${topics.length} Elev topics, ${topics.flatMap(topic => topic.steps).length} steps, ${fixtures.length} independent scored fixtures, ${oral.length} oral self-assessments; source dates, revision links and incomplete answers verified.`);
