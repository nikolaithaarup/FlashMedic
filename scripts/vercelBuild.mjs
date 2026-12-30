import { spawnSync } from "node:child_process";
import gate from "./skillsReview.cjs";

const env = { ...process.env };
const review = env.VERCEL_ENV === "preview" && gate.skillsReview(env);
if (review) {
  // Review the same public ECG recordings as the release. No local media,
  // preview pilot, private tokens, segmented approval or Firebase flag changes.
  Object.assign(env, {
    EXPO_PUBLIC_THEORY_PREVIEW: "false",
    EXPO_PUBLIC_THEORY_RELEASE: "true",
    EXPO_PUBLIC_NARRATION_PUBLIC_BASE: gate.releasedMedia,
    EXPO_PUBLIC_NARRATION_EKG: "true",
  });
}
const proc = spawnSync("npm", ["run", "build:web"], {env, stdio: "inherit"});
if (proc.status !== 0) process.exit(proc.status ?? 1);
if (review) {
  const check = spawnSync(process.execPath, ["scripts/testSkillsRelease.mjs","dist","--review"], {env, stdio:"inherit"});
  if (check.status !== 0) process.exit(check.status ?? 1);
}
