// The preview project requires Vercel sign-in. Never include the unapproved
// station content in a default, production, custom environment or native build.
const branch = "review/fm-2027-learning-quality";
function skillsReview(env) {
  if (env.VERCEL_ENV === "preview") {
    return env.VERCEL_GIT_COMMIT_REF === branch &&
      (!env.VERCEL_TARGET_ENV || env.VERCEL_TARGET_ENV === "preview");
  }
  return !env.VERCEL && !env.VERCEL_ENV && !env.VERCEL_TARGET_ENV && env.FLASHMEDIC_SKILLS_LOCAL === "1";
}
const releasedMedia = "https://flashmedic-media.pages.dev/releases/20261219-heart-wording-v2";
module.exports = { branch, skillsReview, releasedMedia };
