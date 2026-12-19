import type { HeartStageId } from "./types";
export type LessonHighlight = { stepId: string; regions?: readonly string[]; heartStage?: HeartStageId; heartDiagram?: HeartStageId; ventricularActivation?: boolean };
export type LessonCue = LessonHighlight & { start: number };
export type LessonCaption = { start: number; end: number; text: string };
export type LessonTimeline = { sha256: string; duration: number; cues: LessonCue[]; waitForFirstCue?: boolean; captions?: LessonCaption[] };
export type StepRegionMap = Readonly<Record<string, readonly string[]>>;

export function parseLessonTimeline(input: unknown, topicId: string, steps: StepRegionMap): LessonTimeline | undefined {
  if (typeof input !== "object" || input === null) return;
  const manifest = input as { version?: unknown; lessons?: Record<string, LessonTimeline> };
  if (manifest.version !== 1 || !manifest.lessons || !Object.prototype.hasOwnProperty.call(manifest.lessons, topicId)) return;
  const clip = manifest.lessons[topicId];
  if (!clip || !/^[a-f0-9]{64}$/.test(clip.sha256) || !Number.isFinite(clip.duration) || clip.duration <= 0 ||
    (clip.waitForFirstCue !== undefined && typeof clip.waitForFirstCue !== "boolean") ||
    !Array.isArray(clip.cues) || clip.cues.length === 0 || clip.cues.length > 200) return;
  let previous = -1;
  for (const cue of clip.cues) {
    if (!cue || !Number.isFinite(cue.start) || cue.start < 0 || cue.start <= previous || cue.start >= clip.duration ||
      typeof cue.stepId !== "string" || !Object.prototype.hasOwnProperty.call(steps, cue.stepId) ||
      (cue.regions !== undefined && (!Array.isArray(cue.regions) || !cue.regions.every(region => steps[cue.stepId].includes(region))))) return;
    previous = cue.start;
  }
  if (clip.captions !== undefined) {
    if (!Array.isArray(clip.captions) || clip.captions.length > 500) return;
    let end = 0;
    for (const cue of clip.captions) {
      if (!cue || !Number.isFinite(cue.start) || !Number.isFinite(cue.end) || cue.start < end || cue.end <= cue.start ||
        cue.end > clip.duration + 0.1 || typeof cue.text !== "string" || !cue.text.trim()) return;
      end = cue.end;
    }
  }
  return clip;
}

export function highlightAt(timeline: LessonTimeline, time: number): LessonCue | null {
  for (let i = timeline.cues.length - 1; i >= 0; i--) if (time >= timeline.cues[i].start) return timeline.cues[i];
  return null;
}
export function captionAt(timeline: LessonTimeline, time: number): string {
  return timeline.captions?.find(cue => time >= cue.start && time < cue.end)?.text || "";
}
