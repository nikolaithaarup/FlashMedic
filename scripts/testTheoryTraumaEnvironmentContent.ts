import assert from "node:assert/strict";
import { answerReady, assessAnswer } from "../src/features/theory/learning/assessment";
import { traumaSubject } from "../src/features/theory/learning/traumaContent";
import { environmentSubject } from "../src/features/theory/learning/environmentContent";
import { lessonById } from "../src/features/theory/lessons";
import type { LearningQuestion } from "../src/features/theory/learning/types";
import type { Answer } from "../src/features/patientCases/caseEngine";

const subjects = [traumaSubject, environmentSubject];
const topics = subjects.flatMap(subject => subject.topics);
const questions = new Map<string, LearningQuestion>();
const steps = new Set<string>();
assert.equal(topics.length, 14);
assert.equal(new Set(topics.map(topic => topic.id)).size, 14);
for (const topic of topics) {
  assert.equal(topic.review.status, "independent-review-required");
  assert.ok(topic.review.notes.length > 0);
  assert.ok(new Set(topic.steps.flatMap(step => step.illustration ? [step.illustration.id] : [])).size >= 2, topic.id + " needs distinct teaching views");
  for (const id of topic.legacyLessonIds) assert.ok(lessonById(id), topic.id + ": missing legacy mapping " + id);
  for (const step of topic.steps) {
    assert.ok(!steps.has(step.id), "Duplicate step " + step.id);
    steps.add(step.id);
    assert.ok(step.body.length <= 2, step.id + ": more than two paragraphs");
    const words = step.body.join(" ").trim().split(/\s+/).filter(Boolean).length;
    assert.ok(words <= 60, step.id + ": teaching block exceeds 60 words (" + words + ")");
    assert.ok(step.illustration || step.diagram || step.check, step.id + ": missing meaningful visual or task");
    assert.ok(step.sourceIds.length > 0);
    for (const id of step.sourceIds) assert.ok(topic.sources.some(source => source.id === id), step.id + ": missing source " + id);
  }
  assert.ok(new Set(topic.assessment.map(question => question.kind)).size >= 3, topic.id + ": assessment needs varied reasoning tasks");
  for (const question of [...topic.steps.flatMap(step => step.check ? [step.check] : []), ...topic.assessment]) {
    assert.ok(!questions.has(question.id), "Duplicate question " + question.id);
    questions.set(question.id, question);
    assert.ok(topic.steps.some(step => step.id === question.revisitStepId), question.id + ": missing revision step");
    assert.ok(question.sourceIds.length > 0);
    for (const id of question.sourceIds) assert.ok(topic.sources.some(source => source.id === id), question.id + ": missing source " + id);
    assert.equal(answerReady(question, null), false, question.id + ": unanswered task cannot count as ready");
  }
}
assert.equal(steps.size, 73);
// The accepted handover mentions what was visible as well as what was
// inaccessible. Both observations must be supplied by the vignette.
const exposure = questions.get("theory-ba-exposure");
assert.ok(exposure?.kind === "choice");
assert.match(exposure.prompt, /ingen mærker/i);
assert.match(exposure.prompt, /hudfold/i);
assert.equal(assessAnswer(exposure, "certain").correct, false);
assert.ok(steps.has("trauma-thorax-haemothorax-image"));
assert.equal(questions.size, 70);
assert.equal(traumaSubject.topics.find(topic => topic.id === "trauma-bariatric")?.level, "Elev");
assert.ok(traumaSubject.curriculum.pages.includes(46));
assert.equal(topics.find(topic => topic.id === "trauma-head")?.level, "Elev");
for (const id of ["trauma-spine", "environment-electrical", "environment-crush"]) {
  assert.equal(topics.find(topic => topic.id === id)?.level, "Behandler", id + ": preserve advanced legacy level");
}

// Authored factual expectations: no answers are read from question.correct.
// Each pair contains a complete correct response and a plausible complete error.
// These regression fixtures are not independent professional clinical approval.
const fixtures: readonly [id: string, right: Answer, wrong: Answer][] = [
  ["theory-ba-exposure", "limited", "normal"],
  ["theory-ba-priority", "urgent", "measure"],
  ["theory-ba-pressure", ["over", "fit"], ["adjust", "fit"]],
  ["theory-ba-handover", { bruise: "seen", bleed: "suspected", response: "seen" }, { bruise: "seen", bleed: "seen", response: "seen" }],
  ["theory-trauma-mechanism-check", "search", "certain"],
  ["theory-trauma-energy-ratio", 4, 2],
  ["theory-trauma-blast-match", { wave: "pressure", fragment: "penetration", throw: "blunt" }, { wave: "penetration", fragment: "pressure", throw: "blunt" }],
  ["theory-trauma-low-energy", "medication", "low-risk"],
  ["theory-trauma-bleeding-trend", "worsening", "pain-only"],
  ["theory-trauma-bleed-order", ["loss", "filling", "stroke"], ["loss", "stroke", "filling"]],
  ["theory-trauma-bleed-hidden-multi", ["pleura", "pelvis"], ["pleura"]],
  ["theory-trauma-bleed-saturation", "fraction", "delivery"],
  ["theory-trauma-chest-match", { air: "pleural-air", blood: "pleural-blood", bruise: "tissue" }, { air: "tissue", blood: "pleural-blood", bruise: "pleural-air" }],
  ["theory-trauma-tension-order", ["pressure", "return", "filling"], ["return", "pressure", "filling"]],
  ["theory-trauma-haemothorax", ["ventilation", "loss"], ["ventilation"]],
  ["theory-trauma-thorax-deterioration", "urgent", "excluded"],
  ["theory-trauma-head-secondary-check", { impact: "primary", hypoxia: "secondary", hypotension: "secondary" }, { impact: "primary", hypoxia: "primary", hypotension: "secondary" }],
  ["theory-trauma-head-priority", "airway", "history"],
  ["theory-trauma-head-warnings", ["drowsy", "focal"], ["drowsy", "alcohol"]],
  ["theory-trauma-head-match", { anticoag: "risk", trend: "worsening", before: "cause" }, { anticoag: "cause", trend: "worsening", before: "risk" }],
  ["theory-trauma-neurogenic-check", "both", "all-neuro"],
  ["theory-trauma-spine-classify", { weakness: "neurological", vascular: "circulatory", reflexes: "neurological" }, { weakness: "neurological", vascular: "neurological", reflexes: "circulatory" }],
  ["theory-trauma-spine-intact", "finding", "excluded"],
  ["theory-trauma-spine-observations", ["motor", "breathing"], ["motor", "skin-proof"]],
  ["theory-trauma-compartment-check", "possible", "excluded"],
  ["theory-trauma-limb-classify", { cold: "circulation", pulse: "circulation", sensation: "nerve", movement: "nerve" }, { cold: "circulation", pulse: "nerve", sensation: "circulation", movement: "nerve" }],
  ["theory-trauma-open-fracture", "connection", "closed"],
  ["theory-trauma-limb-recheck", ["before-after", "time"], ["before-after"]],
  ["theory-trauma-abdomen-check", "reassess", "excluded"],
  ["theory-trauma-abdomen-match", { liver: "haemorrhage", bowel: "peritoneal", pelvic: "deep" }, { liver: "peritoneal", bowel: "haemorrhage", pelvic: "deep" }],
  ["theory-trauma-abdomen-normal-pressure", "still-risk", "no-injury"],
  ["theory-trauma-abdomen-information", ["trend", "timing"], ["timing"]],
  ["theory-environment-burn-check", "depth", "minor"],
  ["theory-environment-burn-classify", { sensation: "depth", area: "extent", stridor: "airway" }, { sensation: "extent", area: "depth", stridor: "airway" }],
  ["theory-environment-burn-sites", ["airway", "circular"], ["airway", "little-pain"]],
  ["theory-environment-burn-priority", "airway", "measure"],
  ["theory-environment-cold-check", "worse", "warm"],
  ["theory-environment-cold-match", { ground: "contact", wind: "air", wet: "moisture" }, { ground: "air", wind: "contact", wet: "moisture" }],
  ["theory-environment-cold-risks", ["floor", "ill"], ["floor", "indoors"]],
  ["theory-environment-cold-reading", "equipment", "normal"],
  ["theory-environment-hot-check", "possible", "excluded"],
  ["theory-environment-hot-match", { exercise: "production", evaporate: "cooling", loss: "fluid" }, { exercise: "cooling", evaporate: "production", loss: "fluid" }],
  ["theory-environment-hot-warnings", ["confused", "seizure"], ["confused", "sweat"]],
  ["theory-environment-hot-temperature", "act", "wait"],
  ["theory-environment-drown-check", "assess", "resolved"],
  ["theory-environment-drown-order", ["breathing", "oxygen", "organs"], ["organs", "breathing", "oxygen"]],
  ["theory-environment-drown-history", ["timeline", "before"], ["timeline", "fresh"]],
  ["theory-environment-drown-priority", "resuscitate", "lungs"],
  ["theory-environment-electric-check", "whole", "skin"],
  ["theory-environment-electric-classify", { rhythm: "electrical", heat: "electrical", fall: "secondary" }, { rhythm: "electrical", heat: "secondary", fall: "electrical" }],
  ["theory-environment-electric-history", ["duration", "path"], ["duration", "skin-proof"]],
  ["theory-environment-electric-access", "isolate", "touch"],
  ["theory-environment-crush-check", "possible", "urine"],
  ["theory-environment-crush-match", { potassium: "rhythm", myoglobin: "kidney", fluid: "volume" }, { potassium: "kidney", myoglobin: "rhythm", fluid: "volume" }],
  ["theory-environment-crush-observe", ["abc", "limb"], ["abc", "wait"]],
  ["theory-environment-crush-compartment", "distinction", "same"],
];

assert.equal(fixtures.length, 56);
assert.equal(new Set(fixtures.map(([id]) => id)).size, fixtures.length);
for (const [id, right, wrong] of fixtures) {
  const question = questions.get(id);
  assert.ok(question, "Missing independently specified question " + id);
  assert.equal(answerReady(question, right), true, id + ": correct fixture not ready");
  assert.equal(answerReady(question, wrong), true, id + ": incorrect fixture not ready");
  assert.equal(assessAnswer(question, right).correct, true, id + ": factual answer rejected");
  assert.equal(assessAnswer(question, wrong).correct, false, id + ": misconception accepted");
}
for (const question of questions.values()) {
  if (question.kind !== "oral") {
    assert.ok(fixtures.some(([id]) => id === question.id), question.id + ": no independent factual fixture");
    continue;
  }
  assert.equal(assessAnswer(question, "covered").correct, true);
  assert.equal(assessAnswer(question, "covered").selfAssessed, true);
  assert.equal(assessAnswer(question, "practice").correct, false);
  assert.equal(assessAnswer(question, "practice").selfAssessed, true);
}

console.log(`Trauma/environment fixtures passed: ${subjects.length} subjects, ${topics.length} topics, ${steps.size} short steps, ${questions.size} questions; 56 independent right/wrong fixtures and 14 explicit oral self-assessments. Clinical approval remains outstanding.`);
