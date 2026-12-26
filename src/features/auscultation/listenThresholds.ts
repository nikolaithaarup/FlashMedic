import type { Clip } from "./clips";

// Each curated interval covers a representative sequence, starting at 0.
// New, unassessed examples require full playback. See docs/auscultation-listening.md.
export function listenSeconds(clip: Pick<Clip, "start" | "end"> & Partial<Pick<Clip, "id" | "listenSeconds">>) {
  return clip.listenSeconds ?? (clip.end - clip.start);
}
