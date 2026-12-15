import assert from "node:assert/strict";
import { assessAnswer, answerReady } from "../src/features/theory/learning/assessment";
import { pharmacologySubject } from "../src/features/theory/learning/pharmacologyContent";
import { poisoningSubject } from "../src/features/theory/learning/poisoningContent";
import { courseLessons, lessonById } from "../src/features/theory/lessons";
import { parseNumber, type Answer } from "../src/features/patientCases/caseEngine";
import type { LearningQuestion } from "../src/features/theory/learning/types";
import type { CourseId } from "../src/features/theory/types";

// Keep the first batch's exact expectations; new depth topics are checked independently.
const originalTopics = new Set(["pharm-drug-journey", "pharm-receptors", "pharm-half-life", "pharm-safe-administration", "pharm-drug-groups", "pharm-clearance", "tox-systematic-assessment", "tox-opioid-breathing", "tox-carbon-monoxide", "tox-toxidromes", "tox-antidotes-delayed"]);
const subjects = [pharmacologySubject, poisoningSubject].map(subject => ({ ...subject, topics: subject.topics.filter(topic => originalTopics.has(topic.id)) }));
const questions = new Map<string, LearningQuestion>();
const steps = new Set<string>();
const topicIds = new Set(subjects.flatMap(subject => subject.topics.map(topic => topic.id)));
for (const subject of subjects) {
  assert.deepEqual([...new Set(subject.topics.flatMap(topic => topic.legacyLessonIds))].sort(), courseLessons(subject.id as CourseId).map(lesson => lesson.id).sort(), subject.id + " retains every legacy topic integration");
  for (const topic of subject.topics) {
    assert.equal(topic.review.status, "independent-review-required");
    for (const id of topic.legacyLessonIds) assert.ok(lessonById(id), "Missing legacy lesson " + id);
    for (const prerequisite of topic.prerequisites ?? []) assert.ok(topicIds.has(prerequisite), "Missing prerequisite " + prerequisite);
    assert.ok(topic.assessment.length >= 4);
    assert.ok(topic.assessment.some(question => question.kind === "oral"));
    assert.ok(new Set(topic.steps.flatMap(step => step.illustration ? [step.illustration.id] : [])).size >= 2);
    const sourceIds = new Set(topic.sources.map(source => source.id));
    const localSteps = new Set(topic.steps.map(step => step.id));
    for (const source of topic.sources) assert.ok(source.url.startsWith("https://") && source.checked === "2026-12-14");
    for (const step of topic.steps) {
      assert.ok(!steps.has(step.id), "Duplicate step " + step.id);
      steps.add(step.id);
      assert.ok(step.body.length <= 2);
      assert.ok(step.sourceIds.length > 0);
      for (const id of step.sourceIds) assert.ok(sourceIds.has(id), "Unregistered step source " + id);
      if (step.diagram) assert.ok(step.diagram.items.length >= 2 && step.diagram.items.length <= 4);
    }
    for (const question of [...topic.steps.flatMap(step => step.check ? [step.check] : []), ...topic.assessment]) {
      assert.ok(!questions.has(question.id), "Duplicate question " + question.id);
      questions.set(question.id, question);
      assert.ok(localSteps.has(question.revisitStepId), "Revision must return to the same topic");
      assert.ok(question.sourceIds.length > 0);
      for (const id of question.sourceIds) assert.ok(sourceIds.has(id), "Unregistered answer source " + id);
      assert.ok(question.explanation.length >= 35);
    }
  }
}

// Expected responses and plausible misconceptions are independently stated here.
// They are never generated from the implementation's correct/answer fields.
const fixtures: { id: string; accepted: Answer; misconception: Answer }[] = [
  { id: "theory-pharm-adme-match", accepted: { absorption: "enter", distribution: "spread", metabolism: "change", excretion: "remove" }, misconception: { absorption: "enter", distribution: "spread", metabolism: "remove", excretion: "change" } },
  { id: "theory-pharm-iv-absorption", accepted: "direct", misconception: "instant" },
  { id: "theory-pharm-first-pass-order", accepted: ["intestinal", "liver", "systemic"], misconception: ["intestinal", "systemic", "liver"] },
  { id: "theory-pharm-metabolite-multi", accepted: ["active", "kidney"], misconception: ["same", "kidney"] },
  { id: "theory-pharm-adrenergic-match", accepted: { alpha1: "vessels", beta1: "heart", beta2: "bronchi" }, misconception: { alpha1: "heart", beta1: "vessels", beta2: "bronchi" } },
  { id: "theory-pharm-agonist-classify", accepted: { activate: "agonist", block: "antagonist", absorb: "kinetic" }, misconception: { activate: "agonist", block: "agonist", absorb: "kinetic" } },
  { id: "theory-pharm-potency", accepted: "potent", misconception: "maximum" },
  { id: "theory-pharm-response-multi", accepted: ["breathing", "whole"], misconception: ["breathing", "proof"] },
  { id: "theory-pharm-half-scale", accepted: 25, misconception: 50 },
  { id: "theory-pharm-half-number", accepted: 12.5, misconception: 25 },
  { id: "theory-pharm-half-amount", accepted: "fraction", misconception: "amount" },
  { id: "theory-pharm-half-accumulation", accepted: ["renal", "interval"], misconception: ["renal", "longer"] },
  { id: "theory-pharm-unclear-strength", accepted: "clarify", misconception: "same-volume" },
  { id: "theory-pharm-volume-number", accepted: 3, misconception: 27 },
  { id: "theory-pharm-safety-classify", accepted: { thousand: "unit", combo: "interaction", "wrong-person": "identity" }, misconception: { thousand: "interaction", combo: "unit", "wrong-person": "identity" } },
  { id: "theory-pharm-document-response", accepted: ["actual", "response"], misconception: ["planned", "response"] },
  { id: "theory-pharm-group-match", accepted: { salbutamol: "beta2", midazolam: "gaba", aspirin: "platelet", glucagon: "glycogen" }, misconception: { salbutamol: "beta2", midazolam: "gaba", aspirin: "glycogen", glucagon: "platelet" } },
  { id: "theory-pharm-nitrate-interaction", accepted: "hypotension", misconception: "absorption" },
  { id: "theory-pharm-clotting-classify", accepted: { platelet: "antiplatelet", coagulation: "anticoagulant", fibrin: "thrombolytic" }, misconception: { platelet: "antiplatelet", coagulation: "thrombolytic", fibrin: "anticoagulant" } },
  { id: "theory-pharm-sedation-monitoring", accepted: ["airway", "ventilation"], misconception: ["airway", "speaking"] },
  { id: "theory-pharm-clearance-halved", accepted: "doubles", misconception: "halves" },
  { id: "theory-pharm-clearance-units", accepted: { clearance: "litres-hour", volume: "litres", rate: "mg-hour" }, misconception: { clearance: "mg-hour", volume: "litres", rate: "litres-hour" } },
  { id: "theory-pharm-vd-number", accepted: 30, misconception: 480 },
  { id: "theory-pharm-vd-meaning", accepted: "tissue", misconception: "blood" },
  { id: "theory-tox-history-classify", accepted: { seen: "witnessed", said: "reported", box: "estimated" }, misconception: { seen: "witnessed", said: "reported", box: "witnessed" } },
  { id: "theory-tox-priority", accepted: "vital", misconception: "package" },
  { id: "theory-tox-exposure-multi", accepted: ["time-route", "other"], misconception: ["time-route", "no-symptoms"] },
  { id: "theory-tox-pupils", accepted: "clue", misconception: "certain" },
  { id: "theory-tox-normal-spo2", accepted: "ventilation", misconception: "safe" },
  { id: "theory-tox-brainstem", accepted: "brainstem", misconception: "cerebellum" },
  { id: "theory-tox-ventilation-number", accepted: 0.3, misconception: 1.2 },
  { id: "theory-tox-opioid-clues", accepted: ["slow", "contact"], misconception: ["slow", "pupil-alone"] },
  { id: "theory-tox-co-cluster", accepted: "not-exclude", misconception: "rule-out" },
  { id: "theory-tox-co-haemoglobin-short", accepted: "COHb", misconception: "oxyhæmoglobin" },
  { id: "theory-tox-co-timing-multi", accepted: ["exposure", "oxygen"], misconception: ["exposure", "single"] },
  { id: "theory-tox-co-mechanism", accepted: "transport", misconception: "pulse" },
  { id: "theory-tox-pattern-classify", accepted: { sweat: "sympathetic", dry: "antimuscarinic", clonus: "serotonin" }, misconception: { sweat: "antimuscarinic", dry: "sympathetic", clonus: "serotonin" } },
  { id: "theory-tox-alcohol-differential", accepted: "assess", misconception: "smell" },
  { id: "theory-tox-dry-skin", accepted: "muscarinic", misconception: "cholinergic" },
  { id: "theory-tox-serotonin-multi", accepted: ["exposure", "neuromuscular"], misconception: ["exposure", "pupil-proof"] },
  { id: "theory-tox-cholinergic-cluster", accepted: "cholinergic", misconception: "opioid-only" },
  { id: "theory-tox-delayed-match", accepted: { opioid: "duration", paracetamol: "injury", depot: "release" }, misconception: { opioid: "injury", paracetamol: "duration", depot: "release" } },
  { id: "theory-tox-naloxone-recurrence", accepted: "duration", misconception: "cure" },
  { id: "theory-tox-paracetamol-symptoms", accepted: "history", misconception: "awake" },
  { id: "theory-tox-delayed-information", accepted: ["pattern", "uncertainty"], misconception: ["pattern", "appearance"] },
];
for (const fixture of fixtures) {
  const question = questions.get(fixture.id);
  assert.ok(question, "Missing scenario " + fixture.id);
  assert.equal(answerReady(question, fixture.accepted), true, fixture.id);
  assert.equal(assessAnswer(question, fixture.accepted).correct, true, fixture.id + " rejected expected answer");
  assert.equal(assessAnswer(question, fixture.misconception).correct, false, fixture.id + " accepted misconception");
}
assert.deepEqual(fixtures.map(fixture => fixture.id).sort(), [...questions.values()].filter(question => question.kind !== "oral").map(question => question.id).sort(), "Every scored answer needs an independently stated fixture");
assert.equal(answerReady(questions.get("theory-pharm-adme-match")!, { absorption: "enter" }), false);
assert.equal(answerReady(questions.get("theory-pharm-adrenergic-match")!, { alpha1: "vessels", beta1: "vessels", beta2: "bronchi" }), false);
assert.equal(answerReady(questions.get("theory-tox-pattern-classify")!, { sweat: "sympathetic" }), false);
for (const spelling of ["carboxyhæmoglobin", "carboxyhaemoglobin", "CO-Hb", "COHb"]) assert.equal(assessAnswer(questions.get("theory-tox-co-haemoglobin-short")!, spelling).correct, true);
assert.equal(assessAnswer(questions.get("theory-tox-ventilation-number")!, parseNumber("0,3")).correct, true);
assert.equal(assessAnswer(questions.get("theory-pharm-half-number")!, parseNumber("12,5")).correct, true);
for (const question of questions.values()) {
  if (question.kind !== "oral") continue;
  assert.equal(assessAnswer(question, "covered").selfAssessed, true);
  assert.equal(assessAnswer(question, "practice").correct, false);
}
assert.equal(pharmacologySubject.topics.find(topic => topic.id === "pharm-clearance")?.level, "Paramediciner");
assert.equal(poisoningSubject.topics.find(topic => topic.id === "tox-antidotes-delayed")?.level, "Behandler");
assert.equal(poisoningSubject.topics.find(topic => topic.id === "tox-opioid-breathing")?.level, "Elev");
assert.equal(lessonById("clinical-opioids")?.level, "Behandler", "Elev foundation must not rewrite the retained lesson level");
for (const subject of subjects) {
  const topicQuestions = subject.topics.flatMap(topic => [...topic.steps.flatMap(step => step.check ? [step.check] : []), ...topic.assessment]);
  console.log(`${subject.title}: ${subject.topics.length} topics, ${subject.topics.flatMap(topic => topic.steps).length} steps, ${topicQuestions.length} questions, ${new Set(subject.topics.flatMap(topic => topic.sources.map(source => source.url))).size} source URLs.`);
}
console.log(`Pharmacology and poisoning fixtures passed: ${fixtures.length} independent factual/decision scenarios, 11 oral self-assessments, source links, retained lesson coverage and levels.`);
