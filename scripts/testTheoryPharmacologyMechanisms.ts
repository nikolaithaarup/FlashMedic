import assert from "node:assert/strict";
import { learningTopics } from "../src/features/theory/learning/catalogue";
import { pharmacologySubject } from "../src/features/theory/learning/pharmacologyContent";
import { accumulationPeaks, mechanismCanvas, mechanisms, type Shape } from "../src/features/theory/learning/mechanismModels";

// Coverage check: every pharmacology topic features an actual rendered mechanism.
const referenced = new Set<string>();
for (const topic of pharmacologySubject.topics) {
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
  for (const frame of model.frames) {
    assert.ok(frame.label && frame.takeaway && frame.description, id);
    assert.equal(new Set(frame.shapes.map(s => s.id)).size, frame.shapes.length, id + " duplicate shape");
    for (const s of frame.shapes) {
      assert.ok([s.x, s.y, s.w, s.h].every(Number.isFinite));
      assert.ok(s.w > 0 && s.h > 0);
      assert.ok(s.x+s.w/2 >= 0 && s.x+s.w/2 <= mechanismCanvas.width && s.y+s.h/2 >= 0 && s.y+s.h/2 <= mechanismCanvas.height, id + " " + s.id + " centre outside canvas");
      assert.ok(s.kind !== "text" || s.text, id);
    }
  }
  assert.ok(model.frames.some((f, index) => index > 0 && JSON.stringify(f.shapes) !== JSON.stringify(model.frames[0].shapes)), id + " missing a visual change");
}

// Independent mechanism expectations, rather than trusting the authored answers.
const get = (shapes: readonly Shape[], id: string) => {
  const result = shapes.find(s => s.id === id);
  assert.ok(result, id);
  return result;
};
for (const name of ["agonism", "metoprolol", "atropine"] as const) {
  const [normal, inhibited] = mechanisms[name].frames;
  assert.ok(get(normal.shapes, "ligand").x > get(inhibited.shapes, "ligand").x);
  assert.equal(get(inhibited.shapes, "drug").opacity, 1);
  assert.ok(inhibited.shapes.some(s => s.id === "no-signal-a"));
}
for (const name of ["loop", "sglt2", "sert"] as const) {
  const [normal, inhibited] = mechanisms[name].frames;
  const left = (shapes: readonly Shape[]) => shapes.filter(s => s.id.startsWith("particle-") && s.x < 156).length;
  assert.ok(left(inhibited.shapes) > left(normal.shapes), name);
  assert.ok(left(inhibited.shapes) < 5, "Symbolic transport is not complete blockade");
}
const [narrow, relaxed, lowerInflammation] = mechanisms.airway.frames;
assert.ok(get(narrow.shapes, "lumen").w < get(relaxed.shapes,"lumen").w);
assert.equal(get(narrow.shapes,"mucosa").w-get(narrow.shapes,"lumen").w, get(relaxed.shapes,"mucosa").w-get(relaxed.shapes,"lumen").w);
assert.ok(get(lowerInflammation.shapes,"lumen").w > get(relaxed.shapes,"lumen").w);
assert.deepEqual(accumulationPeaks(4), [1,1.5,1.75,1.875]);
const [breakdown, protection] = mechanisms.tranexamic.frames;
assert.ok(get(breakdown.shapes,"fibrin-a-0").w < get(protection.shapes,"fibrin-a-0").w);
const [high, lower] = mechanisms.glp1.frames;
assert.equal(get(high.shapes, "ligand").x, get(lower.shapes, "ligand").x, "Receptor agonist stays bound in both glucose states");
assert.notEqual(get(high.shapes, "signal-1").fill, get(lower.shapes, "signal-1").fill);
const [normal, low] = mechanisms.clearance.frames;
assert.ok(get(normal.shapes, "substance-0").y > get(low.shapes, "substance-0").y);
assert.ok(learningTopics.every(topic => topic.steps.some(step => step.illustration || step.diagram || step.model || step.scenario || step.trace) || topic.assessment.some(q => q.kind === "anatomy")));
console.log(`Visual coverage: ${pharmacologySubject.topics.length} pharmacology topics, ${referenced.size} original interactive mechanisms; independent diagram invariants passed.`);
