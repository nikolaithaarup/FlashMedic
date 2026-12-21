import assert from "node:assert/strict";
import type { Answer } from "../src/features/patientCases/caseEngine";
import { answerReady, assessAnswer } from "../src/features/theory/learning/assessment";
import {
  metabolicAssessment, metabolicClinical, metabolicModels, metabolicTopics as topics,
} from "../src/features/theory/learning/metabolicMedicines";

assert.deepEqual(topics.map(t => t.id), ["pharm-glucose-glucagon", "pharm-thiamin"]);
for (const topic of topics) {
  assert.equal(topic.level, "Elev");
  assert.equal(topic.review.status, "independent-review-required");
  assert.equal(topic.steps.filter(s => s.check).length, 1);
  assert.equal(topic.assessment.length, 4);
  const oral = topic.assessment.filter(q => q.kind === "oral");
  assert.equal(oral.length, 1);
  const [rubric] = oral;
  assert.equal(rubric.points.length, 3);
  for (const answer of ["covered", "practice"]) {
    const result = assessAnswer(rubric, answer);
    assert.ok(result.selfAssessed);
    assert.equal(result.correct, answer === "covered");
  }
  for (const step of topic.steps) {
    if (step.check || step.diagram) continue;
    const scene = metabolicClinical[step.id];
    assert.ok(step.illustration?.focus?.length || scene?.focus?.length || scene?.pins?.length, step.id);
  }
  for (const q of topic.assessment) {
    if (q.kind !== "anatomy") assert.ok(metabolicAssessment[q.id]?.art, q.id);
  }
}
for (const model of Object.values(metabolicModels)) {
  for (const frame of model.frames) assert.ok(frame.visual.focus.label, frame.label);
}

const fixtures: [string, Answer, Answer][] = [
  ["glucose-fast", "fast", "gut"],
  ["glucose-organ", "liver", "small-intestine"],
  ["glucose-swelling", "stop", "slow"],
  ["glucose-vomit", ["airway", "recheck"], ["juice", "recheck"]],
  ["thiamin-triad", "possible", "exclude"],
  ["thiamin-risk", ["alcohol", "vomiting"], ["meal", "vomiting"]],
  ["thiamin-match", { vitamin: "cofactor", sugar: "fuel", hormone: "signal" }, { vitamin: "fuel", sugar: "cofactor", hormone: "signal" }],
  ["thiamin-route", "absorption", "reaction"],
];
const questions = topics.flatMap(t => [...t.steps.flatMap(s => s.check ?? []), ...t.assessment]);
const graded = questions.filter(q => q.kind !== "oral");
assert.deepEqual(graded.map(q => q.id).sort(), fixtures.map(([id]) => "theory-pharm-" + id).sort());
for (const [id, expected, misconception] of fixtures) {
  const q = graded.find(item => item.id === "theory-pharm-" + id)!;
  assert.ok(answerReady(q, expected) && answerReady(q, misconception), id);
  assert.equal(assessAnswer(q, expected).correct, true, id);
  assert.equal(assessAnswer(q, misconception).correct, false, id);
}
console.log("Glucose, glucagon and thiamin: two oral rubrics, eight answer pairs and teaching markers verified.");
