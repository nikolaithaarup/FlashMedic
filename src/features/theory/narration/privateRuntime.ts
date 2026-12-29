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
export const runtimeDigest = (bytes: Uint8Array | string) => bytesToHex(sha256(bytes));
export type RuntimeSource = {root: string; digest: string};
type RuntimeSourceOptions = {localEnabled?: boolean; localDigest?: string; hostname?: string;
  release?: boolean; preview?: boolean; hostedPreview?: boolean; publicBase?: string; publicDigest?: string; thiaminApproved?: boolean};
// Only this SHA can expose the separately amended thiamin lesson, and hosted
// builds require separate, explicit owner educational wording approval for that exact version. Independent clinical review remains pending.
export const amendedThiaminManifestSha = "5b9d10fe4398965d8eb90b01a5c7181d1d7bc75e7448cb886781e6407c72ca6a";
const amendedThiaminSpokenSha = "cde93544b298dfe952671f751ed97ea5a1140006efccf0b93c654444cf9719a6";
const exactDigest = (value: string | undefined): value is string => /^[a-f0-9]{64}$/.test(value ?? "");
export const runtimeRoot = "/private-narration/runtime/";
export function resolveRuntimeSource(options: RuntimeSourceOptions): RuntimeSource | undefined {
  // A hosted source must be the established, immutable release host; no arbitrary
  // URLs, relative paths, floating aliases, or URLs derived from a manifest.
  const hosted = options.publicBase && /^https:\/\/(?:flashmedic-media\.pages\.dev\/releases\/[a-z0-9-]+|flashmedic-lesson-media\.pages\.dev\/releases\/20261229-narration-v1)$/.test(options.publicBase)
    && exactDigest(options.publicDigest) && (options.release || (options.preview && options.hostedPreview))
    && (options.publicDigest !== amendedThiaminManifestSha || options.thiaminApproved);
  if (hosted && !options.localEnabled) return {root: options.publicBase! + "/", digest: options.publicDigest!};
  if (!options.publicBase && !options.publicDigest && options.localEnabled && exactDigest(options.localDigest)
    && ["localhost", "127.0.0.1", "[::1]"].includes(options.hostname ?? "")) return {root:runtimeRoot,digest: options.localDigest};
}
export function runtimeSource() {
  // Expo inlines these exact EXPO_PUBLIC_* expressions at export time.
  return resolveRuntimeSource({
    localEnabled:process.env.EXPO_PUBLIC_NARRATION_RUNTIME === "true",
    localDigest:process.env.EXPO_PUBLIC_NARRATION_RUNTIME_SHA256,
    hostname:typeof window !== "undefined" ? window.location.hostname : undefined,
    release:process.env.EXPO_PUBLIC_THEORY_RELEASE === "true",
    preview:process.env.EXPO_PUBLIC_THEORY_PREVIEW === "true",
    hostedPreview:process.env.EXPO_PUBLIC_NARRATION_RUNTIME_HOSTED_PREVIEW === "true",
    publicBase:process.env.EXPO_PUBLIC_NARRATION_RUNTIME_PUBLIC_BASE,
    publicDigest:process.env.EXPO_PUBLIC_NARRATION_RUNTIME_PUBLIC_SHA256,
    thiaminApproved:process.env.EXPO_PUBLIC_NARRATION_RUNTIME_THIAMIN_EDUCATIONAL_APPROVED === "true",
  });
}
export function privateRuntimeEnabled() { return Boolean(runtimeSource()); }
const runtimeLessons = new Set(["pharm-adrenergic", "pharm-cardiac-effects", "pharm-beta-blockers", "pharm-ace-arb", "pharm-calcium-blockers", "pharm-fentanyl-naloxone", "pharm-ketorolac-paracetamol", "pharm-benzodiazepines", "pharm-ondansetron", "pharm-adrenaline", "pharm-inhalers", "pharm-methylprednisolone", "pharm-platelet-therapy", "pharm-nitrates", "pharm-glucose-glucagon", "pharm-crystalloids", "gas-sample", "gas-method", "gas-patterns", "gas-compensation", "gas-context", "gas-crp", "gas-cases", "drug-units", "drug-strength", "drug-percentage", "drug-dose", "drug-syringe", "drug-dilution", "drug-infusion", "drug-time", "drug-drops", "drug-oxygen", "drug-mixed", "drug-errors", "drug-parkland"]);
export const privateRuntimeLesson = (id: string) => {
  const source=runtimeSource();
  return Boolean(source && (runtimeLessons.has(id) || (id==="pharm-thiamin" && source.digest===amendedThiaminManifestSha)));
};
export async function fetchRuntimeManifest(signal: AbortSignal): Promise<unknown> {
  const source=runtimeSource();
  if (!source) throw Error("Narration release disabled");
  const response = await fetch(source.root + "runtime-manifest.json", {signal, cache: "no-store", credentials: "omit", redirect: "error"});
  if (!response.ok) throw Error("Manifest unavailable");
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (runtimeDigest(bytes) !== source.digest) throw Error("Manifest changed");
  return JSON.parse(new TextDecoder().decode(bytes));
}
export function runtimeClip(manifest: unknown, identity: RuntimeIdentity): RuntimeClip | undefined {
  const {lessonId, stepId, assessment, manual, questionKey, displayPrompt, allowedRegions} = identity;
  if (!/^[a-z0-9-]+$/.test(lessonId) || !/^[a-z0-9-]+$/.test(stepId)) return;
  const value = manifest as {version?: number; lessons?: Record<string, Record<string, RuntimeClip>>} | null;
  if (value?.version !== 1) return;
  if(lessonId==="pharm-thiamin" && value.lessons?.[lessonId]?.["pharm-thiamin-urgent"]?.spokenTextSha256!==amendedThiaminSpokenSha) return;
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
  const source=runtimeSource();
  if (!source) throw Error("Narration release disabled");
  if (!/^segments\/(pharmacology|vgas|regning)\/[a-z0-9-]+\/[a-z0-9-]+\.mp3$/.test(clip.file)) throw Error("Invalid narration path");
  const response = await fetch(source.root + clip.file, {signal, cache: "no-store", credentials: "omit", redirect: "error"});
  if (!response.ok) throw Error("Audio unavailable");
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (runtimeDigest(bytes) !== clip.sha256) throw Error("Audio changed");
  return new Blob([bytes], {type: "audio/mpeg"});
}
