import { parseNumber } from "../patientCases/caseEngine";
import type { Option, Station, Task } from "./model";

export type Draft = {
  picks: string[];
  matches: Record<string, string>;
  number: string;
};
export const emptyDraft = (): Draft => ({ picks: [], matches: {}, number: "" });
export type Decision = { kind: "decision"; correct: boolean; recovery?: boolean };
export type Reflection = { kind: "reflection"; revisit: number[] };
export type Result = Decision | Reflection;
export type Feedback = { correct: boolean; details: string[] };

export function optionsFor(task: Task, spots: Option[]) {
  return "options" in task ? task.options : spots;
}

export function ready(task: Task, a: Draft, spots: Option[]) {
  switch (task.kind) {
    case "say":
      return true;
    case "measure":
      return parseNumber(a.number) !== null;
    case "match":
      return task.options.every(([id]) => task.targets.some(([t]) => t === a.matches[id]));
    default: {
      const options = optionsFor(task, spots);
      return (
        a.picks.length > 0 &&
        new Set(a.picks).size === a.picks.length &&
        a.picks.every((p) => options.some(([id]) => id === p)) &&
        (task.kind === "tray" || a.picks.length === (task.kind === "order" ? options.length : 1))
      );
    }
  }
}

// Only closed questions go through this path. Never compare a transcript or a
// partner observation to an answer key. Recovery does not erase the first try.
export function evaluate(task: Task, a: Draft, spots: Option[]): Feedback {
  if (task.kind === "say" || !ready(task, a, spots)) throw new Error("Cannot score this response");
  const options = optionsFor(task, spots);
  const label = (id: string) => options.find(([key]) => key === id)![1];
  const details: string[] = [];
  switch (task.kind) {
    case "measure": {
      const n = parseNumber(a.number)!;
      if (n < task.min || n > task.max) details.push(task.answer);
      break;
    }
    case "match":
      for (const [key, text] of task.options) {
        const target = task.targets.find(([id]) => id === task.pairs[key])!;
        if (a.matches[key] !== target[0]) details.push(text + " → " + target[1]);
      }
      break;
    case "order":
      if (!task.orders.some((order) => order.every((id, i) => a.picks[i] === id)))
        details.push(task.orders[0].map(label).join(" → "));
      break;
    case "tray":
      for (const [id, text, reason] of task.options) {
        if (task.correct.includes(id) && !a.picks.includes(id)) details.push("Du manglede “" + text + "”.");
        if (!task.correct.includes(id) && a.picks.includes(id)) details.push(reason ?? text);
      }
      break;
    case "choice":
    case "spot":
      if (a.picks[0] !== task.correct) {
        const reason = options.find(([id]) => id === a.picks[0])?.[2];
        if (reason) details.push(reason);
        details.push("I denne situation passer “" + label(task.correct) + "”.");
      }
  }
  return { correct: !details.length, details };
}

export type RecordCard = {
  guide: number;
  guided: boolean;
  rounds: number;
  results: Result[];
  checks: number[];
};
export const blankCard = (): RecordCard => ({ guide: 0, guided: false, rounds: 0, results: [], checks: [] });

export function cursor(s: Station, card: RecordCard) {
  const end = card.results.length;
  const last = card.results[end - 1];
  const repair =
    last?.kind === "decision" && !last.correct && last.recovery === undefined && !!s.tasks[end - 1].recovery;
  const index = repair ? end - 1 : end;
  return { index, repair, done: index === s.tasks.length };
}
export function question(s: Station, card: RecordCard): Task {
  const { index, repair } = cursor(s, card);
  const base = s.tasks[index];
  if (!repair) return base;
  return { kind: "choice", title: base.title, guide: base.guide, ...base.recovery! };
}
export function record(s: Station, card: RecordCard, result: Result) {
  const { index, repair, done } = cursor(s, card);
  if (done || (result.kind === "reflection") !== (question(s, card).kind === "say"))
    throw new Error("Invalid task");
  const results = card.results.slice();
  if (repair && result.kind === "decision")
    results[index] = { kind: "decision", correct: false, recovery: result.correct };
  else results.push(result);
  const next = { ...card, results };
  if (cursor(s, next).done) next.rounds++;
  return next;
}

export const progressKey = (owner: string) => "flashmedic:skills:v1:" + encodeURIComponent(owner);
export type Progress = { cards: Record<string, RecordCard>; last?: string };
const integer = (v: unknown) => typeof v === "number" && Number.isSafeInteger(v) && v >= 0;
const indices = (a: unknown, n: number) =>
  Array.isArray(a) && a.every((x) => integer(x) && x < n) && new Set(a).size === a.length;

export function decode(raw: string | null, stations: Station[]): Progress {
  if (raw === null) return { cards: {} };
  const data = JSON.parse(raw) as Progress;
  if (!data?.cards || typeof data.cards !== "object" || Array.isArray(data.cards))
    throw new Error("Unsupported practice data");
  for (const s of stations) {
    const c = data.cards[s.id];
    if (c === undefined) continue;
    if (
      !c ||
      !integer(c.rounds) ||
      typeof c.guided !== "boolean" ||
      !integer(c.guide) ||
      c.guide >= s.tasks.length ||
      !indices(c.checks, s.checklist.length) ||
      !Array.isArray(c.results) ||
      c.results.length > s.tasks.length ||
      !c.results.every((v, i) => {
        const t = s.tasks[i];
        if (t.kind === "say") return v?.kind === "reflection" && indices(v.revisit, t.rubric.length);
        if (v?.kind !== "decision" || typeof v.correct !== "boolean") return false;
        if (!v.correct && t.recovery)
          return typeof v.recovery === "boolean" || (i === c.results.length - 1 && v.recovery === undefined);
        return v.recovery === undefined;
      })
    )
      throw new Error("Unreadable practice data");
  }
  return data;
}

export function saveCard(
  raw: string | null,
  stations: Station[],
  id: string,
  before: RecordCard,
  after: RecordCard,
) {
  const data = decode(raw, stations);
  if (JSON.stringify(data.cards[id] ?? blankCard()) !== JSON.stringify(before))
    throw new Error("Practice changed in another tab");
  data.cards[id] = after;
  data.last = id;
  return JSON.stringify(data);
}
