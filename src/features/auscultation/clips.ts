import inventory from "./manifest.json";
import { type Finding, findings, type Level, type Mode } from "./findings";

export type Clip = {
  id: string;
  kind: "patient" | "paediatric" | "teaching";
  finding: Finding;
  site: string;
  start: number;
  end: number;
  peaks: number[];
  source: string;
  author: string;
  license: string;
  processing: string;
  cue: string;
  quiz: boolean;
  advancedOnly?: boolean;
  listenSeconds: number;
  licenseUrl: string;
  originalTitle?: string;
  copyright?: string;
  archiveUrl?: string;
  simultaneous?: string;
  series?: string;
};

export const clips = inventory as Clip[];
export function examples(finding: string) {
  return clips.filter(item => item.finding === finding);
}
export const provenance = { patient: "Patientoptagelse", paediatric: "Patientoptagelse · barn", teaching: "Undervisningslyd · Michigan" };
export const audioPath = (clip: Clip) => "/auscultation/v1/" + clip.id + ".mp3";
export const modeLabels = { lung: "Lunger", heart: "Hjerte", mixed: "Blandet" };
export const keyForOwner = (owner: string) => "flashmedic:guided-module:v1:auscultation:" + encodeURIComponent(owner);

export function shuffle<T>(values: readonly T[], random = Math.random) {
  const result = values.slice();
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export type Trial = { clip: Clip; correct: Finding; choices: Finding[]; task: "name" | "pattern" };
export function score(trial: Trial, answer: Finding | undefined, heard: boolean) {
  if (!heard || !answer || !trial.choices.includes(answer)) return null;
  return answer === trial.correct;
}

// Grading crackles reliably by ear is difficult. Keep source subtypes in
// the reference library and score only the broader acoustic finding.
export function trialFor(clip: Clip, level: Level, task: Trial["task"], random = Math.random): Trial {
  const heart = findings[clip.finding].organ === "heart";
  const correct = (clip.finding === "fine" || clip.finding === "coarse") ? "crackles" : clip.finding;
  const pool: Finding[] = heart ? ["s1s2", "systolic", "diastolic", "s3", "s4"]
    : ["normal", "wheeze", "rhonchi", "crackles", ...(level === "advanced" ? ["mixed" as const] : [])];
  // Isolated stridor vs wheezing needs evidence about the site/phase, so
  // stridor is taught with context and never used as a blind distractor.
  const neighbour: Partial<Record<Finding, Finding>> = {
    s3: "s4", s4: "s3", systolic: "diastolic", diastolic: "systolic",
    wheeze: "rhonchi", rhonchi: "wheeze", mixed: "wheeze",
  };
  const pair = neighbour[correct];
  const rest = shuffle(pool.filter(key => key !== correct && key !== pair), random);
  const choices = shuffle([correct, ...(pair ? [pair] : []), ...rest].slice(0, level === "intro" ? 3 : 4), random);
  return { clip, correct, choices, task };
}

export type RoundLength = 6 | 12 | "all";

export function practicePool(mode: Mode, level: Level) {
  return clips.filter(item => item.quiz && (level === "advanced" || (!item.advancedOnly && item.finding !== "mixed")) &&
    (mode === "mixed" || findings[item.finding].organ === mode));
}

export function makeDeck(mode: Mode, level: Level, focus: string[] = [], recent: string[] = [], random = Math.random, length: RoundLength = 6) {
  const pool = shuffle(practicePool(mode, level), random);
  const target = length === "all" ? pool.length : Math.min(pool.length, length);
  const key = (clip: Clip) => ["fine","coarse"].includes(clip.finding) ? "crackles" : clip.finding;
  const selected: Clip[] = [];
  const count = (test: (clip: Clip) => boolean) => selected.filter(test).length;
  // Fill the two halves of mixed practice evenly. Prefer unheard recordings
  // over repeats, then spread questions across findings and source series.
  const history = new Set(recent.filter(id => pool.some(item => item.id === id)));
  function rank(clip: Clip) {
    const organ = findings[clip.finding].organ;
    const previouslyHeard = history.has(clip.id);
    return count(c => findings[c.finding].organ === organ) * 100000
      + (previouslyHeard ? 10000 + recent.lastIndexOf(clip.id) * 100 : 0)
      + count(c => key(c) === key(clip)) * 10
      + (focus.length && !focus.includes(clip.finding) ? 5 : 0)
      + (clip.series && selected.some(c => c.series === clip.series) ? 2 : 0);
  }
  while (selected.length < target) {
    pool.sort((a, b) => rank(a) - rank(b));
    selected.push(pool.shift()!);
  }
  const ordered = deal(selected, recent.at(-1), random);
  return ordered.map((clip, i) => trialFor(clip, level, level === "advanced" && i % 2 === 0 ? "pattern" : "name", random));
}

// Keep the chosen clips. Only a declared series identifies a shared patient.
// If one series holds more than half the remaining slots, it must go next
// whenever possible or we will run out of other patients to put between it.
function deal(selected: Clip[], lastId: string | undefined, random: () => number) {
  const remaining = shuffle(selected, random);
  let last = clips.find(clip => clip.id === lastId);
  const ordered: Clip[] = [];
  while (remaining.length) {
    const counts = new Map<string, number>();
    for (const { series } of remaining) if (series) counts.set(series, (counts.get(series) ?? 0) + 1);
    const eligible = (clip: Clip) => clip.id !== last?.id && (!clip.series || clip.series !== last?.series);
    const urgent = remaining.find(clip => eligible(clip) && clip.series && counts.get(clip.series)! > remaining.length / 2);
    last = urgent ?? remaining.find(eligible) ?? remaining.find(clip => clip.id !== last?.id) ?? remaining[0];
    ordered.push(last);
    remaining.splice(remaining.indexOf(last), 1);
  }
  return ordered;
}

// Use a fully identified clip for the comparison, never a diagnosis inferred
// from the picked answer. An untyped crackle is not a fine/coarse exemplar.
const neighbour: Record<Exclude<Finding, "reduced" | "rub">, Finding> = {
  normal: "wheeze", wheeze: "rhonchi", rhonchi: "wheeze", crackles: "normal",
  fine: "coarse", coarse: "fine", stridor: "wheeze", split: "s3", mixed: "wheeze",
  s1s2: "s3", s3: "s4", s4: "s3", systolic: "diastolic", diastolic: "systolic",
};
export function comparisonFor(correct: Finding, chosen?: Finding) {
  if (correct === "reduced" || correct === "rub") return;
  const key = chosen && chosen !== correct && chosen !== "reduced" &&
    findings[chosen].organ === findings[correct].organ ? chosen : neighbour[correct];
  const options = examples(key);
  return options.find(clip => clip.kind === "patient" && clip.quiz) ?? options.find(clip => clip.quiz) ?? options[0];
}
