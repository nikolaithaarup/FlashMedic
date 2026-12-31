import React, { useEffect, useRef } from "react";
import { useWindowDimensions } from "react-native";
import { mediaBase } from "./batchPreview";
import { listenForLessonHide } from "./lessonInterruption";
import type { LessonOpeningProps } from "./LessonOpening.types";

const { createPortal } = require("react-dom") as {
  createPortal: (children: React.ReactNode, container: Element) => React.ReactPortal;
};

export function LessonOpening({ readClock, onCovered, onDone }: LessonOpeningProps) {
  const { width, height } = useWindowDimensions();
  const orientation = useRef(width < height ? "9x16" : "16x9").current;
  const overlay = useRef<HTMLDivElement>(null);
  const clip = useRef<HTMLVideoElement>(null);
  const callbacks = useRef({ readClock, onCovered, onDone });
  callbacks.current = { readClock, onCovered, onDone };

  useEffect(() => {
    let frame = 0, covered = false, started = false, done = false;
    const complete = () => {
      if (done) return;
      done = true;
      if (!covered) callbacks.current.onCovered();
      callbacks.current.onDone();
    };
    // If playback is interrupted, expose the manual controls immediately.
    // The muted overlay otherwise covers them until a paused clock advances.
    const videoElement = clip.current;
    const unlisten = listenForLessonHide(complete);
    if (document.hidden) complete();
    const timeout = setTimeout(complete, 8000);
    function tick() {
      if (done) return;
      const t = callbacks.current.readClock();
      const video = clip.current;
      if (t >= .18 && !covered) {
        covered = true;
        callbacks.current.onCovered();
      }
      if (video && video.readyState >= 2 && t > 0) {
        const videoTime = Math.min(t, 3.967);
        if (!video.seeking && Math.abs(video.currentTime - videoTime) > .14) video.currentTime = videoTime;
        if (!started && videoTime < 3.96) {
          started = true;
          void video.play().catch(() => { /* The cyan transition is the fallback. */ });
        }
        if (t >= 3.967 && !video.paused) video.pause();
      }
      if (overlay.current && t > 3.94) {
        overlay.current.style.opacity = String(Math.max(0, 1 - (t - 3.94)/.26));
      }
      if (t >= 4.20) complete();
      else frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => { done = true; unlisten(); videoElement?.pause(); clearTimeout(timeout); cancelAnimationFrame(frame); };
  }, []);

  if (typeof document === "undefined") return null;
  return createPortal(<div ref={overlay} data-testid="lesson-opening-splash" aria-hidden="true"
    style={{ position: "fixed", inset: 0, zIndex: 10000, backgroundColor: "#0a4553",
      animation: "fm-opening-in 160ms ease-out" }}>
    <style>{"@keyframes fm-opening-in{from{opacity:0}to{opacity:1}}"}</style>
    <video ref={clip} data-testid="lesson-opening-video" muted playsInline preload="auto" tabIndex={-1}
      src={mediaBase + "/FlashMedic-Surge-" + orientation + ".mp4"}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
  </div>, document.body);
}
