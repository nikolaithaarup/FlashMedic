import assert from "node:assert/strict";
import { cardiologySubject } from "../src/features/theory/learning/cardiologyContent";
import { resuscitationSubject } from "../src/features/theory/learning/resuscitationContent";
import { answerReady, assessAnswer } from "../src/features/theory/learning/assessment";
import { courseLessons, lessonById } from "../src/features/theory/lessons";
import { parseNumber, type Answer } from "../src/features/patientCases/caseEngine";
import type { LearningQuestion } from "../src/features/theory/learning/types";

// Direct imports let these clinical fixtures run before catalogue registration.
// These fixtures retain the original four cardiac topics. Depth additions have a separate source/answer gate.
const originalCardiacTopics = new Set(["cardiology-acs", "cardiology-heart-failure", "cardiology-rhythm", "cardiology-shock"]);
const subjects = [{ ...cardiologySubject, topics: cardiologySubject.topics.filter(topic => originalCardiacTopics.has(topic.id)) }, resuscitationSubject];
const questions = new Map<string, LearningQuestion>();
const topicIds = new Set(subjects.flatMap(subject => subject.topics.map(topic => topic.id)));
for (const subject of subjects) {
  assert.equal(subject.topics.length, 4, subject.id + " must cover its four legacy topics");
  const legacyIds = courseLessons(subject.id as "cardiology" | "resuscitation").map(lesson => lesson.id).sort();
  assert.deepEqual(subject.topics.flatMap(topic => topic.legacyLessonIds).sort(), legacyIds);
  for (const topic of subject.topics) {
    assert.equal(topic.review.status, "independent-review-required");
    assert.equal(topic.assessment.length, 4);
    assert.ok(topic.assessment.some(question => question.kind === "oral"));
    assert.ok(new Set(topic.assessment.map(question => question.kind)).size >= 3);
    assert.ok(new Set(topic.steps.flatMap(step => step.illustration ? [step.illustration.id] : [])).size >= 2);
    for (const legacyId of topic.legacyLessonIds) {
      const legacy = lessonById(legacyId);
      assert.ok(legacy, "Missing retained lesson " + legacyId);
      assert.equal(topic.level, legacy.level ?? "Elev");
    }
    for (const prerequisite of topic.prerequisites ?? []) assert.ok(topicIds.has(prerequisite));
    const sourceIds = new Set(topic.sources.map(source => source.id));
    assert.equal(sourceIds.size, topic.sources.length);
    for (const source of topic.sources) {
      assert.equal(source.checked, "2026-12-14");
      assert.match(source.url, /^https:\/\//);
    }
    for (const step of topic.steps) {
      assert.ok(step.body.length <= 2, step.id + " must remain a short teaching block");
      assert.ok(step.sourceIds.length > 0);
      for (const sourceId of step.sourceIds) assert.ok(sourceIds.has(sourceId), step.id + " source " + sourceId);
    }
    for (const question of [...topic.steps.flatMap(step => step.check ? [step.check] : []), ...topic.assessment]) {
      assert.ok(!questions.has(question.id), "Duplicate question " + question.id);
      questions.set(question.id, question);
      assert.ok(topic.steps.some(step => step.id === question.revisitStepId), question.id + " must link to its teaching step");
      assert.ok(question.sourceIds.length > 0);
      for (const sourceId of question.sourceIds) assert.ok(sourceIds.has(sourceId), question.id + " source " + sourceId);
      if (question.kind === "match") assert.ok(question.left.length <= 3, question.id + " is too dense for one mobile board");
      if (question.kind === "classify") assert.ok(question.items.length <= 3, question.id + " is too dense for one mobile board");
    }
  }
}

let scenarioAssertions = 0;
function expectAnswer(id: string, answer: Answer, expected: boolean) {
  const question = questions.get(id);
  assert.ok(question, "Missing independent clinical fixture: " + id);
  assert.equal(answerReady(question, answer), true, id + " fixture must be a complete permitted submission");
  assert.equal(assessAnswer(question, answer).correct, expected, id + ": " + JSON.stringify(answer));
  scenarioAssertions += 1;
}

// These answers are stated independently of the content's answer-key fields.
// The negative scenarios target errors that would change clinical reasoning.
expectAnswer("theory-cardiology-acs-normal-ecg", "integrate", true);
expectAnswer("theory-cardiology-acs-normal-ecg", "excluded", false);
expectAnswer("theory-cardiology-acs-normal-ecg", "repeat-only", false);
expectAnswer("theory-cardiology-acs-terms", { ischaemia: "supply", injury: "damaged", infarction: "ischaemic-injury" }, true);
expectAnswer("theory-cardiology-acs-terms", { ischaemia: "supply", injury: "ischaemic-injury", infarction: "damaged" }, false);
expectAnswer("theory-cardiology-acs-information", ["course", "trend"], true);
expectAnswer("theory-cardiology-acs-information", ["saturation-proof", "pain-free-proof"], false);
expectAnswer("theory-cardiology-acs-troponin", "injury", true);
expectAnswer("theory-cardiology-acs-troponin", "clot", false);
expectAnswer("theory-cardiology-acs-troponin", "ecg", false);

expectAnswer("theory-cardiology-hf-stasis-check", "assess-perfusion", true);
expectAnswer("theory-cardiology-hf-stasis-check", "shock-proved", false);
expectAnswer("theory-cardiology-hf-stasis-check", "volume-proved", false);
expectAnswer("theory-cardiology-hf-mechanism", ["pressure", "fluid", "exchange"], true);
expectAnswer("theory-cardiology-hf-mechanism", ["exchange", "pressure", "fluid"], false);
expectAnswer("theory-cardiology-hf-baseline", ["activity", "lying"], true);
expectAnswer("theory-cardiology-hf-baseline", ["activity", "swelling-proof"], false);
expectAnswer("theory-cardiology-hf-pressure", "concern", true);
expectAnswer("theory-cardiology-hf-pressure", "wait", false);
expectAnswer("theory-cardiology-hf-pressure", "exclude", false);

expectAnswer("theory-cardiology-rhythm-monitor", "arrest-assessment", true);
expectAnswer("theory-cardiology-rhythm-monitor", "rhythm-reassures", false);
expectAnswer("theory-cardiology-rhythm-output", parseNumber("3,5"), true);
expectAnswer("theory-cardiology-rhythm-output", 3500, false); // Prompt requests litres/min, not ml/min.
expectAnswer("theory-cardiology-rhythm-output", 7, false); // The actual scenario has 35 ml, not 70 ml.
expectAnswer("theory-cardiology-rhythm-signals", { regular: "electrical", syncope: "clinical", "p-wave": "electrical" }, true);
expectAnswer("theory-cardiology-rhythm-signals", { regular: "clinical", syncope: "clinical", "p-wave": "electrical" }, false);
expectAnswer("theory-cardiology-rhythm-sinus", "response", true);
expectAnswer("theory-cardiology-rhythm-sinus", "always-harmless", false);
expectAnswer("theory-cardiology-rhythm-sinus", "always-primary", false);

expectAnswer("theory-cardiology-shock-mixed", "mixed", true);
expectAnswer("theory-cardiology-shock-mixed", "heart-only", false);
expectAnswer("theory-cardiology-shock-mixed", "loss-only", false);
expectAnswer("theory-cardiology-shock-volume-pump", { bleed: "hypovolaemic", pump: "cardiogenic" }, true);
expectAnswer("theory-cardiology-shock-volume-pump", { bleed: "cardiogenic", pump: "hypovolaemic" }, false);
expectAnswer("theory-cardiology-shock-vessels-obstruction", { vessels: "distributive", tamponade: "obstructive" }, true);
expectAnswer("theory-cardiology-shock-vessels-obstruction", { vessels: "obstructive", tamponade: "distributive" }, false);
expectAnswer("theory-cardiology-shock-warm", "not-excluded", true);
expectAnswer("theory-cardiology-shock-warm", "excluded", false);
expectAnswer("theory-cardiology-shock-warm", "infection-proved", false);

expectAnswer("theory-resuscitation-gasp-check", "arrest", true);
expectAnswer("theory-resuscitation-gasp-check", "normal", false);
expectAnswer("theory-resuscitation-gasp-check", "observe", false);
expectAnswer("theory-resuscitation-call-early", "now", true);
expectAnswer("theory-resuscitation-call-early", "after-proof", false);
expectAnswer("theory-resuscitation-call-early", "after-aed", false);
expectAnswer("theory-resuscitation-observation-classify", { gasps: "suspect-arrest", "no-breaths": "suspect-arrest", speaks: "awake" }, true);
expectAnswer("theory-resuscitation-observation-classify", { gasps: "awake", "no-breaths": "suspect-arrest", speaks: "awake" }, false);
expectAnswer("theory-resuscitation-parallel-help", ["call", "fetch-aed"], true);
expectAnswer("theory-resuscitation-parallel-help", ["call", "wait-aed"], false);

expectAnswer("theory-resuscitation-quality-recoil", "full-recoil", true);
expectAnswer("theory-resuscitation-quality-recoil", "faster", false);
expectAnswer("theory-resuscitation-quality-rate", 100, true);
expectAnswer("theory-resuscitation-quality-rate", 110, true);
expectAnswer("theory-resuscitation-quality-rate", 120, true);
expectAnswer("theory-resuscitation-quality-rate", 90, false);
expectAnswer("theory-resuscitation-quality-rate", 130, false);
expectAnswer("theory-resuscitation-quality-improvements", ["release", "prepare"], true);
expectAnswer("theory-resuscitation-quality-improvements", ["release", "overventilate"], false);
expectAnswer("theory-resuscitation-quality-breaths", "thirty-two", true);
expectAnswer("theory-resuscitation-quality-breaths", "fifteen-two", false);
expectAnswer("theory-resuscitation-quality-breaths", "thirty-five", false);

expectAnswer("theory-resuscitation-etco2-alone", "possible", true);
expectAnswer("theory-resuscitation-etco2-alone", "stop", false);
expectAnswer("theory-resuscitation-etco2-alone", "certain", false);
expectAnswer("theory-resuscitation-rhythm-groups", { vf: "shockable", pvt: "shockable", asystole: "nonshockable" }, true);
expectAnswer("theory-resuscitation-rhythm-groups", { vf: "shockable", pvt: "shockable", asystole: "shockable" }, false);
expectAnswer("theory-resuscitation-pea-circulation", "electrical-no-pulse", true);
expectAnswer("theory-resuscitation-pea-circulation", "pulse-guaranteed", false);
expectAnswer("theory-resuscitation-pea-circulation", "shock-flatline", false);
expectAnswer("theory-resuscitation-after-shock", ["resume", "continue-plan"], true);
expectAnswer("theory-resuscitation-after-shock", ["resume", "pulse-proof"], false);

expectAnswer("theory-resuscitation-rosc-prognosis", "needs-support", true);
expectAnswer("theory-resuscitation-rosc-prognosis", "poor-certain", false);
expectAnswer("theory-resuscitation-rosc-prognosis", "well", false);
expectAnswer("theory-resuscitation-rosc-name", "  rosc! ", true);
expectAnswer("theory-resuscitation-rosc-name", "ikke ROSC", false);
expectAnswer("theory-resuscitation-rosc-oxygen", "94-98", true);
expectAnswer("theory-resuscitation-rosc-oxygen", "always-100", false);
expectAnswer("theory-resuscitation-rosc-oxygen", "88-92-all", false);
expectAnswer("theory-resuscitation-rosc-priorities", ["reassess", "timeline"], true);
expectAnswer("theory-resuscitation-rosc-priorities", ["reassess", "prognosis"], false);

// No partial board or unseen default value may count as an assessed answer.
const rate = questions.get("theory-resuscitation-quality-rate")!;
assert.equal(answerReady(rate, null), false);
assert.equal(answerReady(rate, 105), false); // The interaction offers 10/min increments.
assert.throws(() => assessAnswer(rate, null), /incomplete/i);
const mechanism = questions.get("theory-cardiology-shock-volume-pump")!;
assert.equal(answerReady(mechanism, { bleed: "hypovolaemic" }), false);
assert.throws(() => assessAnswer(mechanism, { bleed: "hypovolaemic" }), /incomplete/i);

for (const question of questions.values()) {
  if (question.kind !== "oral") continue;
  assert.equal(question.points.length, 3, question.id + " must give a compact transparent rubric");
  assert.equal(assessAnswer(question, "covered").selfAssessed, true);
  assert.equal(assessAnswer(question, "covered").correct, true);
  assert.equal(assessAnswer(question, "practice").correct, false);
  assert.equal(answerReady(question, null), false);
}

const sourceIds = new Set(subjects.flatMap(subject => subject.topics.flatMap(topic => topic.sources.map(source => source.id))));
assert.ok(sourceIds.has("cardiology-esc-hf-2026"), "Current HF source must be retained");
assert.ok(sourceIds.has("cardiology-universal-mi-2026"), "Fifth UDMI source must be retained");
assert.ok(sourceIds.has("resuscitation-drg-bls-2025"), "Danish 2025 adult BLS source must be retained");
assert.equal(questions.size, 40);
console.log(`Cardiac/resuscitation content: 8 topics, 40 questions, ${scenarioAssertions} independent scenario assertions passed.`);
