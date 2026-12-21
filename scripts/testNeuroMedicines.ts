import assert from "node:assert/strict";
import type { Answer } from "../src/features/patientCases/caseEngine";
import { answerReady, assessAnswer } from "../src/features/theory/learning/assessment";
import { neuroAssessment, neuroClinical, neuroModels, neuroTopics } from "../src/features/theory/learning/neuroMedicines";

assert.deepEqual(neuroTopics.map(t => t.id), ["pharm-benzodiazepines", "pharm-ondansetron"]);
for (const topic of neuroTopics) {
  assert.equal(topic.level, "Elev");
  assert.equal(topic.review.status, "independent-review-required");
  assert.equal(topic.steps.filter(s => s.check).length, 1);
  assert.equal(topic.assessment.length, 4);
  const sourceIds = new Set(topic.sources.map(source => source.id));
  for (const item of [...topic.steps, ...topic.steps.flatMap(step => step.check ?? []), ...topic.assessment]) {
    assert.ok(item.sourceIds.length && item.sourceIds.every(id => sourceIds.has(id)), item.id);
  }
  for (const step of topic.steps) {
    if (step.illustration) assert.ok(step.illustration.focus?.length, step.id);
    else if (!step.trace && !step.diagram && !step.check) assert.ok(neuroClinical[step.id]?.pins?.length, step.id);
    if (step.check) assert.ok(neuroClinical[step.id], step.id);
  }
  for (const q of topic.assessment) {
    if (q.kind !== "anatomy") assert.ok(neuroAssessment[q.id], q.id);
  }
  const oral = topic.assessment.filter(q => q.kind === "oral");
  assert.equal(oral.length, 1);
  assert.equal(oral[0].points.length, 3);
  assert.ok(assessAnswer(oral[0], "covered").selfAssessed);
  assert.ok(assessAnswer(oral[0], "covered").correct);
  assert.ok(!assessAnswer(oral[0], "practice").correct);
}
assert.equal(neuroTopics[1].steps.find(s => s.id === "pharm-onda-qt")?.trace, "sinus-components");
assert.deepEqual(neuroTopics.flatMap(t => t.steps.flatMap(s => s.diagram?.mechanism ?? [])), Object.keys(neuroModels));
assert.deepEqual(Object.values(neuroModels).flatMap(m => m.frames.map(f => f.visual.id)),
  ["pharm-synapse", "neuro-brain", "gi-digestive", "neuro-brain-sagittal"]);
for (const model of Object.values(neuroModels)) {
  for (const frame of model.frames) assert.ok(frame.visual.focus.label && frame.visual.focus.radius > 0);
}

const fixtures: [string, Answer, Answer][] = [
  ["bzd-match", { cheek: "buccal", rectum: "rectal", opioid: "resp" }, { cheek: "rectal", rectum: "buccal", opioid: "resp" }],
  ["bzd-signal", "enhance", "release"],
  ["bzd-centre", "brainstem", "cerebellum"],
  ["bzd-response", ["rate", "depth"], ["rate", "sat"]],
  ["onda-pulse", "risk", "proof"],
  ["onda-target", "block", "activate"],
  ["onda-risks", ["k", "qt"], ["food", "qt"]],
  ["onda-match", { apo: "avoid", qrs: "begin", t: "end" }, { apo: "avoid", qrs: "end", t: "begin" }],
];
const graded = neuroTopics.flatMap(t => [...t.steps.flatMap(s => s.check ?? []), ...t.assessment]).filter(q => q.kind !== "oral");
assert.deepEqual(graded.map(q => q.id).sort(), fixtures.map(([id]) => "theory-pharm-" + id).sort());
for (const [id, expected, misconception] of fixtures) {
  const q = graded.find(item => item.id === "theory-pharm-" + id)!;
  assert.ok(answerReady(q, expected) && answerReady(q, misconception), id);
  assert.equal(assessAnswer(q, expected).correct, true, id);
  assert.equal(assessAnswer(q, misconception).correct, false, id);
}
console.log("Benzodiazepines and ondansetron: 8 scored answer pairs, 2 oral rubrics, labelled diagrams and QT teaching trace passed.");
