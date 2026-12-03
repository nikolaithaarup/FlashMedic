import type { ProgressEvent } from "./progressEvents";

/** Session-local mirror: only confirmed uploads and authoritative server snapshots enter it.
 * A full server reconciliation remains mandatory after the freshness window or explicit retry.
 * No cursor based on client timestamps, which could miss delayed/offline writes. */
export function createProgressEventCache(maxAgeMs: number) {
  let owner: string | null = null;
  let lastFetchedAt: number | null = null;
  let events = new Map<string, ProgressEvent>();
  return {
    needsRefresh(uid: string, now: number) {
      return owner !== uid || lastFetchedAt === null || now < lastFetchedAt || now - lastFetchedAt >= maxAgeMs;
    },
    replace(uid: string, confirmed: readonly ProgressEvent[], now: number) {
      owner = uid;
      lastFetchedAt = now;
      events = new Map(confirmed.map(event => [event.eventId, event]));
    },
    acknowledge(uid: string, confirmed: readonly ProgressEvent[]) {
      // If no authoritative snapshot exists for this account, the next sync must fetch one.
      if (owner !== uid || lastFetchedAt === null) return;
      for (const event of confirmed) events.set(event.eventId, event);
    },
    withPending(uid: string, pending: readonly ProgressEvent[]) {
      return [...(owner === uid ? events.values() : []), ...pending];
    },
    clear() {
      owner = null;
      lastFetchedAt = null;
      events = new Map();
    },
  };
}
