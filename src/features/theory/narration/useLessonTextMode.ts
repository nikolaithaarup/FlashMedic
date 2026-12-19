import { useEffect, useState } from "react";
import { lessonTextModes, type LessonTextMode } from "./presentation";

const key = "flashmedic:narration-text-view";
export function useLessonTextMode() {
  const [mode, setMode] = useState<LessonTextMode>("full");
  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem(key);
      if (saved && lessonTextModes.some(mode => mode === saved)) setMode(saved as LessonTextMode);
    } catch { /* No storage needed for playback. */ }
  }, []);

  function change(next: LessonTextMode) {
    setMode(next);
    try { window.sessionStorage.setItem(key, next); } catch { /* Keep current view. */ }
  }

  return [mode, change] as const;
}
