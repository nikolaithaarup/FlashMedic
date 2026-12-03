// src/features/stats/StatsContext.tsx
import React, {
  createContext,
  PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";

import {
  resolveWeeklyBundle,
  type ResolvedWeeklyBundle,
} from "../../services/weeklyIndexService";

import { loadMatchPackByWeekKey } from "../../services/weeklyMatchService";
import { loadMcqPackByWeekKey } from "../../services/weeklyMcqService";
import { loadWordPackByWeekKey } from "../../services/weeklyWordService";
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
    resolution: ResolvedWeeklyBundle;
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
  resetPersonalStats: () => void;
  mistakes: MistakeReviewItem[];
  mistakesHydrated: boolean;
  recordFlashcardAttempt: (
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

  const recordFlashcardAttempt = useCallback((card: Flashcard, known: boolean, mode: FlashcardTrainingMode) => {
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
      const uploadResult = await flushPendingWeeklyResults(owner);
      if (progressSync.view().owner === owner) setWeeklyPending({ owner, count: uploadResult.remaining.length });
      const resolution = await resolveWeeklyBundle();

      if (!resolution) {
        setWeeklyGlobal({ week: null, leaderboard: [] });
        return;
      }

      // Topics from packs (best-effort). Competitive ranking is intentionally
      // disabled until scores can be verified server-side.
      const [mcqRes, matchRes, wordRes] = await Promise.allSettled([
        loadMcqPackByWeekKey(resolution.contentKey),
        loadMatchPackByWeekKey(resolution.contentKey),
        loadWordPackByWeekKey(resolution.contentKey),
      ]);

      const mcqTopic =
        mcqRes.status === "fulfilled"
          ? (safeText(mcqRes.value?.pack?.topicTitle) ??
            (mcqRes.value ? "Ugens emne" : null))
          : null;

      const matchTopic =
        matchRes.status === "fulfilled"
          ? (safeText(matchRes.value?.pack?.topicTitle) ??
            (matchRes.value?.pack?.rounds?.length
              ? matchRes.value.pack.rounds
                  .slice()
                  .sort((a: any, b: any) => (a.round ?? 0) - (b.round ?? 0))
                  .map((r: any) => r?.topic)
                  .filter((t: any) => typeof t === "string" && t.trim().length)
                  .join(" · ") || null
              : null))
          : null;

      const wordTopic =
        wordRes.status === "fulfilled"
          ? (safeText(wordRes.value?.pack?.topicTitle) ??
            (wordRes.value ? "Ugens emne" : null))
          : null;

      const topics: WeeklyTopics = {
        mcq: mcqTopic,
        match: matchTopic,
        word: wordTopic,
      };

      setWeeklyGlobal({
        week: { weekId: resolution.canonicalWeekKey, topics, resolution },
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
      personalStats,
      resetPersonalStats,
      mistakes,
      mistakesHydrated,
      recordFlashcardAttempt,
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
      personalStats,
      mistakes,
      mistakesHydrated,
      progressSyncState,
      recordFlashcardAttempt,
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

export function useStats(): StatsContextValue {
  const ctx = useContext(StatsContext);
  if (!ctx) {
    throw new Error(
      "useStats must be used inside StatsProvider (check app/_layout.tsx)",
    );
  }
  return ctx;
}
