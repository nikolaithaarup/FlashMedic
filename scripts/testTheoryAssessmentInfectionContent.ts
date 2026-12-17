import assert from "node:assert/strict";
import { assessAnswer, answerReady } from "../src/features/theory/learning/assessment";
import { assessmentSubject } from "../src/features/theory/learning/assessmentContent";
import { infectionSubject } from "../src/features/theory/learning/infectionContent";
import { courseLessons, lessonById } from "../src/features/theory/lessons";
import { relativeOxygenDelivery } from "../src/features/theory/theoryModels";
import { parseNumber, type Answer } from "../src/features/patientCases/caseEngine";
import type { LearningQuestion } from "../src/features/theory/learning/types";

// Import content directly: this fixture also runs before catalogue registration.
// Preserve the original batch fixtures; integrated cases have their own independent expectations.
const originalAssessmentTopics = new Set(["assessment-abcde", "assessment-history", "assessment-monitoring", "assessment-oxygen-delivery"]);
const originalInfectionTopics = new Set(["infection-microbes", "infection-control", "infection-sepsis"]);
const subjects = [
  { ...assessmentSubject, topics: assessmentSubject.topics.filter(topic => originalAssessmentTopics.has(topic.id)) },
  { ...infectionSubject, topics: infectionSubject.topics.filter(topic => originalInfectionTopics.has(topic.id)) },
];
const questions = new Map<string, LearningQuestion>();
const steps = new Set<string>();
const topicIds = new Set(subjects.flatMap(subject => subject.topics.map(topic => topic.id)));
assert.equal(topicIds.size, 7);

for (const subject of subjects) {
  assert.deepEqual(
    subject.topics.flatMap(topic => topic.legacyLessonIds).sort(),
    courseLessons(subject.id as "assessment" | "infection").map(lesson => lesson.id).sort(),
    subject.id + " must map each retained lesson exactly once",
  );
  for (const topic of subject.topics) {
    assert.equal(topic.review.status, "independent-review-required");
    assert.ok(topic.review.notes.length > 0);
    for (const id of topic.legacyLessonIds) {
      const lesson = lessonById(id);
      assert.ok(lesson, "Unknown retained lesson " + id);
      assert.equal(topic.level, lesson.level ?? "Elev", topic.id + " changed the original level");
    }
    for (const prerequisite of topic.prerequisites ?? []) assert.ok(topicIds.has(prerequisite), "Missing prerequisite " + prerequisite);
    assert.ok(new Set(topic.steps.flatMap(step => step.illustration ? [step.illustration.id] : [])).size >= 2, topic.id + " needs complementary illustrations");
    assert.equal(topic.assessment.length, 4, topic.id + " must retain a short mixed assessment");
    assert.ok(topic.assessment.some(question => question.kind === "oral"));
    assert.ok(new Set(topic.assessment.map(question => question.kind)).size >= 3, topic.id + " lost interaction variety");
    const sourceIds = new Set(topic.sources.map(source => source.id));
    for (const source of topic.sources) {
      assert.equal(new URL(source.url).protocol, "https:");
      // The later clinical photograph adds one separately dated source;
      // historical source checks keep their original dates.
      assert.equal(source.checked, source.id === "infection-lh-skin-findings" ? "2026-12-15" : ["infection-ssi-mrsa", "infection-os-resistance"].includes(source.id) ? "2026-12-17" : "2026-12-14");
    }
    for (const step of topic.steps) {
      assert.ok(!steps.has(step.id), "Duplicate step " + step.id);
      steps.add(step.id);
      assert.ok(step.body.length <= 2, step.id + " exceeds the short teaching format");
      assert.ok(step.sourceIds.length > 0, step.id + " has no sources");
      for (const id of step.sourceIds) assert.ok(sourceIds.has(id), step.id + " references missing source " + id);
    }
    for (const question of [...topic.steps.flatMap(step => step.check ? [step.check] : []), ...topic.assessment]) {
      assert.ok(!questions.has(question.id), "Duplicate question " + question.id);
      questions.set(question.id, question);
      assert.ok(topic.steps.some(step => step.id === question.revisitStepId), question.id + " needs a revision step in its own topic");
      assert.ok(question.sourceIds.length > 0, question.id + " has no answer-key sources");
      for (const id of question.sourceIds) assert.ok(sourceIds.has(id), question.id + " references missing source " + id);
    }
  }
}

// Independent scenarios: each accepted response and misconception is written here,
// not taken from the content's `correct`/`answer` fields.
const fixtures: { id: string; accepted: Answer; misconception: Answer }[] = [
  { id: "theory-assessment-airway-priority", accepted: "act", misconception: "complete" },
  { id: "theory-assessment-abcde-match", accepted: { passage: "a", work: "b", consciousness: "d" }, misconception: { passage: "b", work: "a", consciousness: "d" } },
  { id: "theory-assessment-reassessment-order", accepted: ["intervene", "reassess", "revise"], misconception: ["intervene", "revise", "reassess"] },
  { id: "theory-assessment-team-multi", accepted: ["response", "roles"], misconception: ["roles", "once"] },
  { id: "theory-assessment-history-onset", accepted: "uncertain", misconception: "morning" },
  { id: "theory-assessment-open-question", accepted: "describe", misconception: "leading" },
  { id: "theory-assessment-history-classify", accepted: { nausea: "reported", vomiting: "observed", time: "unknown" }, misconception: { nausea: "observed", vomiting: "reported", time: "unknown" } },
  { id: "theory-assessment-history-multi", accepted: ["baseline", "course"], misconception: ["baseline", "confirmation"] },
  { id: "theory-assessment-normal-spo2", accepted: "reassess", misconception: "co2" },
  { id: "theory-assessment-measurements-match", accepted: { rate: "breaths", spo2: "saturation", bp: "pressure" }, misconception: { rate: "saturation", spo2: "breaths", bp: "pressure" } },
  { id: "theory-assessment-poor-signal", accepted: "both", misconception: "dismiss" },
  { id: "theory-assessment-trend-context", accepted: ["patient", "oxygen"], misconception: ["oxygen", "maximum"] },
  { id: "theory-assessment-oxygen-quarter", accepted: 25, misconception: 50 },
  { id: "theory-assessment-oxygen-product", accepted: parseNumber("60,0"), misconception: 75 },
  { id: "theory-assessment-oxygen-saturation", accepted: "unknown", misconception: "same" },
  { id: "theory-assessment-oxygen-model-classify", accepted: { hb: "variable", saturation: "fixed", demand: "omitted" }, misconception: { hb: "variable", saturation: "variable", demand: "fixed" } },
  { id: "theory-infection-inflammation-check", accepted: "inflammation", misconception: "bacteria" },
  { id: "theory-infection-defence-classify", accepted: { skin: "barrier", phagocyte: "innate-cell", memory: "adaptive" }, misconception: { skin: "barrier", phagocyte: "adaptive", memory: "innate-cell" } },
  { id: "theory-infection-colonisation-choice", accepted: "transmission", misconception: "always" },
  { id: "theory-infection-resistance-selection", accepted: "selection", misconception: "host" },
  { id: "theory-infection-microbes-multi", accepted: ["host", "other"], misconception: ["host", "antibiotic-virus"] },
  { id: "theory-infection-handwashing-order", accepted: ["wash", "dry", "disinfect"], misconception: ["disinfect", "wash", "dry"] },
  { id: "theory-infection-hygiene-classify", accepted: { clean: "disinfect", wet: "wash-disinfect", faecal: "wash-disinfect" }, misconception: { clean: "disinfect", wet: "wash-disinfect", faecal: "disinfect" } },
  { id: "theory-infection-used-glove", accepted: "transfer", misconception: "same-patient" },
  { id: "theory-infection-break-chain", accepted: ["separate", "clean"], misconception: ["separate", "visible"] },
  { id: "theory-infection-sepsis-no-fever", accepted: "concern", misconception: "excluded" },
  { id: "theory-infection-sepsis-function-multi", accepted: ["confusion", "urine"], misconception: ["confusion", "stable"] },
  { id: "theory-infection-sepsis-information-match", accepted: { new: "current", usual: "baseline", started: "timeline" }, misconception: { new: "baseline", usual: "current", started: "timeline" } },
  { id: "theory-infection-sepsis-low-score", accepted: "reassess", misconception: "score-only" },
];
for (const fixture of fixtures) {
  const question = questions.get(fixture.id);
  assert.ok(question, "Missing scenario " + fixture.id);
  assert.equal(assessAnswer(question, fixture.accepted).correct, true, fixture.id + " rejects the established answer");
  assert.equal(assessAnswer(question, fixture.misconception).correct, false, fixture.id + " accepts a clinical misconception");
}
assert.deepEqual(
  fixtures.map(fixture => fixture.id).sort(),
  [...questions.values()].filter(question => question.kind !== "oral").map(question => question.id).sort(),
  "Every deterministic question needs an independent positive and negative scenario",
);

// A local model result must agree with the arithmetic taught in the new topic.
assert.equal(relativeOxygenDelivery(50, 98, 50), 25);
assert.equal(relativeOxygenDelivery(80, 98, 75), 60);
assert.equal(assessmentSubject.topics.find(topic => topic.id === "assessment-oxygen-delivery")?.level, "Paramediciner");

// The task must be complete before grading; oral recall stays explicitly self-assessed.
const hygiene = questions.get("theory-infection-hygiene-classify")!;
assert.equal(answerReady(hygiene, { clean: "disinfect" }), false);
for (const question of questions.values()) {
  if (question.kind !== "oral") continue;
  assert.equal(assessAnswer(question, "covered").selfAssessed, true);
  assert.equal(assessAnswer(question, "practice").correct, false);
}
console.log(`Assessment/infection fixtures passed: ${subjects.length} subjects, ${topicIds.size} topics, ${steps.size} steps, ${questions.size} questions; ${fixtures.length} independent factual/decision scenarios and seven oral tasks.`);
