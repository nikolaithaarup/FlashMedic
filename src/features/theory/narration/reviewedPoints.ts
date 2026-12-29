import { cardiacCorrectionPoints, cardiacCorrectionUrl } from "./cardiacOutputCorrection";
import type { LessonCue, LessonTimeline } from "./batchTimeline";
import pointData from "./teachingPoints.json";

export type TeachingPoint = readonly [from: number, text: string];
type PointTrack = { sha256: string; steps: Readonly<Record<string, readonly TeachingPoint[]>> };
const tracks = pointData as unknown as Readonly<Record<string, PointTrack>>;

export function reviewedPointTrack(topicId: string, sha256?: string): PointTrack | undefined {
  if (topicId === "cardiac-output" && (sha256 === cardiacCorrectionPoints.sha256 || (sha256 === undefined && cardiacCorrectionUrl(topicId)))) return cardiacCorrectionPoints as unknown as PointTrack;
  return Object.prototype.hasOwnProperty.call(tracks, topicId) ? tracks[topicId] : undefined;
}
function pointsFor(topicId: string, stepId: string, sha256?: string) {
  const track = reviewedPointTrack(topicId, sha256);
  if (!track || (sha256 !== undefined && track.sha256 !== sha256) || !Object.prototype.hasOwnProperty.call(track.steps, stepId)) return [];
  return track.steps[stepId];
}

export function untimedPointsFor(topicId: string, stepId: string) {
  return pointsFor(topicId, stepId).map(([, text]) => text);
}

export function hasReviewedPoints(topicId: string, timeline: LessonTimeline, cue: LessonCue) {
  return pointsFor(topicId, cue.stepId, timeline.sha256).length > 0;
}

export function reviewedPointsAt(topicId: string, timeline: LessonTimeline, cue: LessonCue, time: number) {
  return pointsFor(topicId, cue.stepId, timeline.sha256).filter(([from]) => time >= from).map(([, text]) => text);
}
