import assert from "node:assert/strict";
import { abdominalDepthTopics } from "../src/features/theory/learning/abdominalDepthContent";
import { digestionSubject } from "../src/features/theory/learning/digestionContent";
import { answerReady, assessAnswer } from "../src/features/theory/learning/assessment";
import { learningTopics } from "../src/features/theory/learning/catalogue";
import { lessonById } from "../src/features/theory/lessons";
import type { LearningQuestion } from "../src/features/theory/learning/types";
import type { Answer } from "../src/features/patientCases/caseEngine";

const expectedTopicIds = [
  "digest-appendicitis-peritoneum", "digest-ileus", "digest-biliary-obstruction", "digest-acute-pancreatitis",
];
assert.deepEqual(abdominalDepthTopics.map(topic => topic.id), expectedTopicIds);
assert.deepEqual(digestionSubject.topics.slice(0, 4).map(topic => topic.id), [
  "digest-food-route", "digest-accessory-organs", "digest-abdominal-assessment", "digest-bleeding-signs",
]);
assert.deepEqual(digestionSubject.topics.slice(4).map(topic => topic.id), expectedTopicIds);

const topicById = new Map(learningTopics.map(topic => [topic.id, topic]));
const questions = new Map<string, LearningQuestion>();
const stepIds = new Set<string>();
const sourceUrls = new Set<string>();
const illustrationIds = new Set<string>();
let diagrams = 0;
let longestBody = 0;

for (const topic of abdominalDepthTopics) {
  assert.equal(topic.level, "Elev");
  assert.equal(topic.review.status, "independent-review-required");
  assert.ok(topic.review.notes.length > 0);
  assert.ok(topic.legacyLessonIds.length > 0);
  for (const id of topic.legacyLessonIds) assert.ok(lessonById(id), topic.id + ": missing retained curriculum link " + id);
  for (const id of topic.prerequisites ?? []) {
    assert.ok(topicById.has(id), topic.id + ": missing prerequisite " + id);
    assert.equal(topicById.get(id)!.level, "Elev", topic.id + ": prerequisites must remain suitable for students");
  }
  const sourceIds = new Set(topic.sources.map(source => source.id));
  assert.equal(sourceIds.size, topic.sources.length, topic.id + ": duplicate source ID");
  for (const source of topic.sources) {
    assert.equal(source.checked, "2026-12-15");
    assert.match(source.url, /^https:\/\//);
    sourceUrls.add(source.url);
  }
  assert.equal(topic.steps.length, 6);
  for (const step of topic.steps) {
    assert.ok(!stepIds.has(step.id), "Duplicate new step " + step.id);
    stepIds.add(step.id);
    assert.ok(step.body.length <= 2);
    const words = step.body.join(" ").trim().split(/\s+/u).filter(Boolean).length;
    longestBody = Math.max(longestBody, words);
    assert.ok(words <= 65, step.id + ": focused body exceeds 65 words (" + words + ")");
    assert.ok(step.illustration || step.diagram || step.check, step.id + ": missing visual explanation or task");
    if (step.illustration) illustrationIds.add(step.illustration.id);
    if (step.diagram) {
      diagrams++;
      assert.ok(step.diagram.items.length >= 2 && step.diagram.items.length <= 3, step.id + ": keep the mechanism compact");
    }
    assert.ok(step.sourceIds.length > 0);
    for (const id of step.sourceIds) assert.ok(sourceIds.has(id), step.id + ": unresolved source " + id);
  }
  assert.equal(topic.assessment.length, 4);
  assert.ok(new Set(topic.assessment.map(question => question.kind)).size >= 3);
  for (const question of [...topic.steps.flatMap(step => step.check ? [step.check] : []), ...topic.assessment]) {
    assert.ok(!questions.has(question.id), "Duplicate new question " + question.id);
    questions.set(question.id, question);
    assert.ok(topic.steps.some(step => step.id === question.revisitStepId), question.id + ": unresolved revision step");
    assert.ok(question.sourceIds.length > 0);
    for (const id of question.sourceIds) assert.ok(sourceIds.has(id), question.id + ": unresolved answer-key source " + id);
    assert.equal(answerReady(question, null), false);
    if (question.kind === "match") assert.ok(question.left.length <= 3);
    if (question.kind === "classify") assert.ok(question.items.length <= 3);
  }
}
assert.equal(stepIds.size, 24);
assert.equal(questions.size, 20);
assert.equal(diagrams, 12);
assert.equal(sourceUrls.size, 19);
assert.deepEqual([...illustrationIds].sort(), ["endocrine-islet", "endocrine-pancreas", "gi-digestive", "gi-liver", "gi-peritoneum", "renal-kidney"]);

// Explicit expectations, written separately from the question definitions.
// Counterexamples are complete submissions representing real misconceptions.
// Passing these checks is not independent clinical or professional approval.
const fixtures: readonly [id: string, right: Answer, wrong: Answer][] = [
  ["theory-digest-appendix-no-fever", "possible", "excluded"],
  ["theory-digest-appendix-order", ["block", "pressure", "spread"], ["block", "spread", "pressure"]],
  ["theory-digest-appendix-pain-match", { diffuse: "visceral", local: "parietal" }, { diffuse: "parietal", local: "visceral" }],
  ["theory-digest-appendix-temporary-relief", "deterioration", "recovery"],
  ["theory-digest-ileus-stool", "not-excluded", "excluded"],
  ["theory-digest-ileus-classify", { adhesion: "mechanical", opioid: "motility", hernia: "mechanical" }, { adhesion: "mechanical", opioid: "mechanical", hernia: "mechanical" }],
  ["theory-digest-ileus-fluid-reason", "sequestration", "visible-only"],
  ["theory-digest-ileus-concern", ["persistent", "painful-hernia"], ["persistent", "sounds-safe"]],
  ["theory-digest-biliary-no-jaundice", "assess-now", "wait-yellow"],
  ["theory-digest-biliary-match", { cholecystitis: "gallbladder", cholangitis: "ducts", pancreatitis: "pancreas" }, { cholecystitis: "ducts", cholangitis: "gallbladder", pancreatitis: "pancreas" }],
  ["theory-digest-biliary-constant-pain", "can-steady", "must-waves"],
  ["theory-digest-biliary-observation", ["fever", "urine-stool"], ["fever", "no-yellow-safe"]],
  ["theory-digest-pancreas-breathing", "systemic", "pain-only"],
  ["theory-digest-pancreas-trypsin-order", ["production", "transport", "activation"], ["production", "activation", "transport"]],
  ["theory-digest-pancreas-enzyme-claim", "selected-precursors", "all-inactive"],
  ["theory-digest-pancreas-classify", { back: "observation", alcohol: "unsupported", breathing: "observation" }, { back: "observation", alcohol: "observation", breathing: "observation" }],
];
const covered = new Set<string>();
for (const [id, right, wrong] of fixtures) {
  const question = questions.get(id);
  assert.ok(question, "Missing independently specified question " + id);
  assert.equal(answerReady(question, right), true, id + ": expected answer is incomplete");
  assert.equal(answerReady(question, wrong), true, id + ": counterexample is not a valid submission");
  assert.equal(assessAnswer(question, right).correct, true, id + ": expected answer rejected");
  assert.equal(assessAnswer(question, wrong).correct, false, id + ": misconception accepted");
  covered.add(id);
}
assert.equal(covered.size, 16);
assert.deepEqual([...questions.values()].filter(question => question.kind !== "oral").map(question => question.id).sort(), [...covered].sort());

const oralIds = ["theory-digest-appendix-oral", "theory-digest-ileus-oral", "theory-digest-biliary-oral", "theory-digest-pancreas-oral"];
for (const id of oralIds) {
  const question = questions.get(id);
  assert.ok(question && question.kind === "oral", "Missing oral preparation task " + id);
  assert.equal(question.points.length, 3);
  assert.equal(assessAnswer(question, "covered").selfAssessed, true);
  assert.equal(assessAnswer(question, "covered").correct, true);
  assert.equal(assessAnswer(question, "practice").selfAssessed, true);
  assert.equal(assessAnswer(question, "practice").correct, false);
}
console.log(`Abdominal depth: 4 Elev topics, 24 steps, 20 questions, 12 diagrams, 6 illustration IDs, 19 source URLs; longest body ${longestBody} words. 32 explicit scored assertions and 4 self-assessed oral tasks passed.`);
