import { blankTopic, decodeLearningProgress } from "./progress";
import type { AssessmentAttempt, LearningProgress, QuestionResult, TopicProgress } from "./types";

// One bounded record per topic and one per attempt. Retakes never grow a
// single Firestore document. Project only v1 learning evidence, not arbitrary
// local extensions, profile data, answers in free text or narration state.
type Activity = {
  version: 1; topicId: string; updatedAt: number;
  viewedStepIds: string[]; completedStepIds: string[];
  lastStepId: string | null; lastStepAt: number;
  bookmark: boolean; bookmarkAt: number;
};
type Attempt = {
  version: 1; topicId: string; attemptId: string;
  startedAt: number; completedAt: number | null; results: QuestionResult[];
};
export type LearningDocument = Activity | Attempt;
export type LearningDocuments = Map<string, LearningDocument>;

function requireValid(value: unknown): asserts value {
  if (!value) throw new Error("Unsupported guided learning document");
}
const id = (value: unknown) => typeof value === "string" && /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,127}$/.test(value);
const time = (value: unknown) => typeof value === "number" && Number.isSafeInteger(value) && value >= 0 && value <= 253402300799999;
const steps = (value: unknown) => Array.isArray(value) && value.length <= 32 && value.every(id) && new Set(value).size === value.length;
const iso = (value: number) => new Date(value).toISOString();
const same = (left: unknown, right: unknown) => JSON.stringify(left) === JSON.stringify(right);

function resultFields(result: QuestionResult): QuestionResult {
  const { questionId, correct, selfAssessed, revisitStepId, concept } = result;
  return { questionId, correct, selfAssessed, revisitStepId, concept };
}

function documentId(value: LearningDocument) {
  return "attemptId" in value ? "a-" + value.topicId + "~" + value.attemptId : "t-" + value.topicId;
}

// Firestore map keys need not arrive in insertion order. Canonical field
// order and sorted step sets also make identical writes a no-op on reconnect.
export function readLearningDocument(key: string, data: unknown): LearningDocument {
  requireValid(data && typeof data === "object" && !Array.isArray(data));
  const value = data as LearningDocument;
  const { version, topicId } = value;
  requireValid(version === 1 && id(topicId) && key === documentId(value));
  if ("attemptId" in value) {
    const { attemptId, startedAt, completedAt, results } = value;
    requireValid(Object.keys(value).length === 6 && typeof attemptId === "string" && /^[a-zA-Z0-9:._-]{1,256}$/.test(attemptId));
    requireValid(time(startedAt) && (completedAt === null || time(completedAt)));
    requireValid(Array.isArray(results) && results.length <= 8 && (completedAt === null || results.length > 0));
    for (const result of results) {
      requireValid(result && Object.keys(result).length === 5 && id(result.questionId) && id(result.revisitStepId)
        && typeof result.correct === "boolean" && typeof result.selfAssessed === "boolean"
        && typeof result.concept === "string" && result.concept.length > 0 && result.concept.length <= 240);
    }
    requireValid(new Set(results.map(r => r.questionId)).size === results.length);
    return { version, topicId, attemptId, startedAt, completedAt, results: results.map(resultFields) };
  }
  const { updatedAt, viewedStepIds, completedStepIds, lastStepId, lastStepAt, bookmark, bookmarkAt } = value;
  requireValid(Object.keys(value).length === 9 && time(updatedAt) && time(lastStepAt) && time(bookmarkAt)
    && lastStepAt <= updatedAt && bookmarkAt <= updatedAt && typeof bookmark === "boolean");
  requireValid(steps(viewedStepIds) && steps(completedStepIds) && completedStepIds.every(step => viewedStepIds.includes(step))
    && (lastStepId === null ? lastStepAt === 0 : id(lastStepId) && viewedStepIds.includes(lastStepId)));
  return { version, topicId, updatedAt, viewedStepIds: [...viewedStepIds].sort(), completedStepIds: [...completedStepIds].sort(),
    lastStepId, lastStepAt, bookmark, bookmarkAt };
}

/** Skip malformed and orphaned records, and never write over their keys. */
export function readLearningSnapshot(entries: Iterable<readonly [string, unknown]>) {
  const documents: LearningDocuments = new Map();
  const blocked = new Set<string>();
  for (const [key, data] of entries) {
    try { documents.set(key, readLearningDocument(key, data)); }
    catch { blocked.add(key); }
  }
  for (const [key, data] of documents) {
    if ("attemptId" in data && !documents.has("t-" + data.topicId)) {
      blocked.add(key);
      documents.delete(key);
    }
  }
  return { documents, blocked };
}

function activity(topicId: string, topic: TopicProgress): Activity {
  const updatedAt = Date.parse(topic.updatedAt);
  return { version: 1, topicId, updatedAt, viewedStepIds: [...new Set(topic.viewedStepIds)],
    completedStepIds: [...new Set(topic.completedStepIds)], lastStepId: topic.lastStepId ?? null,
    lastStepAt: topic.lastStepAt ?? (topic.lastStepId ? updatedAt : 0), bookmark: topic.bookmark,
    bookmarkAt: topic.bookmarkAt ?? (topic.bookmark ? updatedAt : 0) };
}

function mergeActivity(topic: TopicProgress, remote: Activity): TopicProgress {
  const local = activity(remote.topicId, topic);
  const bookmark = remote.bookmarkAt > local.bookmarkAt || (remote.bookmarkAt === local.bookmarkAt && !remote.bookmark) ? remote : local;
  const resume = remote.lastStepAt > local.lastStepAt ||
    (remote.lastStepAt === local.lastStepAt && (remote.lastStepId ?? "") > (local.lastStepId ?? "")) ? remote : local;
  return { ...topic, updatedAt: iso(Math.max(local.updatedAt, remote.updatedAt)),
    viewedStepIds: [...new Set([...local.viewedStepIds, ...remote.viewedStepIds])],
    completedStepIds: [...new Set([...local.completedStepIds, ...remote.completedStepIds])],
    lastStepId: resume.lastStepId ?? undefined, lastStepAt: resume.lastStepAt,
    bookmark: bookmark.bookmark, bookmarkAt: bookmark.bookmarkAt };
}

// A label or revision link can change while a second device is offline.
// They do not turn one submitted outcome into two independent attempts.
function sameOutcome(a: QuestionResult, b: QuestionResult) {
  return a.questionId === b.questionId && a.correct === b.correct && a.selfAssessed === b.selfAssessed;
}

function mergeAttempt(attempts: Map<string, AssessmentAttempt>, doc: Attempt, forkPrefix?: (id: string) => string) {
  const incoming: AssessmentAttempt = { id: doc.attemptId, startedAt: iso(doc.startedAt), results: doc.results,
    ...(doc.completedAt !== null ? { completedAt: iso(doc.completedAt) } : {}) };
  const existing = attempts.get(doc.attemptId);
  if (!existing) { attempts.set(doc.attemptId, incoming); return; }
  const shared = Math.min(existing.results.length, incoming.results.length);
  const prefix = Date.parse(existing.startedAt) === doc.startedAt &&
    existing.results.slice(0, shared).every((item, index) => sameOutcome(item, incoming.results[index]));
  if (prefix) {
    // Keep acknowledged metadata on the common prefix, including when
    // extending an unfinished round. Preserve private local extensions.
    const results = existing.results.map((item, index) =>
      index < shared ? { ...item, ...incoming.results[index] } : item);
    if (existing.results.length >= incoming.results.length && !incoming.completedAt) {
      attempts.set(doc.attemptId, { ...existing, results });
      return;
    }
    if (existing.results.length === incoming.results.length && existing.completedAt && incoming.completedAt) {
      attempts.set(doc.attemptId, { ...existing, completedAt: incoming.completedAt, results });
      return;
    }
    if (incoming.results.length >= existing.results.length && !existing.completedAt) {
      attempts.set(doc.attemptId, { ...existing, ...incoming, results: [...results, ...incoming.results.slice(shared)] });
      return;
    }
  }
  // Two devices independently answered a resumed test differently. Preserve
  // both histories. Never synthesize a score by picking the "better" answers.
  // The fork is durable under the owner's storage lock before any upload.
  const branch = (forkPrefix?.(doc.attemptId) ?? "") + "fork-" +
    (globalThis.crypto?.randomUUID?.() ?? Date.now() + "-" + Math.random().toString(36).slice(2));
  requireValid(!attempts.has(branch));
  attempts.set(branch, { ...existing, id: branch });
  attempts.set(doc.attemptId, incoming);
}

/** Run under appStorage.updateItem so simultaneous tabs cannot erase a local answer. */
export function reconcileLearningProgress(raw: string | null, remote: LearningDocuments, forkPrefix?: (id: string) => string) {
  const progress: LearningProgress = decodeLearningProgress(raw);
  const attempts = new Map<string, Map<string, AssessmentAttempt>>();
  for (const doc of remote.values()) {
    if ("attemptId" in doc) continue;
    const topic = Object.hasOwn(progress.topics, doc.topicId) ? progress.topics[doc.topicId] : blankTopic(iso(0));
    progress.topics[doc.topicId] = mergeActivity(topic, doc);
  }
  for (const doc of remote.values()) {
    if (!("attemptId" in doc)) continue;
    requireValid(remote.has("t-" + doc.topicId));
    const topic = progress.topics[doc.topicId];
    const byId = attempts.get(doc.topicId) ?? new Map(topic.attempts.map(item => [item.id, item]));
    mergeAttempt(byId, doc, forkPrefix);
    attempts.set(doc.topicId, byId);
  }
  const changed: LearningDocuments = new Map();
  function compare(value: LearningDocument) {
    const key = documentId(value);
    const normalized = readLearningDocument(key, value);
    if (!same(normalized, remote.get(key))) changed.set(key, normalized);
  }
  let latest = -1;
  for (const [topicId, topic] of Object.entries(progress.topics)) {
    const byId = attempts.get(topicId);
    // Forks share a start time. Keep a divergent unfinished branch resumable
    // even when the other device has already submitted its final answer.
    if (byId) topic.attempts = [...byId.values()].sort((a, b) =>
      Date.parse(a.startedAt) - Date.parse(b.startedAt)
      || (a.completedAt ? Date.parse(a.completedAt) : Infinity) - (b.completedAt ? Date.parse(b.completedAt) : Infinity)
      || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    const summary = activity(topicId, topic);
    if (summary.updatedAt > latest || (summary.updatedAt === latest && topicId > (progress.lastTopicId ?? ""))) {
      latest = summary.updatedAt;
      progress.lastTopicId = topicId;
    }
    compare(summary);
    for (const attempt of topic.attempts) {
      compare({ version: 1, topicId, attemptId: attempt.id, startedAt: Date.parse(attempt.startedAt),
        completedAt: attempt.completedAt ? Date.parse(attempt.completedAt) : null, results: attempt.results.map(resultFields) });
    }
  }
  return { raw: JSON.stringify(progress), changed };
}

// A local backup also carries listening exercises (more than 32 clips), so
// Firestore's bounded document format cannot be used as its wire format.
export function mergeSavedCourse(raw: string | null, incoming: string) {
  const local = decodeLearningProgress(raw);
  const other = decodeLearningProgress(incoming);
  // The tolerant local codec must preserve future extensions. An imported
  // document needs an exact schema before any untrusted field is persisted.
  function fields(row: object, ...allowed: string[]) {
    requireValid(Object.keys(row).every(key => allowed.includes(key)));
  }
  fields(other, "version", "topics", "lastTopicId");
  requireValid(other.lastTopicId === undefined || Object.hasOwn(other.topics, other.lastTopicId));
  for (const [id, topic] of Object.entries(other.topics)) {
    fields(topic, "viewedStepIds", "completedStepIds", "updatedAt", "lastStepId",
      "bookmark", "bookmarkAt", "lastStepAt", "attempts");
    requireValid(topic.lastStepId === undefined || topic.viewedStepIds.includes(topic.lastStepId));
    requireValid([topic.lastStepAt, topic.bookmarkAt].every(time => time === undefined || time <= Date.parse(topic.updatedAt)));
    for (const attempt of topic.attempts) {
      fields(attempt, "id", "startedAt", "completedAt", "results");
      requireValid(!attempt.completedAt || attempt.results.length);
      for (const result of attempt.results) fields(result, "questionId", "correct", "selfAssessed", "revisitStepId", "concept");
    }
    requireValid(id && !Object.hasOwn(Object.prototype, id));
    requireValid(topic.completedStepIds.every(step => topic.viewedStepIds.includes(step)));
    const existing = local.topics[id] ?? blankTopic(iso(0));
    const merged = mergeActivity(existing, activity(id, topic));
    const attempts = new Map(existing.attempts.map(attempt => [attempt.id, attempt]));
    for (const next of topic.attempts) {
      const saved = attempts.get(next.id);
      if (!saved) { attempts.set(next.id, next); continue; }
      // Never replace a completed local ID with a divergent answer sequence.
      // Let the sync merge place the imported version on its own branch.
      const prefix = /^(?:t-|r(?:d2-)?\d{1,16}-m\d{1,3}-)/.exec(next.id)?.[0] ?? "";
      const equivalent = (attempt: AssessmentAttempt) => attempt.startedAt === next.startedAt &&
        attempt.completedAt === next.completedAt && attempt.results.length === next.results.length &&
        attempt.results.every((result, index) => sameOutcome(result, next.results[index]));
      if (equivalent(saved) || [...attempts.values()].some(a => a.id.startsWith(prefix + "fork-") && equivalent(a))) continue;
      const pair = new Map([[next.id, next]]);
      mergeAttempt(pair, {
        version: 1, topicId: id, attemptId: next.id, startedAt: Date.parse(saved.startedAt),
        completedAt: saved.completedAt ? Date.parse(saved.completedAt) : null,
        results: saved.results.map(resultFields),
      }, () => prefix);
      for (const [key, row] of pair) attempts.set(key, row);
    }
    merged.attempts = [...attempts.values()].sort((a, b) => Date.parse(a.startedAt) - Date.parse(b.startedAt)
      || (a.completedAt ? Date.parse(a.completedAt) : Infinity) - (b.completedAt ? Date.parse(b.completedAt) : Infinity));
    local.topics[id] = merged;
    const previous = local.lastTopicId ? local.topics[local.lastTopicId] : undefined;
    if (!previous || Date.parse(merged.updatedAt) > Date.parse(previous.updatedAt)) local.lastTopicId = id;
  }
  return JSON.stringify(local);
}
