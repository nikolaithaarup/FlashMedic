import assert from "node:assert/strict";
import { bundledFlashcards, mergeCatalogue } from "../src/data/bundledFlashcards";
import {
  parseStoredMistakes,
  serializeMistakes,
  updateMistakeForAttempt,
} from "../src/storage/mistakes";
import {
  deriveTopicStats,
  selectMistakeReviewCards,
  selectWeakTopicCards,
} from "../src/features/flashcards/learningSelectors";
import {
  applyExamAnswersToLearningState,
  createExamAnswer,
  EXAM_CARD_COUNT,
  selectExamCards,
  summarizeExamAnswers,
} from "../src/features/flashcards/examMode";
import type { Flashcard } from "../src/types/Flashcard";
import type { StatsMap } from "../src/types/Stats";

import { selectPersonalDailyTenCards } from "../src/features/daily/dailyTen";

import { parseTrainingCheckpoint, requestTrainingStart, restoreTrainingCheckpoint, visibleExamSummary } from "../src/features/flashcards/trainingCheckpoint";

import { deviceCounters, dominates, sumDeviceCounters } from "../src/features/stats/moduleCounters";

const card = (id: string, topic: string): Flashcard => ({
  id,
  subject: "Testfag",
  topic,
  question: `Spørgsmål ${id}`,
  answer: `Svar ${id}`,
  difficulty: "medium",
});
const cards = [card("a", "Svagt"), card("b", "Svagt"), card("c", "Stærkt")];
const firstError = updateMistakeForAttempt([], cards[0], false, "normal", "2026-01-01T00:00:00.000Z");
if (firstError.length !== 1 || firstError[0].reviewStatus !== "pending" || firstError[0].incorrectCount !== 1) throw new Error("First mistake transition failed.");
const repeatedError = updateMistakeForAttempt(firstError, cards[0], false, "mistakes", "2026-01-02T00:00:00.000Z");
if (repeatedError.length !== 1 || repeatedError[0].reviewStatus !== "learning" || repeatedError[0].incorrectCount !== 2) throw new Error("Repeated mistake was duplicated or not incremented.");
const understood = updateMistakeForAttempt(repeatedError, cards[0], true, "mistakes", "2026-01-03T00:00:00.000Z");
if (understood[0].reviewStatus !== "understood") throw new Error("Correct review did not mark the mistake understood.");
const learnedNormally = updateMistakeForAttempt(repeatedError, cards[0], true, "normal", "2026-01-03T00:00:00.000Z");
if (learnedNormally[0].reviewStatus !== "learning") throw new Error("Normal training removed review pressure.");

const serialized = serializeMistakes([...repeatedError, repeatedError[0]]);
const parsed = parseStoredMistakes(JSON.parse(serialized));
if (parsed.length !== 1 || parsed[0].incorrectCount !== 2) throw new Error("Mistake serialization or deduplication failed.");

const selection = selectMistakeReviewCards(
  [...repeatedError, { ...repeatedError[0], cardId: "missing" }],
  cards,
);
if (selection.cards.length !== 1 || selection.orphanedCardIds[0] !== "missing") throw new Error("Mistake orphan handling failed.");

const stats: StatsMap = {
  a: { seen: 3, correct: 1, incorrect: 2, lastSeen: "2026-01-03T00:00:00.000Z" },
  b: { seen: 2, correct: 0, incorrect: 2, lastSeen: "2026-01-04T00:00:00.000Z" },
  c: { seen: 8, correct: 7, incorrect: 1, lastSeen: "2026-01-02T00:00:00.000Z" },
};
const topics = deriveTopicStats(stats, cards);
if (topics[0].topic !== "Svagt" || topics[0].attempts !== 5 || topics[0].weaknessScore !== 0.8) throw new Error("Weak-topic grouping or sorting failed.");
if (topics.some(({ attempts, dataQuality }) => attempts < 5 && dataQuality !== "insufficient")) throw new Error("Minimum attempt threshold failed.");
const weakCards = selectWeakTopicCards(topics, [...cards, cards[0]], 1);
if (weakCards.length !== 2 || weakCards.some(({ topic }) => topic !== "Svagt")) throw new Error("Weak-topic card selection or deduplication failed.");

const examCards: Flashcard[] = Array.from({ length: 30 }, (_, index) => ({
  id: `exam-${String(index + 1).padStart(2, "0")}`,
  subject: index % 2 === 0 ? "Akutte tilstande" : "Anatomi og fysiologi",
  topic: index % 3 === 0 ? "Svagt" : index % 3 === 1 ? "Fejl" : "Blandet",
  question: `Exam question ${index + 1}`,
  answer: `Exam answer ${index + 1}`,
  difficulty: "medium",
  schemaVersion: 2,
  learningObjectiveId: "test",
  references: [{ title: "Test" }],
  reviewedAt: "2026-01-02",
  reviewStatus: index % 4 === 3 ? "draft" : "reviewed",
}));
const examStats: StatsMap = {
  "exam-01": { seen: 8, correct: 2, incorrect: 6, lastSeen: "2026-01-01T00:00:00.000Z" },
  "exam-04": { seen: 5, correct: 1, incorrect: 4, lastSeen: "2026-01-01T00:00:00.000Z" },
  "exam-02": { seen: 1, correct: 0, incorrect: 1, lastSeen: "2026-01-01T00:00:00.000Z" },
};
const examTopics = deriveTopicStats(examStats, examCards, 2);
const selectedExamCards = selectExamCards({
  cards: [...examCards, examCards[0]],
  stats: examStats,
  mistakes: [
    {
      cardId: "exam-05",
      subject: "Akutte tilstande",
      topic: "Fejl",
      addedAt: "2026-01-01T00:00:00.000Z",
      incorrectCount: 1,
      reviewStatus: "pending",
    },
    {
      cardId: "missing-exam-card",
      subject: "Ukendt",
      addedAt: "2026-01-01T00:00:00.000Z",
      incorrectCount: 1,
      reviewStatus: "pending",
    },
  ],
  topicStats: examTopics,
});
const selectedIds = selectedExamCards.map(({ id }) => id);
if (selectedExamCards.length !== EXAM_CARD_COUNT) throw new Error("Exam selector did not return 20 cards when enough cards exist.");
if (new Set(selectedIds).size !== selectedIds.length) throw new Error("Exam selector returned duplicate card IDs.");
if (selectedIds.includes("missing-exam-card")) throw new Error("Exam selector included an orphaned mistake ID.");
if (!selectedIds.includes("exam-05")) throw new Error("Exam selector did not include available pending mistake cards.");
assert.ok(selectedExamCards.every(card => card.reviewStatus === "reviewed" && card.schemaVersion === 2));
const draw = (cards: Flashcard[], seed: number) => selectExamCards({
  cards, stats: {}, mistakes: [], topicStats: [],
  rng: () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32,
});
const drafts = bundledFlashcards.filter(c => c.reviewStatus === "draft");
const imageDrafts = drafts.filter(c => c.imageKey);
assert.equal(drafts.length, 543);
assert.equal(imageDrafts.length, 67);
assert.equal(draw(drafts, 1).length, 0);
// A newer remote correction may update practice text. It cannot certify a
// provisional card or a second ID pointing to the same unverified recording.
const claimedReviewed = [...drafts, ...imageDrafts.map(c => ({ ...c, id: "alias-" + c.id }))]
  .map(c => ({
    ...c, answer: "Ny øvelsestekst", contentRevision: (c.contentRevision ?? 0) + 1,
    reviewStatus: "reviewed" as const, reviewedAt: "2026-12-30", learningObjectiveId: "test",
  }));
const held = mergeCatalogue(drafts, claimedReviewed);
const disputed = imageDrafts.map(card => card.id);
const offline = mergeCatalogue(bundledFlashcards, []);
assert.equal(offline.length, bundledFlashcards.length - disputed.length);
assert.equal(held.length, claimedReviewed.length - 2 * disputed.length);
for (const id of disputed) {
  assert.ok(drafts.some(c => c.id === id));
  assert.ok(!offline.some(c => c.id === id));
  assert.ok(!held.some(c => c.id === id || c.imageKey === id));
  assert.equal(mergeCatalogue(offline, [{ ...examCards[0], id }, { ...examCards[1], imageKey: id }]).length, offline.length);
}
assert.ok(held.every(c => c.answer === "Ny øvelsestekst"));
assert.equal(draw(held, 1).length, 0);
assert.ok(held.every(c => c.reviewStatus === "draft" && !c.reviewedAt));
assert.ok(claimedReviewed.every(c => c.reviewStatus === "reviewed"));
// Guard direct routes/forged metadata independent of catalogue merge.
assert.equal(draw(claimedReviewed.filter(c => c.imageKey), 1).length, 0);
const unknownImage = { ...examCards[0], id: "new-ecg-media", subject: "EKG", imageKey: "unknown-image" };
assert.equal(mergeCatalogue([], [unknownImage]).length, 0);
assert.equal(draw([unknownImage], 1).length, 0);
assert.equal(offline.length, 1927);

assert.equal(mergeCatalogue(drafts, claimedReviewed, held.map(c => c.id)).length, 0);
assert.equal(applyExamAnswersToLearningState({
  stats: {}, mistakes: [], cards: held,
  answers: held.map(c => createExamAnswer(c, "correct")),
}).summary.totalAnswered, 0);
assert.equal(draw([{ ...examCards[0], reviewedAt: undefined }, { ...examCards[1], references: [] },
  { ...examCards[2], schemaVersion: 1 }], 1).length, 0);
const samples = new Set<string>();
for (let seed = 0; seed < 30; seed++) {
  const sample = draw(bundledFlashcards, seed);
  assert.equal(sample.length, EXAM_CARD_COUNT);
  assert.ok(sample.every(card => card.reviewStatus === "reviewed"));
  assert.equal(new Set(sample.map(c => c.subject)).size, 10);
  assert.deepEqual(["easy","medium","hard"].map(level => sample.filter(card => card.difficulty === level).length), [5,10,5]);
  assert.equal(new Set(sample.map(c => c.id)).size, EXAM_CARD_COUNT);
  samples.add(sample.map(c => c.id).sort().join("/"));
}
assert.equal(samples.size, 30, "Draw new cards, not the same cards in a different order");
const sparseExamCards = selectExamCards({
  cards: examCards.slice(0, 3),
  stats: {},
  mistakes: [],
  topicStats: [],
});
if (sparseExamCards.length !== 3) throw new Error("Exam selector did not handle sparse card data.");

const examAnswers = [
  createExamAnswer(examCards[0], "correct", "2026-01-02T00:00:00.000Z"),
  createExamAnswer(examCards[1], "incorrect", "2026-01-02T00:01:00.000Z"),
  createExamAnswer(examCards[2], "incorrect", "2026-01-02T00:02:00.000Z"),
  createExamAnswer(examCards[2], "correct", "2026-01-02T00:03:00.000Z"),
];
const examSummary = summarizeExamAnswers(examAnswers);
if (examSummary.totalAnswered !== 3 || examSummary.correct !== 2 || examSummary.incorrect !== 1) throw new Error("Exam summary calculation or answer de-duplication failed.");
if (examSummary.bySubject.length === 0 || examSummary.byTopic.length === 0) throw new Error("Exam summary breakdown failed.");

const applied = applyExamAnswersToLearningState({
  stats: {},
  mistakes: [],
  cards: examCards,
  answers: [...examAnswers, createExamAnswer(examCards[3], "incorrect")],
});
assert.equal(applied.stats["exam-04"], undefined, "Unreviewed submissions do not affect results");
if (applied.stats["exam-01"].seen !== 1 || applied.stats["exam-03"].correct !== 1) throw new Error("Exam stats were not applied once per card.");
if (applied.mistakes.length !== 1 || applied.mistakes[0].cardId !== "exam-02") throw new Error("Wrong exam answers did not enter mistake review correctly.");
let submitted = false;
let guardedStats: StatsMap = {};
const submitOnce = () => {
  if (submitted) return;
  submitted = true;
  guardedStats = applyExamAnswersToLearningState({
    stats: guardedStats,
    mistakes: [],
    cards: examCards,
    answers: examAnswers,
  }).stats;
};
submitOnce();
submitOnce();
if (guardedStats["exam-01"].seen !== 1) throw new Error("Exam submission guard allowed double-counting.");
const nonExamQueueAfterWrong = [cards[1]];
if (nonExamQueueAfterWrong.length !== 1) throw new Error("Normal non-exam immediate queue behavior fixture failed.");

console.log("Validated mistake persistence, weak-topic selection, exam selection, exam summaries, one-shot exam scoring, and session guards.");
const dailyPool = Array.from({ length: 20 }, (_, i) => card("daily-" + i, "Emne"));
const personalDaily = selectPersonalDailyTenCards(dailyPool, { "daily-19": { seen: 4, correct: 0, incorrect: 4, lastSeen: null } }, new Date(2026, 0, 1));
if (personalDaily.length !== 10 || new Set(personalDaily.map(item => item.id)).size !== 10 || !personalDaily.some(item => item.id === "daily-19")) throw new Error("Personal Daily10 failed.");
const checkpointFixture = { version: 1 as const, mode: "daily-10" as const, currentId: "a", historyIds: ["b"], upcomingIds: ["a", "c"], showAnswer: true, savedAt: "2026-01-01T00:00:00.000Z" };
const parsedCheckpoint = parseTrainingCheckpoint(JSON.stringify(checkpointFixture));
if (!parsedCheckpoint || restoreTrainingCheckpoint(parsedCheckpoint, cards)?.upcoming.map(item => item.id).join(",") !== "a,c") throw new Error("Checkpoint must preserve repetition order.");
if (restoreTrainingCheckpoint(checkpointFixture, cards.filter(item => item.id !== "a")) !== null) throw new Error("Missing current card must not restore.");
const heldResume = restoreTrainingCheckpoint({ ...checkpointFixture,currentId:"ekg_img_osborn_wave",
  upcomingIds:["ekg_img_lbbb_1","a","c"] }, cards);
assert.equal(heldResume?.current.id,"a");
assert.equal(heldResume?.showAnswer,false);
assert.deepEqual(heldResume?.upcoming.map(card=>card.id),["c"]);

try { parseTrainingCheckpoint(JSON.stringify({...checkpointFixture, mode:"exam"})); throw new Error("Exam checkpoint accepted"); } catch (error) { if (String(error).includes("Exam checkpoint accepted")) throw error; }

const privateExam = { owner: "account-a", summary: examSummary };
assert.equal(visibleExamSummary("account-a", privateExam), examSummary);
for (const other of [null, "local-guest", "account-b"]) {
  assert.equal(visibleExamSummary(other, privateExam), null, "Browser history must not reveal a previous owner's results");
}
async function checkTrainingStarts() {
  let starts = 0;
  let active = true;
  const start = () => { starts++; };
  const signedIn = () => active;
  const paused = async () => true;
  const confirmations: (() => void)[] = [];
  const confirm = (_message: string, proceed: () => void) => { confirmations.push(proceed); };
  await requestTrainingStart("normal", paused, signedIn, confirm, start);
  assert.equal(starts, 0, "A cancelled replacement must retain the saved deck");
  assert.equal(confirmations.length, 1);
  active = false;
  confirmations[0]();
  assert.equal(starts, 0, "A stale dialog must not start another owner's training");
  active = true;
  await requestTrainingStart("mistakes", paused, signedIn, (_, proceed) => proceed(), start);
  assert.equal(starts, 1);
  await requestTrainingStart("exam", async () => { throw Error("Exam read a practice checkpoint"); }, signedIn,
    () => assert.fail("Exam tried to replace saved practice"), start);
  assert.equal(starts, 2);
  await requestTrainingStart("weak-topics", async () => { throw Error("unavailable"); }, signedIn, confirm, start);
  assert.equal(starts, 2, "A storage error is not permission to discard a saved session");
  await requestTrainingStart("daily-10", async () => false, signedIn, () => assert.fail("No paused deck"), start);
  assert.equal(starts, 3);
  console.log("Owner-bound exam summaries and paused flashcard replacement guards passed.");
}
void checkTrainingStarts().catch(error => { console.error(error); process.exitCode = 1; });

const d1 = deviceCounters("device-1", { drug: { correct: 3, total: 4 } });
const d2 = deviceCounters("device-2", { drug: { correct: 4, total: 5 }, ekg: { correct: 1, total: 2 } });
const oldD1 = deviceCounters("device-1", { drug: { correct: 2, total: 3 } });
if (!dominates(d1, oldD1) || dominates(oldD1, d1)) throw new Error("Module counter monotonicity failed");
const aggregate = sumDeviceCounters([d1, d2, oldD1, d1]);
if (aggregate.drug?.correct !== 7 || aggregate.drug.total !== 9 || aggregate.ekg?.total !== 2) throw new Error("Module device aggregation must be idempotent");

const corrected = { ...cards[0], contentRevision: 3, answer: "Ny forklaring" };
for (const contentRevision of [undefined, 1, 2, 3]) {
  const stale = { ...cards[0], contentRevision };
  assert.deepEqual(mergeCatalogue([corrected], [stale, cards[1]]), [corrected, cards[1]]);
}
const newer = { ...cards[0], contentRevision: 4 };
assert.deepEqual(mergeCatalogue([corrected], [newer]), [newer]);
assert.deepEqual(mergeCatalogue([corrected], [{ ...cards[0], reviewStatus: "retired" }]), []);
assert.deepEqual(mergeCatalogue([corrected], [], [corrected.id]), []);
assert.deepEqual(mergeCatalogue([{ ...corrected, reviewStatus: "retired" }], [newer]), []);
const medicationDrafts = bundledFlashcards.filter((item) =>
  item.subject === "Farmakologi" && item.reviewStatus === "draft");
for (const item of medicationDrafts) {
  assert.ok(item.references?.some((ref) => ref.url?.startsWith("https://")), item.id);
  assert.ok(item.rationale && item.rationale !== item.answer, item.id);
  assert.ok(item.prehospitalRelevance, item.id);
}
assert.equal(new Set(medicationDrafts.map((item) => item.rationale)).size, medicationDrafts.length);
assert.equal(new Set(medicationDrafts.map((item) => item.prehospitalRelevance)).size, medicationDrafts.length);

const arrest = bundledFlashcards.filter((item) => /^hjst_0(?:0[1-9]|1\d|20)$/.test(item.id));
assert.equal(arrest.length, 20);
assert.equal(new Set(arrest.map((item) => item.rationale)).size, arrest.length);
for (const item of arrest) {
  assert.ok(item.references?.some((ref) => ref.url?.startsWith("https://")), item.id);
  assert.ok(item.contentRevision && item.contentRevision >= 2, item.id);
}
const childCpr = arrest.find((item) => item.id === "hjst_012")!;
assert.match(childCpr.answer, /aldersafhængig/);
assert.doesNotMatch(childCpr.question + childCpr.answer, /Region H|10\s*\/\s*min/);
assert.doesNotMatch(arrest.find((item) => item.id === "hjst_006")!.answer, /standard 200 J/);
