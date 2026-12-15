import assert from "node:assert/strict";
import { cardiologySubject } from "../src/features/theory/learning/cardiologyContent";
import { neuroSubject } from "../src/features/theory/learning/neuroContent";
import { answerReady, assessAnswer } from "../src/features/theory/learning/assessment";
import { learningTopics } from "../src/features/theory/learning/catalogue";
import { lessonById } from "../src/features/theory/lessons";
import type { LearningQuestion } from "../src/features/theory/learning/types";
import type { Answer } from "../src/features/patientCases/caseEngine";

const addedIds = new Set([
  "neuro-stroke-networks",
  "neuro-seizures",
  "neuro-transient-consciousness",
  "cardiology-pulmonary-embolism",
  "cardiology-aortic-syndromes",
]);
const topics = [...neuroSubject.topics, ...cardiologySubject.topics].filter(topic => addedIds.has(topic.id));
const topicById = new Map(learningTopics.map(topic => [topic.id, topic]));
const questions = new Map<string, LearningQuestion>();
const stepIds = new Set<string>();
let diagrams = 0;
assert.equal(topics.length, 5);

// Old routes remain first and keep their stable topic IDs. Historical progress
// is untouched; the existing first-batch fixtures continue to cover their keys.
assert.deepEqual(neuroSubject.topics.slice(0, 5).map(topic => topic.id), [
  "neuro-structure", "neuro-nerve-signals", "neuro-autonomic-control", "neuro-consciousness", "neuro-focal-deficits",
]);
assert.deepEqual(cardiologySubject.topics.slice(0, 4).map(topic => topic.id), [
  "cardiology-acs", "cardiology-heart-failure", "cardiology-rhythm", "cardiology-shock",
]);

for (const topic of topics) {
  assert.equal(topic.level, "Elev", topic.id + ": foundational mechanisms stay accessible to students");
  assert.equal(topic.review.status, "independent-review-required");
  assert.ok(topic.review.notes.length > 0);
  for (const id of topic.legacyLessonIds) assert.ok(lessonById(id), topic.id + ": missing legacy mapping " + id);
  for (const id of topic.prerequisites ?? []) {
    assert.ok(topicById.has(id), topic.id + ": missing prerequisite " + id);
    assert.equal(topicById.get(id)!.level, "Elev", topic.id + ": introductory topic must not require an advanced course");
  }
  const sourceIds = new Set(topic.sources.map(source => source.id));
  assert.equal(sourceIds.size, topic.sources.length);
  for (const source of topic.sources) {
    assert.equal(source.checked, "2026-12-15", source.id + ": depth sources require a new check date");
    assert.match(source.url, /^https:\/\//);
  }
  for (const step of topic.steps) {
    assert.ok(!stepIds.has(step.id), "Duplicate new step " + step.id);
    stepIds.add(step.id);
    assert.ok(step.body.length <= 2);
    const words = step.body.join(" ").trim().split(/\s+/u).filter(Boolean).length;
    assert.ok(words <= 60, step.id + ": short teaching block exceeds 60 words (" + words + ")");
    assert.ok(step.illustration || step.diagram || step.check, step.id + ": missing visual explanation or task");
    if (step.diagram) {
      diagrams++;
      assert.ok(step.diagram.items.length >= 2 && step.diagram.items.length <= 4);
    }
    assert.ok(step.sourceIds.length > 0);
    for (const id of step.sourceIds) assert.ok(sourceIds.has(id), step.id + ": missing source " + id);
  }
  assert.equal(topic.assessment.length, 4);
  assert.ok(new Set(topic.assessment.map(question => question.kind)).size >= 3);
  for (const question of [...topic.steps.flatMap(step => step.check ? [step.check] : []), ...topic.assessment]) {
    assert.ok(!questions.has(question.id), "Duplicate new question " + question.id);
    questions.set(question.id, question);
    assert.ok(topic.steps.some(step => step.id === question.revisitStepId), question.id + ": missing teaching link");
    for (const id of question.sourceIds) assert.ok(sourceIds.has(id), question.id + ": missing answer source " + id);
    assert.equal(answerReady(question, null), false);
    if (question.kind === "match") assert.ok(question.left.length <= 3, question.id + ": keep matching readable on phones");
    if (question.kind === "classify") assert.ok(question.items.length <= 3);
  }
}
assert.equal(stepIds.size, 29);
assert.equal(questions.size, 25);
assert.equal(diagrams, 16);

// Independent authored expectations: never derive the answer from question.correct.
// Each counterexample is a complete but clinically misleading answer. This is
// a regression check, not an independent clinical or professional approval.
const fixtures: readonly [id: string, right: Answer, wrong: Answer][] = [
  ["theory-neuro-depth-posterior", "posterior", "ear"],
  ["theory-neuro-depth-energy-order", ["flow", "energy", "function"], ["energy", "flow", "function"]],
  ["theory-neuro-depth-function-match", { words: "aphasia", pronunciation: "dysarthria", coordination: "ataxia" }, { words: "dysarthria", pronunciation: "aphasia", coordination: "ataxia" }],
  ["theory-neuro-depth-penumbra", "viable", "severity-clock"],
  ["theory-neuro-seizure-focal-check", "possible", "contact"],
  ["theory-neuro-seizure-unknown-start", "observed", "generalized"],
  ["theory-neuro-seizure-escalation", ["continuous", "no-recovery"], ["continuous", "known-alone"]],
  ["theory-neuro-seizure-observation", { stopped: "finding", response: "finding", postictal: "interpretation" }, { stopped: "finding", response: "finding", postictal: "finding" }],
  ["theory-neuro-syncope-jerks", "whole", "epilepsy"],
  ["theory-neuro-syncope-mechanism", { reflex: "reflex-mediated", posture: "orthostatic", rhythm: "cardiac" }, { reflex: "orthostatic", posture: "reflex-mediated", rhythm: "cardiac" }],
  ["theory-neuro-syncope-concern", ["exertion", "family"], ["exertion", "warmth"]],
  ["theory-neuro-syncope-ecg", "episode", "confirmed-reflex"],
  ["theory-cardiology-pe-filling", "reduced-filling", "direct-lv-clot"],
  ["theory-cardiology-pe-route", ["venous", "right", "pulmonary"], ["venous", "pulmonary", "right"]],
  ["theory-cardiology-pe-information", ["immobility", "syncope"], ["immobility", "no-leg-rule"]],
  ["theory-cardiology-pe-mechanism", { "capillary-flow": "mismatch", resistance: "rv-load", "through-flow": "lv-filling" }, { "capillary-flow": "mismatch", resistance: "lv-filling", "through-flow": "rv-load" }],
  ["theory-cardiology-aorta-combined", "shared", "separate"],
  ["theory-cardiology-aorta-terms", { dilation: "aneurysm", split: "dissection", escape: "rupture" }, { dilation: "aneurysm", split: "rupture", escape: "dissection" }],
  ["theory-cardiology-aorta-branch", "branch-flow", "pain-only"],
  ["theory-cardiology-aorta-clues", ["onset", "neurology"], ["onset", "ecg-proof"]],
];

const covered = new Set<string>();
for (const [id, right, wrong] of fixtures) {
  const question = questions.get(id);
  assert.ok(question, "Missing independently specified question " + id);
  assert.equal(answerReady(question, right), true, id + ": expected answer is incomplete");
  assert.equal(answerReady(question, wrong), true, id + ": counterexample is not a valid submission");
  assert.equal(assessAnswer(question, right).correct, true, id + ": expected answer rejected");
  assert.equal(assessAnswer(question, wrong).correct, false, id + ": clinical misconception accepted");
  covered.add(id);
}
assert.equal(covered.size, 20);
assert.deepEqual([...questions.values()].filter(question => question.kind !== "oral").map(question => question.id).sort(), [...covered].sort());

const oralIds = [
  "theory-neuro-depth-stroke-oral",
  "theory-neuro-seizure-oral",
  "theory-neuro-syncope-oral",
  "theory-cardiology-pe-oral",
  "theory-cardiology-aorta-oral",
];
for (const id of oralIds) {
  const question = questions.get(id);
  assert.ok(question && question.kind === "oral", "Missing oral preparation task " + id);
  assert.equal(question.points.length, 3);
  assert.equal(assessAnswer(question, "covered").selfAssessed, true);
  assert.equal(assessAnswer(question, "covered").correct, true);
  assert.equal(assessAnswer(question, "practice").selfAssessed, true);
  assert.equal(assessAnswer(question, "practice").correct, false);
}
console.log("Neuro/cardiac depth: 5 Elev topics, 29 steps, 25 questions, 16 diagrams; 40 independent scored assertions and 5 explicitly self-assessed oral tasks passed.");
