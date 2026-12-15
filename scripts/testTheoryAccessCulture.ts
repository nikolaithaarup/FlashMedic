import assert from "node:assert/strict";
import type { Answer } from "../src/features/patientCases/caseEngine";
import { accessCulture as topic } from "../src/features/theory/learning/accessCultureContent";
import { answerReady, assessAnswer } from "../src/features/theory/learning/assessment";
import { communicationSubject } from "../src/features/theory/learning/communicationContent";

assert.deepEqual(communicationSubject.topics.filter(t => t.id === "com-access-culture"), [topic]);
for (const page of [35, 40, 43, 45]) assert.ok(communicationSubject.curriculum.pages.includes(page));
assert.equal(topic.level, "Elev");
assert.equal(topic.review.status, "independent-review-required");
assert.equal(topic.steps.length, 6);
assert.ok(topic.steps.some(s => s.diagram?.kind === "sequence"));
assert.ok(topic.steps.some(s => s.diagram?.kind === "comparison"));
const questions = [...topic.steps.flatMap(step => step.check ?? []), ...topic.assessment];
for (const item of [...topic.steps, ...questions]) {
  assert.ok(item.sourceIds.length && item.sourceIds.every(id => topic.sources.some(source => source.id === id && source.checked === "2026-12-15")));
}

// Check both alternatives that would pre-assign the daughter's role before asking Bo.
const answers: [string, Answer, Answer[]][] = [
  ["participation", "ask", ["exclude", "assign"]],
  ["observations", { login: "known", burden: "assumed", help: "known" }, [{ login: "known", burden: "known", help: "known" }]],
  ["perspectives", { letter: "design", habit: "norm", meal: "goal" }, [{ letter: "design", habit: "goal", meal: "norm" }]],
  ["options", ["paper", "verify"], [["paper", "delegate"], ["repeat", "verify"]]],
];
assert.deepEqual(questions.filter(q => q.kind !== "oral").map(q => q.id), answers.map(([id]) => "theory-access-" + id));
for (const [id, accepted, misconceptions] of answers) {
  const q = questions.find(q => q.id === "theory-access-" + id)!;
  assert.equal(assessAnswer(q, accepted).correct, true, id);
  for (const answer of misconceptions) {
    assert.ok(answerReady(q, answer));
    assert.equal(assessAnswer(q, answer).correct, false, id);
  }
}
const oral = questions.find(q => q.kind === "oral");
assert.ok(oral);
assert.equal(assessAnswer(oral, "covered").selfAssessed, true);
assert.match(oral.points[0], /norm, du selv har lært/);
assert.match(oral.points[1], /Lise og Bo/);
assert.match(oral.points[2], /Bos eget mål/);
console.log("Communication and access: 6 steps, 4 graded questions, 6 misconceptions and one self-assessed reflection passed.");
