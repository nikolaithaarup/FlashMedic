import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { learningTopics } from "../src/features/theory/learning/catalogue";
import { focusImage, imageBox, imageFrame, placePins, wholeImage } from "../src/features/theory/learning/imageViewport";
import { bloodSmear, bloodSmearView } from "../src/features/theory/learning/visualPracticeCells";
import { type VisualTask, type AnatomyLibrary, visualSets, visualTasks, hasVisualPractice, insideArea, result, connect, type Response } from "../src/features/theory/learning/visualPractice";

const load = createRequire(resolve("package.json"));
const files = [".png", ".jpg"];
const original = files.map(ext => load.extensions[ext]);
let library: AnatomyLibrary;
try {
  for (const ext of files) load.extensions[ext] = (module, filename) => { module.exports = filename; };
  library = load("./src/features/theory/learning/illustrations.ts").illustrations;
  // The shim resolves Metro's numeric asset ID to the actual local filename.
  const photo = readFileSync(String(bloodSmear.image));
  assert.equal(createHash("sha256").update(photo).digest("hex"),
    "7524523e7300f8fa2221541d66ae0c16da8245c58e80062e23db8f649c709111",
    "A different micrograph requires new landmark and source verification");
} finally {
  files.forEach((ext, i) => original[i] ? load.extensions[ext] = original[i] : delete load.extensions[ext]);
}

const topicIds = new Set(learningTopics.map(t => t.id));
const used = new Set<string>();
const formats = new Set<string>();
let freeTaps = 0;
// Fixed points were selected on the source images, independently of the
// answer areas. Keep both neighbouring anatomy and edge cases in the suite.
type Sample = readonly [number, number];
const examples: Record<string, { good: Sample[]; bad: Sample[] }> = {
  "skin-servier/dermis": { good: [[29, 48], [67, 65]], bad: [[36, 70], [89, 73], [25, 21]] },
  "heart-internal/ra": { good: [[24, 55], [18, 63]], bad: [[37, 61], [18, 35], [30, 71]] },
  "heart-internal/la": { good: [[68, 42], [79, 48]], bad: [[50.8, 40.55], [89, 45], [59, 52]] },
  "heart-internal/aorta": { good: [[34, 29], [55, 11]], bad: [[50.8, 40.55], [54, 25], [59, 41]] },
  "resp-airways/tongue": { good: [[22, 43], [39, 57]], bad: [[17, 50], [19, 52], [50, 45]] },
  "resp-lungs/right-lung": { good: [[40, 56], [32, 75]], bad: [[48, 69], [21, 71], [69, 64]] },
  "resp-lungs/left-lung": { good: [[59, 55], [72, 76]], bad: [[56, 70], [76, 80], [42, 66]] },
  "neuro-brain/cerebrum": { good: [[18, 46], [66, 52]], bad: [[31, 70], [43, 82], [1, 21]] },
  "neuro-brain/cerebellum": { good: [[25, 69], [39, 72]], bad: [[27, 65], [23, 73], [42, 80]] },
  "endocrine-thyroid/thyroid": { good: [[56, 72], [44, 80]], bad: [[50, 56], [50, 80], [36, 70]] },
  "endocrine-pancreas/pancreas": { good: [[30, 48], [79, 36]], bad: [[85, 23], [31, 62], [44, 65]] },
  "endocrine-islet/islet": { good: [[36, 47], [54, 60]], bad: [[19, 42], [55, 31], [69, 49]] },
  "gi-liver/liver": { good: [[12, 31], [63, 23]], bad: [[21, 50.5], [18, 58], [42, 66]] },
  "gi-liver/gallbladder": { good: [[19, 60], [31, 59]], bad: [[25, 48], [30, 67], [41, 65]] },
  "obstetric-uterus/cavity": { good: [[44, 20], [51, 35]], bad: [[41, 32], [59, 26], [50, 55]] },
  "obstetric-fetus/placenta": { good: [[24, 16], [36, 15]], bad: [[43, 18], [39, 19], [49, 24]] },
  "obstetric-fetus/head": { good: [[45, 54], [56, 65]], bad: [[45, 40], [36, 57], [62, 70]] },
};
const testedAreas = new Set<string>();
const byImage = new Map<string, VisualTask[]>();

let functionMatches = 0;
let variedSets = 0;
const all = Object.keys(visualSets);
assert.ok(all.length >= 80);
for (const topic of all) {
  assert.ok(topicIds.has(topic), topic + " missing from theory");
  assert.ok(hasVisualPractice(topic));
  const tasks = visualTasks(topic, library, () => .15);
  if (new Set(tasks.map(t => t.image.id)).size > 1) variedSets++;
  assert.deepEqual(tasks.map(t => t.kind), ["pin", "name", "match"]);
  for (const task of tasks) {
    const { image, regions, target, options, area } = task;
    const label = topic + " / " + task.kind + " / " + image.id;
    assert.ok(!image.assessmentUse, label);
    used.add(image.id);
    formats.add([task.kind, image.id, task.kind === "match" ? !!task.roles : target.id,
      regions.map(r => r.id).sort().join(",")].join("/"));
    assert.equal(new Set(options.map(o => o.label)).size, 3, label);
    assert.deepEqual(new Set(options), new Set(regions));
    assert.ok(regions.every(r => r.description && r.detail), label);
    assert.equal(result(task, {}), null);
    const wrong = options.find(o => o.id !== target.id)!;
    if (task.kind === "match") {
      if (task.roles) {
        functionMatches++;
        const roles = regions.map(r => task.roles![r.id]);
        assert.ok(roles.every(Boolean), label);
        assert.equal(new Set(roles).size, 3, label);
      }
      let response: Response = {};
      let active = regions[0].id;
      for (let i = 0; i < regions.length; i++) {
        const next = connect(task, response, active, regions[(i + 1) % 3].id);
        response = next;
        active = next.active;
      }
      assert.equal(result(task, response), false);
      response = connect(task, response, regions[0].id, regions[0].id);
      assert.equal(result(task, response), null, "Reusing a choice releases its old letter");
      for (const r of regions) response = connect(task, response, r.id, r.id);
      assert.equal(result(task, response), true);
    } else {
      assert.equal(result(task, { choice: target.id }), true);
      assert.equal(result(task, { choice: wrong.id }), false);
      assert.equal(result(task, { choice: "?" }), null);
    }
    if (area) {
      freeTaps++;
      const key = image.id + "/" + target.id;
      if (!testedAreas.has(key)) {
        const fixture = examples[key];
        assert.ok(fixture, "Missing independent tap tests for " + key);
        for (const [x, y] of fixture.good) assert.equal(result(task, { point: { x, y } }), true, key + " should accept " + [x, y]);
        for (const [x, y] of fixture.bad) assert.equal(result(task, { point: { x, y } }), false, key + " should reject " + [x, y]);
        testedAreas.add(key);
        const adjacent = byImage.get(image.id) ?? [];
        adjacent.push(task);
        byImage.set(image.id, adjacent);
      }
      assert.ok(area.every(v => v.every(p => p >= 0 && p <= 100)), label);
      assert.equal(result(task, { point: target }), true, label);
      assert.equal(result(task, { point: { x: 0, y: 0 } }), false, label);
      for (const r of regions) assert.equal(insideArea(r, area), r === target, label + "/" + r.id);
    }
    const visible = task.kind === "name" ? [target] : regions;
    for (const [width, height] of [[255, 190], [290, 200], [340, 220], [367, 320], [525, 240]]) {
      const box = imageBox(image, width, height);
      const crop = image.id === bloodSmear.id ? bloodSmearView : focusImage(box, visible, 2.2);
      for (const view of [wholeImage, crop]) {
        const frame = imageFrame(box, view);
        const pins = placePins(box, frame, visible);
        assert.equal(pins.length, visible.length, label);
        // Place a learner's pin exactly where the A badge would ordinarily
        // land, then verify both remain visible while reviewing feedback.
        if (area) {
          const tap = placePins(box, frame, [target])[0].button;
          const [correction] = placePins(box, frame, [target], [tap]);
          assert.ok(Math.hypot(tap.x - correction.button.x, tap.y - correction.button.y) >= 29, label);
        }
        for (const { button, index } of pins) {
          assert.ok(button.x >= 22 && button.y >= 22 && button.x <= width - 22 && button.y <= box.height - 22, label);
          for (const other of pins) if (index !== other.index) {
            assert.ok(Math.abs(other.button.x - button.x) >= 44 || Math.abs(other.button.y - button.y) >= 44, label);
          }
        }
      }
    }
  }
}
assert.equal(hasVisualPractice("toString"), false);
assert.deepEqual(visualTasks("unknown", library), []);
assert.deepEqual(testedAreas, new Set(Object.keys(examples)));
assert.equal(visualTasks("blood", library)[0].image.id, bloodSmear.id);
assert.equal(visualTasks("blood", library)[0].area, undefined);
for (const tasks of byImage.values()) {
  if (tasks.length < 2) continue;
  const { width, height, id } = tasks[0].image;
  for (let row = 0; row < height; row++) for (let col = 0; col < width; col++) {
    const point = { x: (col + .5) * 100 / width, y: (row + .5) * 100 / height };
    let hits = 0;
    for (const task of tasks) if (insideArea(point, task.area!)) hits++;
    if (hits > 1) assert.fail("Ambiguous pixel in " + id + " at " + [point.x, point.y]);
  }
}
const first = all[0];
assert.notDeepEqual(visualTasks(first, library, () => .1)[0].regions, visualTasks(first, library, () => .95)[0].regions);
console.log(all.length + " topics, " + all.length * 3 + " visual tasks, " + used.size + " figures, " + testedAreas.size + " free pin targets, " + functionMatches + " function matches, " + freeTaps + " tap exercises, " + formats.size + " distinct variants, " + variedSets + " sets with multiple figures.");
