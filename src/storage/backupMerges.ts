import { parseTrainingCheckpoint } from "../features/flashcards/trainingCheckpoint";
import { caseAttemptId, caseCheckpointPrefixMatches, parseCaseCheckpoint, restoreCaseCheckpoint } from "../features/patientCases/caseCheckpoint";
import { patientCases } from "../features/patientCases/cases";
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

function onlyFields(value: object, ...allowed: string[]) {
  check(value && typeof value === "object" && !Array.isArray(value) &&
    Object.keys(value).every(key => allowed.includes(key)));
}

function mergeCases(local: string | null, incoming: string) {
  const cases = decodeCases(local);
  for (const [id, restored] of Object.entries(decodeCases(incoming))) {
    onlyFields(restored, "attempts", "attemptIds", "receipts", "missedStepIds", "first", "latest", "best", "edition", "completedAt");
    check(Number.isSafeInteger(restored.attempts) && (restored.attemptIds?.length ?? 0) <= restored.attempts);
    for (const score of [restored.first, restored.latest, restored.best]) {
      onlyFields(score, "correct", "total");
      check(Number.isSafeInteger(score.total));
    }
    const saved = cases[id];
    if (!saved) { cases[id] = restored; continue; }
    const ids = [...new Set([...(saved.attemptIds ?? []), ...(restored.attemptIds ?? [])])];
    // Legacy counts have no event IDs. Preserve the larger historical count
    // and add the union of identifiable attempts, never two aggregate totals.
    const anonymous = Math.max(0, saved.attempts - (saved.attemptIds?.length ?? 0),
      restored.attempts - (restored.attemptIds?.length ?? 0));
    const receipts = new Map((saved.receipts ?? []).map(row => [row.attemptId, row]));
    const restoredIds = new Set(restored.attemptIds);
    const restoredReceipts = new Set(restored.receipts?.map(row => row.attemptId));
    // Older builds counted the result in an indivisible device aggregate.
    // Replaying the same attempt as a receipt would double it in statistics.
    for (const attempt of saved.attemptIds ?? []) {
      if (restoredIds.has(attempt) && receipts.has(attempt) !== restoredReceipts.has(attempt))
        throw Error("Samme caseforsøg er talt på to forskellige måder. Importen er afbrudt for at undgå dobbelttælling.");
    }
    for (const row of restored.receipts ?? []) {
      const previous = receipts.get(row.attemptId);
      // The same checkpoint may have been finished differently offline.
      // Abort the import without replacing either history in that case.
      if (previous && (previous.correct !== row.correct || previous.total !== row.total))
        throw Error("Samme caseforsøg har forskellige resultater. Begge historikker er bevaret.");
      if (!previous) receipts.set(row.attemptId, row);
    }
    const latest = Date.parse(restored.completedAt) > Date.parse(saved.completedAt) ? restored : saved;
    check(Number.isSafeInteger(anonymous + ids.length));
    cases[id] = {
      ...latest, receipts: receipts.size ? [...receipts.values()] : undefined, first: saved.first, attempts: anonymous + ids.length, attemptIds: ids,
      best: saved.best.correct / saved.best.total >= restored.best.correct / restored.best.total ? saved.best : restored.best,
    };
  }
  return JSON.stringify(cases);
}

function mergeBank(local: string | null, incoming: string) {
  const bank = decodeBank(local);
  // A newer client may have saved questions this version cannot validate.
  // Never delete these as a side effect of restoring a different question.
  if (local) check(Object.keys(bank).length === Object.keys(JSON.parse(local)).length);
  const next = decodeBank(incoming);
  check(Object.keys(next).length === Object.keys(JSON.parse(incoming)).length);
  for (const [id, row] of Object.entries(next)) {
    onlyFields(row, "attempts", "correct", "lastCorrect", "due", "streak");
    check(row.streak <= row.correct && Number.isSafeInteger(row.due) && row.due >= 0);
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
    : !text(row.cardId, 512) || Object.hasOwn(Object.prototype, String(row.cardId)) || !text(row.subject, 200)) return false;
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
  onlyFields(source, "version", "revision", "local", "confirmed", "pending", "restoredIds");
  if (source.restoredIds) {
    const confirmed = new Set(source.confirmed?.map(row => row.eventId));
    check(!guest && source.restoredIds.every(id => confirmed.has(id)));
  }
  onlyFields(source.local, "stats", "mistakes");
  const current: ProgressRecord = local ? parseRecord(local) : {
    version: 1, revision: 0, local: { stats: {}, mistakes: [] }, pending: [], confirmed: null,
  };
  if (guest) {
    check(source.confirmed === null && source.pending.length === 0);
    for (const [card, row] of Object.entries(source.local.stats)) {
      onlyFields(row, "seen", "correct", "incorrect", "lastSeen");
      check(card && row && [row.seen, row.correct, row.incorrect].every(n => Number.isSafeInteger(n) && n >= 0)
        && row.correct + row.incorrect <= row.seen && (row.lastSeen === null || typeof row.lastSeen === "string" && Number.isFinite(Date.parse(row.lastSeen))));
      if (!current.local.stats[card] || current.local.stats[card].seen < row.seen) current.local.stats[card] = row;
    }
    for (const mistake of source.local.mistakes) {
      onlyFields(mistake, "cardId", "subject", "topic", "subtopic", "addedAt", "lastReviewedAt", "incorrectCount", "reviewStatus");
      check(Number.isSafeInteger(mistake.incorrectCount) && mistake.incorrectCount > 0 &&
        ["pending", "learning", "understood"].includes(mistake.reviewStatus) &&
        [mistake.topic, mistake.subtopic].every(item => item === undefined || typeof item === "string" && item.trim()) &&
        (mistake.lastReviewedAt === undefined || typeof mistake.lastReviewedAt === "string" && Number.isFinite(Date.parse(mistake.lastReviewedAt))));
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
    if (source.confirmed) {
      const restored = source.confirmed.filter(e => !known.has(e.eventId));
      current.confirmed = [...(current.confirmed ?? []), ...restored];
      // The restore transaction always starts from a seeded local record.
      // Export and validation normalize the file against an empty record.
      if (local && restored.length) {
        current.restoredIds = [...(current.restoredIds ?? []), ...restored.map(row => row.eventId)];
      }
    }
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
      onlyFields(incoming, "version", "mode", "currentId", "historyIds", "upcomingIds", "showAnswer", "savedAt");
      return JSON.stringify(parseTrainingCheckpoint(local) ?? incoming);
    }],
    ["flashmedic:case-checkpoint:v1:" + suffix, (local, raw) => {
      const incoming = parseCaseCheckpoint(raw);
      check(incoming);
      onlyFields(incoming, "version", "attemptId", "caseId", "edition", "fingerprint", "results", "imagePolicy");
      check(!!incoming.caseId);
      const current = parseCaseCheckpoint(local);
      // The next answer upgrades a legacy checkpoint in place. Both formats
      // must resolve to the same edition before extending the old prefix.
      const sameRun = current && caseAttemptId(current) === caseAttemptId(incoming) &&
        current.caseId === incoming.caseId && current.edition === incoming.edition &&
        (current.fingerprint === incoming.fingerprint ||
          (restoreCaseCheckpoint(current, patientCases) && restoreCaseCheckpoint(incoming, patientCases))) &&
        caseCheckpointPrefixMatches(current, incoming, patientCases);
      return JSON.stringify(sameRun ? incoming : current ?? incoming);
    }],
  ]);
  const skills = skillsProgress;
  if (skills) rules.set(skills.key(uid, guest), (local, raw) =>
    JSON.stringify(skills.merge(skills.parse(local), skills.parse(raw))));
  return rules;
}
