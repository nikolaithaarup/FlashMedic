import assert from "node:assert/strict";
import type { Answer } from "../src/features/patientCases/caseEngine";
import { assessAnswer, answerReady } from "../src/features/theory/learning/assessment";
import { subjectById } from "../src/features/theory/learning/catalogue";

const subject = subjectById("geriatrics");
assert.ok(subject?.curriculum.pages.includes(41));
const topic = subject?.topics.find(item => item.id === "ger-rituals");
assert.ok(topic);
assert.equal(topic.level, "Elev");
assert.equal(topic.review.status, "independent-review-required");
assert.deepEqual(topic.legacyLessonIds, ["palliative-goals"]);
assert.deepEqual(topic.prerequisites, ["ger-palliation"]);
assert.equal(topic.steps.length, 5);
assert.deepEqual(topic.steps.map(step => step.diagram?.kind ?? step.illustration?.id ?? step.check?.kind), ["comparison", "comparison", "communication-consultation", "comparison", "choice"]);
const forms = topic.steps.find(step => step.id === "rituals-forms")?.diagram?.items;
assert.ok(forms?.some(item => item.label === "En salme"));
assert.ok(forms?.some(item => item.detail.includes("Koranen")));
assert.ok(forms?.some(item => item.label === "Stilhed"));

const questions = [...topic.steps.flatMap(step => step.check ? [step.check] : []), ...topic.assessment];
const fixtures: [string, Answer, Answer][] = [
  ["theory-rituals-change", "stop", "relative"],
  ["theory-rituals-question", "person", "habit"],
  ["theory-rituals-speaker", { patient: "own", son: "family", room: "practical" }, { patient: "family", son: "own", room: "practical" }],
  ["theory-rituals-quiet", ["privacy", "who"], ["custom", "who"]],
];
assert.deepEqual(questions.filter(q => q.kind !== "oral").map(q => q.id), fixtures.map(([id]) => id));
for (const [id, correct, wrong] of fixtures) {
  const question = questions.find(q => q.id === id)!;
  assert.equal(assessAnswer(question, correct).correct, true, id);
  assert.equal(assessAnswer(question, wrong).correct, false, id);
}
assert.equal(answerReady(questions.find(q => q.kind === "match")!, { patient: "own" }), false);
const oral = questions.find(q => q.kind === "oral");
assert.ok(oral && oral.points.length === 3);
assert.ok(assessAnswer(oral, "covered").selfAssessed);
assert.equal(assessAnswer(oral, "practice").correct, false);
console.log("End-of-life preferences passed. Four independent answer pairs and one oral exercise.");
