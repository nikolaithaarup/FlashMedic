import assert from "node:assert/strict";
import type { Firestore } from "firebase-admin/firestore";
import calendarMcq2027 from "../src/server/calendarMcq2027.json";
import { loadScorePack } from "../src/server/weeklyScorePacks";
import {
  isWeeklyEvidence,
  recomputeWeeklyScore,
  wordAnswer,
  type WeeklyEvidence,
} from "../src/services/weeklyEvidence";
import { getRawScoreLimit } from "../src/services/weeklyCompetition";
import { parseWeeklyPack } from "../src/services/weeklyPackParsing";
import { scheduledPacks, seasonKeys } from "../src/services/weeklySeason";

for (const key of seasonKeys) {
  const packs = scheduledPacks(key)!;
  const attempts: WeeklyEvidence[] = [
    {
      game: "mcq",
      rounds: packs.mcq.questions.map(q => ({
        elapsed: 5, choice: q.options.findIndex(o => o.isCorrect),
      })),
    },
    {
      game: "match",
      rounds: packs.match.rounds.map(r => ({
        elapsed: 0, choices: r.pairs.map((_, i) => i),
      })),
    },
    {
      game: "word",
      rounds: packs.word.rounds.map(r => wordAnswer(r.words, r.words[0], r.words[0].toLowerCase(), 25)),
    },
  ];
  for (const attempt of attempts) {
    const { game } = attempt;
    const pack = parseWeeklyPack(game, packs[game], key);
    const copy = JSON.parse(JSON.stringify(attempt));
    assert.ok(isWeeklyEvidence(copy));
    assert.equal(recomputeWeeklyScore(game, pack, copy), getRawScoreLimit(game, pack));
    assert.throws(() => recomputeWeeklyScore(game, pack, {
      game, rounds: attempt.rounds.slice(1),
    }), /invalid_evidence/);
  }
}

const mcq = parseWeeklyPack("mcq", {
  pack: { mcq: {
    timeLimitSec: 10,
    questions: [{ id: "q", text: "Q", options: [
      { id: "x", text: "A" }, { id: "y", text: "B", isCorrect: true },
    ] }],
  } },
}, "special");
const quiz = (choice: unknown, elapsed: unknown) =>
  recomputeWeeklyScore("mcq", mcq, { game: "mcq", rounds: [{ choice, elapsed }] });
assert.equal(quiz(1, 6), 968);
assert.equal(quiz(0, 3), 0);
assert.equal(quiz(null, 10), 0);
for (const [choice, elapsed] of [[1, -1], [1, 0.1], [1, 10], [2, 1], [null, 9], ["1", 1]]) {
  assert.throws(() => quiz(choice, elapsed), /invalid_evidence/);
}
assert.throws(() => recomputeWeeklyScore("mcq", mcq, {
  game: "match", rounds: [{ elapsed: 2, choices: [0] }],
}), /invalid_evidence/);

const match = parseWeeklyPack("match", {
  rounds: [{ pairs: ["a", "b", "c"].map(value => ({ left: value, right: value })) }],
}, "special");
const board = (choices: unknown) =>
  recomputeWeeklyScore("match", match, { game: "match", rounds: [{ elapsed: 10, choices }] });
assert.equal(board([0, 1, null]), 1500);
assert.equal(board([2, 1, 0]), 500);
assert.equal(board([1, 2, 0]), 0);
for (const invalid of [[0, 1], [0, 1, 3], [0, 0, 1], [0, 1, -1], [null, null, null]]) {
  assert.throws(() => board(invalid), /invalid_evidence/);
}

const word = parseWeeklyPack("word", {
  word: { easy: ["ÅRE", "BLOD", "PULSÅRE"], hard: ["PULS"] },
}, "special");
const words = word.rounds[0].words;
const scoreWords = (first: unknown) => recomputeWeeklyScore("word", word, {
  game: "word", rounds: [first, wordAnswer(["PULS"], "PULS", null, 0)],
});
assert.equal(scoreWords(wordAnswer(words, "ÅRE", " A\u030are ", 24)), 4840);
assert.equal(scoreWords(wordAnswer(words, "ÅRE", "BLOD", 24)), 0);
assert.equal(scoreWords(wordAnswer(words, "ÅRE", null, 0)), 0);
const unknownGuess = wordAnswer(words, "ÅRE", "unrelated typed text", 20);
assert.deepEqual(unknownGuess, { elapsed: 10, target: 0, guess: -1 });
assert.equal(scoreWords(unknownGuess), 0);
assert.throws(() => scoreWords(wordAnswer(words, "PULSÅRE", "PULSÅRE", 24)), /invalid_evidence/);
assert.throws(() => scoreWords(wordAnswer(words, "ÅRE", "ÅRE", 0)), /invalid_evidence/);
assert.throws(() => scoreWords({ elapsed: 10, target: 0, guess: 4 }), /invalid_evidence/);
assert.equal(isWeeklyEvidence({ game: "word", rounds: [{ ...unknownGuess, text: "do not send" }] }), false);
console.log("Weekly evidence passed for all scheduled games, legacy draws, timings, mismatches and timeouts.");


// No archived custom documents or published overrides should be needed to
// verify a previously bundled attempt. A database read fails this fixture.
async function testOriginalCalendar() {
  const localOnly = { doc: () => ({ get: () => assert.fail("Unrecognised calendar version") }) } as unknown as Firestore;
  assert.deepEqual(Object.keys(calendarMcq2027), seasonKeys);
  for (const [weekKey, packVersion] of Object.entries(calendarMcq2027)) {
    const pack = await loadScorePack(localOnly, { game: "mcq", weekKey, packVersion }, weekKey);
    const rounds = Array.from({ length: 6 }, (_, index) => ({ choice: index % 2, elapsed: 0 }));
    assert.equal(recomputeWeeklyScore("mcq", pack, { game: "mcq", rounds }), 3000, weekKey);
    assert.equal(getRawScoreLimit("mcq", pack), 6000, weekKey);
    assert.throws(() => recomputeWeeklyScore("mcq", pack, {
      game: "mcq", rounds: [...rounds.slice(1), { choice: 4, elapsed: 0 }],
    }), /invalid_evidence/);
  }
  console.log("Verified offline MCQ scoring for all original 53 season editions.");
}
void testOriginalCalendar();
