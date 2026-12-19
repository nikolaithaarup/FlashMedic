import assert from "node:assert/strict";
import { diagramAt, heartPointsAt } from "../src/features/theory/narration/content";
import { nextLessonTextMode } from "../src/features/theory/narration/presentation";
import { presentedTime, reviewedNarrationEdit, sourceTime } from "../src/features/theory/narration/reviewedPlayback";
import { renalFirstQuestion, reviewedQuestionPrompt, validQuestionPrompt } from "../src/features/theory/narration/reviewedQuestionPrompts";
import extraQuestionClips from "../src/features/theory/narration/reviewedQuestionExtraClips.json";

import pointData from "../src/features/theory/narration/teachingPoints.json";
import { hasReviewedPoints, reviewedPointsAt } from "../src/features/theory/narration/reviewedPoints";

assert.equal(nextLessonTextMode("full"), "points");
assert.equal(nextLessonTextMode("points"), "visual");
assert.equal(nextLessonTextMode("visual"), "full");
assert.deepEqual(heartPointsAt(22.12, "atria"), []);
assert.match(heartPointsAt(22.13, "atria")[0], /forkamre/);
assert.equal(diagramAt(22.12, true), "sinus");
assert.equal(diagramAt(22.13, true), "atria");
assert.equal(diagramAt(22.13), "sinus", "The separately reviewed standalone diagram is unchanged.");
assert.match(heartPointsAt(82.57, "contraction").at(-1)!, /mekaniske/);

const live = "15df71abe12877b5650c9081f05808a4ec5ae5bfe1fb5d413ad9d3deda6f5952";
const edit = reviewedNarrationEdit("blood-flow", live, 117.895)!;
assert.equal(edit.end, 108.47);
assert.equal(reviewedNarrationEdit("blood-flow", "f".repeat(64), 117.895), undefined);
assert.equal(reviewedNarrationEdit("blood-flow", live, 100), undefined);
for (const [from, to] of edit.skips) {
  assert(Math.abs(presentedTime(from, edit) - presentedTime(to, edit)) < 1e-8);
  assert(Math.abs(sourceTime(presentedTime(from, edit), edit) - to) < 1e-8);
}
for (const time of [0, 15, 40, 62, 92, 104, edit.end])
  assert(Math.abs(sourceTime(presentedTime(time, edit), edit) - time) < 1e-8);
console.log("Presentation modes, guided heart timing, and version-bound quiz/heading edits passed.");

const skin = pointData["skin-layers"];
const first = { stepId: "skin-layers-tissues", start: 13.85, regions: [] };
const second = { stepId: "skin-layers-epidermis", start: 36.25, regions: ["epidermis"] };
const timeline = { sha256: skin.sha256, duration: 127.85, cues: [first, second] };
assert.equal(hasReviewedPoints("skin-layers", timeline, first), true, "Title-only is valid before the first timed point.");
assert.equal(reviewedPointsAt("skin-layers", timeline, first, 16.8).length, 0);
assert.equal(hasReviewedPoints("skin-layers", timeline, { ...first, stepId: "unknown-step" }), false);
assert.equal(hasReviewedPoints("skin-layers", { ...timeline, sha256: "f".repeat(64) }, first), false, "Replacement audio requires new timings.");
assert.deepEqual(reviewedPointsAt("skin-layers", timeline, first, 18), ["Epitel danner overfladen."]);
assert.equal(reviewedPointsAt("skin-layers", timeline, first, 22).length, 3);
assert.equal(reviewedPointsAt("skin-layers", timeline, second, 36.25).length, 1, "New step starts its own list.");
assert.equal(reviewedPointsAt("skin-layers", timeline, second, 54).length, 5);
assert.equal(reviewedPointsAt("skin-layers", { ...timeline, sha256: "f".repeat(64) }, first, 26).length, 0);
assert.deepEqual(heartPointsAt(27, "atria"), ["Impulsen breder sig gennem begge forkamre.", "Forkamrene trækker sig sammen."]);
// These brief interactive steps have exactly one spoken takeaway. Do not
// repeat or invent a second bullet to meet the normal two-to-five range.
const singlePointSteps = new Set(["tox-opioid-model", "assessment-reasoning-behaviour"]);
for (const track of Object.values(pointData)) {
  assert.match(track.sha256, /^[0-9a-f]{64}$/);
  for (const [stepId, rows] of Object.entries(track.steps)) {
    assert(rows.length >= (singlePointSteps.has(stepId) ? 1 : 2) && rows.length <= 5);
    assert.equal(new Set(rows.map(([,text]) => text)).size, rows.length);
    assert(rows.every(([start, text], i) => typeof start === "number" && start >= 0
      && typeof text === "string" && text.trim() && (i === 0 || start >= (rows[i - 1][0] as number))));
  }
}


const questionClip = reviewedQuestionPrompt("renal-urine-formation", "theory-renal-glomerulus-location", renalFirstQuestion)!;
assert.equal(reviewedNarrationEdit("renal-urine-formation", questionClip.sha256, 120.03)?.end, questionClip.from);
assert.equal(questionClip.to, 113.60, "Do not play into the next utterance, which names the answer.");
assert.equal(reviewedQuestionPrompt("renal-urine-formation", "theory-renal-tubule-order", renalFirstQuestion), undefined);
assert.equal(reviewedQuestionPrompt("renal-urine-formation", "theory-renal-glomerulus-location", "Changed text"), undefined);
assert.equal(validQuestionPrompt(questionClip, questionClip.sha256, 120.03, 120.03), true);
assert.equal(validQuestionPrompt(questionClip, "f".repeat(64), 120.03, 120.03), false);
assert.equal(validQuestionPrompt(questionClip, questionClip.sha256, 117, 120.03), false);
assert.equal(validQuestionPrompt({ ...questionClip, to: 200 }, questionClip.sha256, 120.03, 120.03), false);
for (const [topicId, questions] of Object.entries(extraQuestionClips)) {
  for (const [questionId, candidate] of Object.entries(questions)) {
    assert.equal(reviewedQuestionPrompt(topicId, questionId, candidate.text), candidate);
    const lessonCut = reviewedNarrationEdit(topicId, candidate.sha256, candidate.to + 1);
    assert.ok(lessonCut && lessonCut.end <= candidate.from, "Question audio must not play over teaching.");
  }
}
