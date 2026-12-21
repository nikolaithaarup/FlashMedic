import assert from "node:assert/strict";
import { learningTopics } from "../src/features/theory/learning/catalogue";
import { mechanisms } from "../src/features/theory/learning/mechanismModels";
import { scenes } from "../src/features/theory/learning/visuals/catalogue";
import { batchLessonIds } from "../src/features/theory/narration/batchPreview";
import { drugLessons } from "../src/features/drugCalc/guidedDrug";
import { gasLessons } from "../src/features/bloodGasTraining/guidedGas";
import { ekgRhythmExamples } from "../src/features/ekgTraining/ekgRhythmExamples";
import { ekg, manuscripts, modules, pendingTheory, registered } from "./manuscripts/catalogue";
import { speak } from "./manuscripts/pronunciation";

assert.equal(registered.size, batchLessonIds.length);
assert.deepEqual([...registered, ...pendingTheory.map(t => t.id)].sort(), learningTopics.map(t => t.id).sort());
assert.equal(registered.has("cardiac-cycle"), true);
assert.equal(new Set(manuscripts.map(m => m.id)).size, manuscripts.length);
for (const lesson of manuscripts) {
  const cues = lesson.steps.concat(lesson.assessment);
  assert.equal(new Set(cues.map(c => c.stepId)).size, cues.length, lesson.id);
  for (const { stepId, parts, stop } of cues) {
    assert.match(stepId, /^[a-z0-9-]+$/);
    assert.ok(parts.length, stepId);
    for (const part of parts) {
      assert.match(part.text, /[a-zæøå]/i, stepId);
      assert.doesNotMatch(part.text, /[×÷/αβ₀-₉µμ⁺⁻]|gram[æøå]|liter[æøå]|\b(?:undefined|null)\b/i, stepId);
      if (stop === "question") assert.deepEqual(part.regions, [], stepId);
    }
  }
}

for (const script of pendingTheory) {
  const topic = learningTopics.find(t => t.id === script.id)!;
  assert.deepEqual(script.steps.map(c => c.stepId), topic.steps.map(s => s.id));
  assert.deepEqual(script.assessment.map(c => c.questionId), topic.assessment.map(q => q.id));
  topic.assessment.forEach((q, i) => assert.deepEqual(script.assessment[i].parts, [{ text: speak(q.prompt), regions: [] }]));
  topic.steps.forEach((step, i) => {
    const cue = script.steps[i];
    assert.equal(cue.stop, step.check ? "question" : step.scenario ? "scenario" : undefined);
    if (step.check) assert.equal(cue.parts.at(-1)?.text, speak(step.check.prompt), step.id);
    const scene = scenes[step.id];
    const valid = new Set([...(step.illustration?.focus ?? []),
      ...(scene?.pins ?? scene?.focus ?? []).map((_, index) => String(index)),
      ...(step.diagram?.items ?? []).map((_, index) => "item:" + index)]);
    const model = step.diagram?.mechanism;
    if (!model) for (const part of cue.parts) for (const marker of part.regions)
      assert.ok(valid.has(marker), step.id + " unknown marker " + marker);
    if (model) assert.deepEqual(cue.parts.flatMap(p => p.regions), mechanisms[model].frames.map((_, j) => "frame:" + j));
  });
}
assert.deepEqual(modules.map(m => m.steps.map(c => [c.stepId, !!c.stop])),
  [...gasLessons, ...drugLessons].map(m => m.steps.map(s => [s.id, !!s.check])));
for (const lesson of drugLessons) for (const step of lesson.steps.filter(s => s.example))
  assert.ok(modules.find(m => m.id === lesson.id)!.steps.find(c => c.stepId === step.id)!.parts.at(-1)!.text.length > 100, step.id);
assert.equal(ekg.length, ekgRhythmExamples.length + 1);
for (const rhythm of ekg.slice(1)) assert.deepEqual(rhythm.steps.map(c => c.stepId),
  ["intro", "rate", "regularity", "p", "pr", "qrs", "rhythm", "clinical", "outro"]);
assert.equal(speak("Læs og gå. Lægen må gerne gøre det."), "Læs og gå. Lægen må gerne gøre det.");
assert.equal(speak("Søg hjælp. Læg mærke til, hvad der sker."), "Søg hjælp. Læg mærke til, hvad der sker.");
assert.equal(speak("1 g i 2 L"), "1 gram i 2 liter.");
assert.equal(speak("350 µg og 0,2 mg/kg"), "350 mikrogram og 0,2 milligram per kilo.");
assert.equal(speak("β₂, AT₁ og 5-HT₃"), "Beta to, A T et og fem H T tre.");
console.log(registered.size, "registered theory tracks,", pendingTheory.length, "pending theory scripts,", modules.length, "guided module scripts,", ekg.length, "separate ECG walkthroughs.");
