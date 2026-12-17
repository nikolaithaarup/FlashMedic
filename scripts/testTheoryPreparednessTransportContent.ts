import assert from "node:assert/strict";
import { answerReady, assessAnswer } from "../src/features/theory/learning/assessment";
import { preparednessSubject } from "../src/features/theory/learning/preparednessContent";
import { transportSubject } from "../src/features/theory/learning/transportContent";
import { lessonById } from "../src/features/theory/lessons";
import type { LearningQuestion } from "../src/features/theory/learning/types";
import type { Answer } from "../src/features/patientCases/caseEngine";

const subjects = [preparednessSubject, transportSubject];
const topics = subjects.flatMap(subject => subject.topics).filter(topic => !["preparedness-triage-practice", "operations-police-cooperation"].includes(topic.id));
const questions = new Map<string, LearningQuestion>();
const steps = new Set<string>();
let diagrams = 0;
let illustrations = 0;
assert.equal(topics.length, 10);
assert.equal(new Set(topics.map(topic => topic.id)).size, 10);
for (const topic of topics) {
  assert.equal(topic.review.status, "independent-review-required");
  assert.ok(topic.review.notes.length > 0);
  for (const id of topic.legacyLessonIds) assert.ok(lessonById(id), topic.id + ": missing legacy mapping " + id);
  for (const source of topic.sources) assert.equal(source.checked, "2026-12-14", source.id + ": missing source-check date");
  for (const step of topic.steps) {
    assert.ok(!steps.has(step.id), "Duplicate step " + step.id);
    steps.add(step.id);
    assert.ok(step.body.length <= 2, step.id + ": more than two paragraphs");
    const words = step.body.join(" ").trim().split(/\s+/).filter(Boolean).length;
    assert.ok(words <= 60, step.id + ": teaching block exceeds 60 words (" + words + ")");
    assert.ok(step.illustration || step.diagram || step.check, step.id + ": missing meaningful visual or task");
    if (step.illustration) illustrations++;
    if (step.diagram) {
      diagrams++;
      assert.ok(step.diagram.items.length >= 2 && step.diagram.items.length <= 4, step.id + ": diagram needs two to four clear parts");
    }
    assert.ok(step.sourceIds.length > 0);
    for (const id of step.sourceIds) assert.ok(topic.sources.some(source => source.id === id), step.id + ": missing source " + id);
  }
  assert.ok(new Set(topic.assessment.map(question => question.kind)).size >= 3, topic.id + ": assessment needs varied reasoning tasks");
  for (const question of [...topic.steps.flatMap(step => step.check ? [step.check] : []), ...topic.assessment]) {
    assert.ok(!questions.has(question.id), "Duplicate question " + question.id);
    questions.set(question.id, question);
    assert.ok(topic.steps.some(step => step.id === question.revisitStepId), question.id + ": missing revision step");
    assert.ok(question.sourceIds.length > 0);
    for (const id of question.sourceIds) assert.ok(topic.sources.some(source => source.id === id), question.id + ": missing source " + id);
    assert.equal(answerReady(question, null), false, question.id + ": unanswered task cannot count as ready");
  }
}
assert.equal(steps.size, 50);
assert.equal(questions.size, 50);
assert.equal(diagrams, 30);
assert.equal(illustrations, 10);
assert.equal(diagrams + illustrations, 40);
for (const id of ["operations-command", "transport-bariatric"]) {
  assert.equal(topics.find(topic => topic.id === id)?.level, "Behandler", id + ": preserve advanced legacy level");
}
for (const topic of topics.filter(topic => !["operations-command", "transport-bariatric"].includes(topic.id))) {
  assert.equal(topic.level, "Elev", topic.id + ": introductory course remains accessible to students");
}

// These expectations are authored from the operational/educational principles,
// not generated from question.correct. Each row also rejects a complete error.
// They are regression evidence and do not provide professional approval.
const fixtures: readonly [id: string, right: Answer, wrong: Answer][] = [
  ["theory-ops-safety-check", "clarify", "others"],
  ["theory-ops-safety-classify", { smoke: "observation", cars: "observation", safe: "assumption" }, { smoke: "observation", cars: "assumption", safe: "observation" }],
  ["theory-ops-safety-change", ["wind", "route"], ["wind", "name"]],
  ["theory-ops-safety-resource", "specific", "count"],
  ["theory-ops-command-check", { police: "coordination", fire: "technical", health: "medical" }, { police: "technical", fire: "coordination", health: "medical" }],
  ["theory-ops-command-amk", "coordinate", "independent"],
  ["theory-ops-command-information", ["access", "patient"], ["access", "routine"]],
  ["theory-ops-command-transfer", ["brief", "confirm", "inform"], ["inform", "brief", "confirm"]],
  ["theory-ops-triage-check", "reassess", "label"],
  ["theory-ops-triage-priority", "breathing", "loud"],
  ["theory-ops-triage-classify", { drowsy: "patient", blocked: "capacity", team: "capacity" }, { drowsy: "capacity", blocked: "patient", team: "capacity" }],
  ["theory-ops-triage-order", ["assess", "prioritise", "review"], ["prioritise", "assess", "review"]],
  ["theory-ops-radio-check", "uncertain", "exact"],
  ["theory-ops-radio-order", ["send", "repeat", "verify"], ["send", "verify", "repeat"]],
  ["theory-ops-radio-group", "channel", "volume"],
  ["theory-ops-radio-classify", { seen: "fact", unknown: "uncertainty", need: "request" }, { seen: "fact", unknown: "request", need: "uncertainty" }],
  ["theory-ops-cooperation-check", "handover", "location"],
  ["theory-ops-cooperation-message", "specific", "later"],
  ["theory-ops-cooperation-match", { identity: "continuity", receiver: "ownership", route: "logistics" }, { identity: "ownership", receiver: "continuity", route: "logistics" }],
  ["theory-ops-cooperation-plan", ["roles", "change"], ["roles", "fixed"]],
  ["theory-transport-equipment-check", "both", "artifact"],
  ["theory-transport-equipment-match", { monitor: "information", bag: "support", slide: "movement" }, { monitor: "support", bag: "information", slide: "movement" }],
  ["theory-transport-equipment-readiness", ["training", "check"], ["training", "similar"]],
  ["theory-transport-equipment-incident", "potential", "no-harm"],
  ["theory-transport-move-check", "current", "habit"],
  ["theory-transport-move-match", { dizzy: "clinical", corner: "space", device: "capacity" }, { dizzy: "capacity", corner: "space", device: "clinical" }],
  ["theory-transport-move-order", ["plan", "move", "recheck"], ["plan", "recheck", "move"]],
  ["theory-transport-move-help", "adapt", "force"],
  ["theory-transport-ergo-check", "setup", "strength"],
  ["theory-transport-ergo-classify", { reach: "position", hold: "duration", sudden: "unexpected" }, { reach: "duration", hold: "position", sudden: "unexpected" }],
  ["theory-transport-ergo-improve", ["space", "aid"], ["space", "twist"]],
  ["theory-transport-ergo-team", "adjust", "continue"],
  ["theory-transport-journey-check", "whole", "drive"],
  ["theory-transport-journey-time", 50, 25],
  ["theory-transport-journey-secure", ["locking", "lines"], ["locking", "appearance"]],
  ["theory-transport-journey-change", "review", "schedule"],
  ["theory-transport-bariatric-check", "chain", "complete"],
  ["theory-transport-bariatric-breathing", "assess", "expected"],
  ["theory-transport-bariatric-match", { width: "route", strap: "fit", load: "capacity" }, { width: "fit", strap: "route", load: "capacity" }],
  ["theory-transport-bariatric-information", ["function", "equipment"], ["function", "weight-only"]],
];

assert.equal(fixtures.length, 40);
assert.equal(new Set(fixtures.map(([id]) => id)).size, fixtures.length);
for (const [id, right, wrong] of fixtures) {
  const question = questions.get(id);
  assert.ok(question, "Missing independently specified question " + id);
  assert.equal(answerReady(question, right), true, id + ": correct fixture not ready");
  assert.equal(answerReady(question, wrong), true, id + ": incorrect fixture not ready");
  assert.equal(assessAnswer(question, right).correct, true, id + ": factual answer rejected");
  assert.equal(assessAnswer(question, wrong).correct, false, id + ": misconception accepted");
}
let oralCount = 0;
for (const question of questions.values()) {
  if (question.kind !== "oral") {
    assert.ok(fixtures.some(([id]) => id === question.id), question.id + ": no independent factual fixture");
    continue;
  }
  oralCount++;
  assert.equal(assessAnswer(question, "covered").correct, true);
  assert.equal(assessAnswer(question, "covered").selfAssessed, true);
  assert.equal(assessAnswer(question, "practice").correct, false);
  assert.equal(assessAnswer(question, "practice").selfAssessed, true);
}
assert.equal(oralCount, 10);

console.log(`Preparedness/transport fixtures passed: ${subjects.length} subjects, ${topics.length} topics, ${steps.size} short steps, ${questions.size} questions, ${diagrams} accessible diagrams; 40 independent right/wrong fixtures and 10 explicit oral self-assessments. Professional review remains outstanding.`);


// Deliberately separate answer expectations for the two newly mapped B3 objectives.
const policeTopic = subjects.flatMap(subject => subject.topics).find(topic => topic.id === "operations-police-cooperation");
assert.ok(policeTopic);
assert.equal(policeTopic.level, "Elev");
assert.equal(policeTopic.review.status, "independent-review-required");
assert.equal(policeTopic.steps.length, 5);
assert.ok(policeTopic.steps.some(step => step.illustration?.id === "operations-police"));
const policeQuestions = [...policeTopic.assessment, ...policeTopic.steps.flatMap(step => step.check ? [step.check] : [])];
const policeFixtures: { id: string; correct: Answer; wrong: Answer }[] = [
  { id: "theory-ops-police-duty", correct: "care", wrong: "wait" },
  { id: "theory-ops-police-match", correct: { police: "investigation", rescue: "technical", health: "clinical" }, wrong: { police: "clinical", rescue: "technical", health: "investigation" } },
  { id: "theory-ops-police-training", correct: ["competence", "local"], wrong: ["reading", "assumption"] },
  { id: "theory-ops-police-confidential", correct: "basis", wrong: "all" },
];
for (const fixture of policeFixtures) {
  const question = policeQuestions.find(q => q.id === fixture.id);
  assert.ok(question, fixture.id);
  assert.ok(answerReady(question, fixture.correct));
  assert.ok(assessAnswer(question, fixture.correct).correct);
  assert.ok(answerReady(question, fixture.wrong));
  assert.equal(assessAnswer(question, fixture.wrong).correct, false);
}
assert.equal(policeQuestions.filter(q => q.kind === "oral").length, 1);
console.log("Police cooperation and training boundaries: four separate decision pairs and one oral rehearsal passed; local and practical training remain external.");
