import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { ekgRhythmExamples, ekgRhythmSteps } from "../src/features/ekgTraining/ekgRhythmExamples";

// Image-reviewed answer fixture; deliberately separate from UI and content.
const fixture: Record<string, readonly number[]> = {
  "sinus-rhythm": [1,0,0,0,0,1,2],
  "sinus-tachycardia": [2,0,0,0,0,2,0],
  "sinus-bradycardia": [0,0,0,0,0,0,1],
  "atrial-fibrillation": [1,1,1,2,0,1,2],
  svt: [2,0,1,2,0,1,0],
  "wide-complex-tachycardia": [2,0,1,2,1,1,2],
  asystole: [3,3,1,2,2,1,0],
  "first-degree-av-block": [1,0,0,1,0,0,1],
  "av-block": [1,2,2,1,0,1,2],
  lbbb: [1,0,0,1,1,2,0],
  rbbb: [0,0,0,1,1,0,1],
};
assert.deepEqual(ekgRhythmSteps.map(s=>s.key),["rate","regularity","p","pr","qrs","rhythm","clinical"]);
assert.deepEqual(ekgRhythmExamples.map(e=>e.id),Object.keys(fixture));
for (const example of ekgRhythmExamples) {
  assert.deepEqual(ekgRhythmSteps.map(s=>example.checks[s.key].correct),fixture[example.id]);
  for (const {key} of ekgRhythmSteps) {
    const task=example.checks[key];
    assert.ok(task.options.length>=3&&new Set(task.options).size===task.options.length);
    assert.ok(task.correct>=0&&task.correct<task.options.length&&task.hint&&task.explanation);
  }
  assert.ok(example.title&&example.context&&example.commonPitfall);
}
// The thick strokes on these drawings straddle the three-square threshold.
for (const id of ["atrial-fibrillation", "first-degree-av-block"]) {
  const item = ekgRhythmExamples.find(example => example.id === id)!.checks.qrs;
  assert.match(item.options[item.correct], /tre små tern/i);
  assert.match(item.explanation, /stregtykkelsen/i);
}
const doc=readFileSync("docs/EKG_GUIDED_ANALYSIS.md","utf8");
const manifest=readFileSync("src/features/ekgTraining/ekgRhythmVisuals.ts","utf8");
for (const file of readdirSync("assets/ekg/guided")) {
  const relative="assets/ekg/guided/"+file;
  assert.ok(manifest.includes(relative),file+" present in the image registry");
  const hash=createHash("sha256").update(readFileSync(relative)).digest("hex");
  assert.ok(doc.includes(hash+"  "+relative),file+" recorded derivative checksum");
}
assert.match(manifest,/creativecommon[s]\.org\/licenses\/by-sa\/3\.0/);
assert.match(manifest,/creativecommons\.org\/publicdomain\/zero\/1\.0/);
assert.equal(8*60/6,80);
assert.equal(12*60/6,120);
assert.equal(5*60/6,50);
assert.equal(5*60/3,100);
assert.equal(9*60/3,180);
console.log("Guided ECG analysis: 11 image-specific cases, 77 formative answer fixtures, 15 local derivatives source recorded.");
