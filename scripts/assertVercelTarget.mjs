const requiredTarget = process.env.FLASHMEDIC_REQUIRE_VERCEL_TARGET;

// Theory remains an explicitly isolated development feature until the owner approves release.
if (process.env.VERCEL_ENV === "production" && process.env.EXPO_PUBLIC_THEORY_PREVIEW === "true") {
  throw new Error("Refusing public release of Faglig teori: the theory preview flag must remain off in production.");
}

if (requiredTarget) {
  const actualTarget = process.env.VERCEL_ENV;
  if (actualTarget !== requiredTarget) {
    throw new Error(
      `Refusing FlashMedic build: expected Vercel target ${requiredTarget}, received ${actualTarget ?? "unset"}.`,
    );
  }
}
