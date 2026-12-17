import assert from "node:assert/strict";
import { assessAnswer } from "../src/features/theory/learning/assessment";
import { researchSubject } from "../src/features/theory/learning/researchContent";
import { distributionExample } from "../src/features/theory/learning/descriptiveStatistics";
import { diagnosticExample, riskExample } from "../src/features/theory/learning/evidenceModels";
import type { Answer } from "../src/features/patientCases/caseEngine";

// Freeze the original answer-key contract. Statistics depth has its own complete
// independent fixtures in testTheoryStatisticsDepth.ts.
const baselineIds = ["research-question", "research-appraisal", "research-numbers", "research-tests", "research-safety", "research-improvement"];
const baselineTopics = researchSubject.topics.filter(topic => baselineIds.includes(topic.id));
assert.deepEqual(baselineTopics.map(topic => topic.id), baselineIds);
const questions = baselineTopics.flatMap(topic => [...topic.assessment, ...topic.steps.flatMap(step => step.check ? [step.check] : [])]);
// Expected responses and contrasting misconceptions are authored separately from
// the answer keys. All numbers describe synthetic teaching examples.
const fixtures: { id: string; yes: Answer; no: Answer }[] = [
  { id: "source-authority", yes: "separate", no: "implement" },
  { id: "pico-match", yes: { students: "population", simulation: "comparison", retention: "outcome" }, no: { students: "outcome", simulation: "comparison", retention: "population" } },
  { id: "method-classify", yes: { frequency: "quantitative", experience: "qualitative", time: "quantitative" }, no: { frequency: "qualitative", experience: "quantitative", time: "quantitative" } },
  { id: "source-multi", yes: ["method", "population"], no: ["design", "likes"] },
  { id: "before-after", yes: "association", no: "cause" },
  { id: "randomisation", yes: "balance", no: "blind" },
  { id: "error-classify", yes: { severity: "confounding", dropout: "missing", wide: "imprecision" }, no: { severity: "imprecision", dropout: "missing", wide: "confounding" } },
  { id: "applicability", yes: ["setting", "benefit"], no: ["p-only", "title"] },
  { id: "arr-check", yes: 3, no: 25 },
  { id: "denominator-number", yes: 4, no: 6 },
  { id: "relative-number", yes: 25, no: 2 },
  { id: "risk-classify", yes: { difference: "five", relative: "fifty", nnt: "twenty" }, no: { difference: "fifty", relative: "five", nnt: "twenty" } },
  { id: "ppv-check", yes: 40, no: 60 },
  { id: "test-classify", yes: { "positive-ill": "tp", "negative-ill": "fn", "positive-well": "fp" }, no: { "positive-ill": "fp", "negative-ill": "fn", "positive-well": "tp" } },
  { id: "sensitivity-number", yes: 90, no: 45 },
  { id: "prevalence-choice", yes: "lower", no: "fixed" },
  { id: "incident-priority", yes: "patient", no: "report" },
  { id: "documentation-match", yes: { assessment: "care", record: "continuity", uth: "learning" }, no: { assessment: "learning", record: "continuity", uth: "care" } },
  { id: "nearmiss", yes: "investigate", no: "none" },
  { id: "system-multi", yes: ["placement", "interruption"], no: ["lazy", "always"] },
  { id: "pdsa-pilot", yes: "small", no: "all" },
  { id: "pdsa-order", yes: ["plan", "do", "study", "act"], no: ["plan", "do", "act", "study"] },
  { id: "measure-classify", yes: { plan: "process", understood: "outcome", duration: "balance" }, no: { plan: "outcome", understood: "process", duration: "balance" } },
  { id: "one-day", yes: "continue", no: "proven" },
];
for (const fixture of fixtures) {
  const q = questions.find(question => question.id === "theory-research-" + fixture.id);
  assert.ok(q, fixture.id);
  assert.equal(assessAnswer(q, fixture.yes).correct, true, fixture.id + " rejects the established answer");
  assert.equal(assessAnswer(q, fixture.no).correct, false, fixture.id + " accepts the misconception");
}
assert.deepEqual(fixtures.map(x => "theory-research-" + x.id).sort(), questions.filter(q => q.kind !== "oral").map(q => q.id).sort(), "Every deterministic task needs an independent positive and negative fixture");
assert.deepEqual(diagnosticExample(10), { truePositive: 90, falseNegative: 10, falsePositive: 90, trueNegative: 810, positivePredictivePercent: 50 });
assert.deepEqual(diagnosticExample(1), { truePositive: 9, falseNegative: 1, falsePositive: 99, trueNegative: 891, positivePredictivePercent: 100 / 12 });
assert.equal(diagnosticExample(50).positivePredictivePercent, 90);
for (let prevalence = 1; prevalence <= 50; prevalence++) {
  const cohort = diagnosticExample(prevalence);
  assert.equal(cohort.truePositive + cohort.falsePositive + cohort.trueNegative + cohort.falseNegative, 1000);
  assert.ok(Object.values(cohort).every(value => Number.isFinite(value) && value >= 0));
}
assert.deepEqual(riskExample(10), { baselinePercent: 10, treatedPercent: 5, absoluteReduction: 5, relativeReduction: 50, numberNeeded: 20 });
assert.equal(riskExample(2).numberNeeded, 100);
assert.equal(riskExample(20).numberNeeded, 10);
assert.equal(riskExample(3).numberNeeded, 67, "NNT rounds up after computing the reciprocal absolute difference");
for (const invalid of [-1, 0, 0.5, 51, NaN, Infinity]) assert.throws(() => diagnosticExample(invalid));
for (const invalid of [-1, 0, 0.5, 41, NaN, Infinity]) assert.throws(() => riskExample(invalid));
console.log(`Research and quality baseline: ${baselineTopics.length} topics, ${fixtures.length} independent answer pairs; risk and diagnostic-cohort invariants passed.`);

const presentation = researchSubject.topics.find(topic => topic.id === "research-presentation");
assert.ok(presentation && presentation.level === "Elev");
assert.equal(presentation.steps.length, 6);
assert.equal(presentation.steps.find(step => step.id === "presentation-chart")?.model?.kind, "distribution");
assert.deepEqual(presentation.steps.flatMap(step => step.diagram?.kind ?? step.illustration?.id ?? []), ["comparison", "sequence", "research-interval"]);
const rehearsal = distributionExample(24);
assert.deepEqual(rehearsal.values, [4, 5, 6, 7, 8, 9, 24]);
assert.equal(rehearsal.summary.mean, 9, "The average distractor must be true but conceal the difference");
const presentationQuestions = [...presentation.assessment, ...presentation.steps.flatMap(step => step.check ? [step.check] : [])];
const presentationFixtures: { id: string; yes: Answer; no: Answer }[] = [
  { id: "screen", yes: "describe", no: "average" },
  { id: "aids", yes: { compare: "bars", recall: "card", inspect: "notes" }, no: { compare: "notes", recall: "card", inspect: "bars" } },
  { id: "outline", yes: ["ask", "show", "follow"], no: ["ask", "follow", "show"] },
  { id: "access", yes: ["voice", "size"], no: ["size", "colour"] },
];
assert.deepEqual(presentationQuestions.filter(q => q.kind !== "oral").map(q => q.id).sort(),
  presentationFixtures.map(f => "theory-presentation-" + f.id).sort());
for (const fixture of presentationFixtures) {
  const q = presentationQuestions.find(item => item.id === "theory-presentation-" + fixture.id);
  assert.ok(q, fixture.id);
  assert.equal(assessAnswer(q, fixture.yes).correct, true, fixture.id);
  assert.equal(assessAnswer(q, fixture.no).correct, false, fixture.id);
}
assert.equal(presentationQuestions.filter(q => q.kind === "oral").length, 1);
console.log("Presentation: fictional chart values, 4 answer pairs and 1 oral rehearsal checked.");
