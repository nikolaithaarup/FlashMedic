import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { learningTopics } from "../src/features/theory/learning/catalogue";
import type { MedicalIllustration } from "../src/features/theory/learning/illustrations";
import type { IllustrationId } from "../src/features/theory/learning/types";
import { CONDUCTION_TARGETS } from "../src/features/theory/narration/conductionDiagramModel";
import {
  focusImage, imageBox, imageFrame, markerSize, maxZoom, panImage, placePins, wholeImage,
} from "../src/features/theory/learning/imageViewport";

// Resolve the actual Metro image imports, without introducing a second copy
// of the asset metadata or requiring a renderer in this geometry test.
const load = createRequire(resolve("package.json"));
const { ".png": png, ".jpg": jpg } = load.extensions;
let art: Record<IllustrationId, MedicalIllustration>;
try {
  load.extensions[".png"] = load.extensions[".jpg"] = (module, filename) => { module.exports = filename; };
  art = load("./src/features/theory/learning/illustrations.ts").illustrations;
} finally {
  if (png) load.extensions[".png"] = png;
  else delete load.extensions[".png"];
  if (jpg) load.extensions[".jpg"] = jpg;
  else delete load.extensions[".jpg"];
}

const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-6, a + " ≠ " + b);
const square = imageBox({ width: 100, height: 100 }, 200, 200);
assert.deepEqual(imageFrame(square, wholeImage), { left: 0, top: 0, width: 200, height: 200 });
assert.deepEqual(focusImage(square, []), wholeImage);
const center = { x: 0, y: 0 };
const enlarged = { center, zoom: 2 };
assert.deepEqual(focusImage(square, [center], 1), wholeImage);
assert.equal(focusImage(square, [center], 99).zoom, maxZoom);
assert.equal(imageFrame(square, { center, zoom: 0 }).width, 200);
assert.equal(imageFrame(square, { center, zoom: 99 }).width, 200 * maxZoom);
assert.deepEqual(imageFrame(square, panImage(square, enlarged, .25, .5)),
  { left: -50, top: -100, width: 400, height: 400 });
const corner = panImage(square, enlarged, 1, 1);
const cropped = imageFrame(square, corner);
assert.deepEqual(cropped, { left: -200, top: -200, width: 400, height: 400 });
assert.deepEqual(imageFrame(square, panImage(square, corner, -.25, -.25)),
  { left: -150, top: -150, width: 400, height: 400 });
assert.deepEqual(placePins(square, cropped, [{ x: 5, y: 5 }, { x: 75, y: 80 }]).map(p => [p.index, p.anchor]),
  [[1, { x: 100, y: 120 }]], "Panning a letter off-screen must not relabel the remaining letters.");
assert.ok(markerSize >= 44);

// The SA and AV nodes are less than one touch target apart on compact
// phones. Verify that every original number can still be selected.
for (const width of [130, 195, 250, 375]) {
  const box = imageBox(art["heart-conduction"], width, 460);
  const pins = placePins(box, imageFrame(box, wholeImage), CONDUCTION_TARGETS);
  assert.equal(pins.length, CONDUCTION_TARGETS.length);
  for (const { index, button } of pins) for (const other of pins.slice(index + 1)) {
    assert.ok(Math.max(Math.abs(button.x - other.button.x), Math.abs(button.y - other.button.y)) >= markerSize,
      "Conduction diagram controls overlap at " + width);
  }
}

let lessons = 0, questions = 0, layouts = 0;
function verify(id: IllustrationId, focus?: readonly string[]) {
  const asset = art[id];
  const regions = focus?.length ? focus.map(key => {
    const region = asset.regions.find(r => r.id === key);
    assert.ok(region, id + " has no region " + key);
    return region;
  }) : asset.regions;
  const half = markerSize / 2;
  for (const [width, height] of [[220, 120], [244, 155], [316, 200], [480, 350], [600, 500]]) {
    const box = imageBox(asset, width, height);
    for (const view of [wholeImage, focusImage(box, regions)]) {
      const context = id + " at " + width + "×" + height + ", zoom " + view.zoom;
      const frame = imageFrame(box, view);
      near(frame.width / frame.height, asset.width / asset.height);
      if (view === wholeImage) {
        near(frame.top, 0);
        near(frame.left * 2 + frame.width, width);
        assert.ok(frame.width <= width + 1e-6 && frame.height <= height + 1e-6, context);
      }
      const pins = placePins(box, frame, regions);
      assert.deepEqual(pins.map(p => p.index), regions.map((_, i) => i), "Missing marker on " + context);
      for (const { index, button, anchor } of pins) {
        near((anchor.x - frame.left) * 100 / frame.width, regions[index].x);
        near((anchor.y - frame.top) * 100 / frame.height, regions[index].y);
        assert.ok(button.x >= half && button.x <= width - half, context);
        assert.ok(button.y >= half && button.y <= box.height - half, context);
        for (const other of pins) {
          assert.ok(Math.hypot(button.x - other.anchor.x, button.y - other.anchor.y) >= 20, "Covered tip on " + context);
          if (other.index !== index) assert.ok(
            Math.max(Math.abs(button.x - other.button.x), Math.abs(button.y - other.button.y)) >= markerSize,
            "Overlapping controls on " + context);
        }
      }
      layouts++;
    }
    // A single spoken cue must never be clipped even near an outer edge.
    for (const point of regions) {
      const view = focusImage(box, [point]);
      const pins = placePins(box, imageFrame(box, view), regions);
      assert.ok(pins.some(pin => regions[pin.index] === point), "Missing cue on " + id + " " + point.id);
    }
  }
}

for (const topic of learningTopics) {
  for (const step of topic.steps) if (step.illustration) {
    verify(step.illustration.id, step.illustration.focus);
    lessons++;
  }
  for (const q of [...topic.assessment, ...topic.steps.flatMap(step => step.check ? [step.check] : [])]) {
    if (q.kind === "anatomy") {
      verify(q.illustration, q.regions);
      questions++;
    }
  }
}
assert.ok(lessons > 0 && questions > 0);
console.log("Image viewport OK for %d lessons, %d anatomy questions, %d layouts.", lessons, questions, layouts);
