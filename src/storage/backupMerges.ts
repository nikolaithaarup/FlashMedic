import { parseTrainingCheckpoint } from "../features/flashcards/trainingCheckpoint";
import { parseCaseCheckpoint } from "../features/patientCases/caseCheckpoint";
import { decodeProgress as decodeCases, progressKey as caseKey } from "../features/patientCases/caseProgress";
import { decodeProgress as decodeBank } from "../features/questionBank/model";
import { skillsProgress } from "../features/skills/entry";
import { decodeTheoryProgress, theoryProgressKey } from "../features/theory/progress";
import { learningProgressKey } from "../features/theory/learning/progress";
import { mergeSavedCourse } from "../features/theory/learning/learningSyncModel";
import { parseRecord, progressRecordKey, type ProgressRecord } from "./progressRecords";
import { parseStoredMistakes } from "./mistakes";
import type { ProgressEvent } from "../sync/progressEvents";

export type BackupOwner = { uid: string; guest: boolean };
type Merger = (local: string | null, incoming: string) => string;

function check(ok: unknown): asserts ok {
  if (!ok) throw Error("Backupfilen indeholder ugyldige fremskridtsdata.");
}

function mergeCases(local: string | null, incoming: string) {
  const cases = decodeCases(local);
  for (const [id, restored] of Object.entries(decodeCases(incoming))) {
    const saved = cases[id];
    if (!saved) { cases[id] = restored; continue; }
    const ids = [...new Set([...(saved.attemptIds ?? []), ...(restored.attemptIds ?? [])])];
    // Legacy counts have no event IDs. Preserve the larger historical count
    // and add the union of identifiable attempts, never two aggregate totals.
    const anonymous = Math.max(0, saved.attempts - (saved.attemptIds?.length ?? 0),
      restored.attempts - (restored.attemptIds?.length ?? 0));
    const latest = Date.parse(restored.completedAt) > Date.parse(saved.completedAt) ? restored : saved;
    cases[id] = {
      ...latest, first: saved.first, attempts: anonymous + ids.length, attemptIds: ids,
      best: saved.best.correct / saved.best.total >= restored.best.correct / restored.best.total ? saved.best : restored.best,
    };
  }
  return JSON.stringify(cases);
}

function mergeBank(local: string | null, incoming: string) {
  const bank = decodeBank(local);
  const next = decodeBank(incoming);
  check(Object.keys(next).length === Object.keys(JSON.parse(incoming)).length);
  for (const [id, row] of Object.entries(next)) {
    if (!bank[id] || row.attempts > bank[id].attempts) bank[id] = row;
  }
  return JSON.stringify(bank);
}

function validEvent(row: ProgressEvent) {
  const text = (value: unknown, limit: number) => typeof value === "string" && value.length > 0 && value.length <= limit;
  const count = (value: unknown) => Number.isSafeInteger(value) && Number(value) >= 0 && Number(value) <= 1_000_000;
  const date = (value: string | null) => value === null || (text(value, 40) && Number.isFinite(Date.parse(value)));
  if (!row || row.schemaVersion !== 1 || Object.keys(row).length !== 19 ||
    !text(row.eventId, 1400) || row.eventId.length < 8 || row.eventId.includes("/") ||
    !text(row.deviceId, 128) || row.deviceId.length < 8 || !row.occurredAt || row.occurredAt.length < 20 ||
    !date(row.occurredAt) || !date(row.lastSeen) || !date(row.mistakeAddedAt) || !date(row.mistakeLastReviewedAt) ||
    ![row.topic, row.subtopic].every(item => item === null || text(item, 200))) return false;
  if (row.type === "reset" ? [row.cardId, row.subject, row.topic, row.subtopic].some(item => item !== null)
    : !text(row.cardId, 512) || !text(row.subject, 200)) return false;
  if (row.type === "attempt") {
    if (typeof row.known !== "boolean" || !["daily-10","normal","weak-topics","mistakes","exam"].includes(row.mode ?? "")) return false;
  } else if (row.known !== null || row.mode !== null) return false;
  if (row.type === "baseline") {
    return count(row.correct) && count(row.incorrect) && count(row.seen) && Number(row.correct) + Number(row.incorrect) <= Number(row.seen)
      && (row.mistakeIncorrectCount === null || count(row.mistakeIncorrectCount) && row.mistakeIncorrectCount > 0)
      && (row.mistakeReviewStatus === null || ["learning","pending","understood"].includes(row.mistakeReviewStatus));
  }
  return ["attempt", "reset", "mistake_clear"].includes(row.type)
    && [row.correct, row.incorrect, row.seen, row.lastSeen, row.mistakeAddedAt, row.mistakeLastReviewedAt,
      row.mistakeIncorrectCount, row.mistakeReviewStatus].every(value => value === null);
}

function mergeFlashcards(local: string | null, incoming: string, guest: boolean) {
  const source = parseRecord(incoming);
  const current: ProgressRecord = local ? parseRecord(local) : {
    version: 1, revision: 0, local: { stats: {}, mistakes: [] }, pending: [], confirmed: null,
  };
  if (guest) {
    check(source.confirmed === null && source.pending.length === 0);
    for (const [card, row] of Object.entries(source.local.stats)) {
      check(card && row && [row.seen, row.correct, row.incorrect].every(n => Number.isSafeInteger(n) && n >= 0)
        && row.correct + row.incorrect <= row.seen && (row.lastSeen === null || Number.isFinite(Date.parse(row.lastSeen))));
      if (!current.local.stats[card] || current.local.stats[card].seen < row.seen) current.local.stats[card] = row;
    }
    const mistakes = parseStoredMistakes(source.local.mistakes);
    check(mistakes.length === source.local.mistakes.length);
    const merged = new Map(current.local.mistakes.map(item => [item.cardId, item]));
    for (const item of mistakes) {
      const saved = merged.get(item.cardId);
      if (!saved || Date.parse(item.lastReviewedAt ?? item.addedAt) > Date.parse(saved.lastReviewedAt ?? saved.addedAt)) {
        merged.set(item.cardId, item);
      }
    }
    current.local.mistakes = [...merged.values()];
  } else {
    check(!Object.keys(source.local.stats).length && !source.local.mistakes.length);
    const imported = [...(source.confirmed ?? []), ...source.pending];
    check(imported.every(validEvent) && new Set(imported.map(e => e.eventId)).size === imported.length);
    check(source.pending.every(event => event.type !== "baseline"));
    // Reconcile immutable IDs, never synthesize a fresh baseline from totals.
    // Already-confirmed events are cached for offline use only.
    const known = new Set([...(current.confirmed ?? []), ...current.pending].map(e => e.eventId));
    if (source.confirmed) current.confirmed = [...(current.confirmed ?? []), ...source.confirmed.filter(e => !known.has(e.eventId))];
    current.pending.push(...source.pending.filter(e => !known.has(e.eventId)));
  }
  return JSON.stringify({ ...current, revision: current.revision + 1 });
}

export function backupMergers({ uid, guest }: BackupOwner) {
  const suffix = encodeURIComponent(uid);
  const rules = new Map<string, Merger>([
    [progressRecordKey(guest ? null : uid), (local, raw) => mergeFlashcards(local, raw, guest)],
    [theoryProgressKey(uid), (local, raw) => JSON.stringify([...new Set([...decodeTheoryProgress(local), ...decodeTheoryProgress(raw)])])],
    [learningProgressKey(uid), mergeSavedCourse],
    ["flashmedic:guided-module:v1:vgas:" + suffix, mergeSavedCourse],
    ["flashmedic:guided-module:v1:drug:" + suffix, mergeSavedCourse],
    ["flashmedic:guided-module:v1:auscultation:" + suffix, mergeSavedCourse],
    ["flashmedic:question-bank:v1:" + suffix, mergeBank],
    [caseKey(uid), mergeCases],
    ["flashmedic:training-checkpoint:v1:" + suffix, (local, raw) => {
      const incoming = parseTrainingCheckpoint(raw);
      check(incoming);
      return JSON.stringify(parseTrainingCheckpoint(local) ?? incoming);
    }],
    ["flashmedic:case-checkpoint:v1:" + suffix, (local, raw) => {
      const incoming = parseCaseCheckpoint(raw);
      check(incoming);
      const current = parseCaseCheckpoint(local);
      const sameRun = current && current.attemptId && current.attemptId === incoming.attemptId &&
        current.caseId === incoming.caseId && current.fingerprint === incoming.fingerprint &&
        current.results.every((answer, i) => incoming.results[i] === answer);
      return JSON.stringify(sameRun ? incoming : current ?? incoming);
    }],
  ]);
  const skills = skillsProgress;
  if (skills) rules.set(skills.key(uid, guest), (local, raw) =>
    JSON.stringify(skills.merge(skills.parse(local), skills.parse(raw))));
  return rules;
}
