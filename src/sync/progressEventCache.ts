import type { ProgressEvent } from "./progressEvents";

/** Session-local mirror: only confirmed uploads and authoritative server snapshots enter it.
 * A full server reconciliation remains mandatory after the freshness window or explicit retry.
 * No cursor based on client timestamps, which could miss delayed/offline writes. */
export function createProgressEventCache(maxAgeMs: number) {
  let owner: string | null = null;
  let lastFetchedAt: number | null = null;
  let events = new Map<string, ProgressEvent>();
  let live = false;
  let revision = 0;
  return {
    revision: () => revision,
    needsRefresh(uid: string, now: number) {
      return owner !== uid || lastFetchedAt === null || now < lastFetchedAt || (!live && now - lastFetchedAt >= maxAgeMs);
    },
    replace(uid: string, confirmed: readonly ProgressEvent[], now: number, expectedRevision = revision) {
      if (expectedRevision !== revision) return;
      if (owner !== uid) live = false;
      owner = uid;
      lastFetchedAt = now;
      events = new Map(confirmed.map(event => [event.eventId, event]));
      revision++;
    },
    // The rules make events immutable and prohibit deletion. A confirmed listener
    // snapshot can therefore be merged without losing a recently acknowledged write.
    confirmLive(uid: string, confirmed: readonly ProgressEvent[], now: number) {
      if (owner !== uid) { owner = uid; events = new Map(); }
      let changed = false;
      for (const event of confirmed) if (!events.has(event.eventId)) { events.set(event.eventId,event); changed = true; }
      lastFetchedAt = now; live = true;
      if (changed) revision++;
      return changed;
    },
    disconnect(uid: string) { if (owner === uid) { live = false; lastFetchedAt = null; } },
    acknowledge(uid: string, confirmed: readonly ProgressEvent[]) {
      // If no authoritative snapshot exists for this account, the next sync must fetch one.
      if (owner !== uid || lastFetchedAt === null) return;
      for (const event of confirmed) events.set(event.eventId, event);
      revision++;
    },
    withPending(uid: string, pending: readonly ProgressEvent[]) {
      return [...(owner === uid ? events.values() : []), ...pending];
    },
    clear() {
      owner = null;
      lastFetchedAt = null;
      live = false;
      events = new Map();
      revision++;
    },
  };
}
