import review from "./skillsReview.cjs";
import { existsSync } from "node:fs";
const requiredTarget = process.env.FLASHMEDIC_REQUIRE_VERCEL_TARGET;
if (process.env.VERCEL_ENV && (process.env.EXPO_PUBLIC_NARRATION_RUNTIME === "true" || process.env.EXPO_PUBLIC_NARRATION_RUNTIME_SHA256)) {
  throw new Error("Private measured narration is a local QA feature only.");
}

// A distinct, reviewed segmented release can be hosted on the established
// immutable public media root. Both the exact version and SHA are mandatory.
const runtimeBase = process.env.EXPO_PUBLIC_NARRATION_RUNTIME_PUBLIC_BASE;
const runtimeSha = process.env.EXPO_PUBLIC_NARRATION_RUNTIME_PUBLIC_SHA256;
const runtimePreview = process.env.EXPO_PUBLIC_NARRATION_RUNTIME_HOSTED_PREVIEW === "true";
const cardiacCorrection = process.env.EXPO_PUBLIC_NARRATION_CARDIAC_CORRECTION === "true";
const thiaminApproved = process.env.EXPO_PUBLIC_NARRATION_RUNTIME_THIAMIN_EDUCATIONAL_APPROVED === "true";
const amendedThiaminManifestSha = "5b9d10fe4398965d8eb90b01a5c7181d1d7bc75e7448cb886781e6407c72ca6a";
if (runtimeBase || runtimeSha || runtimePreview || thiaminApproved || cardiacCorrection) {
  const validSource = /^https:\/\/(?:flashmedic-media\.pages\.dev\/releases\/[a-z0-9-]+|flashmedic-lesson-media\.pages\.dev\/releases\/20261229-narration-v1)$/.test(runtimeBase ?? "")
    && /^[a-f0-9]{64}$/.test(runtimeSha ?? "")
    && (!cardiacCorrection || [amendedThiaminManifestSha, "35576ac8a22a0b024ec8c36f4bf389d14aaa9d24b2efca111f76f23183c51a05"].includes(runtimeSha))
    && (runtimeSha === amendedThiaminManifestSha ? thiaminApproved : !thiaminApproved)
    && process.env.EXPO_PUBLIC_NARRATION_RUNTIME !== "true" && !process.env.EXPO_PUBLIC_NARRATION_RUNTIME_SHA256;
  const production = process.env.VERCEL_ENV === "production" && process.env.EXPO_PUBLIC_THEORY_RELEASE === "true" && !runtimePreview;
  const preview = process.env.VERCEL_ENV === "preview" && process.env.EXPO_PUBLIC_THEORY_PREVIEW === "true" && runtimePreview;
  if (!validSource || (process.env.VERCEL_ENV && !production && !preview)) {
    throw new Error("Segmented narration requires a verified immutable media base, exact manifest SHA, and explicit release/preview target.");
  }
}

// Preview media and its local files must never be published through this route.
const publicMedia = process.env.EXPO_PUBLIC_NARRATION_PUBLIC_BASE;
const approvedRecordingReview = process.env.VERCEL_ENV === "preview"
  && review.skillsReview(process.env) && publicMedia === review.releasedMedia
  && process.env.EXPO_PUBLIC_THEORY_PREVIEW === "false";
if (publicMedia && ((process.env.VERCEL_ENV !== "production" && !approvedRecordingReview)
  || process.env.EXPO_PUBLIC_THEORY_RELEASE !== "true"
  || process.env.EXPO_PUBLIC_NARRATION_BATCH === "true"
  || !/^https:\/\/[a-z0-9.-]+\/releases\/[a-z0-9-]+$/.test(publicMedia))) {
  throw new Error("Public narration requires the release or its isolated review branch and versioned HTTPS media base.");
}
if (process.env.VERCEL_ENV === "production" && process.env.EXPO_PUBLIC_THEORY_PREVIEW === "true") {
  throw new Error("Refusing public release of the protected narration pilot: the theory preview flag must remain off in production.");
}

if (process.env.EXPO_PUBLIC_NARRATION_BATCH === "true" && (process.env.VERCEL_ENV !== "preview" || requiredTarget !== "preview" || process.env.EXPO_PUBLIC_THEORY_PREVIEW !== "true")) {
  throw new Error("Recorded lesson assets require a protected preview build.");
}
if (requiredTarget) {
  const actualTarget = process.env.VERCEL_ENV;
  if (actualTarget !== requiredTarget) {
    throw new Error(
      `Refusing FlashMedic build: expected Vercel target ${requiredTarget}, received ${actualTarget ?? "unset"}.`,
    );
  }
}

if (existsSync(new URL("../public/private-narration/", import.meta.url)) &&
    (process.env.VERCEL_ENV !== "preview" || process.env.EXPO_PUBLIC_NARRATION_BATCH !== "true")) {
  throw new Error("Refusing to export local recordings outside the narration preview.");
}