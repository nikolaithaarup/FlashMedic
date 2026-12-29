import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { characters, clipText, originalQueueIds, queueReport, recordingQueue, segmentId } from "./manuscripts/queue";
import { learningTopics } from "../src/features/theory/learning/catalogue";
import { mechanisms } from "../src/features/theory/learning/mechanismModels";
import { scenes } from "../src/features/theory/learning/visuals/catalogue";
import mediaAudit from "../docs/theory-audio-audit.json";
import { reviewedQuestionPrompt, validQuestionPrompt } from "../src/features/theory/narration/reviewedQuestionPrompts";
import pointData from "../src/features/theory/narration/teachingPoints.json";
import { batchLessonIds } from "../src/features/theory/narration/batchPreview";
import { drugLessons } from "../src/features/drugCalc/guidedDrug";
import { gasLessons } from "../src/features/bloodGasTraining/guidedGas";
import { ekgRhythmExamples } from "../src/features/ekgTraining/ekgRhythmExamples";
import { ekg, manuscripts, modules, pendingTheory, registered } from "./manuscripts/catalogue";
import { speak } from "./manuscripts/pronunciation";
import { ekgReview } from "./manuscripts/ekgReview";
import { moduleReview } from "./manuscripts/moduleReview";
import { spokenSteps } from "./manuscripts/spoken";

// Even an offline content edit must not detach a verified question clip or timed step.
for (const [id, evidence] of Object.entries(mediaAudit)) {
  const topic = learningTopics.find(t => t.id === id);
  assert.ok(topic && registered.has(id) && evidence.durationSeconds > 0, id);
  for (const stepId of evidence.stepIds) assert.ok(topic.steps.some(s => s.id === stepId), stepId);
  for (const qid of evidence.questionIds) {
    const question = topic.assessment.find(q => q.id === qid);
    const clip = question && reviewedQuestionPrompt(id, qid, question.prompt);
    assert.ok(clip && validQuestionPrompt(clip, pointData[id as keyof typeof pointData].sha256,
      evidence.durationSeconds, evidence.durationSeconds), "Review audio before changing " + qid);
  }
}
assert.equal(originalQueueIds.size, 36);
assert.equal(registered.size, batchLessonIds.length);
assert.deepEqual(recordingQueue.map(m => m.id), [...pendingTheory, ...modules].map(m => m.id));
const segments = new Set<string>();
for (const lesson of recordingQueue) {
  assert.ok(!registered.has(lesson.id) && lesson.category !== "ekg", lesson.id);
  for (const cue of [...lesson.steps, ...lesson.assessment]) {
    const id = segmentId(lesson, cue);
    assert.ok(!segments.has(id), id);
    segments.add(id);
    assert.equal(clipText(cue), cue.parts.map(p => p.text).join("\n\n"));
    assert.equal(characters(cue), [...clipText(cue)].length);
    assert.ok(characters(cue) > 0);
  }
}
// The spoken-only overlay is reviewed clip by clip and cannot change the
// learner's visible title, question, stop or marker identity.
const baselineQueue = [...pendingTheory, ...modules];
assert.equal(recordingQueue.length, 37);
assert.equal(segments.size, 238);
for (const [li, lesson] of recordingQueue.entries()) {
  const baseline = baselineQueue[li];
  const baseCues = [...baseline.steps, ...baseline.assessment];
  const polishedCues = [...lesson.steps, ...lesson.assessment];
  assert.equal(polishedCues.length, baseCues.length, lesson.id);
  for (const [ci, cue] of polishedCues.entries()) {
    const { parts, ...metadata } = cue;
    const { parts: original, ...expectedMetadata } = baseCues[ci];
    assert.deepEqual(metadata, expectedMetadata, cue.stepId);
    assert.deepEqual(parts.flatMap(p => p.regions), original.flatMap(p => p.regions), cue.stepId);
    const indices = parts.map(p => p.sourcePartIndex!);
    assert.deepEqual(indices, [...new Set(indices)].sort((a,b) => a-b), cue.stepId);
    for (const part of parts) {
      assert.ok(part.sourcePartIndex !== undefined && original[part.sourcePartIndex], cue.stepId);
      assert.deepEqual(part.regions, original[part.sourcePartIndex].regions, cue.stepId);
      assert.doesNotMatch(part.text, /[×÷/αβ₀-₉µμ⁺⁻]|\b(?:CO|MV|SV|MAP|HR)\b|\d/, cue.stepId);
    }
    if (cue.stop === "question") {
      assert.equal(parts.at(-1)?.sourcePartIndex, original.length - 1, cue.stepId);
      assert.ok(parts.every(p => p.regions.length === 0), cue.stepId);
    }
  }
}
const spokenClip = (id: string) => clipText(recordingQueue.flatMap(m => [...m.steps, ...m.assessment]).find(c => c.stepId === id)!);
assert.match(spokenClip("gas-co2"), /kuldioxidens partialtryk/);
assert.match(spokenClip("pharm-nitrate-signal"), /fosfodiesterase type fem/);
assert.match(spokenClip("dose-example"), /tolv milligram med fire milligram per milliliter/);
assert.match(spokenClip("parkland-example"), /to tusind fire hundrede milliliter med de seks timer/);
assert.doesNotMatch(spokenClip("pharm-adr-check"), /Hvor ender signalet/);
assert.equal(readFileSync("docs/THEORY_NARRATION_QUEUE.md", "utf8").replace(/\r\n/g, "\n"), queueReport(),
  "Regenerate the reviewed queue with npm run manuscripts -- artifacts/queue --queue and copy Indtalingskoe.md.");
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
for (const lesson of drugLessons) for (const step of lesson.steps.filter(s => s.example)) {
  const example = modules.find(m => m.id === lesson.id)!.steps.find(c => c.stepId === step.id)!;
  assert.ok(example.parts.slice(1).map(p => p.text).join(" ").length > 100, step.id);
}
assert.equal(ekg.length, ekgRhythmExamples.length + 1);
for (const rhythm of ekg.slice(1)) assert.deepEqual(rhythm.steps.map(c => c.stepId),
  ["intro", "rate", "regularity", "p", "pr", "qrs", "rhythm", "clinical", "outro"]);
// No reviewed text may silently disappear when a step changes name or order.
for (const [id, text] of Object.entries({ ...spokenSteps, ...moduleReview, ...ekgReview })) {
  const cues = manuscripts.flatMap(m => m.steps.filter(s =>
    (m.category === "ekg" ? m.id + "/" + s.stepId : s.stepId) === id));
  assert.equal(cues.length, 1, id);
  const copy = cues[0].parts.map(p => p.text).join(" ");
  assert.ok(copy.includes(speak(text)), id + " missing reviewed copy");
}
for (const lesson of [...gasLessons, ...drugLessons]) for (const step of lesson.steps) {
  const cue = modules.find(m => m.id === lesson.id)!.steps.find(c => c.stepId === step.id)!;
  if (step.drug?.kind === "calculation")
    assert.deepEqual(cue.parts.map(p => p.regions), [["field:goal"], ["field:units"], ["field:math"], ["field:check"]], step.id);
  if (step.gas) for (const marker of cue.parts.flatMap(p => p.regions)) {
    const visible = step.gas.rows.slice(0, step.gas.reveal);
    assert.ok(!step.check && visible.some(r => "row:" + r.id === marker), step.id + " unavailable gas row");
  }
  if (step.check) assert.ok(cue.parts.every(p => p.regions.length === 0), step.id + " must not hint at the answer");
  if (step.check && step.check.prompt !== step.title)
    assert.equal(cue.parts.at(-1)?.text, speak(step.check.prompt), step.id);
}
const bradyCase = learningTopics.flatMap(t => t.steps).find(s => s.id === "pharm-ccb-case")!.scenario!;
const opening = bradyCase.nodes.find(n => n.id === bradyCase.startNodeId)!;
const briefing = pendingTheory.flatMap(t => t.steps).find(s => s.stepId === "pharm-ccb-case")!;
assert.equal(briefing.stop, "scenario");
for (const reading of opening.readings!) assert.ok(briefing.parts.at(-1)!.text.includes(reading.value.replace("/", " over ")));
const waves = ekg[0].steps.find(s => s.stepId === "waves")!;
assert.deepEqual(waves.parts.map(p => p.regions), [[], [], ["qrs"], []]);
assert.equal(speak("1. grads AV-blok"), "Førstegrads A V-blok.");
assert.equal(speak("2. grads AV-blok"), "Andengrads A V-blok.");
assert.equal(speak("3. grads AV-blok"), "Tredjegrads A V-blok.");
assert.equal(speak("0,10 mL og 0,01 mg"), "Nul komma et nul milliliter og nul komma nul et milligram.");
assert.equal(speak("pH 7,22 og 17,22"), "p H syv komma to to og 17 komma to to.");
assert.equal(speak("Læs og gå. Lægen må gerne gøre det."), "Læs og gå. Lægen må gerne gøre det.");
assert.equal(speak("Søg hjælp. Læg mærke til, hvad der sker."), "Søg hjælp. Læg mærke til, hvad der sker.");
assert.equal(speak("1 g i 2 L"), "1 gram i 2 liter.");
assert.equal(speak("350 µg og 0,2 mg/kg"), "350 mikrogram og nul komma to milligram per kilo.");
assert.equal(speak("β₂, AT₁ og 5-HT₃"), "Beta to, A T et og fem H T tre.");
console.log(registered.size, "registered theory tracks,", pendingTheory.length, "pending theory scripts,", modules.length, "guided module scripts,", ekg.length, "separate ECG walkthroughs.");
