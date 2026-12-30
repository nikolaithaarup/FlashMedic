import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { AppState, Platform } from "react-native";
import { auth } from "../firebase/firebase";

export type LeaderboardScope = "week" | "all-time";
export type LeaderboardRow = {
  rank: number;
  label: string;
  totalPoints: number;
  isMe: boolean;
};

const url = Platform.OS === "web" ? "/api/weekly-score" : "https://flashmedic.synapsestudio.dk/api/weekly-score";
const isOffline = () => typeof navigator !== "undefined" && navigator.onLine === false;
type LeaderboardState = {
  top: LeaderboardRow[];
  current: LeaderboardRow | null;
  loading: boolean;
  error: boolean;
};
const empty = (loading = true): LeaderboardState => ({ top: [], current: null, loading, error: false });
const currentUid = () => auth.currentUser && !auth.currentUser.isAnonymous ? auth.currentUser.uid : null;

export function useWeeklyLeaderboard(
  scope: LeaderboardScope,
  weekKey: string | null,
): LeaderboardState & { offline: boolean } {
  const [offline, setOffline] = useState(isOffline);
  useEffect(() => {
    if (typeof window === "undefined" || !window.addEventListener) return;
    const update = () => setOffline(isOffline());
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  const [uid, setUid] = useState(currentUid);
  useEffect(() => onAuthStateChanged(auth, () => setUid(currentUid())), []);
  const key = JSON.stringify([scope, weekKey, uid, offline]);
  const [entry, setEntry] = useState<{ key: string; state: LeaderboardState }>({ key, state: empty() });

  useEffect(() => {
    setEntry({ key, state: empty(!offline) });
    if (offline || (scope === "week" && !weekKey)) return;
    let cancelled = false;
    let request: AbortController | null = null;
    const params = new URLSearchParams({ scope });
    if (scope === "week") params.set("weekKey", weekKey!);
    const refresh = async () => {
      if (cancelled || request || currentUid() !== uid) return;
      if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
      if (Platform.OS !== "web" && AppState.currentState !== "active") return;
      const controller = new AbortController();
      request = controller;
      const timeout = setTimeout(() => controller.abort(), 20_000);
      try {
        const user = auth.currentUser;
        const fetchBoard = async (force = false) => {
          const token = uid ? await user?.getIdToken(force) : undefined;
          if (controller.signal.aborted || currentUid() !== uid || (uid && !token)) return null;
          return fetch(url + "?" + params, {
            method: "POST",
            headers: token ? { Authorization: "Bearer " + token } : {},
            signal: controller.signal,
          });
        };
        let response = await fetchBoard();
        if (response?.status === 401 && uid) response = await fetchBoard(true);
        if (!response?.ok) throw new Error("ranking_unavailable");
        const result = await response.json() as Pick<LeaderboardState, "top" | "current">;
        if (!cancelled && currentUid() === uid) {
          setEntry({ key, state: { top: result.top, current: result.current, loading: false, error: false } });
        }
      } catch {
        // Clear all previous rows if a session has expired or the server cannot
        // establish its identity. Never fall back to a direct database query.
        if (!cancelled && currentUid() === uid) setEntry({ key, state: { ...empty(false), error: true } });
      } finally {
        clearTimeout(timeout);
        if (request === controller) request = null;
      }
    };
    void refresh();
    const timer = setInterval(refresh, 60_000);
    const focus = () => void refresh();
    if (typeof window !== "undefined") window.addEventListener("focus", focus);
    if (typeof document !== "undefined") document.addEventListener("visibilitychange", focus);
    const app = AppState.addEventListener("change", state => { if (state === "active") focus(); });
    return () => {
      cancelled = true;
      request?.abort();
      clearInterval(timer);
      if (typeof window !== "undefined") window.removeEventListener("focus", focus);
      if (typeof document !== "undefined") document.removeEventListener("visibilitychange", focus);
      app.remove();
    };
  }, [scope, weekKey, uid, offline, key]);

  // A render between an account/scope change and effect cleanup must never
  // reveal the previous learner's private row.
  return { ...(entry.key === key && currentUid() === uid ? entry.state : empty(!offline)), offline };
}
