import { foldProgressEvents, parseProgressQueue, type ProgressEvent, type SyncedProgress } from "../sync/progressEvents";
import { parseStoredMistakes } from "./mistakes";
import { parseStoredStats } from "./stats";

export type ProgressOwner = string | null;
export const LEGACY_STATS = "flashmedic_card_stats";
export const LEGACY_MISTAKES = "flashmedic_mistakes_v1";
const LEGACY_LINK = "flashmedic_sync_linked_uid_v1";
const LEGACY_PROFILE = "flashmedic_profile";
const LEGACY_QUEUE = "flashmedic_sync_queue_v1:";

export type ProgressRecord = {
  version: 1;
  revision: number;
  local: SyncedProgress;
  confirmed: ProgressEvent[] | null;
  // Imported server history can be displayed offline. The file itself
  // cannot establish that an event exists in the authenticated account.
  restoredIds?: string[];
  pending: ProgressEvent[];
};

export type ProgressStorage = {
  getItem(key: string): Promise<string | null>;
  updateItem(key: string, update: (raw: string | null) => string): Promise<string>;
};

export function progressRecordKey(owner: ProgressOwner) {
  return owner === null ? "flashmedic:progress:v2:guest" : "flashmedic:progress:v2:account:" + encodeURIComponent(owner);
}

const emptyProgress = (): SyncedProgress => ({ stats: {}, mistakes: [] });

export function parseRecord(raw: string): ProgressRecord {
  const record = JSON.parse(raw) as ProgressRecord;
  if (record?.version !== 1 || !Number.isSafeInteger(record.revision) || record.revision < 0 ||
    !record.local?.stats || typeof record.local.stats !== "object" || Array.isArray(record.local.stats) || !Array.isArray(record.local.mistakes) ||
    (record.restoredIds !== undefined && (!Array.isArray(record.restoredIds) || record.restoredIds.some(id => typeof id !== "string"))) ||
    !Array.isArray(record.pending) || (record.confirmed !== null && !Array.isArray(record.confirmed))) {
    throw new Error("Unrecognized local progress data");
  }
  return record;
}

export function projectProgress(record: ProgressRecord): SyncedProgress {
  if (record.confirmed !== null) return foldProgressEvents([...record.confirmed, ...record.pending]);
  return foldProgressEvents(record.pending, record.local);
}

function unionEvents(first: readonly ProgressEvent[], second: readonly ProgressEvent[]): ProgressEvent[] {
  const byId = new Map(first.map(event => [event.eventId, event]));
  for (const event of second) if (!byId.has(event.eventId)) byId.set(event.eventId, event);
  return [...byId.values()];
}

function decodeLegacy(stats: string | null, mistakes: string | null) {
  return {
    stats: parseStoredStats(stats ? JSON.parse(stats) : null),
    mistakes: parseStoredMistakes(mistakes ? JSON.parse(mistakes) : null),
  };
}

export function createProgressRecords(storage: ProgressStorage) {
  async function seed(owner: ProgressOwner): Promise<ProgressRecord> {
    const record: ProgressRecord = {
      version: 1, revision: 0, local: emptyProgress(), confirmed: null, pending: [],
    };
    if (owner !== null) {
      // Attempts and controls captured the signed-in UID. An old baseline could
      // have been assembled from a shared projection during an account switch.
      // Keep that source intact and recover confirmed baselines from Firestore.
      const legacy = parseProgressQueue(await storage.getItem(LEGACY_QUEUE + owner));
      record.pending = legacy.filter(event => event.type !== "baseline");
      return record;
    }

    // Both old sign-in synchronization and logout created a generation marker.
    // Prior guest data with no account history can stay in the local guest scope.
    const [linked, generation, profile, stats, mistakes] = await Promise.all([
      storage.getItem(LEGACY_LINK), storage.getItem("flashmedic_sync_guest_generation_v1"),
      storage.getItem(LEGACY_PROFILE), storage.getItem(LEGACY_STATS), storage.getItem(LEGACY_MISTAKES),
    ]);
    if (!stats && !mistakes) return record;
    try {
      const identity = profile ? JSON.parse(profile) as { userId?: string | null; isAnonymous?: boolean } : null;
      if (linked === null && generation === null && identity?.isAnonymous === true) {
        record.local = decodeLegacy(stats, mistakes);
      }
    } catch {
      // Preserve the original value. Malformed or unattributed projections stay outside active scopes.
    }
    return record;
  }

  async function load(owner: ProgressOwner): Promise<ProgressRecord> {
    const key = progressRecordKey(owner);
    const raw = await storage.getItem(key);
    if (raw !== null) return parseRecord(raw);
    const initial = await seed(owner);
    return parseRecord(await storage.updateItem(key, existing => existing ?? JSON.stringify(initial)));
  }

  async function mutate(owner: ProgressOwner, apply: (record: ProgressRecord) => ProgressRecord) {
    await load(owner);
    return parseRecord(await storage.updateItem(progressRecordKey(owner), raw => {
      if (raw === null) throw new Error("Local progress disappeared during an update");
      const record = parseRecord(raw);
      return JSON.stringify({ ...apply(record), revision: record.revision + 1 });
    }));
  }

  return {
    load,
    append(owner: ProgressOwner, events: readonly ProgressEvent[]) {
      return mutate(owner, record => {
        if (owner === null) return { ...record, local: foldProgressEvents(events, record.local) };
        const confirmed = new Set(record.confirmed?.map(item => item.eventId));
        return { ...record, pending: unionEvents(record.pending, events.filter(event => !confirmed.has(event.eventId))) };
      });
    },
    confirm(owner: string, events: readonly ProgressEvent[], fullSnapshot = false) {
      const ids = new Set(events.map(event => event.eventId));
      return mutate(owner, record => {
        const restored = new Set(record.restoredIds);
        const previous = (record.confirmed ?? []).filter(event => !fullSnapshot || !restored.has(event.eventId));
        const unresolved = fullSnapshot ? [] : [...restored].filter(id => !ids.has(id));
        return {
          ...record,
          confirmed: unionEvents(events, previous),
          restoredIds: unresolved.length ? unresolved : undefined,
          pending: record.pending.filter(event => !ids.has(event.eventId)),
        };
      });
    },
  };
}
