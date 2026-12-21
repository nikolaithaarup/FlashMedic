import assert from "node:assert/strict";
import type { Answer } from "../src/features/patientCases/caseEngine";
import { airwayAssessment, airwayClinical, airwayModels, airwayTopics } from "../src/features/theory/learning/airwayMedicines";
import { answerReady, assessAnswer } from "../src/features/theory/learning/assessment";

assert.deepEqual(airwayTopics.map(t => t.id), ["pharm-adrenaline", "pharm-inhalers", "pharm-methylprednisolone"]);
assert.deepEqual(airwayTopics.flatMap(t => t.steps.flatMap(s => s.diagram?.mechanism ?? [])), Object.keys(airwayModels));
for (const topic of airwayTopics) {
  assert.equal(topic.level, "Elev");
  assert.equal(topic.review.status, "independent-review-required");
  assert.equal(topic.steps.filter(s => s.check).length, 1);
  assert.equal(topic.assessment.length, 4);
  for (const step of topic.steps) {
    if (step.illustration) assert.ok(step.illustration.focus?.length, step.id);
    else if (!step.diagram?.mechanism && !step.check) assert.ok(airwayClinical[step.id]?.pins?.length, step.id);
    if (step.check) assert.ok(airwayClinical[step.id], step.id);
    for (const id of step.sourceIds) assert.ok(topic.sources.some(source => source.id === id), step.id);
  }
  for (const q of topic.assessment) {
    if (q.kind !== "anatomy") {
      const scene = airwayAssessment[q.id];
      assert.ok(scene && !scene.pins && !scene.focus, q.id);
    }
    assert.ok(q.sourceIds.length && q.sourceIds.every(id => topic.sources.some(source => source.id === id)), q.id);
  }
  const oral = topic.assessment.filter(q => q.kind === "oral");
  assert.equal(oral.length, 1);
  assert.equal(oral[0].points.length, 3);
  assert.ok(assessAnswer(oral[0], "covered").selfAssessed);
  assert.ok(assessAnswer(oral[0], "covered").correct && !assessAnswer(oral[0], "practice").correct);
}
for (const model of Object.values(airwayModels)) {
  for (const frame of model.frames) assert.ok(frame.visual.focus.label && frame.visual.focus.radius > 0);
}
assert.deepEqual(airwayModels["adrenaline-abc"].frames.map(f => f.visual.id), ["resp-airways", "resp-alveoli", "heart-conduction"]);
assert.deepEqual(airwayModels["steroid-cell"].frames.map(f => f.visual.focus.label), ["Membran", "Cytoplasma", "Cellekerne"]);

const fixtures: [string, Answer, Answer][] = [
  ["epi-first", "im", "sal"],
  ["epi-receptors", { alpha: "narrow", heart: "rate", air: "relax" }, { alpha: "relax", heart: "rate", air: "narrow" }],
  ["epi-voice", "larynx", "tongue"],
  ["epi-reassess", ["pressure", "voice"], ["skin", "voice"]],
  ["inhaler-groups", { sal: "saba", form: "laba", ipra: "sama", salm: "laba" }, { sal: "saba", form: "saba", ipra: "sama", salm: "laba" }],
  ["inhaler-plan", "rapid", "short"],
  ["inhaler-pair", { bude: "infl", sal: "beta", ipra: "mus" }, { bude: "infl", sal: "mus", ipra: "beta" }],
  ["inhaler-observe", ["speech", "work"], ["pulse", "work"]],
  ["steroid-chain", ["enter", "bind", "gene"], ["bind", "enter", "gene"]],
  ["steroid-name", "methyl", "pred"],
  ["steroid-danger", "air", "wait"],
  ["steroid-glucose", ["resist", "more"], ["sensitive", "more"]],
];
const graded = airwayTopics.flatMap(t => [...t.steps.flatMap(s => s.check ?? []), ...t.assessment]).filter(q => q.kind !== "oral");
assert.deepEqual(graded.map(q => q.id).sort(), fixtures.map(([id]) => "theory-pharm-" + id).sort());
for (const [id, expected, misconception] of fixtures) {
  const q = graded.find(item => item.id === "theory-pharm-" + id)!;
  assert.ok(answerReady(q, expected) && answerReady(q, misconception), id);
  assert.equal(assessAnswer(q, expected).correct, true, id);
  assert.equal(assessAnswer(q, misconception).correct, false, id);
}
console.log("Airway medicines: 3 lessons, 8 focused mechanism frames, 12 graded answer pairs and 3 oral rubrics verified.");
