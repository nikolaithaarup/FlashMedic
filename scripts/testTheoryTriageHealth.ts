import assert from "node:assert/strict";
import type { Answer } from "../src/features/patientCases/caseEngine";
import { assessAnswer, answerReady } from "../src/features/theory/learning/assessment";
import { subjectById } from "../src/features/theory/learning/catalogue";
import { cyclists } from "../src/features/theory/learning/triagePracticeContent";
import { initialScenarioState, reduceScenario, scenarioNode, scenarioProblems } from "../src/features/theory/learning/scenario";

const questions = [["operations", "preparedness-triage-practice"], ["communication", "com-health-illness"]].flatMap(([subject, id]) => {
  const topic = subjectById(subject)!.topics.find(item => item.id === id)!;
  assert.equal(topic.level, "Elev");
  assert.ok(topic.steps.every(step => step.illustration || step.diagram || step.check || step.scenario));
  assert.equal(topic.assessment.filter(q => q.kind === "oral").length, 1);
  return [...topic.assessment, ...topic.steps.flatMap(step => step.check ? [step.check] : [])].filter(q => q.kind !== "oral");
});

const keys: [string, Answer, Answer][] = [
  ["triage-practice-update", ["voice", "breath"], ["voice", "address"]],
  ["triage-practice-fall", "cold", "equal"],
  ["triage-practice-sort", { name: "routine", skin: "urgent", air: "urgent" }, { name: "routine", skin: "routine", air: "urgent" }],
  ["triage-practice-report", { prior: "baseline", finding: "current", request: "resources" }, { prior: "current", finding: "baseline", request: "resources" }],
  ["health-check", "explain", "echo"],
  ["health-sort", { diagnosis: "condition", symptom: "experience", activity: "ability" }, { diagnosis: "experience", symptom: "condition", activity: "ability" }],
  ["health-context", ["worry", "others"], ["spread", "others"]],
  ["health-clarify", ["identify", "adapt", "verify"], ["adapt", "verify", "identify"]],
];
assert.deepEqual(questions.map(q => q.id).sort(), keys.map(([id]) => "theory-" + id).sort());
for (const [id, accepted, rejected] of keys) {
  const question = questions.find(q => q.id === "theory-" + id)!;
  for (const [answer, correct] of [[accepted, true], [rejected, false]] as const) {
    assert.ok(answerReady(question, answer));
    assert.equal(assessAnswer(question, answer).correct, correct, id);
  }
}
assert.deepEqual(scenarioProblems(cyclists), []);
for (const patient of ["liv", "bo"]) for (const reassess of [false, true]) for (const handover of [false, true]) {
  const second = reassess ? "recheck" : patient === "liv" ? "arm" : "wait";
  const third = reassess ? (handover ? "need" : "status") : (handover ? "own" : "assume");
  let state = initialScenarioState();
  for (const choiceId of [patient, second, third]) {
    const selected = reduceScenario(cyclists, state, { kind: "select", choiceId });
    assert.equal(selected.selectedId, choiceId);
    state = reduceScenario(cyclists, selected, { kind: "continue" });
    if (choiceId === patient) assert.equal(scenarioNode(cyclists, state).id, patient === "bo" ? "update" : "redirect");
    if (choiceId === second) assert.equal(scenarioNode(cyclists, state).id, reassess ? "support" : "gap");
  }
  assert.equal(scenarioNode(cyclists, state).id, handover ? "handover" : "partial");
  assert.equal(reduceScenario(cyclists, state, { kind: "undo" }).trail.length, 2);
  assert.deepEqual(reduceScenario(cyclists, state, { kind: "reset" }), initialScenarioState());
}
console.log("Triage and health communication passed: eight branching paths and eight independently keyed tasks.");
