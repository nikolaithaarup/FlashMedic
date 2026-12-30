import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { build } from "esbuild";

// Use the real upload service, queue, serial executor and parser. No live
// Firebase, storage or HTTP calls. Exercise account changes during retries.
const script = await build({
  bundle: true, write: false, format: "esm", platform: "node",
  stdin: { resolveDir: process.cwd(), contents: `
    export * from "./src/services/weeklyPendingUploadService";
    export * from "./src/storage/weeklyPendingResults";
    export * from "./src/storage/progressTransfer";
    export { auth } from "./src/firebase/firebase";
    export { appStorage } from "./src/storage/appStorage";` },
  plugins: [{
    name: "weekly-fixtures",
    setup(context) {
      context.onResolve({ filter: /(?:firebase\/firebase|react-native|\/appStorage)$/ },
        args => ({ namespace: "fixture", path: args.path.split("/").at(-1) }));
      context.onLoad({ filter: /.*/, namespace: "fixture" }, ({ path }) => ({
        resolveDir: process.cwd(),
        contents: path === "react-native" ? 'export const Platform = { OS: "web" };' :
          path.endsWith("firebase") ? "export const auth = { currentUser: null };" : `
            import { createKeyedSerialExecutor } from "./src/sync/serialExecutor";
            const serial = createKeyedSerialExecutor();
            export const appStorage = {
              raw: null, locks: new Map(),
              async setItem(key, value) { this.locks.set(key, value); },
              async getItem() { return this.raw; },
              async setItems(entries) {
                if (entries.length) throw new Error("The queue must be merged, not overwritten.");
              },
              updateItem(key, fn) {
                return serial(key, async () => { this.raw = fn(await this.getItem()); return this.raw; });
              }
            };`,
      }));
    },
  }],
});
const api = await import("data:text/javascript;base64," + Buffer.from(script.outputFiles[0].contents).toString("base64"));
const { auth, appStorage, submitWeeklyResultReliably: submit, flushPendingWeeklyResults: flush } = api;
const user = uid => ({ uid, isAnonymous: false, async getIdToken() { return uid; } });
const input = (uid, game = "word") => ({
  uid, game, score: 200, nickname: uid, resolution: { canonicalWeekKey: "2027-W01", resultKey: "2027-W01" },
});
const before = globalThis.fetch;
const sent = [];
let offline = true;
let rejection;
globalThis.fetch = async (path, request) => {
  sent.push({ path, token: request.headers.Authorization, ...JSON.parse(request.body) });
  if (offline) throw new Error("offline");
  if (rejection) return rejection();
  return Response.json({status: "accepted"});
};
try {
  assert.equal((await submit(input("a"))).status, "local");
  auth.currentUser = { ...user("guest"), isAnonymous: true };
  assert.equal((await submit(input("guest"))).status, "local");
  assert.equal(sent.length, 0);
  assert.equal(appStorage.raw, null);
  auth.currentUser = user("a");
  await Promise.all(["mcq", "word", "match"].map(kind => submit(input("a", kind))));
  assert.equal((await api.loadPendingWeeklyResults()).length, 3);
  auth.currentUser = user("b");
  assert.equal((await submit(input("b"))).status, "pending");
  assert.equal((await flush()).remaining.length, 1);
  auth.currentUser = null;
  assert.deepEqual(await flush(), { uploaded: 0, remaining: [] });
  assert.equal((await api.loadPendingWeeklyResults()).length, 4);
  offline = false;
  auth.currentUser = user("a");
  const [results] = await Promise.all([flush(), api.updatePendingWeeklyNickname("b", "Ny")]);
  assert.deepEqual(results, { uploaded: 3, remaining: [] });
  const retained = await api.loadPendingWeeklyResults();
  assert.equal(retained.length, 1);
  assert.equal(retained[0].uid, "b");
  assert.equal(retained[0].nickname, "Ny");
  assert.equal(appStorage.locks.size, 3);
  assert.equal(appStorage.locks.get("flashmedic:weekly-lock:v2:account:a:weekly_lock_word_2027-W01"), "1");
  assert.equal(appStorage.locks.has("flashmedic:weekly-lock:v2:account:b:weekly_lock_word_2027-W01"), false);
  auth.currentUser = user("b");
  assert.equal((await flush()).uploaded, 1);
  assert.ok(sent.every(r => r.path === "/api/weekly-score" && r.token === "Bearer " + r.submissionId.split(":")[1]));
  assert.deepEqual(await api.loadPendingWeeklyResults(), []);
  // Same custom edition across weeks, same account and game, distinct rows.
  offline = true;
  const version = "a".repeat(64);
  const evidence = { game: "mcq", rounds: [{ choice: 1, elapsed: 2 }] };
  for (const canonicalWeekKey of ["2026-W53", "2027-W01"]) {
    await submit({
      ...input("b", "mcq"), score: 1000, evidence,
      resolution: { canonicalWeekKey, contentKey: "special", resultKey: "special", packVersion: version },
    });
  }
  const both = await api.loadPendingWeeklyResults();
  assert.deepEqual(both.map(r => r.id), ["2026-W53:b:mcq", "2027-W01:b:mcq"]);
  assert.ok(both.every(r => r.packVersion === version));
  assert.deepEqual(both[0].evidence, evidence);
  offline = false;
  rejection = () => Response.json({error: "weekly_pack_changed"}, {status: 422});
  assert.equal((await flush()).remaining.length, 2);
  assert.equal(sent.at(-1).packVersion, version);
  assert.deepEqual(sent.at(-1).evidence, evidence);
  rejection = () => Response.json({error: "different_conflict"}, {status: 409});
  assert.equal((await flush()).remaining.length, 2);
  rejection = () => new Response("<html/>", {status: 200});
  assert.equal((await flush()).remaining.length, 2);
  rejection = () => Response.json({error: "already_submitted"}, {status: 409});
  assert.equal((await flush()).uploaded, 2);
  rejection = null;

  // A legacy alias may be identical to the next week's canonical ID.
  appStorage.raw = JSON.stringify([{ ...both[0], id: both[1].id, attemptId: both[1].id,
    resultKey: "2027-W01", packVersion: undefined, evidence: undefined }]);
  offline = true;
  await submit({...input("b","mcq"), evidence, resolution: { canonicalWeekKey: "2027-W01", packVersion: version }});
  const restored = await api.loadPendingWeeklyResults();
  assert.equal(restored.length, 2);
  assert.notEqual(restored[0].id, restored[1].id);
  assert.equal(restored[0].attemptId, both[1].id);
  offline = false;
  assert.equal((await flush()).uploaded, 2);

  // Restoring an old backup must protect newer uploads and other owners.
  const backup = rows => api.parseProgressBackup(JSON.stringify({
    app: "FlashMedic", schemaVersion: 1, exportedAt: new Date().toISOString(),
    values: { flashmedic_weekly_pending_results_v1: JSON.stringify(rows) },
  }));
  const anotherOwner = api.createPendingWeeklyResult(input("a"));
  const newer = { ...both[1], nickname: "Latest" };
  appStorage.raw = JSON.stringify([anotherOwner, newer]);
  const incoming = backup([...both, api.createPendingWeeklyResult(input("a", "match"))]);
  const own = api.rebindProgressBackupUser(incoming, "b");
  const mismatched = backup([{ ...both[0], attemptId: anotherOwner.attemptId }]);
  await assert.rejects(api.restoreProgressBackup(mismatched, { uid: "b", guest: false }, () => true));
  assert.deepEqual(await api.loadPendingWeeklyResults(), [anotherOwner, newer]);
  await api.restoreProgressBackup(own, { uid: "b", guest: false }, () => auth.currentUser.uid === "b");
  await api.restoreProgressBackup(own, { uid: "b", guest: false }, () => auth.currentUser.uid === "b");
  assert.deepEqual(await api.loadPendingWeeklyResults(), [anotherOwner, newer, both[0]]);
  assert.throws(() => backup([{ ...both[0], score: -1 }]));
  assert.throws(() => backup([{ ...both[0], evidence: { ...evidence, game: "word" } }]));

  appStorage.raw = '[{"version":2}]';
  await assert.rejects(submit(input("b")), /Unrecognized/);
  assert.equal(appStorage.raw, '[{"version":2}]');
  console.log("Weekly queue passed for concurrent games, guest, two owners, sign-out, offline retry and preserved unrecognized data.");
} finally {
  globalThis.fetch = before;
}
