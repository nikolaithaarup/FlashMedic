import assert from "node:assert/strict";
import { assessAnswer, answerReady } from "../src/features/theory/learning/assessment";
import { learningTopics } from "../src/features/theory/learning/catalogue";
import { pharmacologyBreadthTopics, medicineIllnessScenario } from "../src/features/theory/learning/pharmacologyBreadthContent";
import { initialScenarioState, reduceScenario, scenarioNode, scenarioProblems, type ScenarioState } from "../src/features/theory/learning/scenario";
import type { Answer } from "../src/features/patientCases/caseEngine";

assert.deepEqual(pharmacologyBreadthTopics.map(topic => topic.id), ["pharm-airway-inflammation", "pharm-kidney-perfusion"]);
const questions = pharmacologyBreadthTopics.flatMap(topic => [...topic.assessment, ...topic.steps.flatMap(step => step.check ? [step.check] : [])]);
for (const topic of pharmacologyBreadthTopics) {
  assert.equal(learningTopics.filter(item => item.id === topic.id).length, 1);
  assert.equal(topic.level, "Elev");
  assert.equal(topic.review.status, "independent-review-required");
  assert.equal(topic.steps.length, 7);
  for (const source of topic.sources) assert.equal(source.checked, "2026-12-15");
  for (const step of topic.steps) {
    assert.ok(step.body.length <= 2);
    assert.ok(step.illustration || step.diagram || step.check || step.scenario, step.id);
    for (const id of step.sourceIds) assert.ok(topic.sources.some(source => source.id === id));
  }
  for (const prerequisite of topic.prerequisites ?? []) assert.ok(learningTopics.some(item => item.id === prerequisite));
}

// Authored from receptor actions, physiology and the clinical limits. These
// expectations do not read a question's correct/accepted-answer fields.
const fixtures: { id: string; expected: Answer; misconception: Answer }[] = [
  { id: "theory-pharm-airway-targets", expected: { beta2: "activate", muscarinic: "block", steroid: "inflammation" }, misconception: { beta2: "block", muscarinic: "activate", steroid: "inflammation" } },
  { id: "theory-pharm-airway-agonist-antagonist", expected: "different-signals", misconception: "all-antagonists" },
  { id: "theory-pharm-airway-timing", expected: ["reassess", "steroid-limit"], misconception: ["pulse-proof", "steroid-limit"] },
  { id: "theory-pharm-airway-allergy-priority", expected: "functions", misconception: "resolved" },
  { id: "theory-pharm-kidney-mechanisms", expected: { loop: "transport", ace: "enzyme", arb: "receptor" }, misconception: { loop: "transport", ace: "receptor", arb: "enzyme" } },
  { id: "theory-pharm-kidney-context", expected: "changed-conditions", misconception: "unchanged-dose" },
  { id: "theory-pharm-kidney-potassium", expected: "not-predictable", misconception: "cancel" },
  { id: "theory-pharm-kidney-history", expected: ["fluid-urine", "actual-medicines"], misconception: ["fluid-urine", "otc-ignore"] },
];
assert.deepEqual(fixtures.map(item => item.id).sort(), questions.filter(question => question.kind !== "oral").map(question => question.id).sort(), "Every scored question requires independent complete positive and negative answers");
for (const fixture of fixtures) {
  const question = questions.find(item => item.id === fixture.id)!;
  for (const [answer, expected] of [[fixture.expected, true], [fixture.misconception, false]] as const) {
    assert.equal(answerReady(question, answer), true);
    assert.equal(assessAnswer(question, answer).correct, expected, fixture.id);
  }
}
assert.equal(answerReady(questions.find(item => item.id === "theory-pharm-kidney-mechanisms")!, { loop: "transport" }), false);

const scenario = medicineIllnessScenario;
const start = initialScenarioState();
assert.deepEqual(scenarioProblems(scenario), []);
assert.deepEqual(reduceScenario(scenario, start, { kind: "continue" }), start);
assert.deepEqual(reduceScenario(scenario, start, { kind: "select", choiceId: "missing" }), start);
let paths = 0;
function walk(state: ScenarioState) {
  const node = scenarioNode(scenario, state);
  if (node.kind === "summary") {
    assert.equal(state.trail.length, 3);
    assert.equal(node.id, "summary");
    assert.deepEqual(reduceScenario(scenario, state, { kind: "reset" }), start);
    const undone = reduceScenario(scenario, state, { kind: "undo" });
    assert.equal(scenarioNode(scenario, undone).id, "handover");
    assert.equal(undone.selectedId, undefined);
    paths++;
    return;
  }
  for (const choice of node.choices) {
    const selected = reduceScenario(scenario, state, { kind: "select", choiceId: choice.id });
    assert.equal(scenarioNode(scenario, selected).id, node.id, "Feedback must not silently advance the case");
    walk(reduceScenario(scenario, selected, { kind: "continue" }));
  }
}
walk(start);
assert.equal(paths, 8);
const follow = (choices: string[]) => choices.reduce((state, choiceId) => reduceScenario(scenario, reduceScenario(scenario, state, { kind: "select", choiceId }), { kind: "continue" }), start);
assert.equal(scenarioNode(scenario, follow(["perfusion"])).id, "medication-history");
assert.equal(scenarioNode(scenario, follow(["usual-medicine"])).id, "acute-change");
assert.equal(scenarioNode(scenario, follow(["usual-medicine", "diagnosis"])).id, "handover");
assert.deepEqual(scenarioNode(scenario, start).readings, [{ label: "BT", value: "94/58", unit: "mmHg" }, { label: "Puls", value: "104", unit: "/min" }]);
const changed = reduceScenario(scenario, reduceScenario(scenario, start, { kind: "select", choiceId: "usual-medicine" }), { kind: "select", choiceId: "perfusion" });
assert.equal(scenarioNode(scenario, reduceScenario(scenario, changed, { kind: "continue" })).id, "medication-history");
assert.match(scenarioNode(scenario, follow(["perfusion", "combined-risk", "findings"])).observation, /uden at gøre mistanken til en sikker diagnose/);
console.log(`Medicine breadth: 2 topics, 14 steps, 10 questions; ${fixtures.length * 2} independent answer expectations and ${paths} complete case paths passed.`);
