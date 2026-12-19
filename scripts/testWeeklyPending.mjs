import assert from "node:assert/strict";
import { build } from "esbuild";

// Use the real upload service, queue, serial executor and parser. No live
// Firebase, storage or HTTP calls. Exercise account changes during retries.
const script = await build({
  bundle: true, write: false, format: "esm", platform: "node",
  stdin: { resolveDir: process.cwd(), contents: `
    export * from "./src/services/weeklyPendingUploadService";
    export * from "./src/storage/weeklyPendingResults";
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
              raw: null,
              async getItem() { return this.raw; },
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
globalThis.fetch = async (path, request) => {
  sent.push({ path, token: request.headers.Authorization, ...JSON.parse(request.body) });
  if (offline) throw new Error("offline");
  return new Response(null, { status: 200 });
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
  auth.currentUser = user("b");
  assert.equal((await flush()).uploaded, 1);
  assert.ok(sent.every(r => r.path === "/api/weekly-score" && r.token === "Bearer " + r.submissionId.split(":")[1]));
  assert.deepEqual(await api.loadPendingWeeklyResults(), []);
  appStorage.raw = '[{"version":2}]';
  await assert.rejects(submit(input("b")), /Unrecognized/);
  assert.equal(appStorage.raw, '[{"version":2}]');
  console.log("Weekly queue passed for concurrent games, guest, two owners, sign-out, offline retry and preserved unrecognized data.");
} finally {
  globalThis.fetch = before;
}
