// src/features/stats/StatsContext.tsx
import React, {
  createContext,
  PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  useState,
} from "react";

import { loadWeeklyOverview } from "../../services/weeklyIndexService";
import { flushPendingWeeklyResults } from "../../services/weeklyPendingUploadService";
import type { Flashcard } from "../../types/Flashcard";
import type {
  FlashcardTrainingMode,
  MistakeReviewItem,
} from "../../types/Learning";
import type { StatsMap } from "../../types/Stats";
import { progressSync, type ProgressSyncState } from "../../sync/progressSync";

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
  progressOwner: string | null;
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
  useEffect(() => {
    progressSync.start();
    return progressSync.stop;
  }, []);
  const local = useSyncExternalStore(progressSync.subscribe, progressSync.view, progressSync.initialView);
  const { owner, progress: { stats: personalStats, mistakes }, ready: mistakesHydrated, sync: progressSyncState } = local;

  const recordMistakeAttempt = useCallback((card: Flashcard, known: boolean, mode: FlashcardTrainingMode) => {
    void progressSync.recordAttempt(owner, card, known, mode).catch(() => undefined);
  }, [owner]);
  const resetPersonalStats = useCallback(() => {
    void progressSync.reset(owner).catch(() => undefined);
  }, [owner]);
  const clearUnderstoodMistakes = useCallback(() => {
    const ids = mistakes.filter(item => item.reviewStatus === "understood").map(item => item.cardId);
    if (ids.length > 0) void progressSync.clearMistakes(owner, ids).catch(() => undefined);
  }, [mistakes, owner]);

  // Weekly global
  const [weeklyGlobal, setWeeklyGlobal] = useState<WeeklyGlobalState | null>(
    null,
  );
  const [loadingWeekly, setLoadingWeekly] = useState(false);
  const [weeklyError, setWeeklyError] = useState<string | null>(null);
  const [weeklyPending, setWeeklyPending] = useState<{ owner: string | null; count: number }>();
  const pendingWeeklyUploads = weeklyPending?.owner === owner ? weeklyPending.count : 0;

  const refreshWeeklyGlobal = useCallback(async () => {
    setLoadingWeekly(true);
    setWeeklyError(null);

    try {
      // Score retries must not hold up the games, especially on a poor connection.
      void flushPendingWeeklyResults().then(result => {
        if (progressSync.view().owner === owner) setWeeklyPending({ owner, count: result.remaining.length });
      }).catch(() => undefined);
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
  }, [owner]);

  const value = useMemo<StatsContextValue>(
    () => ({
      progressOwner: owner,
      personalStats,
      resetPersonalStats,
      mistakes,
      mistakesHydrated,
      recordMistakeAttempt,
      clearUnderstoodMistakes,
      progressSyncState,
      retryProgressSync: progressSync.synchronize,

      weeklyGlobal,
      loadingWeekly,
      weeklyError,
      pendingWeeklyUploads,
      refreshWeeklyGlobal,
    }),
    [
      owner,
      personalStats,
      mistakes,
      mistakesHydrated,
      progressSyncState,
      recordMistakeAttempt,
      resetPersonalStats,
      clearUnderstoodMistakes,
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

const emptyStats: StatsMap = {};
const emptyMistakes: MistakeReviewItem[] = [];

export function useStats(owner?: string | null): StatsContextValue {
  const ctx = useContext(StatsContext);
  if (!ctx) {
    throw new Error(
      "useStats must be used inside StatsProvider (check app/_layout.tsx)",
    );
  }
  // During profile bootstrap a cached nickname can precede Firebase auth.
  // Never read or mutate the guest projection on behalf of that account.
  if (owner !== undefined && ctx.progressOwner !== owner) {
    return {
      ...ctx, personalStats: emptyStats, mistakes: emptyMistakes, mistakesHydrated: false,
      recordMistakeAttempt: () => undefined, resetPersonalStats: () => undefined,
      clearUnderstoodMistakes: () => undefined,
    };
  }
  return ctx;
}
