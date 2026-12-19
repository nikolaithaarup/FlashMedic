import assert from "node:assert/strict";
import { learningTopics } from "../src/features/theory/learning/catalogue";
import { assessmentScenes } from "../src/features/theory/learning/visuals/assessment";
import { assessmentScene } from "../src/features/theory/learning/visuals/catalogue";

const questions = learningTopics.flatMap(topic => topic.assessment);
const byId = new Map(questions.map(q => [q.id, q]));
const digits = (text: string): string[] => text.match(/\d+(?:\.\d+)*/g) ?? [];
for (const topic of learningTopics) {
  assert.ok(topic.assessment.some(q => q.kind === "anatomy" || assessmentScenes[q.id]),
    topic.id + " has no visual in its final assessment");
  const drawings = topic.assessment.map(q => assessmentScene(q.id)).filter(Boolean)
    .map(scene => scene?.art.startsWith("@") ? scene.art : JSON.stringify([scene?.art, scene?.readings]));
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
    assert.ok(scene.art === "data" || scene.art.startsWith("chart-"), "Missing original diagram for " + id);
    assert.ok(scene.readings?.length, id + " has no values");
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
// Independent fixtures for the displayed series. Never derive the visual
// from the expected answer or place the calculated statistic in the image.
const series: Record<string, string[]> = {
  "research-denominator-number": ["6", "150"], "research-relative-number": ["8 %", "6 %"],
  "research-sensitivity-number": ["45", "5", "50"],
  "statistics-mean-number": ["3 · 4 · 5 · 6 · 12"], "statistics-range-number": ["2 · 3 · 4 · 6 · 15"],
  "presentation-oral": ["4 · 5 · 6 · 7 · 8 · 9 · 24"],
  "transport-journey-time": ["10 min", "25 min", "15 min"],
  "renal-water-budget": ["1.200 ml", "1.500 ml", "500 ml"],
  "resp-alveolar-calculate": ["350 ml", "150 ml", "20/min"],
  "acute-resp-dead-space-number": ["500 ml", "250 ml", "12/min"],
  "tox-ventilation-number": ["200 ml", "150 ml", "6/min"],
  "heart-oxygen-scale": ["Halveret", "Uændret", "Uændret"],
  "anaemia-model": ["80 %", "125 %", "Uændret"],
  "assessment-oxygen-product": ["80 %", "75 %", "98 %"],
};
for (const [id, values] of Object.entries(series)) {
  assert.deepEqual(assessmentScene("theory-" + id)?.readings?.map(r => r[1]), values, id);
}
console.log("Verified", Object.keys(assessmentScenes).length, "assessment visuals across", learningTopics.length, "topics");
