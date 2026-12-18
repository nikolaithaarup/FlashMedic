import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import review from "./skillsReview.cjs";
const { branch, skillsReview, webEnvironment } = review;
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
]) {
  assert(!skillsReview(env));
  assert.deepEqual(webEnvironment(env), env);
}
for (const env of [preview, opt]) {
  assert(skillsReview(env));
  const inherited = webEnvironment({ ...env, ...narration });
  assert.equal(inherited.EXPO_PUBLIC_THEORY_PREVIEW, "false");
  assert.equal(inherited.EXPO_PUBLIC_THEORY_RELEASE, "true");
}
for (const [env, allowed] of [
  [{ ...publicBuild, ...opt }, false],
  [publicBuild, true],
  [{ ...preview, ...narration }, false],
  [{ ...publicBuild, ...narration }, false],
  [webEnvironment({ ...preview, ...narration }), true],
]) {
  const run = spawnSync(process.execPath, ["scripts/assertVercelTarget.mjs"], { env, encoding: "utf8" });
  assert.equal(run.status === 0, allowed, JSON.stringify(env));
}
assert.equal(JSON.parse(readFileSync("vercel.json", "utf8")).buildCommand, "node scripts/buildVercel.mjs");
if (process.argv[2]) {
  const dist = process.argv[2];
  const enabled = process.argv.includes("--review");
  const files = readdirSync(dist, { recursive: true });
  assert(!files.some((f) => /\.(mp3|wav|m4a|aac|ogg|flac|webm)$/i.test(f)));
  const js = files
    .filter((f) => f.endsWith(".js"))
    .map((f) => readFileSync(join(dist, f), "utf8"))
    .join("");
  assert.equal(js.includes("flashmedic:skills:v2:"), enabled);
  assert.equal(js.includes("Dine 4 stationer"), enabled);
  assert.equal(js.includes("Vælg en station. Øv dig på telefonen"), false);
  assert.equal(
    files.some((f) => f.includes("assets/skills/")),
    enabled,
  );
  assert.equal(readFileSync(join(dist, "sw.js"), "utf8").includes("assets/skills/"), enabled);
}
console.log("Skills and narration gates passed", process.argv[2] || "");
