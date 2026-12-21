import assert from "node:assert/strict";
import type { Answer } from "../src/features/patientCases/caseEngine";
import { answerReady, assessAnswer } from "../src/features/theory/learning/assessment";
import {
  painAssessment, painClinical, painModels, painTopics as topics,
} from "../src/features/theory/learning/painMedicines";

assert.deepEqual(topics.map(topic => topic.id), ["pharm-fentanyl-naloxone", "pharm-ketorolac-paracetamol"]);
for (const topic of topics) {
  assert.equal(topic.level, "Elev");
  assert.equal(topic.review.status, "independent-review-required");
  assert.equal(topic.steps.filter(s => s.check).length, 1);
  assert.equal(topic.assessment.length, 4);
  const sourceIds = new Set(topic.sources.map(source => source.id));
  for (const item of [...topic.steps, ...topic.steps.flatMap(step => step.check ?? []), ...topic.assessment]) {
    assert.ok(item.sourceIds.length && item.sourceIds.every(id => sourceIds.has(id)), item.id);
  }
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
    if (step.diagram?.mechanism) assert.ok(Object.hasOwn(painModels, step.diagram.mechanism));
    else if (step.check) assert.ok(painClinical[step.id]);
    else assert.ok(step.illustration?.focus?.length || painClinical[step.id]?.pins?.length, step.id);
  }
  for (const question of topic.assessment) {
    if (question.kind !== "anatomy") assert.ok(painAssessment[question.id]?.art, question.id);
  }
}
for (const model of Object.values(painModels)) {
  for (const frame of model.frames) assert.ok(frame.visual.focus.label, frame.label);
}

const fixtures: [string, Answer, Answer][] = [
  ["fentanyl-priority", "support", "wait"],
  ["fentanyl-centre", "brainstem", "cerebellum"],
  ["fentanyl-sequence", ["mu", "breath", "air", "co2"], ["mu", "co2", "breath", "air"]],
  ["fentanyl-mixed", "diazepam", "both"],
  ["ketorolac-groups", { tor: "nsaid", pam: "para", pan: "para", ibu: "nsaid" }, { tor: "nsaid", pam: "para", pan: "nsaid", ibu: "nsaid" }],
  ["ketorolac-bleed", ["mucosa", "clot"], ["mucosa", "fibrin"]],
  ["ketorolac-kidney", "flow", "liver"],
  ["ketorolac-organ", "liver", "stomach"],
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
console.log("Analgesics: two oral rubrics, eight answer pairs and teaching markers verified.");
