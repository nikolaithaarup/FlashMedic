import { publicLearningHash } from "../features/theory/availability";

export const HASH_ROUTE_EVENT = "flashmedic:hash-route";
let popListener: ((event: PopStateEvent) => void) | null = null;

// Window dispatches popstate listeners in registration order. Import this from
// the custom entry before Expo Router, and attach the mounted screen callback
// later. Native and server rendering have no browser history to intercept.
if (typeof window !== "undefined" && window.history && typeof window.addEventListener === "function") {
  // Expo captures the initial URL before Index mounts and can restore it later.
  // Sanitize private lesson links before that snapshot as well as on popstate.
  const { pathname, search, hash } = window.location;
  if (hash.startsWith("#/theory?") && new URLSearchParams(hash.slice("#/theory?".length)).has("pilot")) {
    const safe = publicLearningHash(hash);
    if (safe !== hash) window.history.replaceState(window.history.state, "", pathname + search + safe);
  }
  window.addEventListener("popstate", event => popListener?.(event));
}
export function listenToHashHistory(listener: (event: PopStateEvent) => void): () => void {
  popListener = listener;
  return () => { if (popListener === listener) popListener = null; };
}

/**
 * Expo Router replaces same-URL history entries with its own { id } marker after
 * popstate. Keep the app's hash-navigation metadata on that same entry, while
 * preserving Router's new ID. Otherwise course Back loses its parent/depth and
 * creates new entries, which discards browser Forward history.
 */
export function preserveHashHistoryMetadata(): () => void {
  const original = window.history.replaceState;
  function replace(this: History, data: unknown, unused: string, url?: string | URL | null) {
    const current = this.state;
    const routerMarker = data !== null && typeof data === "object" &&
      Object.keys(data).length === 1 && "id" in data && typeof data.id === "string";
    const sameUrl = url == null || new URL(url, window.location.href).href === window.location.href;
    const next = current?.flashMedic === true && routerMarker && sameUrl ? { ...current, ...data } : data;
    original.call(this, next, unused, url);
  }
  window.history.replaceState = replace;
  return () => { if (window.history.replaceState === replace) window.history.replaceState = original; };
}
