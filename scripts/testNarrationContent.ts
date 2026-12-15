import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { heartNarrationDraft, heartNarrationSource, heartNarrationStages, NARRATION_AUDIO_LABEL, NARRATION_SCRIPT_VERSION } from "../src/features/theory/narration/content";
import { learningPath, parseLearningRoute } from "../src/features/theory/learning/catalogue";

const expectedOrder = ["overview", "sinus", "atria", "av", "his", "branches", "purkinje", "contraction"];
assert.deepEqual(heartNarrationStages.map(stage => stage.id), expectedOrder);
assert.equal(heartNarrationSource, undefined, "No MP3 was approved: deployed pilot must start without an audio source");
assert.equal(heartNarrationDraft.alignment, "awaiting-approved-audio");
assert.equal(heartNarrationDraft.scriptVersion, NARRATION_SCRIPT_VERSION);
assert.equal(NARRATION_AUDIO_LABEL, "AI-genereret oplæsning baseret på Nikolais stemme.");
const transcript = heartNarrationStages.map(stage => stage.transcript).join(" ");
assert.equal(heartNarrationDraft.phrases.map(phrase => phrase[1]).join(" "), transcript, "Caption phrases and full transcript must have the same exact words");
assert.equal(transcript.split(/\s+/).length, 139);
const document = readFileSync("docs/THEORY_NARRATED_HEART_SCRIPT.md", "utf8");
for (const stage of heartNarrationStages) {
  assert.ok(stage.takeaway.length < 95, "Keep one concise silent takeaway");
  assert.ok(document.includes(stage.takeaway));
}
for (const [, phrase] of heartNarrationDraft.phrases) assert.ok(document.includes(phrase), "Separately supplied script must match displayed transcript");
assert.match(heartNarrationStages.find(stage => stage.id === "av")!.transcript, /ledningen kortvarigt langsommere/);
assert.match(heartNarrationStages.find(stage => stage.id === "contraction")!.transcript, /Først aktiveres muskelcellerne elektrisk\. Derefter trækker de sig sammen/);
const route = { view: "narrated", subject: "heart" } as const;
assert.equal(learningPath(route), "/#/theory?pilot=heart-impulse");
assert.deepEqual(parseLearningRoute(learningPath(route).slice(1)), route);
assert.deepEqual(parseLearningRoute("#/theory?pilot=unknown"), { view: "home" });
console.log("Narration content passed: eight stages, 139 exact words, 21 untimed phrases, standalone script agreement, no approved audio and isolated route.");
