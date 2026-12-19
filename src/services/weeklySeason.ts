import { calendar2027 } from "../features/weekly/calendar2027";
import { questions, type Question } from "../features/questionBank/questions";
import { parklandExample } from "../features/drugCalc/modifiedParkland";
import type { WeeklyGameKind } from "./weeklyKeyResolution";
import type { WeeklyMcqPack } from "./weeklyMcqService";
import type { WeeklyMatchPack } from "./weeklyMatchService";
import type { WeeklyWordPack } from "./weeklyWordService";

const parkland: Question = {
  id: "modified-parkland", category: "Traumatologi", level: "Behandler",
  prompt: "Regneøvelse med modificeret Parkland. En voksen vejer 70 kg, og det oplyste forbrændte areal er 20 % af kropsoverfladen (2. og 3. grad). Hvad giver 3 mL × kg × procenttallet for første døgn?",
  choices: [parklandExample(70, 20).total + " mL", "2100 mL", "42 mL", "5600 mL"],
  correct: 0,
  explanation: "3 × 70 × 20 = 4200 mL. Brug procenttallet 20 i denne øvelse. Det er en regnemodel, og lokale instrukser kan afvige.",
  reference: "https://vip.regionh.dk/VIP/Redaktoer/1301X6.nsf/vLookupUpload/ATTACH-RHAP-CX6CD9/%24FILE/Brands%C3%A5rsvip%20sygeplejeinstruks%20161023.pdf#page=5",
};
const pool = new Map([...questions, parkland].map(q => [q.id, q]));
export const seasonKeys = Object.keys(calendar2027);

export function hasScheduledWeek(key: string) {
  return Object.prototype.hasOwnProperty.call(calendar2027, key);
}

type Packs = { mcq: WeeklyMcqPack; match: WeeklyMatchPack; word: WeeklyWordPack };

/** Shared by the native/web app, score-limit lookup and optional Firestore export. */
export function scheduledPacks(weekKey: string): Packs | null {
  if (!hasScheduledWeek(weekKey)) return null;
  const [topicTitle, ids, first, second, words] = calendar2027[weekKey];
  const quiz = ids.map(id => {
    const item = pool.get(id);
    if (!item) throw new Error("Missing weekly question " + weekKey + "/" + id);
    return {
      id: weekKey + "-" + id, text: item.prompt, category: item.category,
      explanation: item.explanation, reference: item.reference,
      options: item.choices.map((text, i) => ({ id: String(i + 1), text, isCorrect: i === item.correct })),
    };
  });
  return {
    mcq: {
      weekKey, topicTitle, timeLimitSec: 30,
      rounds: [...new Set(quiz.map(q => q.category))], questions: quiz,
    },
    match: {
      weekKey, topicTitle,
      rounds: [first, second].map(([topic, ...pairs], i) => ({
        round: i + 1, topic,
        pairs: pairs.map(([left, right], j) => ({ id: weekKey + "-p" + i + "-" + j, left, right })),
      })),
    },
    word: {
      weekKey, topicTitle,
      rounds: words.map(([answer, topic], i) => ({
        round: i + 1, topic, words: [answer.toLocaleUpperCase("da-DK")],
        minLength: answer.length, maxLength: answer.length,
      })),
    },
  };
}

export const packCollection: Record<WeeklyGameKind, string> = {
  mcq: "weekly_mcq_packs",
  match: "weekly_match_packs",
  word: "weekly_word_packs",
};

/**
 * A published pack wins. Fill only missing scheduled games, before legacy
 * pointers, which can still refer to the last week of a previous season.
 * Server read failures propagate. The client can play offline and queue a score.
 */
export async function publishedOrScheduled(
  key: string, game: WeeklyGameKind,
  read: (path: string) => Promise<Record<string, unknown> | null>,
  allowOffline = false,
): Promise<Record<string, unknown> | null> {
  try {
    const published = await read(packCollection[game] + "/" + key);
    if (published) return published;
  } catch (error) {
    if (!allowOffline || !hasScheduledWeek(key)) throw error;
  }
  return scheduledPacks(key)?.[game] ?? null;
}
