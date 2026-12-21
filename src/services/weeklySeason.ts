import { calendar2027 } from "../features/weekly/calendar2027";
import { questions, type Question } from "../features/questionBank/questions";
import { parklandExample } from "../features/drugCalc/modifiedParkland";
import type { WeeklyGameKind } from "./weeklyKeyResolution";
import { parseWeeklyPack, type WeeklyPacks } from "./weeklyPackParsing";
import { WeeklyPackValidationError } from "./weeklyPackValidation";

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

/** Shared by the native/web app, score-limit lookup and optional Firestore export. */
export function scheduledPacks(weekKey: string): WeeklyPacks | null {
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

export type WeeklyDocumentReader = (path: string) => Promise<Record<string, unknown> | null>;

function enabled(data: Record<string, unknown>, key: string, canonicalWeekKey: string) {
  // The old seeder marked all ordinary 2026 weeks inactive. Do not lose
  // their own games, or change the packs used by outstanding 2026 scores.
  if (key === canonicalWeekKey && /^2026-W(0[1-9]|[1-4]\d|5[0-2])$/.test(key)) return true;
  const nested = data.pack as Record<string, unknown> | undefined;
  return data.isActive !== false && nested?.isActive !== false;
}

/** Missing, disabled or malformed documents must not displace a playable game. */
export async function publishedOrScheduled<K extends WeeklyGameKind>(
  key: string, game: K, read: WeeklyDocumentReader,
  allowOffline = false, canonicalWeekKey = key,
): Promise<WeeklyPacks[K] | null> {
  let published;
  try {
    published = await read(packCollection[game] + "/" + key);
  } catch (error) {
    if (!allowOffline || !hasScheduledWeek(key)) throw error;
  }
  if (published && enabled(published, key, canonicalWeekKey)) {
    try {
      return parseWeeklyPack(game, published, key);
    } catch (error) {
      if (!(error instanceof WeeklyPackValidationError)) throw error;
    }
  }
  const scheduled = scheduledPacks(key)?.[game];
  return scheduled ? parseWeeklyPack(game, scheduled, key) : null;
}
