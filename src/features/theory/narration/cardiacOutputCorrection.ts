import data from "./cardiacOutputCorrection.json";
import type { LessonTimeline } from "./batchTimeline";
import { runtimeDigest, runtimeSource } from "./privateRuntime";

export const cardiacCorrectionTimeline: LessonTimeline = data.timeline;
export const cardiacCorrectionPoints = data.points;
export function cardiacCorrectionUrl(topicId: string): string | undefined {
  if (topicId !== "cardiac-output" || process.env.EXPO_PUBLIC_NARRATION_CARDIAC_CORRECTION !== "true") return;
  const source = runtimeSource();
  const valid = source && ["35576ac8a22a0b024ec8c36f4bf389d14aaa9d24b2efca111f76f23183c51a05", "5b9d10fe4398965d8eb90b01a5c7181d1d7bc75e7448cb886781e6407c72ca6a"].includes(source.digest);
  return valid ? source.root + "cardiac-output.mp3" : undefined;
}

// The new Pages host returns complete files (HTTP 200), not partial audio
// ranges. Verify the complete immutable replacement before creating a local
// seekable source. No downloaded audio is committed or retained.
export async function fetchVerifiedCardiacCorrection(source: string, signal: AbortSignal): Promise<Blob> {
  if (source !== cardiacCorrectionUrl("cardiac-output")) throw Error("Unexpected cardiac correction source");
  const response = await fetch(source, {signal, credentials:"omit", cache:"no-store", redirect:"error"});
  if (!response.ok || !response.headers.get("content-type")?.toLowerCase().startsWith("audio/mpeg")) throw Error("Cardiac audio unavailable");
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (bytes.length !== 3322818 || runtimeDigest(bytes) !== cardiacCorrectionTimeline.sha256) throw Error("Cardiac audio changed");
  return new Blob([bytes], {type:"audio/mpeg"});
}