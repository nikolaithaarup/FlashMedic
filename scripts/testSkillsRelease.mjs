import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import review from "./skillsReview.cjs";
const { branch, containmentBranch, skillsReview } = review;
const opt = { FLASHMEDIC_SKILLS_LOCAL: "1" };
const preview = { VERCEL_ENV: "preview", VERCEL_GIT_COMMIT_REF: branch };
const publicBuild = { ...preview, VERCEL_ENV: "production" };
const narration = { EXPO_PUBLIC_THEORY_PREVIEW: "true" };
for (const env of [
  {},
  { VERCEL: "1", ...opt },
  { ...publicBuild, ...opt },
  publicBuild,
  { ...preview, VERCEL_TARGET_ENV: "production" },
  { ...preview, VERCEL_GIT_COMMIT_REF: "main" },
  { ...preview, VERCEL_GIT_COMMIT_REF: branch + "-other" },
  { ...publicBuild, VERCEL_GIT_COMMIT_REF: containmentBranch },
  { ...preview, VERCEL_TARGET_ENV: "production", VERCEL_GIT_COMMIT_REF: containmentBranch },
  { ...preview, VERCEL_GIT_COMMIT_REF: containmentBranch + "-other" },
]) {
  assert(!skillsReview(env));
}
for (const env of [preview, { ...preview, VERCEL_GIT_COMMIT_REF: containmentBranch }, opt]) {
  assert(skillsReview(env));
  assert(skillsReview({ ...env, ...narration }));
}
if (process.argv[2]) {
  const dist = process.argv[2];
  const enabled = process.argv.includes("--review");
  const files = readdirSync(dist, { recursive: true });
  assert(!files.some((f) => f.includes("assets/skills/") && /\.(mp3|wav|m4a|aac|ogg|flac|webm)$/i.test(f)));
  const js = files
    .filter((f) => f.endsWith(".js"))
    .map((f) => readFileSync(join(dist, f), "utf8"))
    .join("");
  assert.equal(js.includes("flashmedic:skills:v2:"), enabled);
  assert.equal(js.includes("Dine 4 stationer"), enabled);
  assert.equal(js.includes("encounter-review"),enabled);
  assert.equal(js.includes("Vælg en station. Øv dig på telefonen"), false);
  assert.equal(
    files.some((f) => f.includes("assets/skills/")),
    enabled,
  );
  assert.equal(readFileSync(join(dist, "sw.js"), "utf8").includes("assets/skills/"), enabled);
}
console.log("Skills release gate passed", process.argv[2] || "");
