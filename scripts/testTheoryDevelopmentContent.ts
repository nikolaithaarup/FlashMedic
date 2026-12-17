import assert from "node:assert/strict";
import { assessAnswer, answerReady } from "../src/features/theory/learning/assessment";
import { communicationSubject } from "../src/features/theory/learning/communicationContent";
import { developmentTopics } from "../src/features/theory/learning/developmentContent";
import { childCommunicationScenario } from "../src/features/theory/learning/developmentScenariosContent";
import { initialScenarioState, reduceScenario, scenarioNode, scenarioProblems, type ScenarioState } from "../src/features/theory/learning/scenario";
import type { LearningQuestion } from "../src/features/theory/learning/types";
import type { Answer } from "../src/features/patientCases/caseEngine";

const topicIds = ["com-child-regulation", "com-understanding-participation", "com-individual-communication"];
assert.deepEqual(developmentTopics.map(topic => topic.id), topicIds);
assert.ok(topicIds.every(id => communicationSubject.topics.some(topic => topic.id === id)), "Depth topics must be reachable through the existing subject");
assert.deepEqual(communicationSubject.topics.filter(topic => !topicIds.includes(topic.id)).map(topic => topic.id), ["com-dialogue", "com-development", "com-crisis", "com-crm", "com-handover", "com-health-illness", "com-access-culture"], "Existing communication topic order and IDs stay intact");

const questions = new Map<string, LearningQuestion>();
const stepIds = new Set<string>();
const sourceIds = new Set<string>();
let diagrams = 0;
for (const topic of developmentTopics) {
  assert.equal(topic.level, "Elev");
  assert.equal(topic.review.status, "independent-review-required");
  assert.deepEqual(topic.legacyLessonIds, topic.id === "com-understanding-participation" ? ["development-and-context", "patient-dialogue"] : ["development-and-context"], "New depth topics share the existing relevant legacy mapping");
  assert.equal(topic.assessment.length, 4);
  const topicSources = new Set(topic.sources.map(source => source.id));
  for (const source of topic.sources) {
    assert.equal(source.checked, "2026-12-15");
    assert.equal(new URL(source.url).protocol, "https:");
    sourceIds.add(source.id);
  }
  for (const prerequisite of topic.prerequisites ?? []) assert.ok(communicationSubject.topics.some(candidate => candidate.id === prerequisite));
  for (const step of topic.steps) {
    assert.ok(!stepIds.has(step.id));
    stepIds.add(step.id);
    assert.ok(step.body.length <= 2);
    assert.ok(step.illustration || step.diagram || step.check || step.scenario, "Meaningful teaching support missing from " + step.id);
    assert.ok(step.sourceIds.length > 0);
    for (const id of step.sourceIds) assert.ok(topicSources.has(id), "Missing source for " + step.id + ": " + id);
    if (step.diagram) {
      assert.ok(step.diagram.items.length >= 2 && step.diagram.items.length <= 4);
      diagrams += 1;
    }
  }
  for (const question of [...topic.steps.flatMap(step => step.check ? [step.check] : []), ...topic.assessment]) {
    assert.ok(!questions.has(question.id));
    questions.set(question.id, question);
    assert.ok(topic.steps.some(step => step.id === question.revisitStepId), "Revision must return to the relevant topic");
    assert.ok(question.sourceIds.length > 0);
    for (const id of question.sourceIds) assert.ok(topicSources.has(id), "Missing answer source: " + id);
  }
}
assert.equal(stepIds.size, 16);
assert.equal(questions.size, 15);
assert.equal(diagrams, 9);
assert.equal(developmentTopics.flatMap(topic => topic.steps).filter(step => step.illustration).length, 3);
assert.equal(sourceIds.size, 9);

// Separate answer expectations: these are stated from the source-backed teaching
// principles, not copied at runtime from question.correct. They are developer
// fixtures, not independent clinical or educational approval.
const fixtures: { id: string; accepted: Answer; misconception: Answer }[] = [
  { id: "theory-dev-concrete-explanation", accepted: "show", misconception: "detail" },
  { id: "theory-dev-regulation-match", accepted: { sequence: "small", unknown: "predict", support: "shared" }, misconception: { sequence: "predict", unknown: "small", support: "shared" } },
  { id: "theory-dev-regulation-multi", accepted: ["preference", "adapt"], misconception: ["preference", "hide"] },
  { id: "theory-dev-regulation-classify", accepted: { variable: "supported", cry: "unsupported", promise: "unsupported" }, misconception: { variable: "supported", cry: "supported", promise: "unsupported" } },
  { id: "theory-dev-meaning-choice", accepted: "meaning", misconception: "vocabulary" },
  { id: "theory-dev-participation-match", accepted: { why: "purpose", own: "voice", support: "help" }, misconception: { why: "purpose", own: "help", support: "voice" } },
  { id: "theory-dev-participation-classify", accepted: { repeat: "word", explain: "meaning", wish: "preference" }, misconception: { repeat: "meaning", explain: "word", wish: "preference" } },
  { id: "theory-dev-participation-multi", accepted: ["options", "reason"], misconception: ["options", "promise"] },
  { id: "theory-dev-new-change", accepted: "parallel", misconception: "settled" },
  { id: "theory-dev-individual-match", accepted: { response: "signal", sensory: "environment", baseline: "before" }, misconception: { response: "before", sensory: "environment", baseline: "signal" } },
  { id: "theory-dev-individual-classify", accepted: { cards: "observation", parent: "reported", intent: "assumption" }, misconception: { cards: "observation", parent: "observation", intent: "assumption" } },
  { id: "theory-dev-individual-multi", accepted: ["available", "time"], misconception: ["available", "infer"] },
];
assert.deepEqual(fixtures.map(fixture => fixture.id).sort(), [...questions.values()].filter(question => question.kind !== "oral").map(question => question.id).sort(), "Every scored answer needs a separately stated fixture");
for (const fixture of fixtures) {
  const question = questions.get(fixture.id)!;
  assert.equal(answerReady(question, fixture.accepted), true, fixture.id);
  assert.equal(assessAnswer(question, fixture.accepted).correct, true, fixture.id + " rejected the established response");
  assert.equal(assessAnswer(question, fixture.misconception).correct, false, fixture.id + " accepted the misconception");
}
assert.equal(answerReady(questions.get("theory-dev-individual-match")!, { response: "signal", sensory: "environment" }), false);

const oralFixtures = [
  { id: "theory-dev-regulation-oral", concepts: [/manchetten/, /støtte/, /smertefrihedsløfter/] },
  { id: "theory-dev-participation-oral", concepts: [/den unge/, /formålet/, /samtykkeregler/] },
  { id: "theory-dev-individual-oral", concepts: [/svarform/, /faren som kilde/, /klinisk vurdering/] },
];
assert.deepEqual(oralFixtures.map(fixture => fixture.id).sort(), [...questions.values()].filter(question => question.kind === "oral").map(question => question.id).sort());
for (const fixture of oralFixtures) {
  const question = questions.get(fixture.id)!;
  assert.equal(question.kind, "oral");
  if (question.kind !== "oral") throw new Error("Expected self-assessed oral exercise");
  for (const concept of fixture.concepts) assert.match(question.points.join(" "), concept);
  assert.equal(assessAnswer(question, "covered").selfAssessed, true);
  assert.equal(assessAnswer(question, "practice").correct, false);
}

const scenario = childCommunicationScenario;
assert.equal(scenario.id, "communication-case-child-needs");
assert.equal(scenario.decisions, 3);
assert.deepEqual(scenarioProblems(scenario), []);
assert.equal(developmentTopics.flatMap(topic => topic.steps).filter(step => step.scenario?.id === scenario.id).length, 1);

// Authored path expectations enumerate all 2 × 2 × 2 routes, including the
// informational gap from bypassing the child's own available communication.
const paths = [
  { choices: ["one-voice", "ask-alex", "reassess"], nodes: ["many-voices", "preferred-contact", "child-voice", "clinical-reassessment"] },
  { choices: ["one-voice", "ask-alex", "quiet-means-well"], nodes: ["many-voices", "preferred-contact", "child-voice", "reopen-assessment"] },
  { choices: ["one-voice", "parent-only", "reassess"], nodes: ["many-voices", "preferred-contact", "adult-report", "clinical-reassessment"] },
  { choices: ["one-voice", "parent-only", "quiet-means-well"], nodes: ["many-voices", "preferred-contact", "adult-report", "reopen-assessment"] },
  { choices: ["more-words", "ask-alex", "reassess"], nodes: ["many-voices", "contact-unresolved", "child-voice", "clinical-reassessment"] },
  { choices: ["more-words", "ask-alex", "quiet-means-well"], nodes: ["many-voices", "contact-unresolved", "child-voice", "reopen-assessment"] },
  { choices: ["more-words", "parent-only", "reassess"], nodes: ["many-voices", "contact-unresolved", "adult-report", "clinical-reassessment"] },
  { choices: ["more-words", "parent-only", "quiet-means-well"], nodes: ["many-voices", "contact-unresolved", "adult-report", "reopen-assessment"] },
];

const initial = initialScenarioState();
assert.deepEqual(reduceScenario(scenario, initial, { kind: "continue" }), initial, "Continue needs an explicit choice");
assert.deepEqual(reduceScenario(scenario, initial, { kind: "select", choiceId: "missing" }), initial);
for (const path of paths) {
  let state = initialScenarioState();
  const visited = [scenarioNode(scenario, state).id];
  for (const choiceId of path.choices) {
    const currentId = scenarioNode(scenario, state).id;
    state = reduceScenario(scenario, state, { kind: "select", choiceId });
    assert.equal(scenarioNode(scenario, state).id, currentId, "Selecting feedback must not silently advance");
    assert.equal(state.selectedId, choiceId);
    state = reduceScenario(scenario, state, { kind: "continue" });
    visited.push(scenarioNode(scenario, state).id);
  }
  assert.deepEqual(visited, path.nodes, path.choices.join(" → "));
  assert.equal(scenarioNode(scenario, state).kind, "summary");
  assert.equal(state.trail.length, 3);
  const reopened = reduceScenario(scenario, state, { kind: "undo" });
  assert.equal(scenarioNode(scenario, reopened).id, path.nodes[2]);
  assert.equal(reopened.selectedId, undefined, "Undo must allow a fresh choice");
  assert.deepEqual(reduceScenario(scenario, state, { kind: "reset" }), initial);
}

const observedPaths: string[] = [];
const walk = (state: ScenarioState, choices: string[]) => {
  const node = scenarioNode(scenario, state);
  if (node.kind === "summary") {
    observedPaths.push(choices.join("/"));
    return;
  }
  for (const choice of node.choices) {
    const selected = reduceScenario(scenario, state, { kind: "select", choiceId: choice.id });
    walk(reduceScenario(scenario, selected, { kind: "continue" }), [...choices, choice.id]);
  }
};
walk(initial, []);
assert.deepEqual(observedPaths.sort(), paths.map(path => path.choices.join("/")).sort(), "No unreviewed route may be hidden in the authored case");

let changed = reduceScenario(scenario, initial, { kind: "select", choiceId: "more-words" });
changed = reduceScenario(scenario, changed, { kind: "select", choiceId: "one-voice" });
changed = reduceScenario(scenario, changed, { kind: "continue" });
assert.equal(scenarioNode(scenario, changed).id, "preferred-contact", "Changing the selected option changes the branch");
changed = reduceScenario(scenario, changed, { kind: "undo" });
changed = reduceScenario(scenario, changed, { kind: "select", choiceId: "more-words" });
changed = reduceScenario(scenario, changed, { kind: "continue" });
assert.equal(scenarioNode(scenario, changed).id, "contact-unresolved", "An earlier choice can be replaced after undo");

console.log(`Development fixtures passed: ${developmentTopics.length} topics, ${stepIds.size} steps, ${questions.size} questions, ${diagrams} diagrams, ${sourceIds.size} source records; ${fixtures.length} independent answer expectations, ${oralFixtures.length} oral rubrics, ${paths.length} case paths.`);
