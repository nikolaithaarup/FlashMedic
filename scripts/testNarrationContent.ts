import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ownerMap, diagramAt, speaking, heartNarrationSource, heartNarrationStages, NARRATION_AUDIO_LABEL, NARRATION_SCRIPT_VERSION } from "../src/features/theory/narration/content";
import { learningPath, parseLearningRoute } from "../src/features/theory/learning/catalogue";

const expectedOrder = ["overview", "sinus", "atria", "av", "his", "branches", "purkinje", "contraction"];
assert.deepEqual(heartNarrationStages.map(stage => stage.id), expectedOrder);
assert.equal(heartNarrationSource, undefined, "No implicit remote audio");
assert.equal(ownerMap.alignment, "verified-against-audio");
assert.equal(ownerMap.scriptVersion, NARRATION_SCRIPT_VERSION);
assert.equal(NARRATION_AUDIO_LABEL, "Indtalt af Nikolai.");
const transcript = heartNarrationStages.map(stage => stage.transcript).join(" ");
assert.equal(ownerMap.cues.map(phrase => phrase.text).join(" "), transcript, "Caption phrases and full transcript must have the same exact words");
assert.equal(transcript.split(/\s+/).length, 139);
const document = readFileSync("docs/THEORY_NARRATED_HEART_SCRIPT.md", "utf8");
for (const stage of heartNarrationStages) {
  assert.ok(stage.takeaway.length < 95, "Keep one concise silent takeaway");
  assert.ok(document.includes(stage.takeaway));
}
for (const { text: phrase } of ownerMap.cues) assert.ok(document.includes(phrase), "Separately supplied script must match displayed transcript");
assert.match(heartNarrationStages.find(stage => stage.id === "av")!.transcript, /ledningen kortvarigt langsommere/);
assert.match(heartNarrationStages.find(stage => stage.id === "contraction")!.transcript, /Først aktiveres muskelcellerne elektrisk\. Derefter trækker de sig sammen/);
const route = { view: "narrated", subject: "heart" } as const;
assert.equal(learningPath(route), "/#/theory?pilot=heart-impulse");
assert.deepEqual(parseLearningRoute(learningPath(route).slice(1)), route);
assert.deepEqual(parseLearningRoute("#/theory?pilot=unknown"), { view: "home" });
assert.equal(ownerMap.cues.length, 27);
assert.equal(ownerMap.cues.at(-1)?.end, 88.368);
assert.equal(speaking(1), false);
assert.equal(speaking(85), true);
assert.equal(speaking(86), false);
const starts = [0, 18.02, 24.12, 31.24, 48.73, 53.29, 59.37, 77.6];
starts.forEach((start, index) => {
  assert.equal(diagramAt(start), expectedOrder[index]);
  if (index) assert.equal(diagramAt(start - .01), expectedOrder[index - 1]);
});
assert.equal(diagramAt(80), "purkinje");
assert.equal(diagramAt(83), "contraction");
console.log("Owner narration, transcript, focus transitions and isolated route passed.");
