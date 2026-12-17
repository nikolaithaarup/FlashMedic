import assert from "node:assert/strict";
import { assessAnswer, answerReady } from "../src/features/theory/learning/assessment";
import { lawSubject } from "../src/features/theory/learning/lawContent";
import { courseLessons, lessonById } from "../src/features/theory/lessons";
import type { Answer } from "../src/features/patientCases/caseEngine";
import type { LearningQuestion } from "../src/features/theory/learning/types";

const questions = new Map<string, LearningQuestion>();
const topicIds = new Set(lawSubject.topics.map(topic => topic.id));
const stepIds = new Set<string>();
const retained = [...new Set(lawSubject.topics.flatMap(topic => topic.legacyLessonIds))].sort();
assert.deepEqual(retained, courseLessons("law").map(lesson => lesson.id).sort(), "Retain all existing legal curriculum links");
assert.equal(lawSubject.topics.length, 9);
for (const topic of lawSubject.topics) {
  assert.equal(topic.review.status, "independent-review-required");
  assert.equal(topic.steps.length, 5);
  assert.equal(topic.assessment.length, 4);
  assert.equal(topic.steps.filter(step => step.diagram || step.illustration).length, 4);
  for (const id of topic.legacyLessonIds) assert.ok(lessonById(id));
  for (const id of topic.prerequisites ?? []) assert.ok(topicIds.has(id), "Missing prerequisite " + id);
  const registeredSources = new Set(topic.sources.map(source => source.id));
  for (const source of topic.sources) {
    assert.ok(source.url.startsWith("https://"));
    assert.equal(source.checked, "2026-12-14");
    assert.ok(source.scope === "law" || source.scope === "national");
  }
  const localSteps = new Set(topic.steps.map(step => step.id));
  for (const step of topic.steps) {
    assert.ok(!stepIds.has(step.id), "Duplicate step " + step.id);
    stepIds.add(step.id);
    assert.ok(step.body.length <= 2, "Short teaching paragraphs");
    assert.ok(step.sourceIds.length > 0);
    for (const id of step.sourceIds) assert.ok(registeredSources.has(id), "Unregistered teaching source " + id);
    if (step.diagram) assert.ok(step.diagram.items.length >= 2 && step.diagram.items.length <= 4);
  }
  for (const question of [...topic.steps.flatMap(step => step.check ? [step.check] : []), ...topic.assessment]) {
    assert.ok(!questions.has(question.id), "Duplicate question " + question.id);
    questions.set(question.id, question);
    assert.ok(localSteps.has(question.revisitStepId), "Revision must return to the same topic");
    assert.ok(question.sourceIds.length > 0);
    for (const id of question.sourceIds) assert.ok(registeredSources.has(id), "Unregistered answer source " + id);
    assert.ok(question.explanation.length >= 35);
  }
}

// Expected decisions are stated separately from the answer fields in course data.
// Each misconception is a different legal proposition, not a generated wrong key.
// This validates content/engine agreement; it is not professional legal approval.
const fixtures: { id: string; accepted: Answer; misconception: Answer }[] = [
  { id: "theory-law-specific-refusal", accepted: "specific", misconception: "all" },
  { id: "theory-law-consent-match", accepted: { pressure: "voluntary", unknown: "information", old: "specific" }, misconception: { pressure: "information", unknown: "voluntary", old: "specific" } },
  { id: "theory-law-capacity-disagreement", accepted: "assess", misconception: "incapable" },
  { id: "theory-law-refusal-record", accepted: ["basis", "plan"], misconception: ["signature", "plan"] },
  { id: "theory-law-age16", accepted: "young", misconception: "both" },
  { id: "theory-law-child-classify", accepted: { parent: "supported", ignore: "wrong", young: "supported" }, misconception: { parent: "supported", ignore: "wrong", young: "wrong" } },
  { id: "theory-law-child-capacity", accepted: "substitute", misconception: "age-only" },
  { id: "theory-law-child-confidentiality", accepted: ["concrete", "needs"], misconception: ["concrete", "always"] },
  { id: "theory-law-report-concern", accepted: "report", misconception: "proof" },
  { id: "theory-law-report-classify", accepted: { seen: "observation", said: "statement", concern: "assessment" }, misconception: { seen: "observation", said: "observation", concern: "assessment" } },
  { id: "theory-law-report-leader", accepted: "personal", misconception: "removed" },
  { id: "theory-law-report-safety", accepted: ["protect", "contact"], misconception: ["protect", "confront"] },
  { id: "theory-law-19-habile", accepted: "no", misconception: "yes" },
  { id: "theory-law-19-conditions", accepted: ["person", "urgency"], misconception: ["person", "agreement"] },
  { id: "theory-law-18-19-match", accepted: { permanent: "substitute", unconscious: "urgent", capable: "consent" }, misconception: { permanent: "urgent", unconscious: "substitute", capable: "consent" } },
  { id: "theory-law-19-recovery", accepted: "renew", misconception: "whole" },
  { id: "theory-law-psych-relative", accepted: "criteria", misconception: "diagnosis" },
  { id: "theory-law-psych-roles", accepted: { doctor: "examine", police: "implement", receiving: "receive" }, misconception: { doctor: "implement", police: "examine", receiving: "receive" } },
  { id: "theory-law-psych-criteria", accepted: ["condition", "criterion"], misconception: ["condition", "past"] },
  { id: "theory-law-psych-least", accepted: "reassess", misconception: "fixed" },
  { id: "theory-law-force-match", accepted: { attack: "defence", harm: "necessity" }, misconception: { attack: "necessity", harm: "defence" } },
  { id: "theory-law-defence-ended", accepted: "not-defence", misconception: "still" },
  { id: "theory-law-force-conditions", accepted: ["necessary", "relative"], misconception: ["necessary", "word"] },
  { id: "theory-law-force-classify", accepted: { event: "useful", label: "insufficient", after: "useful" }, misconception: { event: "useful", label: "useful", after: "useful" } },
  { id: "theory-law-family-listen", accepted: "listen", misconception: "reject" },
  { id: "theory-law-confidential-classify", accepted: { student: "correct", colleague: "incorrect", limited: "correct" }, misconception: { student: "correct", colleague: "correct", limited: "correct" } },
  { id: "theory-law-handover-data", accepted: ["given", "uncertain"], misconception: ["given", "whole"] },
  { id: "theory-law-confidential-report", accepted: "duty", misconception: "wait" },
  { id: "theory-law-record-macro", accepted: "actual", misconception: "keep" },
  { id: "theory-law-record-classify", accepted: { report: "source", observed: "finding", judgment: "assessment" }, misconception: { report: "source", observed: "assessment", judgment: "finding" } },
  { id: "theory-law-record-advice", accepted: ["who", "what"], misconception: ["generic", "what"] },
  { id: "theory-law-record-correction", accepted: "trace", misconception: "erase" },
  { id: "theory-law-delegation-unclear", accepted: "clarify", misconception: "perform" },
  { id: "theory-law-delegation-match", accepted: { one: "concrete", frame: "framework", practice: "training" }, misconception: { one: "concrete", frame: "training", practice: "framework" } },
  { id: "theory-law-delegation-duties", accepted: ["instruct", "supervise"], misconception: ["instruct", "blank"] },
  { id: "theory-law-delegation-journal", accepted: "own", misconception: "none" },
];

for (const fixture of fixtures) {
  const question = questions.get(fixture.id);
  assert.ok(question, "Missing fixture question " + fixture.id);
  assert.equal(answerReady(question, fixture.accepted), true, fixture.id + " expected response ready");
  assert.equal(assessAnswer(question, fixture.accepted).correct, true, fixture.id + " accepted response");
  assert.equal(answerReady(question, fixture.misconception), true, fixture.id + " misconception must be a complete response");
  assert.equal(assessAnswer(question, fixture.misconception).correct, false, fixture.id + " misconception rejected");
}
assert.deepEqual(fixtures.map(fixture => fixture.id).sort(), [...questions.values()].filter(question => question.kind !== "oral").map(question => question.id).sort());
assert.equal(fixtures.length, 36);
const oral = [...questions.values()].filter(question => question.kind === "oral");
assert.equal(oral.length, 9);
for (const question of oral) {
  assert.equal(assessAnswer(question, "covered").selfAssessed, true);
  assert.equal(assessAnswer(question, "practice").correct, false);
}
assert.equal(answerReady(questions.get("theory-law-consent-match")!, { pressure: "voluntary" }), false);
assert.equal(answerReady(questions.get("theory-law-psych-roles")!, { doctor: "examine", police: "examine", receiving: "receive" }), false);
assert.equal(answerReady(questions.get("theory-law-report-classify")!, { seen: "observation" }), false);

for (const id of ["law-consent", "law-children", "law-safeguarding", "law-confidentiality", "law-records"]) assert.equal(lawSubject.topics.find(topic => topic.id === id)?.level, "Elev");
for (const id of ["law-urgent-care", "law-psychiatric-coercion", "law-emergency-force", "law-delegation"]) assert.equal(lawSubject.topics.find(topic => topic.id === id)?.level, "Behandler");
for (const id of ["emergency-consent-coercion", "professional-authority"]) assert.equal(lessonById(id)?.level, "Behandler", "Preserve historical advanced lesson " + id);
const sourceMap = new Map(lawSubject.topics.flatMap(topic => topic.sources).map(source => [source.id, source]));
assert.equal(sourceMap.get("law-health-2026")?.url, "https://www.retsinformation.dk/eli/lta/2026/896");
assert.equal(sourceMap.get("law-child-act-2026")?.url, "https://www.retsinformation.dk/eli/lta/2026/642");
assert.equal(sourceMap.get("law-journal-2025")?.url, "https://www.retsinformation.dk/eli/lta/2025/1361");
assert.equal(sourceMap.get("law-penal")?.url, "https://www.retsinformation.dk/eli/lta/2025/1294");
const reportingText = lawSubject.topics.find(topic => topic.id === "law-safeguarding")!.steps.flatMap(step => step.body).join(" ");
assert.match(reportingText, /§ 133/);
assert.doesNotMatch(reportingText, /§ 153/);

console.log(`Law content fixtures passed: ${lawSubject.topics.length} topics, ${stepIds.size} steps, ${questions.size} questions, ${fixtures.length} separate decision fixtures, ${oral.length} oral self-assessments, ${sourceMap.size} sources.`);
