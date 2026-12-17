import assert from "node:assert/strict";
import { assessAnswer } from "../src/features/theory/learning/assessment";
import { researchSubject } from "../src/features/theory/learning/researchContent";
import {
  describeSample, distributionExample,
  DISTRIBUTION_AXIS_MAX, DISTRIBUTION_INITIAL, DISTRIBUTION_MIN, DISTRIBUTION_MAX,
} from "../src/features/theory/learning/descriptiveStatistics";
import type { Answer } from "../src/features/patientCases/caseEngine";

const topicIds = ["research-descriptive-centre", "research-descriptive-spread", "research-sampling-uncertainty"];
const topics = researchSubject.topics.filter(topic => topicIds.includes(topic.id));
assert.deepEqual(topics.map(topic => topic.id), topicIds, "The new topics are appended in their teaching order");
assert.equal(topics.flatMap(topic => topic.steps).length, 18);
assert.ok(topics.every(topic => topic.level === "Elev" && topic.review.status === "independent-review-required"));
const questions = topics.flatMap(topic => [...topic.assessment, ...topic.steps.flatMap(step => step.check ? [step.check] : [])]);
assert.equal(questions.length, 15);
assert.equal(new Set(questions.map(question => question.id)).size, questions.length);

// Expected responses and contrasting misconceptions are written independently
// of the content's correct/answer fields. No key is used to generate a fixture.
const fixtures: { id: string; yes: Answer; no: Answer }[] = [
  { id: "median-even", yes: 7.5, no: 8 }, // Sorted 4,5,10,12 -> (5+10)/2; not the midrange.
  { id: "mean-number", yes: 6, no: 5 }, // (3+4+5+6+12)/5 = 30/5.
  { id: "centre-match", yes: { sum: "mean", middle: "median", long: "outlier" }, no: { sum: "median", middle: "mean", long: "outlier" } },
  { id: "outlier-choice", yes: "mean-only", no: "both" },
  { id: "spread-classify", yes: { mean: "centre", median: "centre", range: "spread", sd: "spread" }, no: { mean: "centre", median: "centre", range: "spread", sd: "centre" } },
  { id: "range-number", yes: 13, no: 15 }, // 15 - 2, not the largest value alone.
  { id: "iqr-number", yes: 4, no: 14 }, // Supplied Q3 - Q1 = 9 - 5.
  { id: "sd-multi", yes: ["units", "variation"], no: ["units", "certain"] },
  { id: "ci-choice", yes: "estimate", no: "observations" },
  { id: "sampling-match", yes: { population: "all", sample: "selected", estimate: "mean" }, no: { population: "selected", sample: "all", estimate: "mean" } },
  { id: "precision-multi", yes: ["more", "bias"], no: ["more", "sd"] },
  { id: "interval-choice", yes: "uncertain", no: "equal" },
];
for (const fixture of fixtures) {
  const question = questions.find(item => item.id === "theory-statistics-" + fixture.id);
  assert.ok(question, fixture.id);
  assert.equal(assessAnswer(question, fixture.yes).correct, true, fixture.id + " rejects the established answer");
  assert.equal(assessAnswer(question, fixture.no).correct, false, fixture.id + " accepts the misconception");
}
assert.deepEqual(
  fixtures.map(fixture => "theory-statistics-" + fixture.id).sort(),
  questions.filter(question => question.kind !== "oral").map(question => question.id).sort(),
  "Every deterministic statistics task has an independent correct/incorrect fixture",
);
const medianQuestion = questions.find(question => question.id === "theory-statistics-median-even")!;
assert.equal(assessAnswer(medianQuestion, 7.75).correct, false, "The mean must not pass the median exercise");

const close = (actual: number, expected: number, label: string) => {
  assert.ok(Math.abs(actual - expected) < 1e-10, `${label}: ${actual} != ${expected}`);
};

// Hand-calculated fixtures deliberately include asymmetric data, a large
// observation, negatives, an even count and equal values, not just model inputs.
const asymmetric = describeSample([1, 1, 1, 2, 5]);
assert.deepEqual({ ...asymmetric, sampleStandardDeviation: 0 }, {
  count: 5, sum: 10, mean: 2, median: 1, minimum: 1, maximum: 5,
  range: 4, firstQuartile: 1, thirdQuartile: 3.5, interquartileRange: 2.5,
  sampleStandardDeviation: 0,
});
close(asymmetric.sampleStandardDeviation, Math.sqrt(3), "Sample SD for asymmetric data"); // Squares total 12; n-1 = 4.

const input = [-1, -4, -2, -3];
const negative = describeSample(input);
assert.deepEqual(input, [-1, -4, -2, -3], "Describing data never sorts caller data in place");
assert.equal(negative.mean, -2.5);
assert.equal(negative.median, -2.5);
assert.equal(negative.range, 3);
assert.equal(negative.firstQuartile, -3.5);
assert.equal(negative.thirdQuartile, -1.5);
assert.equal(negative.interquartileRange, 2);
close(negative.sampleStandardDeviation, Math.sqrt(5 / 3), "Sample SD supports negative observations");

const even = describeSample([12, 4, 10, 6]);
assert.equal(even.mean, 8);
assert.equal(even.median, 8);
assert.equal(even.firstQuartile, 5);
assert.equal(even.thirdQuartile, 11);
assert.equal(even.interquartileRange, 6);
const asymmetricEven = describeSample([12, 4, 10, 5]);
assert.equal(asymmetricEven.median, 7.5);
assert.equal(asymmetricEven.mean, 7.75);
assert.equal((asymmetricEven.minimum + asymmetricEven.maximum) / 2, 8);
assert.equal(asymmetricEven.interquartileRange, 6.5);
assert.equal(describeSample([7, 7, 7, 7]).sampleStandardDeviation, 0);
assert.equal(describeSample([7, 7, 7, 7]).interquartileRange, 0);
assert.equal(describeSample([2, 4]).median, 3);
assert.equal(describeSample([2, 4]).interquartileRange, 2);

// The two spread examples share their centre but have different dispersion.
const tight = describeSample([5, 6, 7, 8, 9]);
const wide = describeSample([1, 3, 7, 11, 13]);
assert.equal(tight.mean, 7);
assert.equal(wide.mean, 7);
assert.equal(tight.median, 7);
assert.equal(wide.median, 7);
assert.equal(tight.range, 4);
assert.equal(wide.range, 12);
close(tight.sampleStandardDeviation, Math.sqrt(2.5), "Tight sample SD: squares total 10 / 4");
close(wide.sampleStandardDeviation, Math.sqrt(26), "Wide sample SD: squares total 104 / 4");

assert.equal(DISTRIBUTION_INITIAL, 10);
assert.equal(DISTRIBUTION_MIN, 10);
assert.equal(DISTRIBUTION_MAX, 38);
assert.equal(DISTRIBUTION_AXIS_MAX, 40, "Visual scale stays fixed while the observation changes");
const baseline = distributionExample(10);
assert.deepEqual(baseline.values, [4, 5, 6, 7, 8, 9, 10]);
assert.equal(baseline.summary.mean, 7);
assert.equal(baseline.summary.median, 7);
const outlier = distributionExample(38);
assert.equal(outlier.summary.sum, 77);
assert.equal(outlier.summary.mean, 11);
assert.equal(outlier.summary.median, 7);
assert.equal(outlier.summary.range, 34);
assert.equal(outlier.summary.firstQuartile, 5);
assert.equal(outlier.summary.thirdQuartile, 9);
assert.equal(outlier.summary.interquartileRange, 4);
close(outlier.summary.sampleStandardDeviation, Math.sqrt(868 / 6), "Large observation sample SD");
for (let value = 10; value <= 38; value++) {
  const model = distributionExample(value);
  assert.deepEqual(model.values.slice(0, 6), [4, 5, 6, 7, 8, 9]);
  close(model.summary.mean, (39 + value) / 7, `Mean at ${value}`); // The fixed six observations sum to 39.
  assert.equal(model.summary.median, 7);
  assert.equal(model.summary.interquartileRange, 4);
  assert.ok(model.summary.mean >= 7 && model.summary.mean <= 11);
  assert.ok(Object.values(model.summary).every(Number.isFinite));
  assert.ok(model.values.every(observation => observation >= 0 && observation / DISTRIBUTION_AXIS_MAX <= 1), "Bars never exceed the fixed chart bounds");
}
for (const invalid of [-1, 0, 9, 10.5, 39, NaN, Infinity]) assert.throws(() => distributionExample(invalid), RangeError);
for (const invalid of [[], [1], [1, NaN], [1, Infinity], [Number.MAX_VALUE, Number.MAX_VALUE]]) assert.throws(() => describeSample(invalid), RangeError);

console.log(`Statistics depth: ${topics.length} topics, 18 steps, ${questions.length} questions; ${fixtures.length} independent answer pairs; mean/median/quartile/SD fixtures and all 29 model positions passed.`);
