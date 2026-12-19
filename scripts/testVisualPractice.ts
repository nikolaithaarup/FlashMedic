import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { learningTopics } from "../src/features/theory/learning/catalogue";
import { focusImage, imageBox, imageFrame, placePins, wholeImage } from "../src/features/theory/learning/imageViewport";
import { type AnatomyLibrary, visualSets, visualTasks, hasVisualPractice, insideArea, result, connect, type Response } from "../src/features/theory/learning/visualPractice";

const load = createRequire(resolve("package.json"));
const files = [".png", ".jpg"];
const original = files.map(ext => load.extensions[ext]);
let library: AnatomyLibrary;
try {
  for (const ext of files) load.extensions[ext] = (module, filename) => { module.exports = filename; };
  library = load("./src/features/theory/learning/illustrations.ts").illustrations;
} finally {
  files.forEach((ext, i) => original[i] ? load.extensions[ext] = original[i] : delete load.extensions[ext]);
}

const topicIds = new Set(learningTopics.map(t => t.id));
const used = new Set<string>();
const formats = new Set<string>();
let freeTaps = 0;
const areas = new Set<string>();
let functionMatches = 0;
let variedSets = 0;
const all = Object.keys(visualSets);
assert.ok(all.length >= 80);
for (const topic of all) {
  assert.ok(topicIds.has(topic), topic + " missing from theory");
  assert.ok(hasVisualPractice(topic));
  const tasks = visualTasks(topic, library, () => .15);
  if (new Set(tasks.map(t => t.image?.id)).size > 1) variedSets++;
  assert.deepEqual(tasks.map(t => t.kind), ["pin", "name", "match"]);
  for (const task of tasks) {
    const { image, regions, target, options, area } = task;
    const label = topic + " / " + task.kind + " / " + (image?.id ?? "cells");
    assert.ok(!image?.assessmentUse, label);
    used.add(image?.id ?? "cells");
    formats.add([task.kind, image?.id ?? "cells", task.kind === "match" ? !!task.roles : target.id,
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
      areas.add(image!.id + "/" + target.id);
      assert.ok(area.every(v => v.every(p => p >= 0 && p <= 100)), label);
      assert.equal(result(task, { point: target }), true, label);
      assert.equal(result(task, { point: { x: 0, y: 0 } }), false, label);
      for (const r of regions) assert.equal(insideArea(r, area), r === target, label + "/" + r.id);
    }
    const visible = task.kind === "name" ? [target] : regions;
    for (const [width, height] of [[255, 190], [290, 200], [340, 220], [367, 320], [525, 240]]) {
      const box = image ? imageBox(image, width, height) : imageBox({ width, height: 155 }, width, height);
      for (const view of [wholeImage, focusImage(box, visible, 2.2)]) {
        const frame = imageFrame(box, view);
        const pins = placePins(box, frame, visible);
        assert.equal(pins.length, visible.length, label);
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
assert.ok(areas.size >= 16);
const first = all[0];
assert.notDeepEqual(visualTasks(first, library, () => .1)[0].regions, visualTasks(first, library, () => .95)[0].regions);
console.log(all.length + " topics, " + all.length * 3 + " visual tasks, " + used.size + " figures, " + areas.size + " free pin targets, " + functionMatches + " function matches, " + freeTaps + " tap exercises, " + formats.size + " distinct variants, " + variedSets + " sets with multiple figures.");
