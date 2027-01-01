import { useEffect, useRef } from "react";

// Some mobile browsers send pagehide without first reporting visibility.
// Both signals may arrive for a single interruption. Neither resumes playback.
export function listenForLessonHide(interrupt: () => void) {
  const change = () => { if (document.hidden) interrupt(); };
  document.addEventListener("visibilitychange", change);
  window.addEventListener("pagehide", interrupt);
  return () => {
    document.removeEventListener("visibilitychange", change);
    window.removeEventListener("pagehide", interrupt);
  };
}

// The playback clock renders on each frame. Keep one subscription per player.
export function useLessonInterruption(interrupt: () => void) {
  const current = useRef(interrupt);
  current.current = interrupt;
  useEffect(() => listenForLessonHide(() => current.current()), []);
}

export type PageDelay = { remaining: number; deadline: number; timer?: ReturnType<typeof setTimeout> };

export function pausePageDelay(gap: PageDelay | null | undefined) {
  if (gap?.timer === undefined) return;
  clearTimeout(gap.timer);
  gap.timer = undefined;
  gap.remaining = Math.max(0, gap.deadline - performance.now());
}
