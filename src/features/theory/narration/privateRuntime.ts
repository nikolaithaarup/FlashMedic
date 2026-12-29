import { sha256 } from "@noble/hashes/sha2";
import { bytesToHex } from "@noble/hashes/utils";
import { parseLessonTimeline, type LessonTimeline } from "./batchTimeline";
export type RuntimeClip = LessonTimeline & {
  file: string; stepId: string; manual: boolean; assessment: boolean;
  questionKey: string | null; displayPromptSha256: string | null; spokenTextSha256: string;
  allowedRegions: string[];
};
export type RuntimeIdentity = {lessonId: string; stepId: string; manual: boolean; assessment: boolean;
  questionKey?: string; displayPrompt?: string; allowedRegions: readonly string[]};
const configuredDigest = process.env.EXPO_PUBLIC_NARRATION_RUNTIME_SHA256;
export const runtimeDigest = (bytes: Uint8Array | string) => bytesToHex(sha256(bytes));
export function privateRuntimeEnabled() {
  // Deliberately local-only. A later protected/public media release is a separate change.
  return process.env.EXPO_PUBLIC_NARRATION_RUNTIME === "true" && /^[a-f0-9]{64}$/.test(configuredDigest ?? "")
    && typeof window !== "undefined" && ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);
}
const runtimeLessons = new Set(["pharm-adrenergic", "pharm-cardiac-effects", "pharm-beta-blockers", "pharm-ace-arb", "pharm-calcium-blockers", "pharm-fentanyl-naloxone", "pharm-ketorolac-paracetamol", "pharm-benzodiazepines", "pharm-ondansetron", "pharm-adrenaline", "pharm-inhalers", "pharm-methylprednisolone", "pharm-platelet-therapy", "pharm-nitrates", "pharm-glucose-glucagon", "pharm-crystalloids", "gas-sample", "gas-method", "gas-patterns", "gas-compensation", "gas-context", "gas-crp", "gas-cases", "drug-units", "drug-strength", "drug-percentage", "drug-dose", "drug-syringe", "drug-dilution", "drug-infusion", "drug-time", "drug-drops", "drug-oxygen", "drug-mixed", "drug-errors", "drug-parkland"]);
export const privateRuntimeLesson = (id: string) => privateRuntimeEnabled() && runtimeLessons.has(id);
export const runtimeRoot = "/private-narration/runtime/";
export async function fetchRuntimeManifest(signal: AbortSignal): Promise<unknown> {
  if (!privateRuntimeEnabled()) throw Error("Private narration disabled");
  const response = await fetch(runtimeRoot + "runtime-manifest.json", {signal, cache: "no-store"});
  if (!response.ok) throw Error("Manifest unavailable");
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (runtimeDigest(bytes) !== configuredDigest) throw Error("Manifest changed");
  return JSON.parse(new TextDecoder().decode(bytes));
}
export function runtimeClip(manifest: unknown, identity: RuntimeIdentity): RuntimeClip | undefined {
  const {lessonId, stepId, assessment, manual, questionKey, displayPrompt, allowedRegions} = identity;
  if (lessonId === "pharm-thiamin" || !/^[a-z0-9-]+$/.test(lessonId) || !/^[a-z0-9-]+$/.test(stepId)) return;
  const value = manifest as {version?: number; lessons?: Record<string, Record<string, RuntimeClip>>} | null;
  if (value?.version !== 1) return;
  const clip = value.lessons?.[lessonId]?.[stepId];
  if (!clip || clip.stepId !== stepId || clip.assessment !== assessment || clip.manual !== manual ||
      !new RegExp("^segments/(pharmacology|vgas|regning)/" + lessonId + "/" + stepId + "\\.mp3$").test(clip.file) ||
      !/^[a-f0-9]{64}$/.test(clip.spokenTextSha256) || !Array.isArray(clip.allowedRegions) ||
      !clip.allowedRegions.every(region => allowedRegions.includes(region))) return;
  if (clip.questionKey !== (questionKey ?? null) ||
    clip.displayPromptSha256 !== (displayPrompt === undefined ? null : runtimeDigest(displayPrompt))) return;
  if (!parseLessonTimeline({version: 1, lessons: {[lessonId]: clip}}, lessonId, {[stepId]: allowedRegions})) return;
  if (manual && clip.cues.some(cue => cue.regions?.length)) return;
  return clip;
}
export async function fetchRuntimeAudio(clip: RuntimeClip, signal: AbortSignal): Promise<Blob> {
  if (!privateRuntimeEnabled()) throw Error("Private narration disabled");
  const response = await fetch(runtimeRoot + clip.file, {signal, cache: "no-store"});
  if (!response.ok) throw Error("Audio unavailable");
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (runtimeDigest(bytes) !== clip.sha256) throw Error("Audio changed");
  return new Blob([bytes], {type: "audio/mpeg"});
}
