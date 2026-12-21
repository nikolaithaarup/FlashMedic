import assert from "node:assert/strict";
import type { Answer } from "../src/features/patientCases/caseEngine";
import { answerReady, assessAnswer } from "../src/features/theory/learning/assessment";
import { calciumBlockerScenario as scenario } from "../src/features/theory/learning/calciumBlockerScenario";
import { cardiovascularPharmacologyTopics as topics } from "../src/features/theory/learning/cardiovascularPharmacology";
import { subjectById } from "../src/features/theory/learning/catalogue";
import { initialScenarioState, reduceScenario, scenarioNode, scenarioProblems } from "../src/features/theory/learning/scenario";

const ids = ["pharm-adrenergic", "pharm-cardiac-effects", "pharm-beta-blockers", "pharm-ace-arb", "pharm-calcium-blockers"];
assert.deepEqual(topics.map(topic => topic.id), ids);
assert.deepEqual(subjectById("pharmacology")?.topics.filter(topic => ids.includes(topic.id)), topics);
for (const topic of topics) {
  assert.equal(topic.level, "Elev");
  assert.equal(topic.review.status, "independent-review-required");
  const oral = topic.assessment.filter(q => q.kind === "oral");
  assert.equal(oral.length, 1, topic.id);
  const [rubric] = oral;
  assert.equal(rubric.points.length, 3, rubric.id);
  for (const answer of ["covered", "practice"]) {
    const result = assessAnswer(rubric, answer);
    assert.ok(result.selfAssessed, rubric.id);
    assert.equal(result.correct, answer === "covered", rubric.id);
  }
}

// Exercise each accepted answer against a complete, plausible misconception.
const fixtures: [string, Answer, Answer][] = [
  ["adr-locations", { a1: "narrow", a2: "less", b3: "relax" }, { a1: "less", a2: "narrow", b3: "relax" }],
  ["adr-renin", "renin", "aldosterone"],
  ["adr-airway", "bronchiole", "alveoli"],
  ["adr-feedback", ["release", "bind", "limit"], ["release", "limit", "bind"]],
  ["tropic-av", "av", "sa"],
  ["tropic-electric", { pace: "chrono", threshold: "bathmo", delay: "dromo" }, { pace: "chrono", threshold: "dromo", delay: "bathmo" }],
  ["tropic-relax", "unknown", "faster"],
  ["tropic-pair", ["force", "slow"], ["force", "fast"]],
  ["bb-dose", "prefer", "only"],
  ["bb-match", { car: "alpha", bis: "one", pro: "both" }, { car: "both", bis: "one", pro: "alpha" }],
  ["bb-glucose", "measure", "wait"],
  ["bb-targets", ["renin", "rate"], ["bronchi", "rate"]],
  ["raas-site", "at1", "at2"],
  ["raas-order", ["renin", "one", "ace", "ald"], ["renin", "ace", "one", "ald"]],
  ["raas-class", { los: "at1", ram: "ace", ena: "ace", can: "at1" }, { los: "ace", ram: "at1", ena: "ace", can: "at1" }],
  ["raas-urgent", "airway", "rash"],
  ["ccb-sort", { ver: "node", aml: "vessel", dil: "node" }, { ver: "node", aml: "node", dil: "node" }],
  ["ccb-pair", "node", "arb"],
  ["ccb-sequence", ["calcium", "relax", "wider", "resistance"], ["calcium", "relax", "resistance", "wider"]],
  ["ccb-observe", ["ecg", "trend"], ["ecg", "brand"]],
];
const questions = topics.flatMap(topic => [...topic.steps.flatMap(step => step.check ?? []), ...topic.assessment]);
const graded = questions.filter(q => q.kind !== "oral");
assert.deepEqual(graded.map(q => q.id).sort(), fixtures.map(([id]) => "theory-pharm-" + id).sort());
for (const [id, expected, misconception] of fixtures) {
  const q = graded.find(item => item.id === "theory-pharm-" + id)!;
  assert.ok(answerReady(q, expected) && answerReady(q, misconception), id);
  assert.equal(assessAnswer(q, expected).correct, true, id);
  assert.equal(assessAnswer(q, misconception).correct, false, id);
}

assert.deepEqual(scenarioProblems(scenario), []);
assert.equal(topics.find(t => t.id === "pharm-calcium-blockers")?.steps.find(s => s.scenario)?.scenario, scenario);
const start = initialScenarioState();
const node = (state: typeof start) => scenarioNode(scenario, state);
function choose(state: typeof start, choiceId: string) {
  assert.deepEqual(reduceScenario(scenario, state, { kind: "continue" }), state);
  const selected = reduceScenario(scenario, state, { kind: "select", choiceId });
  assert.equal(selected.selectedId, choiceId);
  assert.equal(node(selected), node(state), "Reading feedback must not advance the case");
  return reduceScenario(scenario, selected, { kind: "continue" });
}

assert.deepEqual(node(start).readings?.map(r => r.value), ["46", "102/64"]);
let paths = 0;
for (const [first, destination, preferred, alternative] of [
  ["abcde", "interaction", "av", "vessels"],
  ["list", "history", "taken", "duration"],
]) {
  const second = choose(start, first);
  assert.equal(node(second).id, destination);
  for (const response of [preferred, alternative]) {
    const third = choose(second, response);
    assert.equal(node(third).id, "handover");
    assert.deepEqual(node(third).readings?.map(r => r.value), ["36", "78/46"]);
    for (const report of ["findings", "cause"]) {
      const end = choose(third, report);
      assert.equal(node(end).kind, "summary");
      assert.equal(node(end).id, report === "findings" ? "summary" : "reassess");
      assert.deepEqual(reduceScenario(scenario, end, { kind: "undo" }), third);
      assert.deepEqual(reduceScenario(scenario, end, { kind: "reset" }), start);
      paths++;
    }
  }
}
assert.equal(paths, 8);
console.log(`Cardiovascular pharmacology: ${topics.length} Elev lessons with oral rubrics, ${fixtures.length} scored answer pairs and ${paths} bradycardia paths passed.`);
