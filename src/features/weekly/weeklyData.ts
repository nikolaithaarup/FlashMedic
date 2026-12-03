// src/features/weekly/weeklyData.ts

export const WORD_OF_WEEK_WORDS = [
  "SEPSIS",
  "RESPIRATION",
  "INTUBATION",
  "CEREBRUM",
  "VENTRIKEL",
  "INFUSION",
  "ANAFYLAXI",
  "HYPOTENSION",
  "KAPILLÆR",
  "ARTERIOLER",
];

export function normalizeWeeklyGuess(word: string): string {
  return word.trim().normalize("NFC").toLocaleLowerCase("da-DK");
}

export function scrambleWord(word: string): string {
  const arr = Array.from(word);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  const scrambled = arr.join("");
  if (normalizeWeeklyGuess(scrambled) === normalizeWeeklyGuess(word)) {
    const first = arr.findIndex(ch => normalizeWeeklyGuess(ch) !== normalizeWeeklyGuess(arr[0] ?? ""));
    if (first > 0) [arr[0], arr[first]] = [arr[first], arr[0]];
    return arr.join("");
  }
  return scrambled;
}

export function pickRandomWordOfWeek(): string {
  const candidates = WORD_OF_WEEK_WORDS.filter((w) => w.length >= 6);
  const idx = Math.floor(Math.random() * candidates.length);
  return candidates[idx];
}
