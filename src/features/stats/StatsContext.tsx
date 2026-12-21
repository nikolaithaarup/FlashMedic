// src/features/stats/StatsContext.tsx
import React, {
  createContext,
  PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { loadWeeklyOverview } from "../../services/weeklyIndexService";
import { flushPendingWeeklyResults } from "../../services/weeklyPendingUploadService";
import {
  loadPersonalStats,
  savePersonalStats,
} from "./statsService";
import { updateStatsForCard } from "../../storage/stats";
import {
  loadMistakes,
  saveMistakes,
  updateMistakeForAttempt,
} from "../../storage/mistakes";
import type { Flashcard } from "../../types/Flashcard";
import type {
  FlashcardTrainingMode,
  MistakeReviewItem,
} from "../../types/Learning";
import type { StatsMap } from "../../types/Stats";
import {
  queueMistakeClear,
  queueProgressAttempt,
  queueProgressReset,
  startProgressSync,
  subscribeProgressSyncState,
  subscribeSyncedProgress,
  synchronizeProgress,
  type ProgressSyncState,
} from "../../sync/progressSync";

export type { CardStats, StatsMap } from "../../types/Stats";

// --------------------
// Types: weekly global
// --------------------
type WeeklyTopics = {
  mcq: string | null;
  match: string | null;
  word: string | null;
};

type WeeklyGlobalState = {
  week: {
    weekId: string;
    topics: WeeklyTopics;
    counts: Record<keyof WeeklyTopics, number>;
  } | null;
  leaderboard: { userId: string; nickname: string; points: number }[];
};

// --------------------
// Types: personal stats
// --------------------
// --------------------
// Context value
// --------------------
type StatsContextValue = {
  // Personal stats (flashcards / quiz)
  personalStats: StatsMap;
  markCard: (cardId: string, known: boolean) => void;
  resetPersonalStats: () => void;
  mistakes: MistakeReviewItem[];
  mistakesHydrated: boolean;
  recordMistakeAttempt: (
    card: Flashcard,
    known: boolean,
    mode: FlashcardTrainingMode,
  ) => void;
  clearUnderstoodMistakes: () => void;
  progressSyncState: ProgressSyncState;
  retryProgressSync: () => Promise<void>;

  // Weekly global stats (leaderboard + topics)
  weeklyGlobal: WeeklyGlobalState | null;
  loadingWeekly: boolean;
  weeklyError: string | null;
  pendingWeeklyUploads: number;
  refreshWeeklyGlobal: () => Promise<void>;
};

const StatsContext = createContext<StatsContextValue | null>(null);

// --------------------
// Helpers
// --------------------
function safeText(v: unknown): string | null {
  const s = typeof v === "string" ? v.trim() : "";
  return s.length > 0 ? s : null;
}

// --------------------
// Provider
// --------------------
export function StatsProvider({ children }: PropsWithChildren) {
  // Personal stats
  const [personalStats, setPersonalStats] = useState<StatsMap>({});
  const statsHydratedRef = useRef(false);
  const receivedSyncedSnapshotRef = useRef(false);
  const pendingOperationsRef = useRef<
    ({ kind: "mark"; cardId: string; known: boolean } | { kind: "reset" })[]
  >([]);
  const persistenceQueueRef = useRef<Promise<void>>(Promise.resolve());
  const [mistakes, setMistakes] = useState<MistakeReviewItem[]>([]);
  const [mistakesHydrated, setMistakesHydrated] = useState(false);
  const mistakesHydratedRef = useRef(false);
  const pendingMistakeOperationsRef = useRef<
    (
      | { kind: "attempt"; card: Flashcard; known: boolean; mode: FlashcardTrainingMode }
      | { kind: "clear-understood" }
    )[]
  >([]);
  const mistakesPersistenceQueueRef = useRef<Promise<void>>(Promise.resolve());
  const [progressSyncState, setProgressSyncState] = useState<ProgressSyncState>({
    status: "guest",
    pendingCount: 0,
    lastSyncedAt: null,
  });

  useEffect(() => {
    startProgressSync();
    const unsubscribeProgress = subscribeSyncedProgress((progress) => {
      receivedSyncedSnapshotRef.current = true;
      statsHydratedRef.current = true;
      mistakesHydratedRef.current = true;
      setMistakesHydrated(true);
      setPersonalStats(progress.stats);
      setMistakes(progress.mistakes);
    });
    const unsubscribeState = subscribeProgressSyncState(setProgressSyncState);
    return () => {
      unsubscribeProgress();
      unsubscribeState();
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    void loadPersonalStats().then((storedStats) => {
      if (cancelled || receivedSyncedSnapshotRef.current) return;

      const hydratedStats = pendingOperationsRef.current.reduce<StatsMap>(
        (current, operation) =>
          operation.kind === "reset"
            ? {}
            : updateStatsForCard(
                current,
                operation.cardId,
                operation.known,
              ),
        storedStats,
      );

      pendingOperationsRef.current = [];
      statsHydratedRef.current = true;
      setPersonalStats(hydratedStats);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    void loadMistakes().then((storedMistakes) => {
      if (cancelled || receivedSyncedSnapshotRef.current) return;
      const hydrated = pendingMistakeOperationsRef.current.reduce<MistakeReviewItem[]>(
        (current, operation) => operation.kind === "clear-understood"
          ? current.filter(({ reviewStatus }) => reviewStatus !== "understood")
          : updateMistakeForAttempt(current, operation.card, operation.known, operation.mode),
        storedMistakes,
      );
      pendingMistakeOperationsRef.current = [];
      mistakesHydratedRef.current = true;
      setMistakesHydrated(true);
      setMistakes(hydrated);
    });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!mistakesHydratedRef.current) return;
    const snapshot = mistakes;
    mistakesPersistenceQueueRef.current = mistakesPersistenceQueueRef.current
      .catch(() => undefined)
      .then(() => saveMistakes(snapshot))
      .catch((error: unknown) => {
        console.warn("Failed to persist mistakes; keeping in-memory review data.", error);
      });
  }, [mistakes]);

  useEffect(() => {
    if (!statsHydratedRef.current) return;

    const snapshot = personalStats;
    persistenceQueueRef.current = persistenceQueueRef.current
      .catch(() => undefined)
      .then(() => savePersonalStats(snapshot))
      .catch((error: unknown) => {
        console.warn(
          "Failed to persist flashcard stats; keeping in-memory progress.",
          error,
        );
      });
  }, [personalStats]);

  const markCard = (cardId: string, known: boolean) => {
    if (!cardId) return;

    if (!statsHydratedRef.current) {
      pendingOperationsRef.current.push({ kind: "mark", cardId, known });
    }
    setPersonalStats((prev) => updateStatsForCard(prev, cardId, known));
  };

  const resetPersonalStats = () => {
    if (!statsHydratedRef.current) {
      pendingOperationsRef.current.push({ kind: "reset" });
    }
    setPersonalStats({});
    void queueProgressReset();
  };

  const recordMistakeAttempt = (
    card: Flashcard,
    known: boolean,
    mode: FlashcardTrainingMode,
  ) => {
    if (!mistakesHydratedRef.current) {
      pendingMistakeOperationsRef.current.push({ kind: "attempt", card, known, mode });
    }
    setMistakes((current) => updateMistakeForAttempt(current, card, known, mode));
    void queueProgressAttempt(card, known, mode);
  };

  const clearUnderstoodMistakes = () => {
    if (!mistakesHydratedRef.current) {
      pendingMistakeOperationsRef.current.push({ kind: "clear-understood" });
    }
    setMistakes((current) => {
      void queueMistakeClear(
        current
          .filter(({ reviewStatus }) => reviewStatus === "understood")
          .map(({ cardId }) => cardId),
      );
      return current.filter(({ reviewStatus }) => reviewStatus !== "understood");
    });
  };

  // Weekly global
  const [weeklyGlobal, setWeeklyGlobal] = useState<WeeklyGlobalState | null>(
    null,
  );
  const [loadingWeekly, setLoadingWeekly] = useState(false);
  const [weeklyError, setWeeklyError] = useState<string | null>(null);
  const [pendingWeeklyUploads, setPendingWeeklyUploads] = useState(0);

  const refreshWeeklyGlobal = useCallback(async () => {
    setLoadingWeekly(true);
    setWeeklyError(null);

    try {
      // Score retries must not hold up the games, especially on a poor connection.
      void flushPendingWeeklyResults().then(result => setPendingWeeklyUploads(result.remaining.length))
        .catch(() => setPendingWeeklyUploads(0));
      const overview = await loadWeeklyOverview();
      if (!overview) {
        setWeeklyGlobal({ week: null, leaderboard: [] });
        return;
      }

      const { mcq, match, word } = overview.games;
      const topics: WeeklyTopics = {
        mcq: mcq ? safeText(mcq.pack.topicTitle) ?? "Ugens emne" : null,
        match: match ? safeText(match.pack.topicTitle) ??
          (match.pack.rounds.map(r => r.topic).filter(Boolean).join(" · ") || null) : null,
        word: word ? safeText(word.pack.topicTitle) ?? "Ugens emne" : null,
      };
      const counts = {
        mcq: mcq?.pack.questions.length ?? 0,
        match: match?.pack.rounds.length ?? 0,
        word: word?.pack.rounds.length ?? 0,
      };
      setWeeklyGlobal({
        week: { weekId: overview.canonical, topics, counts },
        leaderboard: [],
      });
    } catch (e) {
      console.error("refreshWeeklyGlobal failed", e);
      setWeeklyError(
        e instanceof Error
          ? e.message
          : "Ugens udfordringer kunne ikke hentes. Prøv igen.",
      );
      setWeeklyGlobal((prev) => prev ?? { week: null, leaderboard: [] });
    } finally {
      setLoadingWeekly(false);
    }
  }, []);

  const value = useMemo<StatsContextValue>(
    () => ({
      personalStats,
      markCard,
      resetPersonalStats,
      mistakes,
      mistakesHydrated,
      recordMistakeAttempt,
      clearUnderstoodMistakes,
      progressSyncState,
      retryProgressSync: synchronizeProgress,

      weeklyGlobal,
      loadingWeekly,
      weeklyError,
      pendingWeeklyUploads,
      refreshWeeklyGlobal,
    }),
    [
      personalStats,
      mistakes,
      mistakesHydrated,
      progressSyncState,
      weeklyGlobal,
      loadingWeekly,
      weeklyError,
      pendingWeeklyUploads,
      refreshWeeklyGlobal,
    ],
  );

  return (
    <StatsContext.Provider value={value}>{children}</StatsContext.Provider>
  );
}

export function useStats(): StatsContextValue {
  const ctx = useContext(StatsContext);
  if (!ctx) {
    throw new Error(
      "useStats must be used inside StatsProvider (check app/_layout.tsx)",
    );
  }
  return ctx;
}
