import assert from "node:assert/strict";
import { getCurrentIsoWeekInfo, recentWeekKeys } from "../src/utils/week";
import { buildWeeklyKeyCandidates } from "../src/services/weeklyKeyResolution";
import {
  validateWeeklyMatchPack,
  validateWeeklyMcqPack,
  validateWeeklyWordPack,
} from "../src/services/weeklyPackValidation";
import { publishedOrScheduled, scheduledPacks, seasonKeys } from "../src/services/weeklySeason";
import { getRawScoreLimit } from "../src/services/weeklyCompetition";
import { normalizeWeeklyGuess, scrambleWord } from "../src/features/weekly/weeklyData";

const boundaries = [
  ["2026-12-27T22:59:59Z", "2026-W52"],
  ["2026-12-27T23:00:00Z", "2026-W53"],
  ["2027-01-03T22:59:59Z", "2026-W53"],
  ["2027-01-03T23:00:00Z", "2027-W01"],
  ["2027-03-28T21:59:59Z", "2027-W12"],
  ["2027-03-28T22:00:00Z", "2027-W13"],
  ["2027-10-31T22:59:59Z", "2027-W43"],
  ["2027-10-31T23:00:00Z", "2027-W44"],
  ["2028-01-02T22:59:59Z", "2027-W52"],
  ["2028-01-02T23:00:00Z", "2028-W01"],
];
for (const [instant, key] of boundaries) {
  assert.equal(getCurrentIsoWeekInfo(new Date(instant)).weekKey, key, instant);
}
assert.deepEqual(recentWeekKeys(4, new Date("2027-01-03T23:00Z")), ["2027-W01", "2026-W53", "2026-W52", "2026-W51"]);
assert.deepEqual(recentWeekKeys(4, new Date("2027-03-28T22:05Z")), ["2027-W13", "2027-W12", "2027-W11", "2027-W10"]);
assert.deepEqual(recentWeekKeys(2, new Date("2027-10-31T22:55Z")), ["2027-W43", "2027-W42"]);

assert.deepEqual(seasonKeys, ["2026-W53", ...Array.from({ length: 52 }, (_, i) => "2027-W" + String(i + 1).padStart(2, "0"))]);
const prompts = new Set<string>();
const solutions = new Set<string>();
const pairs = new Set<string>();
const themes = new Set<string>();
for (const [i, key] of seasonKeys.entries()) {
  const monday = new Date(Date.UTC(2026, 11, 28 + i * 7, 12));
  assert.equal(buildWeeklyKeyCandidates(monday, { weekKey: "2026-W52" })[0].key, key);
  assert.equal(buildWeeklyKeyCandidates(monday, { overrideWeekKey: "special" })[0].key, "special");
  const packs = scheduledPacks(key);
  assert.ok(packs);
  assert.deepEqual(packs, scheduledPacks(key));
  const { mcq, match, word } = packs;
  assert.ok(mcq.topicTitle?.trim());
  themes.add(mcq.topicTitle!);
  for (const pack of Object.values(packs)) {
    assert.equal(pack.weekKey, key);
    assert.equal(pack.topicTitle, mcq.topicTitle);
  }
  assert.deepEqual(validateWeeklyMcqPack(mcq), []);
  assert.deepEqual(validateWeeklyMatchPack(match), []);
  assert.deepEqual(validateWeeklyWordPack(word), []);
  assert.equal(getRawScoreLimit("mcq", mcq), 6000);
  assert.equal(getRawScoreLimit("match", match), 8000);
  assert.equal(getRawScoreLimit("word", word), 15000);
  assert.equal(mcq.questions.length, 6);
  assert.equal(mcq.timeLimitSec, 30);
  for (const q of mcq.questions) {
    assert.ok(q.text.trim() && q.options.every(o => o.text.trim()), q.id);
    prompts.add(q.text.trim());
    assert.equal(q.options.length, 4, q.id);
    assert.equal(new Set(q.options.map(o => o.text.trim())).size, 4, q.id);
    assert.ok(q.explanation?.trim(), q.id);
    assert.match(q.reference ?? "", /^https:\/\//, q.id);
  }
  assert.equal(match.rounds.length, 2);
  for (const r of match.rounds) {
    assert.ok(r.topic.trim());
    assert.equal(r.pairs.length, 4);
    for (const pair of r.pairs) pairs.add(normalizeWeeklyGuess(pair.left + "|" + pair.right));
    for (const side of ["left", "right"] as const) {
      assert.equal(new Set(r.pairs.map(p => p[side].trim())).size, 4, key);
    }
  }
  assert.equal(word.rounds.length, 3);
  let length = 0;
  for (const r of word.rounds) {
    assert.equal(r.words.length, 1);
    const [solution] = r.words;
    solutions.add(solution);
    assert.match(solution, /^[A-ZÆØÅ]{3,14}$/);
    assert.ok(r.topic.trim());
    const guess = normalizeWeeklyGuess(solution);
    assert.equal(normalizeWeeklyGuess(" " + guess.normalize("NFD") + " "), guess, key);
    for (const hint of [word.topicTitle!, r.topic]) {
      assert.ok(!normalizeWeeklyGuess(hint).includes(guess), key + " reveals " + solution);
    }
    assert.ok(solution.length >= length, key);
    length = solution.length;
    assert.equal(r.minLength, length);
    assert.equal(r.maxLength, length);
    const scrambled = scrambleWord(solution);
    assert.notEqual(normalizeWeeklyGuess(solution), normalizeWeeklyGuess(scrambled));
    assert.deepEqual([...solution].sort(), [...scrambled].sort());
  }
}
assert.equal(themes.size, 53);
assert.equal(prompts.size, 318);
assert.equal(pairs.size, 424);
assert.equal(solutions.size, 159);
const calculation = scheduledPacks("2027-W27")?.mcq.questions.find(q => q.id.endsWith("modified-parkland"));
assert.equal(calculation?.options.find(o => o.isCorrect)?.text, "4200 mL");
assert.ok(scheduledPacks("2027-W27")?.match.rounds[1].pairs.some(p => p.right === "3 mL/kg/%"));

// Recalculate from each printed problem instead of snapshotting the answer key.
function checkSums(week: string, round: 1 | 2, unit: string, calculate: (...values: number[]) => number) {
  const pack = scheduledPacks("2027-W" + week);
  assert.ok(pack);
  for (const { left, right } of pack.match.rounds[round - 1].pairs) {
    const values = left.match(/\d+(?:,\d+)?/g)?.map(v => Number(v.replace(",", ".")));
    assert.ok(values, left);
    const answer = calculate(...values);
    assert.ok(Number.isFinite(answer), left);
    const value = String(answer).replace(".", ",").replace("-", "−");
    assert.equal(right.replace(/^\+/, ""), value + unit, week + " " + left);
  }
}
checkSums("02", 2, " L/min", (rate, volume) => rate * volume / 1000);
checkSums("05", 1, " µg", mg => mg * 1000);
checkSums("05", 2, " mL", mg => mg / 2);
checkSums("07", 2, " ms", mm => mm * 1000 / 25);
checkSums("19", 2, "", (systolic, diastolic) => systolic - diastolic);
checkSums("24", 2, " mL", (input, output) => (input - output) * 1000);
checkSums("29", 2, "/min", boxes => 60 * 25 / (5 * boxes));
checkSums("37", 2, " mg", tablets => tablets * 25);
checkSums("38", 1, " mg", count => 80 / 2 ** count);
checkSums("47", 1, " L/min", (rate, volume) => rate * volume / 1000);
checkSums("49", 2, "", (sodium, chloride, bicarbonate) => sodium - chloride - bicarbonate);
checkSums("50", 2, " %", (part, total) => 100 * part / total);
checkSums("52", 2, " L", flow => flow * 10);

async function checkFallback() {
  const missing = async () => null;
  const unavailable = async () => { throw new Error("offline"); };
  for (const game of ["mcq", "match", "word"] as const) {
    const key = "2027-W01";
    const content = scheduledPacks(key)?.[game];
    assert.deepEqual(await publishedOrScheduled(key, game, missing), content);
    assert.deepEqual(await publishedOrScheduled(key, game, unavailable, true), content);
    await assert.rejects(publishedOrScheduled(key, game, unavailable), /offline/);
    const published = { ...content, topicTitle: "Særudgave" };
    assert.deepEqual(await publishedOrScheduled(key, game, async path => {
      assert.equal(path, "weekly_" + game + "_packs/" + key);
      return published;
    }), published);
    for (const unknown of ["week_01", "2026-W52", "2027-W53", "2028-W01", "toString"]) {
      assert.equal(await publishedOrScheduled(unknown, game, missing), null);
      await assert.rejects(publishedOrScheduled(unknown, game, unavailable, true), /offline/);
    }
  }
  console.log("Validated 53 weeks, 318 quiz items, 424 pairs, 159 words, Danish rollover and pack precedence.");
}
void checkFallback();
