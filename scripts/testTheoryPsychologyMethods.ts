import assert from "node:assert/strict";
import type { Answer } from "../src/features/patientCases/caseEngine";
import { answerReady, assessAnswer } from "../src/features/theory/learning/assessment";
import { psychiatrySubject } from "../src/features/theory/learning/psychiatryContent";

const topic = psychiatrySubject.topics.find(item => item.id === "psy-fear-methods");
assert.ok(topic);
assert.equal(topic.level, "Elev");
assert.equal(topic.steps.length, 6);
assert.equal(topic.assessment.length, 4);
assert.ok(topic.steps.every(step => step.illustration || step.diagram || step.check));
const questions = [...topic.steps.flatMap(step => step.check ? [step.check] : []), ...topic.assessment];
const fixtures: [string, Answer, Answer][] = [
  ["control", "agency", "cue"],
  ["theory", { options: "appraisal", sound: "learning" }, { options: "learning", sound: "appraisal" }],
  ["method", "measure", "pain"],
  ["limits", ["outcome", "group"], ["equal", "group"]],
];
assert.deepEqual(questions.filter(q => q.kind !== "oral").map(q => q.id), fixtures.map(([id]) => "theory-psy-fear-" + id));
for (const [id, yes, no] of fixtures) {
  const question = questions.find(item => item.id === "theory-psy-fear-" + id)!;
  for (const [answer, correct] of [[yes, true], [no, false]] as const) {
    assert.ok(answerReady(question, answer));
    assert.equal(assessAnswer(question, answer).correct, correct, id);
  }
}
const oral = questions.find(q => q.kind === "oral");
assert.ok(oral);
assert.equal(oral.points.length, 3);
assert.equal(assessAnswer(oral, "covered").selfAssessed, true);
assert.equal(assessAnswer(oral, "practice").correct, false);

// Keep the interview sample, the analysed blood-sampling cohort and the
// planned-surgery cohort distinct. These are pain ratings, not a fear scale.
const interview = topic.steps.find(step => step.id === "psy-fear-recall")!;
assert.match(interview.body.join(" "), /128 studerende/);
const results = topic.steps.find(step => step.id === "psy-fear-trials")!;
assert.match(results.diagram!.title, /smertevurderinger/);
const [blood, cannula] = results.diagram!.items;
assert.match(blood.label, /Ott/);
assert.match(blood.detail, /98 raske.*Højere gennemsnitlig smerte/);
assert.match(cannula.label, /Dutt-Gupta/);
assert.match(cannula.detail, /101 patienter.*Ingen sikker forskel i smertetal/);
for (const id of ["psy-fear-ott", "psy-fear-dutt"]) assert.ok(results.sourceIds.includes(id));
console.log("Psychological methods: two theories, one interview study, two trial populations, four independent response pairs and oral self-assessment passed.");
