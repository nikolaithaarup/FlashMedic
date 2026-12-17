import assert from "node:assert/strict";
import type { Answer } from "../src/features/patientCases/caseEngine";
import { answerReady, assessAnswer } from "../src/features/theory/learning/assessment";
import { endocrineSubject } from "../src/features/theory/learning/endocrineContent";
import { renalSubject } from "../src/features/theory/learning/renalContent";
import { initialScenarioState, reduceScenario, scenarioNode, scenarioProblems } from "../src/features/theory/learning/scenario";

const expected = [
  "endo-adrenal-crisis", "endo-thyroid-emergencies", "endo-hyperosmolar",
  "renal-chronic-dialysis", "renal-flank-pain", "renal-urology",
];
const topics = [...endocrineSubject.topics, ...renalSubject.topics].filter(topic => expected.includes(topic.id));
assert.deepEqual(topics.map(topic => topic.id), expected);
const questions = topics.flatMap(topic => {
  assert.equal(topic.level, "Elev");
  assert.ok(topic.steps.length >= 5);
  assert.ok(topic.steps.filter(step => step.illustration || step.diagram).length >= 3);
  assert.ok(topic.steps.every(step => step.body.length <= 2 && step.body.join(" ").split(/\s+/).length <= 55));
  assert.equal(topic.assessment.filter(q => q.kind === "oral").length, 1);
  return [...topic.steps.flatMap(step => step.check ? [step.check] : []), ...topic.assessment];
});

// Both columns give complete, valid learner answers. The last column probes a
// misconception, independently of the answer declared in the learning content.
const cases: [string, Answer, Answer][] = [
  ["endo-crisis-acth", "low", "both"],
  ["endo-crisis-history", ["withdrawal", "vomiting"], ["glucose", "vomiting"]],
  ["endo-crisis-match", { fever: "need", tablet: "uptake" }, { fever: "uptake", tablet: "need" }],
  ["endo-crisis-escalate", "both", "wait"],
  ["endo-thyroid-breath", "air", "history"],
  ["endo-thyroid-pattern", { hot: "high", cold: "low" }, { hot: "low", cold: "high" }],
  ["endo-thyroid-alert", "possible", "excluded"],
  ["endo-thyroid-observed", { rate: "fact", trigger: "idea", contact: "fact" }, { rate: "fact", trigger: "fact", contact: "fact" }],
  ["endo-hh-diuresis", "dry", "normal"],
  ["endo-hh-order", ["glucose", "spill", "water", "loss"], ["glucose", "water", "spill", "loss"]],
  ["endo-hh-insulin", "residual", "glucose"],
  ["endo-hh-report", ["drink", "urine"], ["drink", "family"]],
  ["renal-ckd-time", "duration", "symptom"],
  ["renal-ckd-pair", { egfr: "filter", albumin: "protein" }, { egfr: "protein", albumin: "filter" }],
  ["renal-ckd-risks", ["fluid", "high"], ["fluid", "low"]],
  ["renal-ckd-cloudy", "peritonitis", "cystitis"],
  ["renal-stone-ureter", "ureter", "renal-vein"],
  ["renal-stone-order", ["pelvis", "ureter", "bladder", "urethra"], ["pelvis", "urethra", "bladder", "ureter"]],
  ["renal-stone-fever", "possible", "stone"],
  ["renal-stone-redflags", ["fever", "confused"], ["groin", "colic"]],
  ["renal-uro-full", "retained", "low"],
  ["renal-uro-pair", { twist: "cord", swelling: "epididymis", retention: "bladder" }, { twist: "epididymis", swelling: "cord", retention: "bladder" }],
  ["renal-uro-prostate", "urethra", "ureter"],
  ["renal-uro-time", "now", "wait"],
];
assert.deepEqual(questions.filter(q => q.kind !== "oral").map(q => q.id).sort(), cases.map(([id]) => "theory-" + id).sort());
for (const [id, yes, no] of cases) {
  const question = questions.find(q => q.id === "theory-" + id)!;
  for (const [answer, correct] of [[yes, true], [no, false]] as const) {
    assert.ok(answerReady(question, answer), id);
    assert.equal(assessAnswer(question, answer).correct, correct, id);
  }
}
for (const oral of questions.filter(q => q.kind === "oral")) {
  assert.equal(answerReady(oral, null), false);
  assert.equal(assessAnswer(oral, "covered").selfAssessed, true);
  assert.equal(assessAnswer(oral, "practice").correct, false);
}

const scenario = topics[0].steps.find(step => step.id === "endo-crisis-case")?.scenario;
assert.ok(scenario);
assert.deepEqual(scenarioProblems(scenario), []);
const start = initialScenarioState();
assert.deepEqual(scenarioNode(scenario, start).readings?.map(item => item.value), ["82/48", "118", "5,4"]);
const paths = [
  ["support", "found-card", "both", "two-risks"],
  ["support", "found-card", "infection", "absorption"],
  ["card", "missing-card", "sugar", "glucose"],
  ["card", "missing-card", "risk", "history"],
];
for (const [first, middle, second, end] of paths) {
  let state = start;
  for (const [choiceId, next] of [[first, middle], [second, end]]) {
    const chosen = reduceScenario(scenario, state, { kind: "select", choiceId });
    assert.equal(scenarioNode(scenario, chosen), scenarioNode(scenario, state));
    state = reduceScenario(scenario, chosen, { kind: "continue" });
    assert.equal(scenarioNode(scenario, state).id, next);
  }
  assert.equal(scenarioNode(scenario, state).kind, "summary");
  assert.equal(scenarioNode(scenario, reduceScenario(scenario, state, { kind: "undo" })).id, middle);
  assert.deepEqual(reduceScenario(scenario, state, { kind: "reset" }), start);
}
console.log("Endocrine and renal depth: six Elev topics, 24 independent grading pairs, six self-assessments and four adrenal crisis paths passed.");
