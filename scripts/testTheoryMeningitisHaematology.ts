import assert from "node:assert/strict";
import type { Answer } from "../src/features/patientCases/caseEngine";
import { assessAnswer, answerReady } from "../src/features/theory/learning/assessment";
import { subjectById } from "../src/features/theory/learning/catalogue";
import { initialScenarioState, reduceScenario, scenarioNode, scenarioProblems } from "../src/features/theory/learning/scenario";
import { relativeOxygenDelivery } from "../src/features/theory/theoryModels";

const topics = [
  ["infection", "infection-meningitis"],
  ["heart", "blood-anaemia"],
  ["heart", "blood-haemostasis"],
  ["heart", "blood-marrow"],
].map(([subjectId, topicId]) => {
  const topic = subjectById(subjectId)?.topics.find(item => item.id === topicId);
  assert.ok(topic, topicId);
  assert.equal(topic.level, "Elev");
  assert.equal(topic.review.status, "independent-review-required");
  assert.ok(topic.steps.filter(step => step.diagram || step.illustration || step.model).length >= 3);
  assert.equal(topic.steps.filter(step => step.check).length, 1);
  assert.equal(topic.assessment.length, 4);
  assert.equal(new Set(topic.assessment.map(q => q.kind)).size, 4);
  for (const step of topic.steps) assert.ok(step.body.length <= 2);
  return topic;
});

const questions = topics.flatMap(topic => [...topic.assessment, ...topic.steps.flatMap(step => step.check ? [step.check] : [])]);
const scored = questions.filter(question => question.kind !== "oral");
// Independent answer keys and plausible misconceptions. Model values use a fixed 98% saturation.
const fixtures: [string, Answer, Answer][] = [
  ["theory-meningitis-infant", "urgent", "unlikely"],
  ["theory-meningitis-match", { meningitis: "inflammation", meningococcus: "bacterium", petechia: "spot" }, { meningitis: "bacterium", meningococcus: "inflammation", petechia: "spot" }],
  ["theory-meningitis-skin", ["visible", "spread"], ["proof", "spread"]],
  ["theory-meningitis-sepsis", "sepsis", "both"],
  ["theory-anaemia-early", "loss", "volume"],
  ["theory-anaemia-causes", { iron: "production", gut: "loss", lysis: "breakdown" }, { iron: "loss", gut: "production", lysis: "breakdown" }],
  ["theory-anaemia-model", 100, 80],
  ["theory-anaemia-history", ["periods", "stool"], ["iron", "stool"]],
  ["theory-haemostasis-knee", "joint", "skin"],
  ["theory-haemostasis-classify", { count: "platelets", eight: "coagulation", nine: "coagulation" }, { count: "coagulation", eight: "platelets", nine: "coagulation" }],
  ["theory-haemostasis-net", " FIBRIN! ", "fibrinogen"],
  ["theory-haemostasis-count", "function", "normal"],
  ["theory-marrow-cell-count", "neutrophils", "platelets"],
  ["theory-marrow-functions", { neutrophils: "defence", platelets: "plug", red: "oxygen" }, { neutrophils: "plug", platelets: "defence", red: "oxygen" }],
  ["theory-marrow-signs", ["subtle", "suppression"], ["confirmed", "suppression"]],
  ["theory-marrow-priority", "current", "temperature"],
];
assert.deepEqual(scored.map(question => question.id).sort(), fixtures.map(([id]) => id).sort());
for (const [id, correct, wrong] of fixtures) {
  const question = scored.find(q => q.id === id)!;
  assert.ok(answerReady(question, correct), id);
  assert.ok(answerReady(question, wrong), id);
  assert.equal(assessAnswer(question, correct).correct, true, id);
  assert.equal(assessAnswer(question, wrong).correct, false, id);
}
assert.equal(relativeOxygenDelivery(80, 98, 125), 100);
assert.equal(relativeOxygenDelivery(80, 98, 100), 80);
for (const question of questions.filter(q => q.kind === "oral")) {
  assert.ok(assessAnswer(question, "covered").selfAssessed);
  assert.equal(assessAnswer(question, "practice").correct, false);
}

const cases = topics.flatMap(topic => topic.steps.flatMap(step => step.scenario ? [step.scenario] : []));
assert.deepEqual(cases.map(item => item.id), ["infection-case-headache", "blood-case-chemotherapy"]);
const routes = [
  [["urgent", "handover", "risk", "proof", "skin-summary"], ["observe", "recheck", "drowsy", "clear", "contact-summary"]],
  [["urgent", "history", "past", "normal", "timing"], ["wait", "focus", "unknown", "adverse", "risk"]],
];
let paths = 0;
for (const [index, scenario] of cases.entries()) {
  assert.deepEqual(scenarioProblems(scenario), []);
  const initial = initialScenarioState();
  const arrival = scenarioNode(scenario, initial);
  assert.ok(arrival.kind === "decision");
  assert.match(arrival.choices.find(choice => choice.id !== "urgent")!.feedback, /farligt at vente/);
  for (const [first, branch, optionA, optionB, summary] of routes[index]) {
    const selected = reduceScenario(scenario, initial, { kind: "select", choiceId: first });
    assert.equal(scenarioNode(scenario, selected), arrival);
    const second = reduceScenario(scenario, selected, { kind: "continue" });
    assert.equal(scenarioNode(scenario, second).id, branch);
    for (const choiceId of [optionA, optionB]) {
      const confirmed = reduceScenario(scenario, second, { kind: "select", choiceId });
      const result = reduceScenario(scenario, confirmed, { kind: "continue" });
      assert.equal(scenarioNode(scenario, result).id, summary);
      assert.equal(scenarioNode(scenario, result).kind, "summary");
      assert.deepEqual(reduceScenario(scenario, result, { kind: "undo" }), second);
      assert.deepEqual(reduceScenario(scenario, result, { kind: "reset" }), initial);
      paths++;
    }
  }
}
assert.equal(paths, 8);
console.log("Meningitis and haematology passed. Four Elev topics, 16 independent answer pairs, four oral tasks and eight case paths.");
