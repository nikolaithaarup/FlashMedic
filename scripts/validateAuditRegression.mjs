import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const index = read("app/index.tsx");
assert.match(index, /\[authError, setAuthError\]/);
assert.match(index, /authError=\{authError\}/);
assert.match(index, /onRetryContent=/);
assert.match(read("src/features/contact/ContactScreen.tsx"), /footer=\{footer\} keyboardAware/);
assert.match(read("src/features/stats/StatsContext.tsx"), /cancelled \|\| receivedSyncedSnapshotRef\.current/);
assert.equal(
  [...read("src/sync/progressSync.ts").matchAll(/await appStorage\.updateItem\(queueKey\(uid\),/g)].length,
  2,
  "Both queue append and upload acknowledgement must update storage atomically.",
);
console.log("Audit wiring checks passed (source-level; browser and concurrency tests still required).");
