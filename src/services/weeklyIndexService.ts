import { doc, getDoc, getDocFromCache } from "firebase/firestore";

import { auth, db } from "../firebase/firebase";
import { getCurrentIsoWeekInfo } from "../utils/week";
import {
  buildWeeklyKeyCandidates,
  type ResolvedWeeklyBundle,
  type WeeklyGameKind,
  type WeeklyIndexCurrent,
} from "./weeklyKeyResolution";

import { hasScheduledWeek, publishedOrScheduled } from "./weeklySeason";
import { calendarGame, selectWeeklyGame } from "./weeklySelection";
import { postWeeklyScore } from "./weeklyScoreRequest";
export * from "./weeklyKeyResolution";

export class WeeklyResolutionError extends Error {
  readonly retryable = true;

  constructor(message: string) {
    super(message);
    this.name = "WeeklyResolutionError";
  }
}

function offline() {
  return typeof navigator !== "undefined" && navigator.onLine === false;
}

// Firestore's default read may wait for a connection before serving cache.
function readDocument(path: string) {
  const ref = doc(db, path);
  return offline()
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

async function readWeeklyPack(path: string) {
  const snap = await readDocument(path);
  return snap.exists() ? snap.data() : null;
}

export function loadWeeklyDocument<K extends WeeklyGameKind>(key: string, game: K) {
  return publishedOrScheduled(key, game, readWeeklyPack, true);
}

function selectClientGame<K extends WeeklyGameKind>(
  canonical: string, game: K, index: WeeklyIndexCurrent | null,
) {
  // An old cached override might no longer be verifiable. The bundled
  // edition remains eligible even if the server has published a replacement.
  return offline() && hasScheduledWeek(canonical)
    ? selectWeeklyGame(canonical, game, null, async () => null)
    : selectWeeklyGame(canonical, game, index, readWeeklyPack, true);
}

async function confirmEdition(uid: string, weekKey: string, game: WeeklyGameKind, packVersion: string) {
  const controller = new AbortController();
  let timeout: ReturnType<typeof setTimeout> | undefined;
  try {
    const confirmed = await Promise.race([
      postWeeklyScore(uid, {
        action: "prepare", weekKey, game, packVersion,
      }, controller.signal).then(async response => {
        if (response?.status === 422) return "changed";
        return response?.ok && (await response.json())?.status === "prepared";
      }).catch(() => false),
      new Promise<false>(resolve => {
        timeout = setTimeout(() => {
          controller.abort();
          resolve(false);
        }, 5000);
      }),
    ]);
    if (confirmed === "changed") {
      throw new WeeklyResolutionError("Ugens indhold er ændret. Hent spillet igen.");
    }
    if (!confirmed || auth.currentUser?.uid !== uid || auth.currentUser.isAnonymous) {
      throw new WeeklyResolutionError("Særudgaven kunne ikke bekræftes. Tjek forbindelsen og prøv igen.");
    }
  } finally {
    clearTimeout(timeout);
  }
}

export async function loadCurrentWeeklyGame<K extends WeeklyGameKind>(game: K, date = new Date()) {
  const canonical = getCurrentIsoWeekInfo(date).weekKey;
  const selected = await selectClientGame(canonical, game, await loadWeeklyIndex());
  const user = auth.currentUser;
  if (!selected || !user || user.isAnonymous ||
      (canonical < "2026-W53" && selected.weekKey === canonical)) {
    return selected;
  }

  // Pin signed-in special editions before play so that a later retry can
  // still be verified after an editor changes the index or the document.
  const { packVersion } = selected.resolution;
  if ((await calendarGame(canonical, game))?.packVersion !== packVersion) {
    await confirmEdition(user.uid, canonical, game, packVersion);
  }
  return selected;
}

export async function loadWeeklyOverview(date = new Date()) {
  const index = await loadWeeklyIndex();
  const canonical = getCurrentIsoWeekInfo(date).weekKey;
  const load = <K extends WeeklyGameKind>(game: K) =>
    selectClientGame(canonical, game, index);
  const [mcq, match, word] = await Promise.allSettled([load("mcq"), load("match"), load("word")]);
  const games = {
    mcq: mcq.status === "fulfilled" ? mcq.value : null,
    match: match.status === "fulfilled" ? match.value : null,
    word: word.status === "fulfilled" ? word.value : null,
  };
  if (!games.mcq && !games.match && !games.word) {
    if ([mcq, match, word].some(r => r.status === "rejected")) {
      throw new WeeklyResolutionError("Ugens indhold kunne ikke kontrolleres. Tjek forbindelsen og prøv igen.");
    }
    return null;
  }
  return { canonical, games };
}

export async function resolveWeeklyBundle(date = new Date()): Promise<ResolvedWeeklyBundle | null> {
  const overview = await loadWeeklyOverview(date);
  if (!overview) return null;
  const { games } = overview;
  const availableGames = (["mcq", "match", "word"] as const).filter(game => games[game]);
  const first = games[availableGames[0]]!.resolution;
  return { ...first, availableGames };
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
