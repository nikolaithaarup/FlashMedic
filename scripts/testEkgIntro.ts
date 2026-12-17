import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { ekgIntroSteps, ekgIntroSources } from "../src/features/ekgTraining/ekgIntroContent";

assert.equal(ekgIntroSteps.length, 11);
assert.equal(new Set(ekgIntroSteps.map(s => s.id)).size, ekgIntroSteps.length);
const expected: Record<string, string> = {
  grid: "160 ms", rate: "80/min", regularity: "Med næsten ens afstand",
  "p-wave": "P-takker og deres relation mangler i vurderingen",
  pr: "Sinusrytme kan forekomme med 1.-grads AV-blok",
  qrs: "100 ms · smalt", normal: "Sinusrytme",
  clinical: "Rytmens oprindelse er vurderet; patienten kræver stadig klinisk vurdering",
};
for (const step of ekgIntroSteps) {
  assert.ok(step.body && step.visual);
  if (!step.check) { assert.ok(!(step.id in expected)); continue; }
  assert.equal(step.check.options.filter(o => o.correct).length, 1);
  assert.equal(step.check.options.find(o => o.correct)?.label, expected[step.id]);
  assert.ok(step.check.options.every(o => o.feedback));
}
assert.equal(ekgIntroSteps.filter(s => s.check).length, Object.keys(expected).length);
assert.equal(4 * 1000 / 25, 160);
assert.equal(8 * 60 / 6, 80);
assert.equal(2.5 * 1000 / 25, 100);
assert.ok(ekgIntroSources.every(s => new URL(s.url).protocol === "https:"));
const assets: Record<string, string> = {
  "sinus-12-lead.jpg": "6a56d14a43afc4efd2332cf587c50a33d550ebd0eeaa0bec8c8ce37acf90ed9d",
  "sinus-detail.png": "c4bfc7a921c6544d69f8466d6cbea304455eede2934b1343dec2d525b9082b95",
  "sinus-lead-II.jpg": "b313be6231f3c99eae7691344ec19012d56f0561167b2f5e6f22e566e2c6f65c",
  "sinus-six-seconds.png": "e4085429400a0d3e852b19e00a02eae3f4a6c19110ada56fc48a9e989c906489",
};
const doc = readFileSync("docs/EKG_INTRODUCTION.md", "utf8");
for (const [file, hash] of Object.entries(assets)) {
  assert.equal(createHash("sha256").update(readFileSync("assets/ekg/intro/" + file)).digest("hex"), hash);
  assert.ok(doc.includes(file));
}
console.log("EKG introduction: 11 steps, 8 reviewed answer fixtures, 4 licensed local derivatives.");
