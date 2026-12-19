import type { LessonCue, LessonTimeline } from "./batchTimeline";
import { pointFocus } from "./regionFocus";
import { reviewedNarrationEdit } from "./reviewedPlayback";
import type { TeachingPoint } from "./reviewedPoints";
import teachingPoints from "./teachingPoints.json";

/** IDs in exactly the coordinate system of the displayed plate or diagram. */
export type VisualTargets = Readonly<Record<string, readonly { id: string; label: string }[]>>;

/** A spoken landmark may be present on the image but omitted from the shorter reading view. */
export const additionalFocus: Readonly<Record<string, readonly string[]>> = {
  "heart-anatomy-chambers": ["septum"],
  "heart-anatomy-outflow": ["aortic", "pulmonary-artery"],
  "blood-flow-return": ["tricuspid"],
  "blood-flow-body": ["mitral", "aortic"],
};

type PointTrack = { sha256: string; steps: Readonly<Record<string, readonly TeachingPoint[]>> };
const tracks = teachingPoints as unknown as Readonly<Record<string, PointTrack>>;

/**
 * Attach visual changes to the existing reviewed sentence boundaries on the source
 * media clock. Do this once, after validating the manifest. The ordinary highlightAt
 * lookup can then handle backward seeks, rate changes and paused playback unchanged.
 * A step with hand-timed landmarks keeps its entire original sequence (including
 * any empty lead-ins and releases). No timer is inferred from the length of a line.
 */
export function withRegionTiming(
  topicId: string,
  timeline: LessonTimeline | undefined,
  visualTargets?: VisualTargets,
): LessonTimeline | undefined {
  if (!timeline || !visualTargets || !Object.prototype.hasOwnProperty.call(tracks, topicId)) return timeline;
  const track = tracks[topicId];
  if (track.sha256 !== timeline.sha256) return timeline;
  const edit = reviewedNarrationEdit(topicId, timeline.sha256, timeline.duration);
  const seen = new Set<string>();
  const preserve = new Set<string>();
  for (const cue of timeline.cues) {
    if (cue.regions?.length || seen.has(cue.stepId)) preserve.add(cue.stepId);
    seen.add(cue.stepId);
  }
  const cues: LessonCue[] = [];
  for (const [index, original] of timeline.cues.entries()) {
    cues.push(original);
    const { stepId, start } = original;
    if (preserve.has(stepId)) continue;
    const points = track.steps[stepId];
    const plan = pointFocus[stepId];
    const targets = visualTargets[stepId];
    if (!points?.length || !plan?.length || !targets?.length || plan.length > points.length) continue;
    // Refuse the whole plan on a changed plate. Do not silently drop half a pair.
    if (!plan.every(group => group.every(id => targets.some(target => target.id === id)))) continue;
    const end = Math.min(timeline.cues[index + 1]?.start ?? timeline.duration, edit?.end ?? timeline.duration);
    // Some approved timestamps are rounded to hundredths while the step starts
    // in milliseconds. Tolerate rounding, but never move a plan across steps or
    // drop parts of it into audio removed from the released presentation.
    if (points[0][0] < start - .01 || points[plan.length - 1][0] >= end ||
      edit?.skips.some(([from, to]) => points.some(([at]) => at >= from && at < to))) continue;
    const baseline = cues.length - 1;
    cues[baseline] = { ...original, regions: [] };
    let active: readonly string[] = [];
    for (const [i, regions] of plan.entries()) {
      const time = Math.max(start, points[i][0]);
      if (regions.length === active.length && active.every((id, j) => id === regions[j])) continue;
      const next = { ...original, start: time, regions };
      if (time === start) cues[baseline] = next;
      else cues.push(next);
      active = regions;
    }
  }
  return { ...timeline, cues };
}
