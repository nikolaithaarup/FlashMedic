import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { build } from "esbuild";

// Use the real overview, pack loader and authenticated transport. Both Firestore
// reads return the same fixture so offline tests deliberately see cached overrides.
const script = await build({
  bundle: true, write: false, format: "esm", platform: "node",
  define: { navigator: "globalThis.weeklyClientNetwork" },
  stdin: { resolveDir: process.cwd(), contents: `
    export { auth } from "./src/firebase/firebase";
    export { docs } from "firebase/firestore";
    export { loadCurrentWeeklyGame, loadWeeklyOverview, WeeklyResolutionError }
      from "./src/services/weeklyIndexService";` },
  plugins: [{
    name: "weekly-client-fixtures",
    setup(context) {
      const fixtures = {
        firebase: "export const auth = { currentUser: null }, db = {};",
        "react-native": 'export const Platform = { OS: "web" };',
        firestore: `
          export const docs = new Map();
          export const doc = (_, path) => path;
          export const getDoc = async path => ({
            exists: () => docs.has(path),
            data: () => docs.get(path),
          });
          export const getDocFromCache = getDoc;`,
      };
      context.onResolve({ filter: /^(?:.*\/firebase\/firebase|firebase\/firestore|react-native)$/ },
        args => ({ namespace: "fixture", path: args.path.split("/").at(-1) }));
      context.onLoad({ filter: /.*/, namespace: "fixture" }, ({ path }) => ({ contents: fixtures[path] }));
    },
  }],
});
const api = await import("data:text/javascript;base64," + Buffer.from(script.outputFiles[0].contents).toString("base64"));
const { auth, docs, loadCurrentWeeklyGame, loadWeeklyOverview, WeeklyResolutionError } = api;
const start = new Date("2026-12-27T23:00:00Z");
const weekKey = "2026-W53";
const load = game => loadCurrentWeeklyGame(game, start);
const overview = () => loadWeeklyOverview(start);
const user = uid => ({ uid, isAnonymous: false, async getIdToken() { return uid; } });
const requests = [];
const prepared = () => Response.json({ status: "prepared" });
let reply = prepared;
const previousFetch = globalThis.fetch;
globalThis.weeklyClientNetwork = { onLine: true };
globalThis.fetch = async (path, request) => {
  requests.push({ path, method: request.method, token: request.headers.Authorization, body: JSON.parse(request.body) });
  return reply();
};

try {
  auth.currentUser = user("alice");
  const baseline = await overview();
  assert.equal(baseline.canonical, weekKey);
  for (const game of ["mcq", "match", "word"]) {
    assert.deepEqual(await load(game), baseline.games[game]);
  }
  assert.equal(requests.length, 0, "Bundled games require no handshake");

  const quiz = baseline.games.mcq.pack;
  const match = baseline.games.match.pack;
  docs.set("weekly_mcq_packs/2026-W52", { ...quiz, weekKey: "2026-W52", isActive: false });
  const legacy = await loadCurrentWeeklyGame("mcq", new Date("2026-12-27T22:59:59Z"));
  assert.equal(legacy.resolution.canonicalWeekKey, "2026-W52");
  assert.equal(requests.length, 0, "Legacy seed packs need no preparation");
  docs.set("weekly_index/current", { overrideWeekKey: "  special  ", weekKey: "2026-W28" });
  docs.set("weekly_mcq_packs/special", { ...quiz, weekKey: "special", questions: quiz.questions.slice(0, 3) });
  docs.set("weekly_match_packs/" + weekKey, { ...match, rounds: match.rounds.slice(0, 1) });
  const special = await overview();
  assert.equal(special.games.mcq.pack.questions.length, 3);
  assert.equal(special.games.match.pack.rounds.length, 1);
  assert.deepEqual(special.games.word, baseline.games.word);
  assert.equal(requests.length, 0, "Viewing the overview cannot create archives");
  for (const game of ["mcq", "match"]) {
    const selected = await load(game);
    assert.deepEqual(selected, special.games[game]);
    assert.deepEqual(requests.splice(0), [{
      path: "/api/weekly-score", method: "POST", token: "Bearer alice",
      body: { action: "prepare", weekKey, game, packVersion: selected.resolution.packVersion },
    }]);
  }

  for (const guest of [null, { ...user("guest"), isAnonymous: true }]) {
    auth.currentUser = guest;
    assert.deepEqual(await load("mcq"), special.games.mcq);
    assert.deepEqual(await load("match"), special.games.match);
  }
  assert.equal(requests.length, 0, "Guests cannot prepare editions");

  auth.currentUser = user("alice");
  globalThis.weeklyClientNetwork.onLine = false;
  assert.deepEqual(await overview(), baseline, "Ignore cached special editions offline");
  for (const game of ["mcq", "match", "word"]) {
    assert.deepEqual(await load(game), baseline.games[game]);
  }
  assert.equal(requests.length, 0);
  globalThis.weeklyClientNetwork.onLine = true;

  for (const invalidReply of [
    ...[403, 422, 500].map(status => () => Response.json({ status: "prepared" }, { status })),
    () => new Response("<html/>"),
    () => Response.json({ status: "accepted" }),
    () => new Response(null, { status: 204 }),
    () => { throw new Error("Connection interrupted"); },
  ]) {
    reply = invalidReply;
    await assert.rejects(load("mcq"), WeeklyResolutionError);
    assert.equal(requests.splice(0).length, 1);
  }
  reply = prepared;
  auth.currentUser = {
    ...user("alice"),
    async getIdToken() { auth.currentUser = user("bob"); return "alice"; },
  };
  await assert.rejects(load("mcq"), WeeklyResolutionError);
  assert.equal(requests.length, 0, "Stale account token must never leave the device");
  assert.deepEqual(await load("mcq"), special.games.mcq);
  assert.equal(requests[0].token, "Bearer bob");
  console.log("Weekly client verified edition preparation, rejection, guest and offline play, and account switching.");
} finally {
  globalThis.fetch = previousFetch;
  delete globalThis.weeklyClientNetwork;
}
