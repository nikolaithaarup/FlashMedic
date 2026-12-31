import { parseNumber } from "../patientCases/caseEngine";
import type { Option, ExamStation as Station, Task } from "./model";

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
  oral: OralRun;
  read: number[];
  mode: Mode;
};
export const blankCard = (): RecordCard => ({
  guide: 0,
  guided: false,
  rounds: 0,
  results: [],
  checks: [],
  oral: emptyRun(),
  read: [],
  mode: "theory",
});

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

// A prompt stores only indices of points the learner wants to revisit.
// No recording, typed response, transcript or medical information is retained.
export type Mode = "theory" | "quiz" | "oral" | "kit";
export type Prompt = { no: number; index: number }; // -1 is the practical demonstration
export type OralRun = { prompts: Prompt[]; revisit: number[][] };
export type Draw = { numbers: number[]; run: OralRun; all: boolean; started: boolean; retry: boolean };
export const emptyRun = (): OralRun => ({ prompts: [], revisit: [] });
export function shuffle<T>(items: T[], random = Math.random) {
  const result = items.slice();
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
export function solo(s: Station): OralRun {
  return { prompts: s.oral.map((_, index) => ({ no: s.no, index })), revisit: [] };
}
export function drawFour(stations: Station[], all = false, chosen?: number[]): Draw {
  const numbers = chosen ?? shuffle(stations.map((s) => s.no)).slice(0, 4);
  const prompts = numbers.flatMap((no) => {
    const station = stations.find((s) => s.no === no)!;
    const picked = shuffle(solo(station).prompts).slice(0, all ? station.oral.length : 3);
    if (station.checklist?.length) picked.push({ no, index: -1 });
    return picked;
  });
  return { numbers, run: { prompts, revisit: [] }, all, started: false, retry: false };
}
export function criteria(station: Station, index: number) {
  return index < 0 ? station.checklist! : station.oral[index][3];
}
export function assess(run: OralRun, station: Station, included: number[]): OralRun {
  const item = run.prompts[run.revisit.length];
  if (!item || item.no !== station.no) throw new Error("Wrong station");
  const missed = criteria(station, item.index).flatMap((_, i) => (included.includes(i) ? [] : [i]));
  return { ...run, revisit: [...run.revisit, missed] };
}
export function repeatMissed(run: OralRun): OralRun {
  return { prompts: run.prompts.filter((_, i) => run.revisit[i]?.length), revisit: [] };
}

// Keep v1 (the retired case rehearsal) untouched. Its indices have a different meaning.
export const progressKey = (owner: string) => "flashmedic:skills:v2:" + encodeURIComponent(owner);
export type Progress = { cards: Record<number, RecordCard>; last?: number; draw?: Draw };
const integer = (v: unknown) => typeof v === "number" && Number.isSafeInteger(v) && v >= 0;
const indices = (a: unknown, n: number) =>
  Array.isArray(a) && a.every((x) => integer(x) && x < n) && new Set(a).size === a.length;
// Never carry unrelated account fields, notes or arbitrary metadata through
// export or import. A future schema must opt in explicitly.
function fields(value: object, allowed: readonly string[]) {
  return typeof value === "object" && !!value && !Array.isArray(value) &&
    Object.keys(value).every(key => allowed.includes(key));
}
function validRun(r: OralRun, stations: Station[], allowed: number[], practical: boolean) {
  if (!fields(r, ["prompts", "revisit"]) || !Array.isArray(r.prompts) || !Array.isArray(r.revisit) || r.revisit.length > r.prompts.length)
    return false;
  const seen = new Set<string>();
  return r.prompts.every((item, i) => {
    const s = stations.find((v) => v.no === item?.no);
    if (!s || !allowed.includes(s.no) || !fields(item, ["no", "index"])) return false;
    const j = item.index;
    if (!(integer(j) && j < s.oral.length) && !(j === -1 && practical && s.checklist?.length)) return false;
    const key = s.no + "-" + j;
    if (seen.has(key)) return false;
    seen.add(key);
    return i >= r.revisit.length || indices(r.revisit[i], criteria(s, j).length);
  });
}
export function decode(raw: string | null, stations: Station[]): Progress {
  if (raw === null) return { cards: {} };
  const data = JSON.parse(raw) as Progress;
  const known = (n: number) => stations.some((s) => s.no === n);
  if (
    !fields(data, ["cards", "last", "draw"]) || !data.cards ||
    typeof data.cards !== "object" ||
    Array.isArray(data.cards) ||
    Object.keys(data.cards).some((k) => !known(Number(k)) || String(Number(k)) !== k) ||
    (data.last !== undefined && !known(data.last))
  )
    throw new Error("Unsupported practice data");
  if (data.draw !== undefined) {
    const d = data.draw;
    if (
      !fields(d, ["numbers", "run", "all", "started", "retry"]) ||
      !Array.isArray(d.numbers) ||
      d.numbers.length !== 4 ||
      new Set(d.numbers).size !== 4 ||
      !d.numbers.every(known) ||
      [d.all, d.started, d.retry].some((v) => typeof v !== "boolean") ||
      !validRun(d.run, stations, d.numbers, true) ||
      !d.run.prompts.length ||
      (!d.started && d.run.revisit.length)
    )
      throw new Error("Unreadable draw");
    if (!d.retry) {
      const expected = d.numbers.flatMap((no) => {
        const s = stations.find((v) => v.no === no)!;
        return Array(d.all ? s.oral.length : 3)
          .fill(no)
          .concat(s.checklist?.length ? [-no] : []);
      });
      if (
        d.run.prompts.length !== expected.length ||
        d.run.prompts.some(({ no, index }, i) => expected[i] !== (index < 0 ? -no : no))
      )
        throw new Error("Incomplete draw");
    }
  }
  for (const s of stations) {
    const c = data.cards[s.no];
    if (c === undefined) continue;
    if (
      !fields(c, ["guide", "guided", "rounds", "results", "checks", "oral", "read", "mode"]) ||
      !integer(c.rounds) ||
      typeof c.guided !== "boolean" ||
      !integer(c.guide) ||
      c.guide >= s.oral.length ||
      !["theory", "quiz", "oral", "kit"].includes(c.mode) ||
      (c.mode === "kit" && !s.checklist?.length) ||
      !indices(c.checks, s.checklist?.length ?? 0) ||
      !indices(c.read, s.oral.length) ||
      !validRun(c.oral, stations, [s.no], false) ||
      !Array.isArray(c.results) ||
      c.results.length > s.tasks.length ||
      !c.results.every((v, i) => {
        if (!fields(v, ["kind", "correct", "recovery"]) || v.kind !== "decision" || typeof v.correct !== "boolean") return false;
        if (!v.correct && s.tasks[i].recovery)
          return typeof v.recovery === "boolean" || (i === c.results.length - 1 && v.recovery === undefined);
        return v.recovery === undefined;
      })
    )
      throw new Error("Unreadable practice data");
  }
  return data;
}
export function update(
  raw: string | null,
  stations: Station[],
  before: Progress,
  after: Progress,
  no?: number,
) {
  const data = decode(raw, stations);
  const value = (p: Progress) => (no === undefined ? p.draw : p.cards[no]);
  if (JSON.stringify(value(data)) !== JSON.stringify(value(before)))
    throw new Error("Changed in another tab");
  if (no === undefined) data.draw = after.draw;
  else {
    data.cards[no] = after.cards[no];
    data.last = no;
  }
  return JSON.stringify(data);
}
