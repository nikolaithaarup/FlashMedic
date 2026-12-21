import assert from "node:assert/strict";
import { getRawScoreLimit } from "../src/services/weeklyCompetition";
import { eligibleWordIndices, parseWeeklyPack } from "../src/services/weeklyPackParsing";
import { WeeklyPackValidationError } from "../src/services/weeklyPackValidation";
import { scheduledPacks, seasonKeys } from "../src/services/weeklySeason";

for (const key of seasonKeys) {
  const packs = scheduledPacks(key)!;
  for (const kind of ["mcq", "match", "word"] as const) {
    const parsed = parseWeeklyPack(kind, packs[kind], key);
    assert.deepEqual(parsed, packs[kind]);
    assert.equal(getRawScoreLimit(kind, parsed), getRawScoreLimit(kind, packs[kind]));
  }
}

const key = "special";
const question = {
  id: 1, text: "Test", options: [{ id: 1, text: "A", isCorrect: true }, { id: 2, text: "B" }],
};
const quiz = parseWeeklyPack("mcq", {
  pack: {
    title: "Testuge", isActive: false,
    mcq: { questions: [null, {}, question], rounds: ["Øvelse"], timeLimitSec: "20" },
  },
}, key);
assert.equal(quiz.isActive, false);
assert.equal(quiz.topicTitle, "Testuge");
assert.deepEqual(quiz.rounds, ["Øvelse"]);
assert.equal(quiz.timeLimitSec, 20);
assert.equal(quiz.questions[0].id, "1");
assert.equal(quiz.questions[0].options[0].id, "1");
assert.equal(getRawScoreLimit("mcq", quiz), 1_000);
for (const timeLimitSec of [0, -1, 0.3, "invalid", null]) {
  assert.equal(parseWeeklyPack("mcq", { questions: [question], timeLimitSec }, key).timeLimitSec, 30);
}
for (const questions of [
  [], [question, question], [{ ...question, id: " " }], [{ ...question, text: " " }],
  [{ ...question, options: [question.options[0], { id: 1, text: "duplicate" }] }],
  [{ ...question, options: [{ id: 1, text: "A", isCorrect: "false" }, question.options[1]] }],
]) {
  assert.throws(() => parseWeeklyPack("mcq", { questions }, key), WeeklyPackValidationError);
}

const pair = { left: "Left", right: "Right" };
const match = parseWeeklyPack("match", {
  rounds: [{ round: 2, pairs: [pair] }, { round: 1, pairs: [{ ...pair, id: "a" }] }],
}, key);
assert.deepEqual(match.rounds.map(r => r.pairs[0].id), ["a", "pair_1_0"]);
assert.equal(getRawScoreLimit("match", match), 2_000);
for (const pairs of [
  [], [{ ...pair, id: " " }], [{ ...pair, id: "__proto__" }], [{ ...pair, id: "x" }, { ...pair, id: "x" }],
]) {
  assert.throws(() => parseWeeklyPack("match", { rounds: [{ pairs }] }, key), WeeklyPackValidationError);
}

const legacy = { easy: ["  ", " ABC ", "ABCDEF"], medium: [], hard: ["XYZ"] };
for (const data of [legacy, { word: legacy }]) {
  const word = parseWeeklyPack("word", data, key);
  assert.deepEqual(word.rounds.map(r => r.round), [1, 3]);
  assert.equal(getRawScoreLimit("word", word), 10_000);
  assert.deepEqual(eligibleWordIndices(word.rounds[0]), [0]);
  assert.deepEqual(eligibleWordIndices(word.rounds[1]), [0]);
}
const words = parseWeeklyPack("word", {
  rounds: [{ round: 2, words: ["ABC"] }, { round: 1, words: ["XYZ"] }],
}, key);
assert.deepEqual(words.rounds.map(r => r.words[0]), ["XYZ", "ABC"]);
assert.throws(() => parseWeeklyPack("word", { rounds: [{ words: ["  "] }] }, key), WeeklyPackValidationError);

console.log("Weekly parsing passed for scheduled and legacy packs, round order, eligible words and playable score limits.");
