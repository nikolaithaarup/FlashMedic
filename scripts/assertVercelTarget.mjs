import { existsSync } from "node:fs";
const requiredTarget = process.env.FLASHMEDIC_REQUIRE_VERCEL_TARGET;
if (process.env.VERCEL_ENV && (process.env.EXPO_PUBLIC_NARRATION_RUNTIME === "true" || process.env.EXPO_PUBLIC_NARRATION_RUNTIME_SHA256)) {
  throw new Error("Private measured narration is a local QA feature only.");
}

// Preview media and its local files must never be published through this route.
const publicMedia = process.env.EXPO_PUBLIC_NARRATION_PUBLIC_BASE;
if (publicMedia && (process.env.VERCEL_ENV !== "production"
  || process.env.EXPO_PUBLIC_THEORY_RELEASE !== "true"
  || process.env.EXPO_PUBLIC_NARRATION_BATCH === "true"
  || !/^https:\/\/[a-z0-9.-]+\/releases\/[a-z0-9-]+$/.test(publicMedia))) {
  throw new Error("Public narration needs an explicit production release and versioned HTTPS media base.");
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