import { shuffle } from "../questionBank/model";
import { updateMistakeForAttempt } from "../../storage/mistakes";
import { updateStatsForCard } from "../../storage/stats";
import type { Flashcard } from "../../types/Flashcard";
import { isHeldEkgRecordingCard } from "../../data/ekg/recordingHold";
import type {
  ExamAnswerResult,
  ExamBreakdownRow,
  ExamSessionAnswer,
  ExamSummary,
  MistakeReviewItem,
  TopicStats,
} from "../../types/Learning";
import type { StatsMap } from "../../types/Stats";
import { selectMistakeReviewCards, topicKey } from "./learningSelectors";

export const EXAM_CARD_COUNT = 20;

type SelectExamCardsInput = {
  cards: readonly Flashcard[];
  stats: StatsMap;
  mistakes: readonly MistakeReviewItem[];
  topicStats: readonly TopicStats[];
  limit?: number;
  rng?: () => number;
};

type ApplyExamAnswersInput = {
  stats: StatsMap;
  mistakes: readonly MistakeReviewItem[];
  cards: readonly Flashcard[];
  answers: readonly ExamSessionAnswer[];
};

/** A rehearsal, not an official exam. See docs/EXAM_BLUEPRINT.md.
 * Each entry sets the subject and difficulty of one slot in a 20-card draw.
 * Column order spreads shorter rounds across subjects before repeating any. */
const blueprint: readonly (readonly [string, Flashcard["difficulty"]])[] = [
  ["Akutte tilstande", "medium"], ["Anatomi og fysiologi", "easy"],
  ["Sygdomslære", "medium"], ["Traumatologi og ITLS", "hard"],
  ["Farmakologi", "medium"], ["EKG", "medium"],
  ["Kliniske parametre", "easy"], ["Mikrobiologi", "easy"],
  ["Psykologi", "medium"], ["Kørekort", "medium"],
  ["Akutte tilstande", "easy"], ["Anatomi og fysiologi", "hard"],
  ["Sygdomslære", "easy"], ["Traumatologi og ITLS", "medium"],
  ["Farmakologi", "hard"], ["EKG", "hard"],
  ["Kliniske parametre", "medium"], ["Akutte tilstande", "hard"],
  ["Anatomi og fysiologi", "medium"], ["Sygdomslære", "medium"],
];

export function isExamCard(card: Flashcard): boolean {
  return !isHeldEkgRecordingCard(card) && !!card.id && card.schemaVersion === 2 && card.reviewStatus === "reviewed" &&
    !!card.reviewedAt && Number.isFinite(Date.parse(card.reviewedAt)) &&
    !!card.learningObjectiveId && !!card.references?.some(entry => entry.title.trim());
}

export function selectExamCards({
  cards,
  stats,
  mistakes,
  topicStats,
  limit = EXAM_CARD_COUNT,
  rng = Math.random,
}: SelectExamCardsInput): Flashcard[] {
  const available = [...new Map(cards.filter(isExamCard).map(card => [card.id, card])).values()];
  const count = Math.min(available.length, Math.max(0, Math.floor(limit)));
  const missed = new Set(selectMistakeReviewCards(mistakes, available).cards.map(card => card.id));
  const weak = new Set(topicStats
    .filter(topic => topic.dataQuality === "usable" && topic.incorrect > 0)
    .slice(0, 4).map(topic => topic.key));
  const selected: Flashcard[] = [];
  const topicUse = new Map<string, number>();
  const subjectUse = new Map<string, number>();

  // Resolve a slot against the current pool. Subject coverage takes precedence
  // over difficulty if an offline/partial catalogue lacks the exact combination.
  // Random ties prevent the same alphabetically first ID winning every draw.
  for (let index = 0; index < count; index++) {
    const [subject, difficulty] = blueprint[index % blueprint.length];
    const priority = (card: Flashcard) => {
      const key = topicKey(card);
      return [
        Number(card.subject !== subject),
        subjectUse.get(card.subject) ?? 0,
        Number(card.difficulty !== difficulty),
        topicUse.get(key) ?? 0,
        Number(!missed.has(card.id)),
        Number(!weak.has(key)),
        stats[card.id]?.seen ?? 0,
      ];
    };
    let best: number[] | undefined;
    let tied: number[] = [];
    for (let i = 0; i < available.length; i++) {
      const rank = priority(available[i]);
      const difference = best ? rank.findIndex((value, j) => value !== best![j]) : -1;
      if (!best || (difference >= 0 && rank[difference] < best[difference])) {
        best = rank;
        tied = [i];
      } else if (difference < 0) tied.push(i);
    }
    const [choice] = available.splice(tied[Math.floor(rng() * tied.length)], 1);
    selected.push(choice);
    const key = topicKey(choice);
    topicUse.set(key, (topicUse.get(key) ?? 0) + 1);
    subjectUse.set(choice.subject, (subjectUse.get(choice.subject) ?? 0) + 1);
  }
  return shuffle(selected, rng);
}

export function createExamAnswer(
  card: Flashcard,
  result: ExamAnswerResult,
  answeredAt = new Date().toISOString(),
): ExamSessionAnswer {
  return {
    cardId: card.id,
    subject: card.subject || "Ukendt",
    ...(card.topic ? { topic: card.topic } : {}),
    ...(card.subtopic ? { subtopic: card.subtopic } : {}),
    result,
    answeredAt,
  };
}

function buildBreakdown(
  answers: readonly ExamSessionAnswer[],
  keyForAnswer: (answer: ExamSessionAnswer) => { key: string; label: string },
): ExamBreakdownRow[] {
  const grouped = new Map<string, ExamBreakdownRow>();
  for (const answer of answers) {
    const { key, label } = keyForAnswer(answer);
    const existing = grouped.get(key) ?? {
      key,
      label,
      answered: 0,
      correct: 0,
      incorrect: 0,
      accuracy: 0,
    };
    existing.answered += 1;
    if (answer.result === "correct") existing.correct += 1;
    else existing.incorrect += 1;
    existing.accuracy = existing.answered > 0
      ? (existing.correct / existing.answered) * 100
      : 0;
    grouped.set(key, existing);
  }
  return [...grouped.values()].sort(
    (left, right) => right.answered - left.answered || left.label.localeCompare(right.label),
  );
}

export function summarizeExamAnswers(
  answers: readonly ExamSessionAnswer[],
): ExamSummary {
  const uniqueAnswers = new Map<string, ExamSessionAnswer>();
  for (const answer of answers) {
    if (!answer.cardId) continue;
    uniqueAnswers.set(answer.cardId, answer);
  }
  const values = [...uniqueAnswers.values()];
  const correct = values.filter(({ result }) => result === "correct").length;
  const incorrect = values.length - correct;

  return {
    totalAnswered: values.length,
    correct,
    incorrect,
    accuracy: values.length > 0 ? (correct / values.length) * 100 : 0,
    bySubject: buildBreakdown(values, (answer) => ({
      key: answer.subject || "Ukendt",
      label: answer.subject || "Ukendt",
    })),
    byTopic: buildBreakdown(values, (answer) => {
      const subject = answer.subject || "Ukendt";
      const topic = answer.topic || "Ukendt emne";
      const subtopic = answer.subtopic ? ` · ${answer.subtopic}` : "";
      return {
        key: `${subject}::${topic}::${answer.subtopic || ""}`,
        label: `${subject} · ${topic}${subtopic}`,
      };
    }),
    incorrectCardIds: values
      .filter(({ result }) => result === "incorrect")
      .map(({ cardId }) => cardId),
  };
}

export function applyExamAnswersToLearningState({
  stats,
  mistakes,
  cards,
  answers,
}: ApplyExamAnswersInput): {
  stats: StatsMap;
  mistakes: MistakeReviewItem[];
  summary: ExamSummary;
} {
  const cardById = new Map(cards.filter(isExamCard).map((card) => [card.id, card]));
  const uniqueAnswers = [...new Map(answers.filter(answer => cardById.has(answer.cardId)).map((answer) => [answer.cardId, answer])).values()];
  const nextStats = uniqueAnswers.reduce<StatsMap>(
    (current, answer) =>
      updateStatsForCard(current, answer.cardId, answer.result === "correct"),
    stats,
  );
  const nextMistakes = uniqueAnswers.reduce<MistakeReviewItem[]>(
    (current, answer) => {
      const card = cardById.get(answer.cardId);
      if (!card) return current;
      return updateMistakeForAttempt(
        current,
        card,
        answer.result === "correct",
        "exam",
        answer.answeredAt,
      );
    },
    [...mistakes],
  );

  return {
    stats: nextStats,
    mistakes: nextMistakes,
    summary: summarizeExamAnswers(uniqueAnswers),
  };
}
