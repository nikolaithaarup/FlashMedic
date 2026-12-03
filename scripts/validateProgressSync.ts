import assert from "node:assert/strict";
import {
  foldProgressEvents,
  parseProgressQueue,
  type ProgressEvent,
} from "../src/sync/progressEvents";
import { createProgressBackupImportIdentity } from "../src/storage/progressTransfer";
import { createProgressEventCache } from "../src/sync/progressEventCache";

function event(overrides: Partial<ProgressEvent>): ProgressEvent {
  return {
    schemaVersion: 1,
    eventId: "event-1",
    type: "attempt",
    deviceId: "device-1",
    cardId: "card-1",
    subject: "EKG",
    topic: null,
    subtopic: null,
    occurredAt: "2026-11-05T12:00:00.000Z",
    known: true,
    mode: "normal",
    seen: null,
    correct: null,
    incorrect: null,
    lastSeen: null,
    mistakeAddedAt: null,
    mistakeLastReviewedAt: null,
    mistakeIncorrectCount: null,
    mistakeReviewStatus: null,
    ...overrides,
  };
}

const baseline = event({
  eventId: "baseline-device-a-card-1",
  type: "baseline",
  deviceId: "device-a",
  known: null,
  mode: null,
  seen: 2,
  correct: 1,
  incorrect: 1,
  lastSeen: "2026-11-05T10:00:00.000Z",
});
const concurrent = event({
  eventId: "attempt-device-b-card-1",
  deviceId: "device-b",
  occurredAt: "2026-11-05T12:01:00.000Z",
});
const merged = foldProgressEvents([baseline, concurrent, concurrent]);
assert.deepEqual(merged.stats["card-1"], {
  seen: 3,
  correct: 2,
  incorrect: 1,
  lastSeen: "2026-11-05T12:01:00.000Z",
});

const incorrect = event({
  eventId: "attempt-device-a-card-2",
  cardId: "card-2",
  known: false,
  occurredAt: "2026-11-05T12:02:00.000Z",
});
const review = foldProgressEvents([incorrect]);
assert.equal(review.mistakes[0]?.cardId, "card-2");
assert.equal(review.mistakes[0]?.incorrectCount, 1);

const reset = event({
  eventId: "reset-device-a",
  type: "reset",
  cardId: null,
  subject: null,
  occurredAt: "2026-11-05T12:03:00.000Z",
  known: null,
  mode: null,
});
assert.deepEqual(foldProgressEvents([baseline, concurrent, reset]).stats, {});

assert.throws(() => parseProgressQueue("{not-json"));
assert.throws(() => parseProgressQueue(JSON.stringify({ eventId: "not-an-array" })));
assert.deepEqual(parseProgressQueue(JSON.stringify([concurrent])), [concurrent]);

const importedBackup = {
  app: "FlashMedic" as const,
  schemaVersion: 1 as const,
  exportedAt: "2026-11-05T12:04:00.000Z",
  values: {
    flashmedic_card_stats: JSON.stringify({
      "card-1": { seen: 3, correct: 2, incorrect: 1, lastSeen: null },
    }),
  },
};
const firstImport = createProgressBackupImportIdentity(importedBackup);
const duplicateImport = createProgressBackupImportIdentity({
  ...importedBackup,
  values: { ...importedBackup.values },
});
assert.deepEqual(duplicateImport, firstImport);
assert.notDeepEqual(
  createProgressBackupImportIdentity({
    ...importedBackup,
    values: { flashmedic_card_stats: "{}" },
  }),
  firstImport,
);

console.log("Validated retries, concurrent merges, reset events, queue preservation, and duplicate-import identity.");

const cache = createProgressEventCache(60_000);
assert.equal(cache.needsRefresh("a", 100), true);
cache.replace("a", [baseline], 100);
cache.acknowledge("a", [concurrent]);
assert.equal(cache.needsRefresh("a", 101), false);
assert.deepEqual(foldProgressEvents(cache.withPending("a", [concurrent])).stats, merged.stats);
assert.equal(cache.needsRefresh("a", 60100), true);
assert.equal(cache.needsRefresh("b", 101), true);
assert.deepEqual(cache.withPending("b", []), []);
cache.acknowledge("b", [incorrect]);
assert.deepEqual(cache.withPending("b", []), []);
cache.replace("a", [baseline, concurrent, reset], 60100);
assert.deepEqual(foldProgressEvents(cache.withPending("a", [])).stats, {});
cache.clear();
assert.equal(cache.needsRefresh("a", 60101), true);
assert.deepEqual(cache.withPending("a", []), []);
console.log("Progress event cache: confirmed uploads, deduplication, refresh and account isolation passed.");

const liveCache = createProgressEventCache(60_000);
assert.equal(liveCache.confirmLive("a",[baseline],100),true);
assert.equal(liveCache.needsRefresh("a",120000),false);
const inFlightRead = liveCache.revision();
liveCache.acknowledge("a",[concurrent]);
liveCache.replace("a", [baseline], 120000, inFlightRead);
assert.equal(liveCache.confirmLive("a",[baseline],120001),false);
assert.deepEqual(foldProgressEvents(liveCache.withPending("a",[])).stats,merged.stats);
const readBeforeReset = liveCache.revision();
assert.equal(liveCache.confirmLive("a",[reset],120002),true);
liveCache.replace("a", [baseline, concurrent], 120002, readBeforeReset);
assert.deepEqual(foldProgressEvents(liveCache.withPending("a",[])).stats,{});
liveCache.disconnect("a");
assert.equal(liveCache.needsRefresh("a",120003),true);
liveCache.confirmLive("a",[baseline, concurrent],120003);
assert.deepEqual(foldProgressEvents(liveCache.withPending("a",[])).stats,{});
const previousOwnerRead = liveCache.revision();
liveCache.clear();
liveCache.confirmLive("b",[incorrect],120004);
liveCache.replace("a", [baseline], 120005, previousOwnerRead);
assert.deepEqual(liveCache.withPending("a",[]),[]);
assert.equal(liveCache.withPending("b",[]).length,1);
console.log("Live event cache: incremental merges, disconnect and account isolation passed.");
