import assert from "node:assert/strict";
import type { Answer } from "../src/features/patientCases/caseEngine";
import { answerReady, assessAnswer } from "../src/features/theory/learning/assessment";
import { subjectById } from "../src/features/theory/learning/catalogue";
import {
  vascularAssessment, vascularClinical, vascularModels, vascularTopics,
} from "../src/features/theory/learning/vascularMedicines";

assert.deepEqual(vascularTopics.map(topic => topic.id), ["pharm-platelet-therapy", "pharm-nitrates"]);
const lessons = subjectById("pharmacology")!.topics;
assert.deepEqual(lessons.filter(topic => vascularTopics.some(t => t.id === topic.id)), vascularTopics);
for (const topic of vascularTopics) {
  assert.equal(topic.level, "Elev");
  assert.equal(topic.review.status, "independent-review-required");
  assert.equal(topic.steps.filter(s => s.check).length, 1);
  assert.equal(topic.assessment.length, 4);
  for (const step of topic.steps) {
    if (step.check) assert.ok(vascularClinical[step.id]);
    else if (step.illustration) assert.ok(step.illustration.focus?.length, step.id);
    else if (!step.diagram) assert.ok(vascularClinical[step.id]?.pins?.length, step.id);
  }
  for (const question of topic.assessment) {
    const scene = vascularAssessment[question.id];
    assert.ok(scene?.focus?.length || scene?.pins?.length, question.id);
  }
  const oral = topic.assessment.filter(q => q.kind === "oral");
  assert.equal(oral.length, 1);
  assert.equal(oral[0].points.length, 3);
  for (const answer of ["covered", "practice"]) {
    const result = assessAnswer(oral[0], answer);
    assert.ok(result.selfAssessed);
    assert.equal(result.correct, answer === "covered");
  }
}

for (const model of Object.values(vascularModels)) {
  for (const frame of model.frames) assert.ok(frame.visual.focus.label, frame.label);
}

// Do not imply that assessing bleeding can wait for hypotension or a complete drug history.
const [platelets, nitrates] = vascularTopics;
const handover = platelets.steps.find(step => step.id === "pharm-platelet-report")!.body;
assert.match(handover[0], /straks.*stigende puls/i);
assert.doesNotMatch(handover[0], /faldende blodtryk|ændringen i puls, blodtryk/i);
assert.match(handover[1], /DOAK.*navn, dosis og sidste indtag/i);

// Screen by drug and time regardless of the indication for the PDE-5 inhibitor.
const safety = nitrates.steps.find(step => step.id === "pharm-nitrate-safety")!.body.join(" ");
assert.match(safety, /hvornår.*pulmonal arteriel hypertension.*prostata/i);
assert.match(safety, /nylig brug af PDE-5-hæmmere.*mistanke om infarkt i højre ventrikel/i);
assert.match(nitrates.steps.find(step => step.check)!.check!.prompt, /tadalafil.*prostata/i);
assert.match(nitrates.steps.find(step => step.id === "pharm-nitrate-signal")!.body.join(" "), /ikke kombineres med riociguat/i);

// Independently specify both correct submissions and realistic confusions.
const pairs: [string, Answer, Answer][] = [
  ["platelet-pair", "dual", "mixed"],
  ["platelet-class", { tic: "platelet", riv: "doac", dab: "doac", clo: "platelet" },
    { tic: "doac", riv: "doac", dab: "platelet", clo: "platelet" }],
  ["platelet-match", { dab: "thrombin", asa: "tx", tic: "adp" }, { dab: "tx", asa: "thrombin", tic: "adp" }],
  ["platelet-alarm", ["pulse", "bp"], ["pulse", "alert"]],
  ["nitrate-tadalafil", "avoid", "normal"],
  ["nitrate-order", ["veins", "return", "stress", "oxygen"], ["veins", "stress", "return", "oxygen"]],
  ["nitrate-flags", ["low", "valve"], ["low", "asa"]],
  ["nitrate-relief", "unclear", "angina"],
];
const questions = vascularTopics.flatMap(t => [...t.steps.flatMap(s => s.check ?? []), ...t.assessment]);
const graded = questions.filter(q => q.kind !== "oral");
assert.deepEqual(graded.map(q => q.id).sort(), pairs.map(([key]) => "theory-pharm-" + key).sort());
for (const [key, correct, misconception] of pairs) {
  const question = graded.find(q => q.id === "theory-pharm-" + key)!;
  for (const [answer, result] of [[correct, true], [misconception, false]] as const) {
    assert.ok(answerReady(question, answer), key);
    assert.equal(assessAnswer(question, answer).correct, result, key);
  }
}
console.log("Vascular medicines: two Elev lessons, marked teaching visuals, eight answer pairs and two oral rubrics verified.");
