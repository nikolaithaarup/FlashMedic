import assert from "node:assert/strict";
import { assessAnswer, answerReady } from "../src/features/theory/learning/assessment";
import { obstetricsSubject as completeSubject } from "../src/features/theory/learning/obstetricsContent";
import { courseLessons, lessonById } from "../src/features/theory/lessons";
import type { Answer } from "../src/features/patientCases/caseEngine";
import type { LearningQuestion } from "../src/features/theory/learning/types";

// Preserve exact first-batch expectations; the new depth fixture covers subsequent additions.
const originalTopics = new Set(["obs-maternal", "obs-placenta-fetus", "obs-complications", "obs-labour", "obs-postpartum", "obs-newborn"]);
const obstetricsSubject = { ...completeSubject, topics: completeSubject.topics.filter(topic => originalTopics.has(topic.id)) };

const questions = new Map<string, LearningQuestion>();
const steps = new Set<string>();
const topics = new Set(obstetricsSubject.topics.map(topic => topic.id));
assert.equal(topics.size, 6);
assert.deepEqual([...new Set(obstetricsSubject.topics.flatMap(topic => topic.legacyLessonIds))].sort(), courseLessons("obstetrics").map(lesson => lesson.id).sort());
for (const topic of obstetricsSubject.topics) {
  assert.equal(topic.review.status, "independent-review-required");
  for (const id of topic.legacyLessonIds) assert.equal(topic.level, lessonById(id)?.level ?? "Elev");
  for (const prerequisite of topic.prerequisites ?? []) assert.ok(topics.has(prerequisite));
  const sourceIds = new Set(topic.sources.map(source => source.id));
  assert.equal(topic.assessment.length, 4);
  assert.ok(topic.assessment.some(question => question.kind === "oral"));
  assert.ok(new Set(topic.assessment.map(question => question.kind)).size >= 3);
  assert.ok(new Set(topic.steps.flatMap(step => step.illustration ? [step.illustration.id] : [])).size >= 2);
  for (const step of topic.steps) {
    assert.ok(!steps.has(step.id));
    steps.add(step.id);
    assert.ok(step.body.length <= 2);
    assert.ok(step.illustration || step.diagram || step.check, "Teaching needs a meaningful visual or interaction: " + step.id);
    assert.ok(step.sourceIds.length > 0);
    for (const id of step.sourceIds) assert.ok(sourceIds.has(id), "Missing step source " + id);
  }
  for (const question of [...topic.steps.flatMap(step => step.check ? [step.check] : []), ...topic.assessment]) {
    assert.ok(!questions.has(question.id));
    questions.set(question.id, question);
    assert.ok(topic.steps.some(step => step.id === question.revisitStepId));
    for (const id of question.sourceIds) assert.ok(sourceIds.has(id), "Missing answer source " + id);
  }
}

// Independent scenario expectations. These do not derive their answers from the
// implementation's correct/answer fields, and each includes a plausible error.
const fixtures: { id: string; accepted: Answer; misconception: Answer }[] = [
  { id: "theory-obs-venous-return-order", accepted: ["compression", "return", "filling"], misconception: ["filling", "return", "compression"] },
  { id: "theory-obs-maternal-dyspnoea", accepted: "assess", misconception: "normal" },
  { id: "theory-obs-maternal-match", accepted: { hb: "plasma", venous: "cava", space: "uterus" }, misconception: { hb: "cava", venous: "plasma", space: "uterus" } },
  { id: "theory-obs-maternal-history", accepted: ["gestation", "onset"], misconception: ["gestation", "assumption"] },
  { id: "theory-obs-cord-match", accepted: { vein: "in", arteries: "out" }, misconception: { vein: "out", arteries: "in" } },
  { id: "theory-obs-placenta-anatomy", accepted: "fetal-villi", misconception: "intervillous-space" },
  { id: "theory-obs-placenta-barrier", accepted: "separate", misconception: "sealed" },
  { id: "theory-obs-shunts-match", accepted: { ovale: "atria", arteriosus: "pulmonary-aorta", venosus: "liver-bypass" }, misconception: { ovale: "liver-bypass", arteriosus: "pulmonary-aorta", venosus: "atria" } },
  { id: "theory-obs-ectopic-hidden", accepted: "internal", misconception: "small" },
  { id: "theory-obs-comp-mechanism", accepted: { ectopic: "outside", previa: "cover", abruption: "detach" }, misconception: { ectopic: "outside", previa: "detach", abruption: "cover" } },
  { id: "theory-obs-postpartum-headache", accepted: "concern", misconception: "excluded" },
  { id: "theory-obs-comp-observations", accepted: ["course", "perfusion"], misconception: ["course", "volume"] },
  { id: "theory-obs-birth-order", accepted: ["dilation", "baby", "placenta"], misconception: ["dilation", "placenta", "baby"] },
  { id: "theory-obs-cervix-anatomy", accepted: "cervix", misconception: "cavity" },
  { id: "theory-obs-contractions-choice", accepted: "no", misconception: "yes" },
  { id: "theory-obs-two-patients", accepted: ["mother", "baby"], misconception: ["mother", "wait"] },
  { id: "theory-obs-pph-causes", accepted: { soft: "tone", tear: "trauma", retained: "tissue" }, misconception: { soft: "tissue", tear: "trauma", retained: "tone" } },
  { id: "theory-obs-atony-order", accepted: ["weak", "compression", "bleed"], misconception: ["bleed", "compression", "weak"] },
  { id: "theory-obs-pph-volume", accepted: "act", misconception: "wait" },
  { id: "theory-obs-pph-multi", accepted: ["several", "later"], misconception: ["several", "tone"] },
  { id: "theory-obs-transition-order", accepted: ["air", "resistance", "flow"], misconception: ["flow", "resistance", "air"] },
  { id: "theory-obs-newborn-colour", accepted: "function", misconception: "colour" },
  { id: "theory-obs-newborn-response", accepted: ["chest", "hr"], misconception: ["chest", "equipment"] },
  { id: "theory-obs-newborn-classify", accepted: { lungs: "supported", closed: "unsupported", suction: "unsupported" }, misconception: { lungs: "supported", closed: "supported", suction: "unsupported" } },
];
for (const fixture of fixtures) {
  const question = questions.get(fixture.id);
  assert.ok(question, "Missing scenario " + fixture.id);
  assert.equal(answerReady(question, fixture.accepted), true);
  assert.equal(assessAnswer(question, fixture.accepted).correct, true, fixture.id + " rejected established response");
  assert.equal(assessAnswer(question, fixture.misconception).correct, false, fixture.id + " accepted misconception");
}
assert.deepEqual(fixtures.map(fixture => fixture.id).sort(), [...questions.values()].filter(question => question.kind !== "oral").map(question => question.id).sort());
assert.equal(answerReady(questions.get("theory-obs-cord-match")!, { vein: "in" }), false);
assert.equal(answerReady(questions.get("theory-obs-cord-match")!, { vein: "in", arteries: "in" }), false);
for (const question of questions.values()) {
  if (question.kind !== "oral") continue;
  assert.equal(assessAnswer(question, "covered").selfAssessed, true);
  assert.equal(assessAnswer(question, "practice").correct, false);
}
assert.equal(obstetricsSubject.topics.find(topic => topic.id === "obs-newborn")?.level, "Behandler");
console.log(`Obstetric fixtures passed: ${topics.size} topics, ${steps.size} steps, ${questions.size} questions; ${fixtures.length} independent factual/decision scenarios.`);
