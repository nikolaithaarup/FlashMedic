const requiredTarget = process.env.FLASHMEDIC_REQUIRE_VERCEL_TARGET;

// Guided theory may be released, but the narration-enabled preview cannot be public.
if (process.env.VERCEL_ENV === "production" && process.env.EXPO_PUBLIC_THEORY_PREVIEW === "true") {
  throw new Error("Refusing public release of the protected narration pilot: the theory preview flag must remain off in production.");
}

if (requiredTarget) {
  const actualTarget = process.env.VERCEL_ENV;
  if (actualTarget !== requiredTarget) {
    throw new Error(
      `Refusing FlashMedic build: expected Vercel target ${requiredTarget}, received ${actualTarget ?? "unset"}.`,
    );
  }
}
