// The Vercel project requires sign-in for preview URLs. Do not opt in on other
// branches, custom environments, production or an ordinary local export.
const branch = "review/skills-practice-20261217";
function skillsReview(env) {
  if (env.VERCEL_ENV === "preview") {
    return (
      env.VERCEL_GIT_COMMIT_REF === branch && (!env.VERCEL_TARGET_ENV || env.VERCEL_TARGET_ENV === "preview")
    );
  }
  return !env.VERCEL && !env.VERCEL_ENV && !env.VERCEL_TARGET_ENV && env.FLASHMEDIC_SKILLS_LOCAL === "1";
}
function webEnvironment(env) {
  if (!skillsReview(env)) return env;
  return { ...env, EXPO_PUBLIC_THEORY_RELEASE: "true", EXPO_PUBLIC_THEORY_PREVIEW: "false" };
}
module.exports = { branch, skillsReview, webEnvironment };
