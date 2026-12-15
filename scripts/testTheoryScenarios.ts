import assert from "node:assert/strict";
import { assessmentScenariosTopic, behaviourScenario, perfusionScenario, ventilationScenario } from "../src/features/theory/learning/assessmentScenariosContent";
import { assessAnswer, answerReady } from "../src/features/theory/learning/assessment";
import { initialScenarioState, reduceScenario, scenarioNode, scenarioProblems, type ScenarioState } from "../src/features/theory/learning/scenario";
import type { LearningScenario } from "../src/features/theory/learning/types";
import type { Answer } from "../src/features/patientCases/caseEngine";
import { perfusionPlotMaximum, relativePressureDifference } from "../src/features/theory/learning/perfusionModel";

// Analytic expectations stated from ΔP = Q × R, independently of chart rendering.
assert.equal(relativePressureDifference(100, 100), 100);
assert.equal(relativePressureDifference(50, 200), 100);
assert.equal(relativePressureDifference(50, 100), 50);
assert.equal(relativePressureDifference(125, 200), 250);
assert.equal(relativePressureDifference(25, 50), 12.5);
assert.equal(relativePressureDifference(0, 100), 0);
for (const flow of [25, 50, 75, 100, 125]) for (const resistance of [50, 75, 100, 125, 150, 175, 200]) {
  assert.ok(relativePressureDifference(flow, resistance) <= perfusionPlotMaximum, "Fixed graph scale must never flatten a permitted output");
}
assert.throws(() => relativePressureDifference(-1, 100), RangeError);
assert.throws(() => relativePressureDifference(100, 0), RangeError);
assert.throws(() => relativePressureDifference(Number.NaN, 100), RangeError);
assert.throws(() => relativePressureDifference(100, Number.POSITIVE_INFINITY), RangeError);

const cases = [ventilationScenario, perfusionScenario, behaviourScenario];
let paths = 0;
for (const scenario of cases) {
  assert.deepEqual(scenarioProblems(scenario), []);
  const start = initialScenarioState();
  assert.deepEqual(reduceScenario(scenario, start, { kind: "continue" }), start, "No advancing without a choice");
  assert.deepEqual(reduceScenario(scenario, start, { kind: "select", choiceId: "missing" }), start);
  const walk = (state: ScenarioState) => {
    const node = scenarioNode(scenario, state);
    if (node.kind === "summary") {
      assert.equal(state.trail.length, 2);
      assert.deepEqual(reduceScenario(scenario, state, { kind: "reset" }), start);
      const back = reduceScenario(scenario, state, { kind: "undo" });
      assert.equal(scenarioNode(scenario, back).kind, "decision");
      assert.equal(back.trail.length, 1);
      assert.equal(back.selectedId, undefined, "Undo reopens the prior decision for a new answer");
      paths += 1;
      return;
    }
    for (const choice of node.choices) {
      const selected = reduceScenario(scenario, state, { kind: "select", choiceId: choice.id });
      assert.equal(selected.trail.length, state.trail.length, "Selection reveals feedback without silently advancing");
      walk(reduceScenario(scenario, selected, { kind: "continue" }));
    }
  };
  walk(start);
}
assert.equal(paths, 12, "Both initial branches and both later choices in all three cases must finish");

function follow(scenario: LearningScenario, choices: string[]) {
  return choices.reduce((state, choiceId) => reduceScenario(scenario, reduceScenario(scenario, state, { kind: "select", choiceId }), { kind: "continue" }), initialScenarioState());
}
// Independently specified paths: a monitor shortcut must lead to the relevant
// limitation, not an invented improvement/deterioration or a treatment score.
assert.equal(scenarioNode(ventilationScenario, follow(ventilationScenario, ["saturation"])).id, "oxygen-limit");
assert.match(scenarioNode(ventilationScenario, follow(ventilationScenario, ["breathing"])).observation, /opioidindtag/);
assert.equal(scenarioNode(perfusionScenario, follow(perfusionScenario, ["pressure-only"])).id, "repeat-pressure");
assert.match(scenarioNode(perfusionScenario, follow(perfusionScenario, ["whole"])).observation, /kølige/);
const lowGlucose = scenarioNode(behaviourScenario, follow(behaviourScenario, ["somatic"]));
assert.deepEqual(lowGlucose.readings?.find(reading => reading.label === "Glukose"), { label: "Glukose", value: "2,3", unit: "mmol/l" });
assert.equal(scenarioNode(behaviourScenario, follow(behaviourScenario, ["label"])).id, "history-clue");
const corrected = reduceScenario(ventilationScenario, reduceScenario(ventilationScenario, initialScenarioState(), { kind: "select", choiceId: "saturation" }), { kind: "select", choiceId: "breathing" });
assert.equal(scenarioNode(ventilationScenario, reduceScenario(ventilationScenario, corrected, { kind: "continue" })).id, "breathing-findings", "Changed selection controls the branch");

const dangling = structuredClone(ventilationScenario);
const first = dangling.nodes[0];
assert.equal(first.kind, "decision");
if (first.kind === "decision") first.choices[0].nextNodeId = "missing-node";
assert.ok(scenarioProblems(dangling).some(error => error.includes("missing node")));
const loop = structuredClone(ventilationScenario);
const node = loop.nodes[0];
if (node.kind === "decision") node.choices[0].nextNodeId = node.id;
assert.ok(scenarioProblems(loop).some(error => error.includes("advance one stage")), "A loop cannot strand the learner");

const questions = [...assessmentScenariosTopic.assessment, ...assessmentScenariosTopic.steps.flatMap(step => step.check ? [step.check] : [])];
const fixtures: { id: string; yes: Answer; no: Answer }[] = [
  { id: "theory-reasoning-premature", yes: ["spo2", "behaviour"], no: ["spo2", "trend"] },
  { id: "theory-reasoning-functions", yes: { spo2: "ventilation", pressure: "flow", behaviour: "cause" }, no: { spo2: "flow", pressure: "ventilation", behaviour: "cause" } },
  { id: "theory-reasoning-pressure", yes: "compensation", no: "no-bleeding" },
  { id: "theory-reasoning-observation", yes: { rate: "finding", opioid: "interpretation", sweat: "finding" }, no: { rate: "finding", opioid: "finding", sweat: "finding" } },
];
assert.deepEqual(fixtures.map(item => item.id).sort(), questions.filter(question => question.kind !== "oral").map(question => question.id).sort());
for (const fixture of fixtures) {
  const question = questions.find(item => item.id === fixture.id)!;
  for (const [answer, correct] of [[fixture.yes, true], [fixture.no, false]] as const) {
    assert.ok(answerReady(question, answer));
    assert.equal(assessAnswer(question, answer).correct, correct, fixture.id);
  }
}
console.log(`Branching cases: ${paths} complete paths, explicit feedback/advance, correction/undo/reset, graph failures and ${fixtures.length * 2} independent answer expectations passed.`);
