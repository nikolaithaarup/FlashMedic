export const HASH_ROUTE_EVENT = "flashmedic:hash-route";
let popListener: ((event: PopStateEvent) => void) | null = null;

// Window dispatches popstate listeners in registration order. Import this from
// the custom entry before Expo Router, and attach the mounted screen callback
// later. Native and server rendering have no browser history to intercept.
if (typeof window !== "undefined" && window.history && typeof window.addEventListener === "function") {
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
  // Expo also replays the *original* URL on cold start, after FlashMedic has
  // canonicalised an unavailable deep link. Remember that single replacement
  // until the very next router write, never redirect subsequent navigation.
  const initialUrl = window.location.href;
  let first = true;
  let canonicalUrl: string | undefined;
  function replace(this: History, data: unknown, unused: string, url?: string | URL | null) {
    const current = this.state;
    const routerMarker = data !== null && typeof data === "object" &&
      Object.keys(data).length === 1 && "id" in data && typeof data.id === "string";
    const here = window.location.href;
    const requested = url == null ? here : new URL(url, here).href;
    const stale = routerMarker && current?.flashMedic === true && current.depth === 0 &&
      canonicalUrl === here && requested === initialUrl;
    canonicalUrl = first && requested !== initialUrl && here === initialUrl && data !== null &&
      typeof data === "object" && "flashMedic" in data && data.flashMedic === true ? requested : undefined;
    first = false;
    const next = current?.flashMedic === true && routerMarker && (requested === here || stale)
      ? { ...current, ...data } : data;
    original.call(this, next, unused, stale ? here : url);
  }
  window.history.replaceState = replace;
  return () => { if (window.history.replaceState === replace) window.history.replaceState = original; };
}
