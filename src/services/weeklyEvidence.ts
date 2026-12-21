import { normalizeWeeklyGuess } from "../features/weekly/weeklyData";
import {
  matchRoundPoints,
  quizAnswerPoints,
  wordAnswerPoints,
} from "../features/weekly/weeklyRoundLogic";
import type { WeeklyGameKind } from "./weeklyKeyResolution";
import { eligibleWordIndices, type WeeklyPacks } from "./weeklyPackParsing";

export const WEEKLY_WORD_SECONDS = 30;

// Indices always refer to the unshuffled, normalized pack. Do not retain free
// text from the word input in a pending upload or send it to the API.
export type QuizAnswer = { elapsed: number; choice: number | null };
export type MatchAnswer = { elapsed: number; choices: (number | null)[] };
export type WordAnswer = { elapsed: number; target: number; guess: number | null };
export type WeeklyEvidence =
  | { game: "mcq"; rounds: QuizAnswer[] }
  | { game: "match"; rounds: MatchAnswer[] }
  | { game: "word"; rounds: WordAnswer[] };

export function wordAnswer(
  words: string[], target: string, guess: string | null, remaining: number,
): WordAnswer {
  const normalized = guess === null ? null : normalizeWeeklyGuess(guess);
  return {
    elapsed: WEEKLY_WORD_SECONDS - remaining,
    target: words.indexOf(target),
    // A non-vocabulary guess is -1. A timeout is null.
    guess: normalized === null ? null : words.findIndex(word => normalizeWeeklyGuess(word) === normalized),
  };
}

function record(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function nonnegative(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

function choice(value: unknown): boolean {
  return value === null || nonnegative(value);
}

export function isWeeklyEvidence(value: unknown): value is WeeklyEvidence {
  if (!record(value) || Object.keys(value).length !== 2 ||
      !Array.isArray(value.rounds) || !value.rounds.length) return false;
  return value.rounds.every((round: unknown) => {
    if (!record(round) || !nonnegative(round.elapsed)) return false;
    const size = Object.keys(round).length;
    switch (value.game) {
      case "mcq":
        return size === 2 && choice(round.choice);
      case "match":
        return size === 2 && Array.isArray(round.choices) && round.choices.every(choice);
      case "word":
        return size === 3 && nonnegative(round.target) && (round.guess === -1 || choice(round.guess));
      default:
        return false;
    }
  });
}

function requireValid(condition: boolean): asserts condition {
  if (!condition) throw new Error("invalid_evidence");
}

function remainingSeconds(elapsed: number, duration: number, timedOut: boolean): number {
  requireValid(timedOut ? elapsed === duration : elapsed < duration);
  return duration - elapsed;
}

// Recompute using the server-selected pack and the same formulas as the UI.
// The device still supplies elapsed times and, in legacy word pools, the draw.
export function recomputeWeeklyScore(
  game: WeeklyGameKind,
  pack: WeeklyPacks[WeeklyGameKind],
  evidence: unknown,
): number {
  requireValid(isWeeklyEvidence(evidence) && evidence.game === game);
  switch (evidence.game) {
    case "mcq": {
      requireValid("questions" in pack && evidence.rounds.length === pack.questions.length);
      const duration = pack.timeLimitSec || 30;
      return evidence.rounds.reduce((sum, { elapsed, choice }, index) => {
        const { options } = pack.questions[index];
        const remaining = remainingSeconds(elapsed, duration, choice === null);
        requireValid(choice === null || choice < options.length);
        return sum + quizAnswerPoints(choice !== null && !!options[choice].isCorrect, remaining, duration);
      }, 0);
    }
    case "match": {
      requireValid(!("questions" in pack) && evidence.rounds.length === pack.rounds.length);
      return evidence.rounds.reduce((sum, { elapsed, choices }, index) => {
        const round = pack.rounds[index];
        requireValid("pairs" in round && choices.length === round.pairs.length);
        const used = new Set<number>();
        let correct = 0;
        for (const [left, right] of choices.entries()) {
          if (right === null) continue;
          requireValid(right < choices.length && !used.has(right));
          used.add(right);
          if (left === right) correct++;
        }
        // The app permits partial boards as long as at least one pair was made.
        requireValid(used.size > 0);
        return sum + matchRoundPoints(correct, elapsed);
      }, 0);
    }
    case "word": {
      requireValid(!("questions" in pack) && evidence.rounds.length === pack.rounds.length);
      return evidence.rounds.reduce((sum, { elapsed, target, guess }, index) => {
        const round = pack.rounds[index];
        requireValid("words" in round && eligibleWordIndices(round).includes(target));
        const remaining = remainingSeconds(elapsed, WEEKLY_WORD_SECONDS, guess === null);
        requireValid(guess === null || guess < round.words.length);
        const correct = guess !== null && guess >= 0 &&
          normalizeWeeklyGuess(round.words[guess]) === normalizeWeeklyGuess(round.words[target]);
        return sum + wordAnswerPoints(correct, remaining, WEEKLY_WORD_SECONDS);
      }, 0);
    }
  }
}
