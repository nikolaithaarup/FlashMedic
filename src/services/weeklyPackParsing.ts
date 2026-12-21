import type { WeeklyGameKind } from "./weeklyKeyResolution";
import {
  validateWeeklyMatchPack,
  validateWeeklyMcqPack,
  validateWeeklyWordPack,
  WeeklyPackValidationError,
} from "./weeklyPackValidation";

export type WeeklyMcqOption = { id: string; text: string; isCorrect?: boolean };

export type WeeklyMcqQuestion = {
  id: string;
  category?: string;
  text: string;
  explanation?: string;
  reference?: string;
  options: WeeklyMcqOption[];
};

export type WeeklyMcqPack = {
  weekKey: string;
  isActive?: boolean;
  topicTitle?: string;
  rounds: string[];
  timeLimitSec?: number;
  questions: WeeklyMcqQuestion[];
};

export type WeeklyMatchPair = {
  id: string; // IMPORTANT: must be stable + unique within round
  left: string;
  right: string;
};

export type WeeklyMatchRound = {
  round: number;
  topic: string;
  pairs: WeeklyMatchPair[];
};

export type WeeklyMatchPack = {
  weekKey: string;
  topicTitle?: string;
  rounds: WeeklyMatchRound[];
};

export type WeeklyWordRound = {
  round: number;
  topic: string;
  minLength: number;
  maxLength: number;
  words: string[];
};

export type WeeklyWordPack = {
  weekKey: string;
  topicTitle?: string;
  rounds: WeeklyWordRound[];
};

export type WeeklyPacks = {
  mcq: WeeklyMcqPack;
  match: WeeklyMatchPack;
  word: WeeklyWordPack;
};

type Raw = Record<string, unknown>;

function record(value: unknown): Raw {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Raw : {};
}

function rows(value: unknown): Raw[] {
  return Array.isArray(value) ? value.map(record) : [];
}

function text(value: unknown): string {
  return typeof value === "string" || typeof value === "number" ? String(value) : "";
}

function strings(value: unknown): string[] {
  return Array.isArray(value) ? value.map(v => text(v).trim()).filter(Boolean) : [];
}

function integer(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? Math.floor(value) : fallback;
}

function readQuestions(value: unknown): WeeklyMcqQuestion[] {
  return rows(value).map(q => ({
    id: text(q.id),
    text: text(q.text),
    category: q.category != null ? text(q.category) : undefined,
    explanation: q.explanation != null ? text(q.explanation) : undefined,
    reference: typeof q.reference === "string" ? q.reference : undefined,
    options: rows(q.options).map(o => ({
      id: text(o.id),
      text: text(o.text),
      isCorrect: o.isCorrect === true,
    })).filter(o => o.id && o.text),
  })).filter(q => q.id && q.text && q.options.length > 0);
}

function parseMcq(data: Raw, key: string): WeeklyMcqPack {
  const root = record(data.pack ?? data);
  const nested = record(root.mcq);
  const direct = readQuestions(root.questions);
  const limit = root.timeLimitSec ?? nested.timeLimitSec;
  const seconds = typeof limit === "number" ? limit : Number(text(limit));
  const title = root.topicTitle ?? root.title;
  const active = data.isActive ?? root.isActive;
  const pack: WeeklyMcqPack = {
    weekKey: text(data.weekKey ?? root.weekKey ?? key),
    ...(typeof active === "boolean" ? { isActive: active } : {}),
    topicTitle: title != null ? text(title) : undefined,
    rounds: [root.rounds, root.mcqRounds, nested.rounds].map(strings).find(list => list.length) ?? [],
    timeLimitSec: Number.isSafeInteger(seconds) && seconds > 0 ? seconds : 30,
    questions: direct.length ? direct : readQuestions(nested.questions),
  };
  const issues = validateWeeklyMcqPack(pack);
  if (issues.length) throw new WeeklyPackValidationError("MCQ", issues);
  return pack;
}

function parseMatch(data: Raw, key: string): WeeklyMatchPack {
  const pack: WeeklyMatchPack = {
    weekKey: text(data.weekKey ?? key),
    topicTitle: typeof data.topicTitle === "string" ? data.topicTitle : "",
    rounds: rows(data.rounds).map((r, i) => ({
      round: integer(r.round, i + 1),
      topic: text(r.topic ?? "Ugens emne"),
      pairs: rows(r.pairs).map((pair, j) => ({
        // Keep legacy generated IDs stable even when rounds arrive out of order.
        id: typeof pair.id === "string" ? pair.id : `pair_${i + 1}_${j}`,
        left: text(pair.left),
        right: text(pair.right),
      })),
    })).sort((a, b) => a.round - b.round),
  };
  const issues = validateWeeklyMatchPack(pack);
  if (issues.length) throw new WeeklyPackValidationError("Match", issues);
  return pack;
}

function parseWord(data: Raw, key: string): WeeklyWordPack {
  const rounds = rows(data.rounds).map((r, i) => ({
    round: integer(r.round, i + 1),
    topic: text(r.topic ?? "Ugens emne"),
    minLength: integer(r.minLength, 1),
    maxLength: integer(r.maxLength, 99),
    words: strings(r.words),
  })).sort((a, b) => a.round - b.round);
  let topicTitle = typeof data.topicTitle === "string" ? data.topicTitle : "";
  if (!rounds.length) {
    const source = record(data.word ?? data);
    topicTitle = text(source.topicTitle).trim() || text(data.title).trim() || "Ugens emne";
    const levels = [
      ["easy", "let", 1, 5],
      ["medium", "mellem", 6, 10],
      ["hard", "svær", 8, 99],
    ] as const;
    levels.forEach(([level, label, minLength, maxLength], i) => {
      const words = strings(source[level]);
      if (words.length) {
        rounds.push({ round: i + 1, topic: `${topicTitle} – ${label}`, minLength, maxLength, words });
      }
    });
  }
  const pack = { weekKey: text(data.weekKey ?? key), topicTitle, rounds };
  const issues = validateWeeklyWordPack(pack);
  if (issues.length) throw new WeeklyPackValidationError("Word", issues);
  return pack;
}

/** Legacy packs allow any nonempty word when none meet the preferred length. */
export function eligibleWordIndices(round: WeeklyWordRound): number[] {
  const candidates = round.words.map((_, i) => i).filter(i => round.words[i].trim());
  const preferred = candidates.filter(i => {
    const length = round.words[i].trim().length;
    return length >= round.minLength && length <= round.maxLength;
  });
  return preferred.length ? preferred : candidates;
}

const parsers: { [K in WeeklyGameKind]: (data: Raw, key: string) => WeeklyPacks[K] } = {
  mcq: parseMcq,
  match: parseMatch,
  word: parseWord,
};

/** The game and the score API must agree on exactly which items are playable. */
export function parseWeeklyPack<K extends WeeklyGameKind>(
  game: K, data: Raw, key: string,
): WeeklyPacks[K] {
  return parsers[game](data, key);
}
