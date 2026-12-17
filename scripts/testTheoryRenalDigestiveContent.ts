import assert from "node:assert/strict";
import { assessAnswer } from "../src/features/theory/learning/assessment";
import { renalSubject } from "../src/features/theory/learning/renalContent";
import { digestionSubject } from "../src/features/theory/learning/digestionContent";
import { courseLessons, lessonById } from "../src/features/theory/lessons";
import { parseNumber, type Answer } from "../src/features/patientCases/caseEngine";
import type { LearningQuestion } from "../src/features/theory/learning/types";

// Preserve the original four-topic digestive contract. Newly added abdominal
// mechanisms are checked independently by testTheoryAbdominalDepth.ts.
const digestionBaselineIds = ["digest-food-route", "digest-accessory-organs", "digest-abdominal-assessment", "digest-bleeding-signs"];
const digestionBaseline = digestionSubject.topics.filter(topic => digestionBaselineIds.includes(topic.id));
assert.deepEqual(digestionBaseline.map(topic => topic.id), digestionBaselineIds);
// Keep the full original renal mapping and levels under the same checks.
// Additional Elev topics revisit those lessons in testTheoryEndocrineRenalDepth.ts.
const renalBaselineIds = ["renal-urine-formation", "renal-water-balance", "renal-electrolyte-balance", "renal-hormonal-control", "renal-injury"];
const renalBaseline = renalSubject.topics.filter(topic => renalBaselineIds.includes(topic.id));
assert.deepEqual(renalBaseline.map(topic => topic.id), renalBaselineIds);
const subjects = [{ ...renalSubject, topics: renalBaseline }, { ...digestionSubject, topics: digestionBaseline }];
const questions = new Map<string, LearningQuestion>();
for (const subject of subjects) {
  const expectedLegacyIds = courseLessons(subject.id as "renal" | "digestion").map(lesson => lesson.id).sort();
  const linkedLegacyIds = subject.topics.flatMap(topic => topic.legacyLessonIds).sort();
  assert.deepEqual(linkedLegacyIds, expectedLegacyIds, subject.id + " must map every retained lesson exactly once");
  for (const topic of subject.topics) {
    assert.equal(topic.review.status, "independent-review-required");
    for (const id of topic.legacyLessonIds) {
      const lesson = lessonById(id);
      assert.ok(lesson);
      assert.equal(topic.level, lesson.level ?? "Elev", topic.id + " must preserve the legacy level (which defaults to Elev)");
    }
    const visuals = new Set(topic.steps.flatMap(step => step.illustration ? [step.illustration.id] : []));
    assert.ok(visuals.size >= 2, topic.id + " lost its complementary anatomical perspectives");
    for (const step of topic.steps) {
      assert.ok(step.body.length <= 2, step.id + " is no longer a short teaching block");
      for (const id of step.sourceIds) assert.ok(topic.sources.some(source => source.id === id), step.id + " lacks source " + id);
    }
    for (const question of [...topic.steps.flatMap(step => step.check ? [step.check] : []), ...topic.assessment]) {
      assert.ok(!questions.has(question.id), "Duplicate question: " + question.id);
      questions.set(question.id, question);
      assert.ok(topic.steps.some(step => step.id === question.revisitStepId), question.id + " lacks a revision destination");
      for (const id of question.sourceIds) assert.ok(topic.sources.some(source => source.id === id), question.id + " lacks answer-key source " + id);
    }
  }
}

// Factual fixtures are stated independently of the content's accepted answers.
// They exercise plausible misconceptions as well as positive answers.
function expectAnswer(id: string, answer: Answer, expected: boolean) {
  const question = questions.get(id);
  assert.ok(question, "Missing renal/digestive fixture: " + id);
  assert.equal(assessAnswer(question, answer).correct, expected, id + ": " + JSON.stringify(answer));
}

expectAnswer("theory-renal-process-classify", { filter: "filtration", return: "reabsorption", add: "secretion" }, true);
expectAnswer("theory-renal-process-classify", { filter: "filtration", return: "secretion", add: "reabsorption" }, false);
expectAnswer("theory-renal-glomerulus-location", "glomerulus", true);
expectAnswer("theory-renal-glomerulus-location", "collecting-duct", false);
expectAnswer("theory-renal-tubule-order", ["proximal", "loop", "distal", "collecting"], true);
expectAnswer("theory-renal-tubule-order", ["proximal", "distal", "loop", "collecting"], false);
expectAnswer("theory-renal-filter-contents", ["water", "glucose"], true);
expectAnswer("theory-renal-filter-contents", ["water", "erythrocyte"], false);
expectAnswer("theory-renal-water-budget", parseNumber("-800"), true);
expectAnswer("theory-renal-water-budget", 800, false);
expectAnswer("theory-renal-water-budget", parseNumber("-0,8"), false); // The requested unit is ml, not litres.
expectAnswer("theory-renal-compartments-classify", { "muscle-cell": "intracellular", between: "interstitial", vessel: "plasma" }, true);
expectAnswer("theory-renal-oedema-choice", "tissue", true);
expectAnswer("theory-renal-oedema-choice", "perfusion", false);
expectAnswer("theory-renal-electrolyte-terms", { hypok: "low-k", hyperk: "high-k", hypona: "low-na" }, true);
expectAnswer("theory-renal-potassium-shift", "falls", true);
expectAnswer("theory-renal-potassium-shift", "same", false);
expectAnswer("theory-renal-electrolyte-history", ["kidney", "losses"], true);
expectAnswer("theory-renal-electrolyte-history", ["kidney", "total"], false);
expectAnswer("theory-renal-adh-check", "water", true);
expectAnswer("theory-renal-adh-check", "potassium", false);
expectAnswer("theory-renal-raas-order", ["renin", "angiotensin-ii", "aldosterone", "sodium"], true);
expectAnswer("theory-renal-hormones-match", { adh: "water", aldo: "salt", angii: "vessels" }, true);
expectAnswer("theory-renal-hormones-match", { adh: "salt", aldo: "water", angii: "vessels" }, false);
expectAnswer("theory-renal-adh-name", "  ADH!  ", true);
expectAnswer("theory-renal-adh-name", "antidiuretisk hormon", true);
expectAnswer("theory-renal-adh-name", "aldosteron", false);
expectAnswer("theory-renal-adh-name", "ikke ADH", false);
expectAnswer("theory-renal-injury-classify", { flow: "prerenal", tissue: "renal", outflow: "postrenal" }, true);
expectAnswer("theory-renal-urine-preserved", "not-excluded", true);
expectAnswer("theory-renal-urine-preserved", "excludes", false);
expectAnswer("theory-renal-acid-compensation", "carbon-dioxide", true);
expectAnswer("theory-renal-acid-compensation", "kidney-repaired", false);

expectAnswer("theory-digest-small-intestine-location", "small-intestine", true);
expectAnswer("theory-digest-small-intestine-location", "colon", false);
expectAnswer("theory-digest-tract-order", ["stomach", "duodenum", "jejunum", "ileum", "colon"], true);
expectAnswer("theory-digest-tract-order", ["stomach", "duodenum", "ileum", "jejunum", "colon"], false);
expectAnswer("theory-digest-process-classify", { wave: "propulsion", split: "digestion", cross: "absorption" }, true);
expectAnswer("theory-digest-gallbladder-location", "gallbladder", true);
expectAnswer("theory-digest-gallbladder-location", "liver", false);
expectAnswer("theory-digest-secretion-classify", { enzymes: "duodenum", insulin: "blood", bicarbonate: "duodenum", glucagon: "blood" }, true);
expectAnswer("theory-digest-secretion-classify", { enzymes: "duodenum", insulin: "duodenum", bicarbonate: "duodenum", glucagon: "blood" }, false);
expectAnswer("theory-digest-bile-choice", "emulsify", true);
expectAnswer("theory-digest-bile-choice", "enzyme", false);
expectAnswer("theory-digest-deterioration-check", "abcde", true);
expectAnswer("theory-digest-deterioration-check", "history-first", false);
expectAnswer("theory-digest-history-choice", "timeline", true);
expectAnswer("theory-digest-abdominal-redflags", ["syncope", "deteriorating"], true);
expectAnswer("theory-digest-observation-match", { began: "course", urine: "associated", medicine: "background" }, true);
expectAnswer("theory-digest-bleeding-terms", { vomit: "haematemesis", stool: "melaena", cough: "haemoptysis" }, true);
expectAnswer("theory-digest-bleeding-terms", { vomit: "haemoptysis", stool: "melaena", cough: "haematemesis" }, false);
expectAnswer("theory-digest-coffee-ground-choice", "reassess", true);
expectAnswer("theory-digest-coffee-ground-choice", "appearance-safe", false);
expectAnswer("theory-digest-melaena-name", "  MELÆNA! ", true);
expectAnswer("theory-digest-melaena-name", "melaena", true);
expectAnswer("theory-digest-melaena-name", "melena", true);
expectAnswer("theory-digest-melaena-name", "ikke melæna", false);

for (const question of questions.values()) {
  if (question.kind !== "oral") continue;
  assert.equal(assessAnswer(question, "covered").selfAssessed, true);
  assert.equal(assessAnswer(question, "practice").correct, false);
}
console.log(`Renal/digestive content fixtures passed: ${subjects.length} subjects, ${subjects.flatMap(subject => subject.topics).length} topics, ${questions.size} questions; complete legacy mappings, preserved levels, complementary visuals and factual answer keys.`);
