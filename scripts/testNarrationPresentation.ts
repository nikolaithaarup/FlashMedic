import assert from "node:assert/strict";
import { diagramAt, heartPointsAt } from "../src/features/theory/narration/content";
import { nextLessonTextMode } from "../src/features/theory/narration/presentation";
import { presentedTime, reviewedNarrationEdit, sourceTime } from "../src/features/theory/narration/reviewedPlayback";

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

import pointData from "../src/features/theory/narration/teachingPoints.json";
import { reviewedPointsAt } from "../src/features/theory/narration/reviewedPoints";

const skin = pointData["skin-layers"];
const first = { stepId: "skin-layers-tissues", start: 13.85, regions: [] };
const second = { stepId: "skin-layers-epidermis", start: 36.25, regions: ["epidermis"] };
const timeline = { sha256: skin.sha256, duration: 127.85, cues: [first, second] };
assert.equal(reviewedPointsAt("skin-layers", timeline, first, 16.8).length, 0);
assert.deepEqual(reviewedPointsAt("skin-layers", timeline, first, 18), ["Epitel danner overfladen."]);
assert.equal(reviewedPointsAt("skin-layers", timeline, first, 22).length, 3);
assert.equal(reviewedPointsAt("skin-layers", timeline, second, 36.25).length, 1, "New step starts its own list.");
assert.equal(reviewedPointsAt("skin-layers", timeline, second, 54).length, 5);
assert.equal(reviewedPointsAt("skin-layers", { ...timeline, sha256: "f".repeat(64) }, first, 26).length, 0);
assert.deepEqual(heartPointsAt(27, "atria"), ["Impulsen breder sig gennem begge forkamre.", "Forkamrene trækker sig sammen."]);
for (const track of Object.values(pointData)) {
  assert.match(track.sha256, /^[0-9a-f]{64}$/);
  for (const rows of Object.values(track.steps)) {
    assert(rows.length >= 2 && rows.length <= 5);
    assert.equal(new Set(rows.map(([,text]) => text)).size, rows.length);
    assert(rows.every(([start, text], i) => typeof start === "number" && start >= 0
      && typeof text === "string" && text.trim() && (i === 0 || start >= (rows[i - 1][0] as number))));
  }
}
