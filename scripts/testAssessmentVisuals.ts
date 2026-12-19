import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { learningTopics } from "../src/features/theory/learning/catalogue";
import { assessmentScenes } from "../src/features/theory/learning/visuals/assessment";
import { assessmentScene } from "../src/features/theory/learning/visuals/catalogue";

// Inspect the original vector geometry, before rasterisation. No dependency on
// sharp, generated images, or the grading key.
const loader = createRequire(resolve("package.json"));
const { assessmentArt: art } = loader("./scripts/theory-art/assessment.mjs") as {
  assessmentArt: Record<string, string>;
};
const questions = learningTopics.flatMap(topic => topic.assessment);
const byId = new Map(questions.map(q => [q.id, q]));
const digits = (text: string): string[] => text.match(/\d+(?:\.\d+)*/g) ?? [];
for (const topic of learningTopics) {
  assert.ok(topic.assessment.some(q => q.kind === "anatomy" || assessmentScenes[q.id]),
    topic.id + " has no visual in its final assessment");
  const drawings = topic.assessment.map(q => assessmentScene(q.id)?.art).filter(Boolean);
  assert.equal(new Set(drawings).size, drawings.length, topic.id + " repeats a figure within one assessment");
}
for (const [id, scene] of Object.entries(assessmentScenes)) {
  const q = byId.get(id);
  assert.ok(q, "Orphan assessment figure " + id);
  assert.notEqual(q.kind, "anatomy", "Preserve the existing interactive image for " + id);
  const resolved = assessmentScene(id);
  assert.ok(resolved, "Broken assessment scene link " + id);
  assert.equal(resolved.title, scene.title, "Teaching caption leaked into " + id);
  assert.deepEqual(resolved.readings, scene.readings, "Teaching data leaked into " + id);
  if (!scene.art.startsWith("@") && !scene.art.startsWith("#")) {
    assert.ok(art[scene.art], "Missing original diagram for " + id);
  }
  // Only data given in the question can appear on an unsolved graph.
  const provided = digits(q.prompt);
  for (const [label, value] of scene.readings ?? []) {
    for (const number of digits(label + " " + value)) {
      assert.ok(provided.includes(number), id + " adds an unstated number " + number);
    }
  }
}
for (const q of questions.filter(q => q.kind === "number" || q.kind === "scale")) {
  assert.ok(assessmentScenes[q.id], q.id + " is missing its model");
}
for (const [key, markup] of Object.entries(art)) {
  assert.ok(Object.values(assessmentScenes).some(scene => scene.art === key), key + " unused");
  assert.doesNotMatch(markup, /<text|<image|href=|undefined|NaN/, key);
}

// Independently count the symbols shown to learners. A square denotes one
// event. Each circle in the test-results panel has a plus or minus mark.
const counts = (svg: string) => [
  (svg.match(/<rect /g) ?? []).length, (svg.match(/<circle /g) ?? []).length,
];
assert.deepEqual(counts(art["assessment-risk"]), [6, 144]);
const groups = art["assessment-relative"].match(/<g .*?<\/g>/g);
assert.deepEqual(groups?.map(counts), [[8, 92], [6, 94]]);
const results = art["assessment-positive"];
assert.equal(counts(results)[1], 50);
assert.equal(results.match(/h12m-6 -6v12/g)?.length, 45);
assert.equal(results.match(/h12"/g)?.length, 5);

function dimensions(key: string, dimension: "width" | "height") {
  const attribute = new RegExp('<rect [^>]* ' + dimension + '="([0-9.]+)"', "g");
  return Array.from(art["assessment-" + key].matchAll(attribute), match => Number(match[1]));
}
function proportional(actual: number[], expected: number[]) {
  assert.equal(actual.length, expected.length);
  actual.forEach((v, i) => assert.ok(Math.abs(v / actual[0] - expected[i] / expected[0]) < 1e-8));
}
// From the exercise stems, in reading order. These figures should depict
// observations only. Do not draw the statistic the learner must work out.
proportional(dimensions("mean", "height"), [3, 4, 5, 6, 12]);
proportional(dimensions("range", "height"), [2, 3, 4, 6, 15]);
proportional(dimensions("presentation", "height"), [4, 5, 6, 7, 8, 9, 24]);
proportional(dimensions("travel", "width").slice(-3), [10, 25, 15]);
proportional(dimensions("water", "height").filter((_, i) => i % 2), [1200, 1500, 500]);
proportional(dimensions("breath", "width"), [350, 150]);
proportional(dimensions("breath-even", "width"), [500, 250]);
proportional(dimensions("breath-low", "width"), [200, 150]);
const fills = (key: string) => dimensions(key, "width").filter((_, i) => i % 2);
proportional(fills("oxygen"), [50, 100]);
proportional(fills("anaemia"), [80, 125]);
proportional(fills("transport"), [80, 75]);
console.log("Verified", Object.keys(assessmentScenes).length, "assessment visuals across", learningTopics.length, "topics");
