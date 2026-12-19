import assert from "node:assert/strict";
import { diagramAt, heartPointAt } from "../src/features/theory/narration/content";
import { nextLessonTextMode } from "../src/features/theory/narration/presentation";
import { presentedTime, reviewedNarrationEdit, sourceTime } from "../src/features/theory/narration/reviewedPlayback";

assert.equal(nextLessonTextMode("full"), "points");
assert.equal(nextLessonTextMode("points"), "visual");
assert.equal(nextLessonTextMode("visual"), "full");
assert.equal(heartPointAt(22.12, "atria"), "");
assert.match(heartPointAt(22.13, "atria"), /forkamre/);
assert.equal(diagramAt(22.12, true), "sinus");
assert.equal(diagramAt(22.13, true), "atria");
assert.equal(diagramAt(22.13), "sinus", "The separately reviewed standalone diagram is unchanged.");
assert.match(heartPointAt(82.57, "contraction"), /mekaniske/);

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
