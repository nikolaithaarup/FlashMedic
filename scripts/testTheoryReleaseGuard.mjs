import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

const webBuild = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")).scripts["build:web"];
const exportCommand = webBuild.split("&&").find(command => /\bexpo\s+export\b/.test(command));
assert.ok(exportCommand?.trim().split(/\s+/).includes("--clear"), "Web exports must clear cached, inlined preview flags before switching environments");

for (const [target, preview, allowed] of [["production", "true", false], ["production", "false", true], ["preview", "true", true], ["development", "true", true]]) {
  const result = spawnSync(process.execPath, ["scripts/assertVercelTarget.mjs"], {
    encoding: "utf8", env: { ...process.env, FLASHMEDIC_REQUIRE_VERCEL_TARGET: "", VERCEL_ENV: target, EXPO_PUBLIC_THEORY_PREVIEW: preview },
  });
  assert.equal(result.status === 0, allowed, `Unexpected theory release gate for ${target}/${preview}`);
  if (!allowed) assert.match(result.stderr, /Refusing public release of Faglig teori/);
}
console.log("Theory release hold: production Vercel web rejects an enabled preview; isolated previews remain available and web exports clear stale flag transforms.");
