import assert from "node:assert/strict";
import type { Answer } from "../src/features/patientCases/caseEngine";
import { answerReady, assessAnswer } from "../src/features/theory/learning/assessment";
import { respiratoryEmergenciesSubject } from "../src/features/theory/learning/respiratoryEmergenciesContent";
import { failureMonitor, respiratoryFailureTopic, signalMonitor } from "../src/features/theory/learning/respiratoryFailureContent";
import { initialScenarioState, reduceScenario, scenarioNode, scenarioProblems } from "../src/features/theory/learning/scenario";
import type { LearningScenario } from "../src/features/theory/learning/types";

const topic = respiratoryEmergenciesSubject.topics.find(item => item.id === "acute-resp-failure");
assert.equal(topic, respiratoryFailureTopic);
assert.equal(topic.level, "Elev");
assert.deepEqual(topic.steps.flatMap(step => step.scenario ? [step.scenario] : []), [failureMonitor, signalMonitor]);
const questions = [...topic.steps.flatMap(step => step.check ? [step.check] : []), ...topic.assessment];
const fixtures: [string, Answer, Answer][] = [
  ["theory-failure-gas", "both", "only"],
  ["theory-failure-pairs", { saturation: "estimated", oxygen: "arterial-o2", carbon: "arterial-co2" },
    { saturation: "arterial-o2", oxygen: "estimated", carbon: "arterial-co2" }],
  ["theory-failure-mechanism", ["fatigue", "smaller", "less", "retained"], ["fatigue", "smaller", "retained", "less"]],
  ["theory-failure-recheck", ["shallow", "drowsy"], ["speech", "shallow"]],
];
assert.deepEqual(questions.filter(q => q.kind !== "oral").map(q => q.id), fixtures.map(([id]) => id));
for (const [id, yes, no] of fixtures) {
  const question = questions.find(q => q.id === id)!;
  for (const [answer, correct] of [[yes, true], [no, false]] as const) {
    assert.ok(answerReady(question, answer));
    assert.equal(assessAnswer(question, answer).correct, correct, id);
  }
}
const oral = questions.find(q => q.id === "theory-failure-oral")!;
assert.equal(assessAnswer(oral, "covered").selfAssessed, true);
assert.equal(assessAnswer(oral, "practice").correct, false);

function channels(scenario: LearningScenario) {
  assert.deepEqual(scenarioProblems(scenario), []);
  const node = scenarioNode(scenario, initialScenarioState());
  assert.equal(node.kind, "decision");
  return node.choices.map(({ label, trend }) => [label, trend?.unit, trend?.values]);
}
assert.deepEqual(channels(failureMonitor), [["SpO₂", "%", [93, 95, 97]], ["RF", "/min", [32, 21, 8]]]);
assert.deepEqual(channels(signalMonitor), [["Puls", "/min", [99, 48, 37]], ["SpO₂", "%", [93, 87, 81]]]);

// Enumerate the expected observations and exits independently of the case's links.
function checkPath(scenario: LearningScenario, route: [string, string][]) {
  let state = initialScenarioState();
  for (const [choiceId, next] of route) {
    const current = scenarioNode(scenario, state);
    const selected = reduceScenario(scenario, state, { kind: "select", choiceId });
    assert.equal(scenarioNode(scenario, selected), current, "Display the feedback before changing the observation");
    state = reduceScenario(scenario, selected, { kind: "continue" });
    assert.equal(scenarioNode(scenario, state).id, next);
    assert.equal(scenarioNode(scenario, reduceScenario(scenario, state, { kind: "undo" })), current);
  }
  assert.equal(scenarioNode(scenario, state).kind, "summary");
  assert.deepEqual(reduceScenario(scenario, state, { kind: "reset" }), initialScenarioState());
}
for (const [first, next, priority, distraction] of [
  ["frequency", "check-frequency", "ab", "history"], ["saturation", "check-saturation", "limited", "wait"],
]) {
  const start: [string, string] = [first, next];
  checkPath(failureMonitor, [start, [priority, "handover"], ["facts", "trend"]]);
  checkPath(failureMonitor, [start, [priority, "handover"], ["certain", "uncertain"]]);
  checkPath(failureMonitor, [start, [distraction, "urgent"], ["act", "trend"]]);
  checkPath(failureMonitor, [start, [distraction, "urgent"], ["gas", "uncertain"]]);
}
checkPath(signalMonitor, [["pulse", "recheck"], ["concordant", "patient"]]);
checkPath(signalMonitor, [["pulse", "recheck"], ["ignore", "signal"]]);
checkPath(signalMonitor, [["spo2", "weak"], ["parallel", "patient"]]);
checkPath(signalMonitor, [["spo2", "weak"], ["sensor", "signal"]]);

for (const fault of ["mixed", "unit", "number", "negative", "impossible", "duplicate", "field", "readings"]) {
  const broken = structuredClone(signalMonitor);
  const start = broken.nodes[0];
  assert.equal(start.kind, "decision");
  const channel = start.choices[0];
  switch (fault) {
    case "mixed": delete channel.trend; break;
    case "unit": channel.trend!.unit = ""; break;
    case "number": channel.trend!.values = [99, Number.NaN, 37]; break;
    case "negative": channel.trend!.values = [99, 48, -1]; break;
    case "impossible": start.choices[1].trend!.values = [102, 87, 81]; break;
    case "field": channel.trend!.field = "saturation"; break;
    case "duplicate": channel.label = start.choices[1].label; break;
    case "readings": start.readings = [{ label: "Puls", value: "62" }]; break;
  }
  assert.ok(scenarioProblems(broken).some(message => message.includes("monitor")), fault + " must fail validation");
}
console.log("Respiratory failure: gas interpretation, clinical priority, 12 monitor paths, 8 invalid channel fixtures and all graded answers passed.");
