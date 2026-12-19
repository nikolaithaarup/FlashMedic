import { doc, getDoc, getDocFromCache } from "firebase/firestore";

import { db } from "../firebase/firebase";
import { getCurrentIsoWeekInfo } from "../utils/week";
import {
  buildWeeklyKeyCandidates,
  createResolvedWeeklyBundle,
  type ResolvedWeeklyBundle,
  type WeeklyGameKind,
  type WeeklyIndexCurrent,
} from "./weeklyKeyResolution";

import { hasScheduledWeek, packCollection, publishedOrScheduled } from "./weeklySeason";
export * from "./weeklyKeyResolution";

export class WeeklyResolutionError extends Error {
  readonly retryable = true;

  constructor(message: string) {
    super(message);
    this.name = "WeeklyResolutionError";
  }
}

// Firestore's default read may wait for a connection before serving cache.
function readDocument(path: string) {
  const ref = doc(db, path);
  return typeof navigator !== "undefined" && navigator.onLine === false
    ? getDocFromCache(ref)
    : getDoc(ref);
}

async function loadWeeklyIndex(): Promise<WeeklyIndexCurrent | null> {
  try {
    const snap = await readDocument("weekly_index/current");
    return snap.exists() ? (snap.data() as WeeklyIndexCurrent) : null;
  } catch (error) {
    console.warn(
      "Failed to load weekly_index/current; continuing with local ISO week candidates.",
      error,
    );
    return null;
  }
}

export function loadWeeklyDocument(key: string, game: WeeklyGameKind) {
  return publishedOrScheduled(key, game, async path => {
    const snap = await readDocument(path);
    return snap.exists() ? snap.data() : null;
  }, true);
}

export async function resolveWeeklyBundle(
  date = new Date(),
): Promise<ResolvedWeeklyBundle | null> {
  const index = await loadWeeklyIndex();
  const canonicalWeekKey = getCurrentIsoWeekInfo(date).weekKey;
  const candidates = buildWeeklyKeyCandidates(date, index);
  let hadReadFailure = false;

  for (const candidate of candidates) {
    const games = Object.keys(packCollection) as WeeklyGameKind[];
    // A scheduled date covers all three games. Their individual loaders still
    // prefer the exact Firestore document and validate it before starting.
    if (hasScheduledWeek(candidate.key)) {
      return createResolvedWeeklyBundle(canonicalWeekKey, candidate, games);
    }
    const reads = await Promise.allSettled(
      games.map((game) =>
        readDocument(packCollection[game] + "/" + candidate.key),
      ),
    );
    const availableGames = games.filter(
      (_, index) =>
        reads[index].status === "fulfilled" && reads[index].value.exists(),
    );
    if (availableGames.length) {
      return createResolvedWeeklyBundle(
        canonicalWeekKey,
        candidate,
        availableGames,
      );
    }
    if (reads.some((read) => read.status === "rejected")) hadReadFailure = true;
  }

  if (hadReadFailure) {
    throw new WeeklyResolutionError(
      "Ugens indhold kunne ikke kontrolleres. Tjek forbindelsen og prøv igen.",
    );
  }
  return null;
}

export async function getActiveWeekId(date = new Date()): Promise<string> {
  return (
    (await resolveWeeklyBundle(date))?.resultKey ??
    getCurrentIsoWeekInfo(date).weekKey
  );
}

export async function getActiveWeekKey(date = new Date()): Promise<string> {
  return getActiveWeekId(date);
}

export async function getWeeklyKeyCandidates(
  date = new Date(),
): Promise<string[]> {
  return buildWeeklyKeyCandidates(date, await loadWeeklyIndex()).map(
    (candidate) => candidate.key,
  );
}
