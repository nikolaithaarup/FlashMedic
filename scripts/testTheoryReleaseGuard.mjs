import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

const cleanEnv={...process.env, EXPO_PUBLIC_NARRATION_RUNTIME_PUBLIC_BASE:"", EXPO_PUBLIC_NARRATION_RUNTIME_PUBLIC_SHA256:"", EXPO_PUBLIC_NARRATION_RUNTIME_HOSTED_PREVIEW:"", EXPO_PUBLIC_NARRATION_RUNTIME_THIAMIN_EDUCATIONAL_APPROVED:"", EXPO_PUBLIC_NARRATION_RUNTIME:"", EXPO_PUBLIC_NARRATION_RUNTIME_SHA256:"", EXPO_PUBLIC_NARRATION_PUBLIC_BASE:"", EXPO_PUBLIC_NARRATION_BATCH:""};
const webBuild = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")).scripts["build:web"];
const exportCommand = webBuild.split("&&").find(command => /\bexpo\s+export\b/.test(command));
assert.ok(exportCommand?.trim().split(/\s+/).includes("--clear"), "Web exports must clear cached, inlined preview flags before switching environments");

for (const [target, preview, release, allowed] of [["production", "true", "false", false], ["production", "true", "true", false], ["production", "false", "true", true], ["production", "false", "false", true], ["preview", "true", "false", true], ["development", "true", "false", true]]) {
  const result = spawnSync(process.execPath, ["scripts/assertVercelTarget.mjs"], {
    encoding: "utf8", env: { ...cleanEnv, FLASHMEDIC_REQUIRE_VERCEL_TARGET: "", VERCEL_ENV: target, EXPO_PUBLIC_THEORY_PREVIEW: preview, EXPO_PUBLIC_THEORY_RELEASE: release },
  });
  assert.equal(result.status === 0, allowed, `Unexpected theory release gate for ${target}/${preview}/${release}`);
  if (!allowed) assert.match(result.stderr, /Refusing public release of the protected narration pilot/);
}
console.log("Theory release and narration protection: production may enable released theory independently, rejects an enabled narration preview, and web exports clear stale flag transforms.");

const runtimeBase="https://flashmedic-media.pages.dev/releases/test-version", digest="a".repeat(64), completeSha="5b9d10fe4398965d8eb90b01a5c7181d1d7bc75e7448cb886781e6407c72ca6a";
for(const [target,preview,release,hostedPreview,base,sha,thiamin,allowed] of [
 ["production","false","true","false",runtimeBase,digest,"false",true],
 ["preview","true","false","true",runtimeBase,digest,"false",true],
 ["production","false","true","false",runtimeBase,completeSha,"false",false],
 ["production","false","true","false",runtimeBase,completeSha,"true",true],
 ["production","false","true","false",runtimeBase,digest,"true",false],
 ["production","false","false","false",runtimeBase,digest,"false",false],
 ["preview","true","false","false",runtimeBase,digest,"false",false],
 ["production","false","true","true",runtimeBase,digest,"false",false],
 ["production","false","true","false","https://example.invalid/releases/test",digest,"false",false],
 ["production","false","true","false",runtimeBase,"bad","false",false],
]) {
 const result=spawnSync(process.execPath,["scripts/assertVercelTarget.mjs"],{encoding:"utf8",env:{...cleanEnv,FLASHMEDIC_REQUIRE_VERCEL_TARGET:"",VERCEL_ENV:target,EXPO_PUBLIC_THEORY_PREVIEW:preview,EXPO_PUBLIC_THEORY_RELEASE:release,EXPO_PUBLIC_NARRATION_RUNTIME_HOSTED_PREVIEW:hostedPreview,EXPO_PUBLIC_NARRATION_RUNTIME_PUBLIC_BASE:base,EXPO_PUBLIC_NARRATION_RUNTIME_PUBLIC_SHA256:sha,EXPO_PUBLIC_NARRATION_RUNTIME_THIAMIN_EDUCATIONAL_APPROVED:thiamin}});
 assert.equal(result.status===0,allowed,"Segmented release configuration must be explicit, pinned, and thiamin separately approved.");
}
console.log("Version-pinned segmented release and separate thiamin gate passed.");

const { default: gate } = await import("./skillsReview.cjs");
for (const [ref, base, allowed] of [
  [gate.branch, gate.releasedMedia, true],
  [gate.branch + "-copy", gate.releasedMedia, false],
  ["main", gate.releasedMedia, false],
  [gate.branch, "https://example.invalid/releases/test", false],
]) {
  const run = spawnSync(process.execPath, ["scripts/assertVercelTarget.mjs"], {
    env: { ...cleanEnv, VERCEL_ENV:"preview", VERCEL_TARGET_ENV:"preview", VERCEL_GIT_COMMIT_REF:ref,
      FLASHMEDIC_REQUIRE_VERCEL_TARGET:"preview", EXPO_PUBLIC_THEORY_PREVIEW:"false",
      EXPO_PUBLIC_THEORY_RELEASE:"true", EXPO_PUBLIC_NARRATION_PUBLIC_BASE:base }
  });
  assert.equal(run.status===0,allowed);
}
