import inventory from "./manifest.json";
import { type Finding, findings, type Level, type Mode } from "./findings";

export type Clip = {
  id: string;
  kind: "patient" | "paediatric" | "manikin";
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
};

export const clips = inventory as Clip[];
export function examples(finding: string) {
  return clips.filter(item => item.finding === finding);
}
export const provenance = { patient: "Patientoptagelse", paediatric: "Patientoptagelse · barn", manikin: "Simulation · træningsdukke" };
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

// Intro groups unspecific and graded crackles. Never demand a subtype the
// annotator didn't give, or offer a parent and its subtype as competing answers.
export function trialFor(clip: Clip, level: Level, task: Trial["task"], random = Math.random): Trial {
  const heart = findings[clip.finding].organ === "heart";
  const basic = level === "intro" || clip.finding === "crackles";
  const correct = basic && (clip.finding === "fine" || clip.finding === "coarse") ? "crackles" : clip.finding;
  const pool: Finding[] = heart ? ["s1s2", "systolic", "diastolic", "s3", "s4"]
    : ["normal", "wheeze", "rhonchi", "rub", ...(basic ? ["crackles" as const] : ["fine" as const, "coarse" as const, "mixed" as const])];
  // Isolated stridor vs wheezing needs evidence about the site/phase, so
  // stridor is taught with context and never used as a blind distractor.
  const neighbour: Partial<Record<Finding, Finding>> = {
    s3: "s4", s4: "s3", systolic: "diastolic", diastolic: "systolic",
    fine: "coarse", coarse: "fine", wheeze: "rhonchi", rhonchi: "wheeze", mixed: "wheeze",
  };
  const pair = neighbour[correct];
  const rest = shuffle(pool.filter(key => key !== correct && key !== pair), random);
  const choices = shuffle([correct, ...(pair ? [pair] : []), ...rest].slice(0, level === "intro" ? 3 : 4), random);
  return { clip, correct, choices, task };
}

export function makeDeck(mode: Mode, level: Level, focus: string[] = [], recent: string[] = [], random = Math.random) {
  const pool = shuffle(clips.filter(item => item.quiz && item.finding !== "stridor" && item.finding !== "reduced" &&
    (level !== "intro" || item.finding !== "mixed") &&
    (mode === "mixed" || findings[item.finding].organ === mode)), random);
  const key = (clip: Clip) => level === "intro" && ["fine","coarse"].includes(clip.finding) ? "crackles" : clip.finding;
  const selected: Clip[] = [];
  const count = (test: (clip: Clip) => boolean) => selected.filter(test).length;
  function rank(clip: Clip) {
    const organ = findings[clip.finding].organ;
    return count(c => findings[c.finding].organ === organ) * 100 + count(c => key(c) === key(clip)) * 10
      + (focus.length && !focus.includes(clip.finding) ? 4 : 0)
      + (recent.includes(clip.id) ? 2 : 0) + (clip.kind === "manikin" ? 1 : 0);
  }
  while (selected.length < 6 && pool.length) {
    pool.sort((a, b) => rank(a) - rank(b));
    selected.push(pool.shift()!);
  }
  return shuffle(selected, random).map((clip, i) => trialFor(clip, level, level === "advanced" && i % 2 === 0 ? "pattern" : "name", random));
}

// Use a fully identified clip for the comparison, never a diagnosis inferred
// from the picked answer. An untyped crackle is not a fine/coarse exemplar.
const neighbour: Record<Exclude<Finding, "reduced">, Finding> = {
  normal: "wheeze", wheeze: "rhonchi", rhonchi: "wheeze", crackles: "normal",
  fine: "coarse", coarse: "fine", stridor: "wheeze", rub: "coarse", mixed: "wheeze",
  s1s2: "s3", s3: "s4", s4: "s3", systolic: "diastolic", diastolic: "systolic",
};
export function comparisonFor(correct: Finding, chosen?: Finding) {
  if (correct === "reduced") return;
  const key = chosen && chosen !== correct && chosen !== "reduced" &&
    findings[chosen].organ === findings[correct].organ ? chosen : neighbour[correct];
  const options = examples(key);
  return options.find(clip => clip.kind === "patient" && clip.quiz) ?? options.find(clip => clip.quiz) ?? options[0];
}
