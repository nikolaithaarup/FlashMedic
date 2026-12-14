import assert from "node:assert/strict";
import { clinicalLessons } from "../src/features/theory/clinicalContent";
import { respiratoryEmergenciesSubject } from "../src/features/theory/learning/respiratoryEmergenciesContent";
import { answerReady, assessAnswer } from "../src/features/theory/learning/assessment";
import type { Answer } from "../src/features/patientCases/caseEngine";

// Import this subject directly so clinical fixtures work before catalogue registration.
// Answers below are independent statements of clinical/physiological expectations.
const questions = respiratoryEmergenciesSubject.topics.flatMap(topic => [
  ...topic.steps.flatMap(step => step.check ? [step.check] : []),
  ...topic.assessment,
]);
const question = (id: string) => {
  const found = questions.find(item => item.id === id);
  assert.ok(found, "Required respiratory teaching check is missing: " + id);
  return found;
};
const expectAnswer = (id: string, answer: Answer, correct: boolean) => {
  const q = question(id);
  assert.equal(answerReady(q, answer), true, id + ": fixture must be a usable submission");
  assert.equal(assessAnswer(q, answer).correct, correct, id + ": unexpected grading of " + JSON.stringify(answer));
};

// Sounds locate a possible problem; a quieter airway with poor flow is dangerous.
expectAnswer("theory-acute-resp-sound-match", { gurgle: "fluid", stridor: "central", wheeze: "bronchi" }, true);
expectAnswer("theory-acute-resp-sound-match", { gurgle: "bronchi", stridor: "central", wheeze: "fluid" }, false);
expectAnswer("theory-acute-resp-larynx", "larynx", true);
expectAnswer("theory-acute-resp-larynx", "pharynx", false);
expectAnswer("theory-acute-resp-larynx", "trachea", false);
expectAnswer("theory-acute-resp-quiet-airway", "critical", true);
expectAnswer("theory-acute-resp-quiet-airway", "improved", false);
expectAnswer("theory-acute-resp-warning-signs", ["words", "drowsy"], true);
expectAnswer("theory-acute-resp-warning-signs", ["words", "air-entry"], false);

// Quiet chest plus drowsiness is not improvement. Oxygenation is not ventilation.
expectAnswer("theory-acute-resp-silent-chest", "fatigue", true);
expectAnswer("theory-acute-resp-silent-chest", "relief", false);
expectAnswer("theory-acute-resp-silent-chest", "sleep", false);
expectAnswer("theory-acute-resp-air-trapping-order", ["narrow", "resistance", "slow", "trapped"], true);
expectAnswer("theory-acute-resp-air-trapping-order", ["narrow", "slow", "trapped", "resistance"], false);
expectAnswer("theory-acute-resp-improvement", ["speech", "flow"], true);
expectAnswer("theory-acute-resp-improvement", ["speech", "saturation-alone"], false);
expectAnswer("theory-acute-resp-improvement", ["flow", "quiet-alone"], false);
expectAnswer("theory-acute-resp-co2-saturation", "ventilation", true);
expectAnswer("theory-acute-resp-co2-saturation", "oxygen-rules-out", false);
expectAnswer("theory-acute-resp-co2-saturation", "chronic", false);

// Air delivery and blood delivery are separate; normal SpO₂ cannot exclude PE.
expectAnswer("theory-acute-resp-vq-classify", { filled: "ventilation", clot: "perfusion", plug: "ventilation" }, true);
expectAnswer("theory-acute-resp-vq-classify", { filled: "perfusion", clot: "ventilation", plug: "ventilation" }, false);
expectAnswer("theory-acute-resp-pe-normal-saturation", "possible", true);
expectAnswer("theory-acute-resp-pe-normal-saturation", "excluded", false);
expectAnswer("theory-acute-resp-pe-normal-saturation", "pneumonia", false);
expectAnswer("theory-acute-resp-dead-space-number", 3, true);
expectAnswer("theory-acute-resp-dead-space-number", 6, false); // Total minute volume, not effective alveolar ventilation.
expectAnswer("theory-acute-resp-dead-space-number", 3000, false); // mL/min cannot be entered as L/min.
expectAnswer("theory-acute-resp-perfusion-term", "  PERFUSION!  ", true);
expectAnswer("theory-acute-resp-perfusion-term", "lungeperfusion", true);
expectAnswer("theory-acute-resp-perfusion-term", "pulmonal perfusion", true);
expectAnswer("theory-acute-resp-perfusion-term", "ventilation", false);
expectAnswer("theory-acute-resp-perfusion-term", "diffusion", false);

// Anaphylaxis can have no rash. Antihistamines do not treat its acute ABC failure.
expectAnswer("theory-acute-resp-anaphylaxis-classify", { hives: "skin", stridor: "abc", collapse: "abc" }, true);
expectAnswer("theory-acute-resp-anaphylaxis-classify", { hives: "abc", stridor: "skin", collapse: "abc" }, false);
expectAnswer("theory-acute-resp-anaphylaxis-no-rash", "suspect", true);
expectAnswer("theory-acute-resp-anaphylaxis-no-rash", "wait-rash", false);
expectAnswer("theory-acute-resp-anaphylaxis-no-rash", "skin-only", false);
expectAnswer("theory-acute-resp-anaphylaxis-first-line", "adrenaline", true);
expectAnswer("theory-acute-resp-anaphylaxis-first-line", "antihistamine", false);
expectAnswer("theory-acute-resp-anaphylaxis-first-line", "rash-response", false);
expectAnswer("theory-acute-resp-anaphylaxis-abc-match", { bronchospasm: "breathing", leak: "circulation", laryngeal: "airway" }, true);
expectAnswer("theory-acute-resp-anaphylaxis-abc-match", { bronchospasm: "airway", leak: "circulation", laryngeal: "breathing" }, false);

const expectedLegacyLevels = new Map([
  ["clinical-airway-obstruction", "Elev"],
  ["clinical-asthma-copd", "Elev"],
  ["clinical-lung-differentials", "Behandler"],
  ["clinical-anaphylaxis", "Elev"],
]);
assert.equal(respiratoryEmergenciesSubject.id, "respiratory-emergencies");
assert.deepEqual(new Set(respiratoryEmergenciesSubject.topics.flatMap(topic => topic.legacyLessonIds)), new Set(expectedLegacyLevels.keys()));
assert.equal(new Set(questions.map(q => q.id)).size, questions.length, "New question IDs must be unique");
for (const topic of respiratoryEmergenciesSubject.topics) {
  assert.equal(topic.review.status, "independent-review-required");
  assert.equal(topic.assessment.length, 4, topic.id + ": expected four final learning tasks");
  assert.ok(new Set(topic.steps.flatMap(step => step.illustration ? [step.illustration.id] : [])).size >= 2, topic.id + ": needs distinct useful illustrations");
  for (const id of topic.legacyLessonIds) {
    const legacy = clinicalLessons.find(lesson => lesson.id === id);
    assert.ok(legacy, topic.id + ": must retain an existing lesson");
    assert.equal(legacy.course, "respiratory-emergencies");
    assert.equal(topic.level, expectedLegacyLevels.get(id), id + ": legacy teaching level changed");
    assert.equal(topic.level, legacy.level ?? "Elev", id + ": level no longer matches the legacy lesson");
  }
  const sourceIds = new Set(topic.sources.map(source => source.id));
  const stepIds = new Set(topic.steps.map(step => step.id));
  for (const item of [...topic.steps, ...topic.steps.flatMap(step => step.check ? [step.check] : []), ...topic.assessment]) {
    assert.ok(item.sourceIds.length > 0, item.id + ": needs a supporting source");
    for (const id of item.sourceIds) assert.ok(sourceIds.has(id), item.id + ": unregistered source " + id);
    if ("revisitStepId" in item) assert.ok(stepIds.has(item.revisitStepId), item.id + ": must link to reachable revision");
  }
}
for (const q of questions.filter(item => item.kind === "oral")) {
  assert.equal(answerReady(q, null), false, q.id + ": merely opening oral self-assessment must not count as answering");
  assert.equal(assessAnswer(q, "covered").selfAssessed, true);
  assert.equal(assessAnswer(q, "practice").selfAssessed, true);
  assert.equal(assessAnswer(q, "practice").correct, false);
}

console.log("Respiratory emergencies: independent airway, silent-chest, CO₂/SpO₂, V/Q, dead-space and anaphylaxis fixtures; source links, legacy levels and oral self-assessment separation passed.");
