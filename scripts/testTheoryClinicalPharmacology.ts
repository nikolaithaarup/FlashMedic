import assert from "node:assert/strict";
import type { Answer } from "../src/features/patientCases/caseEngine";
import { answerReady, assessAnswer } from "../src/features/theory/learning/assessment";
import { learningTopics } from "../src/features/theory/learning/catalogue";
import { clinicalPharmacologyTopics, headInjuryScenario as scenario } from "../src/features/theory/learning/pharmacologyClinicalContent";
import { initialScenarioState, reduceScenario, scenarioNode, scenarioProblems } from "../src/features/theory/learning/scenario";

assert.deepEqual(clinicalPharmacologyTopics.map(t => t.id), ["pharm-antithrombotics", "pharm-diabetes-medicines", "pharm-psychotropics"]);
for (const topic of clinicalPharmacologyTopics) {
  assert.deepEqual(learningTopics.filter(t => t.id === topic.id), [topic]);
  assert.equal(topic.level, "Elev");
  assert.equal(topic.review.status, "independent-review-required");
  assert.ok(topic.steps.some(s => s.diagram) && topic.steps.some(s => s.illustration), topic.id);
  for (const step of topic.steps) assert.ok(step.body.length <= 2 && (step.diagram || step.illustration || step.check || step.scenario), step.id);
  for (const source of topic.sources) assert.equal(source.checked, ["pharm-clinical-empagliflozin", "pharm-clinical-metformin", "pharm-clinical-semaglutide"].includes(source.id) ? "2026-12-16" : "2026-12-15");
  for (const item of [...topic.steps, ...topic.assessment, ...topic.steps.flatMap(step => step.check ?? [])]) {
    assert.ok(item.sourceIds.length && item.sourceIds.every(id => topic.sources.some(source => source.id === id)));
  }
}

const questions = clinicalPharmacologyTopics.flatMap(topic => [...topic.assessment, ...topic.steps.flatMap(step => step.check ?? [])]);
// Each row pairs an independent answer with a complete but clinically misleading response.
const fixtures: [string, Answer, Answer][] = [
  ["clot-targets", { asa: "platelets", apixaban: "xa", warfarin: "vitamin" }, { asa: "platelets", apixaban: "vitamin", warfarin: "xa" }],
  ["clot-order", ["xa", "thrombin", "fibrin"], ["xa", "fibrin", "thrombin"]],
  ["clot-inr", "uncertain", "low"],
  ["clot-report", ["trend", "uncertainty"], ["trend", "dose"]],
  ["diabetes-child", "urgent", "later"],
  ["diabetes-target", "proximal", "glomerulus"],
  ["diabetes-actions", { aspart: "supply", glimepiride: "release", dapagliflozin: "loss" }, { aspart: "supply", glimepiride: "loss", dapagliflozin: "release" }],
  ["diabetes-mismatch", ["lunch", "exercise"], ["lunch", "short"]],
  ["psych-symptoms", { rigidity: "flag", nausea: "alone", jerks: "flag" }, { rigidity: "flag", nausea: "alone", jerks: "alone" }],
  ["psych-targets", { ssri: "uptake", olanzapine: "dopamine", depot: "release" }, { ssri: "dopamine", olanzapine: "uptake", depot: "release" }],
  ["psych-interaction", "toxicity", "breakdown"],
  ["psych-priority", ["abc", "history"], ["abc", "assume"]],
];
assert.deepEqual(questions.filter(q => q.kind !== "oral").map(q => q.id).sort(), fixtures.map(([id]) => "theory-pharm-" + id).sort());
for (const [id, expected, misconception] of fixtures) {
  const q = questions.find(q => q.id === "theory-pharm-" + id)!;
  assert.equal(answerReady(q, null), false);
  assert.equal(assessAnswer(q, expected).correct, true, id);
  assert.equal(assessAnswer(q, misconception).correct, false, id);
}
const oral = questions.filter(q => q.kind === "oral");
assert.equal(oral.length, 3);
for (const q of oral) {
  assert.equal(q.points.length, 3);
  assert.equal(assessAnswer(q, "covered").selfAssessed, true);
}

assert.deepEqual(scenarioProblems(scenario), []);
assert.equal(clinicalPharmacologyTopics[0].steps.find(step => step.scenario)?.scenario, scenario);
const start = initialScenarioState();
const node = (state: typeof start) => scenarioNode(scenario, state);
const select = (state: typeof start, choiceId: string) => reduceScenario(scenario, state, { kind: "select", choiceId });
const advance = (state: typeof start) => reduceScenario(scenario, state, { kind: "continue" });
assert.deepEqual(advance(start), start);
assert.equal(node(advance(select(select(start, "inr"), "name"))).id, "box");
let paths = 0;
for (const [first, secondNode, good, poor] of [["inr", "no-control", "expected", "inactive"], ["name", "box", "unknown", "assume"]]) {
  const second = advance(select(start, first));
  assert.equal(node(second).id, secondNode);
  for (const choice of [good, poor]) {
    const third = advance(select(second, choice));
    assert.equal(node(third).id, choice === good ? "decline" : "uncertain");
    for (const last of ["reassess", "wait"]) {
      const selected = select(third, last);
      assert.equal(node(selected), node(third));
      const summary = advance(selected);
      assert.equal(node(summary).kind, "summary");
      assert.equal(node(summary).id, last === "reassess" ? "priority" : "delay");
      assert.deepEqual(reduceScenario(scenario, summary, { kind: "undo" }), third);
      assert.deepEqual(reduceScenario(scenario, summary, { kind: "reset" }), start);
      paths++;
    }
  }
}
assert.equal(paths, 8);
assert.match(learningTopics.find(t => t.id === "pharm-drug-groups")!.steps.find(s => s.id === "pharm-groups-nitrate")!.body.join(" "), /nitroglycerin.+sildenafil er kontraindiceret/);
console.log("Clinical pharmacology: 3 Elev topics, 12 scored answer pairs, 3 oral rubrics, 8 head injury paths and nitrate warning passed.");
