import assert from "node:assert/strict";
import type { Answer } from "../src/features/patientCases/caseEngine";
import { answerReady, assessAnswer } from "../src/features/theory/learning/assessment";
import { learningTopics } from "../src/features/theory/learning/catalogue";
import { infusionTopic } from "../src/features/theory/learning/infusionFluids";
import { pharmacologySubject } from "../src/features/theory/learning/pharmacologyContent";
import { accumulationPeaks, mechanisms, type MechanismFrame } from "../src/features/theory/learning/mechanismModels";

import { assessmentScene, scenes } from "../src/features/theory/learning/visuals/catalogue";

// Coverage check: every pharmacology topic features an actual rendered mechanism.
const referenced = new Set<string>();
for (const topic of pharmacologySubject.topics) {
  for (const q of topic.assessment) assert.ok(q.kind === "anatomy" || assessmentScene(q.id), q.id);
  for (const step of topic.steps) {
    const scene = scenes[step.id];
    if (step.check || step.scenario || step.model || step.trace || step.diagram?.mechanism) continue;
    assert.ok(step.illustration?.focus?.length || scene?.pins?.length || scene?.focus?.length, step.id);
  }
  const visual = topic.steps.filter(step => step.diagram?.mechanism);
  assert.ok(visual.length, topic.id + " has no interactive mechanism");
  for (const step of visual) {
    const id = step.diagram!.mechanism!;
    assert.ok(Object.hasOwn(mechanisms, id), step.id);
    assert.ok(step.sourceIds.every(source => topic.sources.some(s => s.id === source)), step.id);
    referenced.add(id);
  }
}
assert.deepEqual([...referenced].sort(), Object.keys(mechanisms).sort());
for (const [id, model] of Object.entries(mechanisms)) {
  assert.ok(model.title && model.task && model.note, id);
  assert.ok(model.frames.length >= 2 && model.frames.length <= 3, id);
  assert.equal(new Set(model.frames.map(f => f.label)).size, model.frames.length, id);
  for (const frame of model.frames as readonly MechanismFrame[]) {
    assert.ok(frame.label && frame.takeaway && frame.description, id);
    if (frame.visual.kind === "art") {
      assert.ok(frame.visual.id && frame.visual.caption, id);
      assert.ok(frame.visual.focus?.label, frame.visual.id);
      const {x,y,radius} = frame.visual.focus;
      assert.ok(x>=0 && x<=100 && y>=0 && y<=100 && radius>0 && radius<=50, id);
    } else assert.equal(id, "accumulation");
  }
  assert.ok(model.frames.some((f, index) => index > 0 && JSON.stringify(f.visual) !== JSON.stringify(model.frames[0].visual)), id + " missing a visual change");
}
// Exact source mapping guards against confusing an illustrative analogue with the named drug.
assert.equal(mechanisms.metoprolol.frames[1].visual.id, "pdb-beta1-antagonist");
assert.match(mechanisms.metoprolol.frames[1].visual.sourceNote, /carazolol, ikke metoprolol/);
assert.match(mechanisms.metoprolol.frames[1].visual.caption, /anden betablokker, ikke metoprolol/);
assert.match(mechanisms.atropine.frames[1].visual.caption, /M₁.*M₂/);
assert.match(mechanisms["cns-targets"].frames[1].visual.caption, /diazepam.*ikke midazolam/);
assert.equal(mechanisms.sglt2.frames[1].visual.id, "pdb-sglt2");
assert.match(mechanisms.sglt2.frames[1].visual.caption, /Nyrens glukosetransportør/);
assert.match(mechanisms.sglt2.frames[1].visual.sourceNote, /empagliflozin/);
assert.equal(mechanisms["factor-xa"].frames[1].visual.id, "pdb-apixaban");
assert.equal(mechanisms.sert.frames[1].visual.id, "pdb-sertraline");
assert.equal(mechanisms.glp1.frames[0].visual.id, "pdb-semaglutide");
assert.deepEqual(accumulationPeaks(4), [1,1.5,1.75,1.875]);

// Keep independent cases for the formative check and all assessment formats.
const answers: Record<string, [Answer, Answer]> = {
  "theory-pharm-fluid-response": ["ongoing", "stopped"],
  "theory-pharm-fluid-pair": [
    { saline: "chloride", ringer: "balanced", space: "outside" },
    { saline: "balanced", ringer: "chloride", space: "outside" },
  ],
  "theory-pharm-fluid-volume": [240 * (15 / 60), 240],
  "theory-pharm-fluid-watch": [["sat", "effort"], ["sat", "bp"]],
  "theory-pharm-fluid-oral": ["covered", "practice"],
};
assert.ok(pharmacologySubject.topics.includes(infusionTopic));
assert.equal(infusionTopic.level, "Behandler");
const questions = [...infusionTopic.steps.flatMap(step => step.check ?? []), ...infusionTopic.assessment];
assert.deepEqual(questions.map(q => q.id).sort(), Object.keys(answers).sort());
for (const question of questions) {
  const [yes, no] = answers[question.id];
  assert.equal(answerReady(question, null), false, question.id);
  assert.equal(assessAnswer(question, yes).correct, true, question.id);
  const retry = assessAnswer(question, no);
  assert.equal(retry.correct, false, question.id);
  assert.equal(retry.selfAssessed, question.kind === "oral", question.id);
  assert.ok(infusionTopic.steps.some(step => step.id === retry.revisitStepId && !step.check), question.id);
}
assert.ok(learningTopics.every(topic => topic.steps.some(step => step.illustration || step.diagram || step.model || step.scenario || step.trace) || topic.assessment.some(q => q.kind === "anatomy")));
console.log(`Visual coverage: ${pharmacologySubject.topics.length} pharmacology topics, ${referenced.size} source-backed explorers (one mathematical graph); source mapping and curve tests passed.`);
