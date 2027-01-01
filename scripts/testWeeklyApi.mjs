import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { build } from "esbuild";
import { initializeApp, deleteApp } from "firebase-admin/app";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import { require as load } from "tsx/cjs/api";

if (!/^127\.0\.0\.1:\d+$/.test(process.env.FIRESTORE_EMULATOR_HOST ?? "")) {
  throw new Error("A local Firestore emulator is required.");
}

// Exercise the real endpoint and transactions. Only authentication, the
// clock and the connection to the isolated demo project are substituted.
const app = initializeApp({ projectId: "demo-flashmedic" }, "weekly-api-test");
const db = getFirestore(app);
const { recentWeekKeys } = load("../src/utils/week.ts", import.meta.url);
let now = new Date("2026-12-27T23:00:00Z");
globalThis.weeklyFixtures = {
  db, FieldValue,
  recentWeekKeys: count => recentWeekKeys(count, now),
  auth: {
    async verifyIdToken(uid) {
      return {
        uid, synapse_email_verified: uid !== "unverified", synapse_portal_user_id: uid,
        firebase: { sign_in_provider: uid === "guest" ? "anonymous" : "custom" },
      };
    },
  },
};
const bundle = await build({
  bundle: true, write: false, format: "esm", platform: "node",
  stdin: { resolveDir: process.cwd(), contents: `
    export { POST } from "./api/weekly-score";
    export { selectWeeklyGame } from "./src/services/weeklySelection";
    export { scheduledPacks } from "./src/services/weeklySeason";` },
  plugins: [{
    name: "weekly-emulator",
    setup(context) {
      const imports = {
        firebaseAdmin: "export const getAdminServices = () => globalThis.weeklyFixtures;",
        firestore: "export const { FieldValue } = globalThis.weeklyFixtures;",
        week: "export const { recentWeekKeys } = globalThis.weeklyFixtures;",
      };
      context.onResolve({ filter: /(?:server\/firebaseAdmin|firebase-admin\/firestore|utils\/week)$/ },
        args => args.path.endsWith("utils/week") && !args.importer.endsWith("weekly-score.ts")
          ? undefined : { namespace: "fixture", path: args.path.split("/").at(-1) });
      context.onLoad({ filter: /.*/, namespace: "fixture" }, ({path}) => ({contents: imports[path]}));
    },
  }],
});
const { POST, scheduledPacks, selectWeeklyGame } = await import(
  "data:text/javascript;base64," + Buffer.from(bundle.outputFiles[0].contents).toString("base64")
);
async function submit(uid, input, status = 200) {
  const request = new Request("https://test.invalid/api/weekly-score", {
    method: "POST", headers: { authorization: "Bearer " + uid },
    body: JSON.stringify({submissionId: [input.weekKey, uid, input.game].join(":"), ...input}),
  });
  const result = await POST(request);
  const body = await result.json();
  assert.equal(result.status, status, JSON.stringify(body));
  return body;
}
try {
  const weekKey = "2026-W53";
  const game = "mcq";
  const original = scheduledPacks(weekKey).mcq;
  const custom = { ...original, weekKey: "special", questions: original.questions.slice(0, 3) };
  const index = { overrideWeekKey: " special ", weekKey: "2026-W28" };
  const pointer = db.doc("weekly_index/current");
  await pointer.set(index);
  const doc = db.doc("weekly_mcq_packs/special");
  await doc.set(custom);
  const read = async path => (await db.doc(path).get()).data() ?? null;
  const { resolution } = await selectWeeklyGame(weekKey, game, index, read);
  const packVersion = resolution.packVersion;
  const prepare = { action: "prepare", weekKey, game, packVersion };
  await submit("guest", prepare, 403);
  await submit("unverified", prepare, 403);
  await submit("alice", { ...prepare, packVersion: "0".repeat(64) }, 422);
  await Promise.all(["alice", "bob"].map(uid => submit(uid, prepare)));
  const archives = await db.collection("weekly_score_packs").get();
  assert.equal(archives.size, 1);
  assert.deepEqual(Object.keys(archives.docs[0].data()).sort(), ["contentKey", "pack"]);
  const evidence = { game, rounds: custom.questions.map(q => ({
    choice: q.options.findIndex(o => o.isCorrect), elapsed: 3,
  })) };
  const input = { weekKey, game, packVersion, evidence, score: 3000 };
  await submit("guest", input, 403);
  await submit("alice", { ...input, score: 2500 }, 422);
  await submit("alice", { ...input, evidence: undefined }, 422);
  await submit("alice", { weekKey, game, score: 3000 }, 422);
  assert.equal((await submit("alice", input)).points, 1000);

  // An override for the quiz must leave exact-key editions of the other
  // games available. Prepare short versions and replace them before sync.
  const pending = [];
  for (const other of ["match", "word"]) {
    const regular = scheduledPacks(weekKey)[other];
    const ref = db.doc("weekly_" + other + "_packs/" + weekKey);
    await ref.set({ ...regular, rounds: regular.rounds.slice(0, 1) });
    const selected = await selectWeeklyGame(weekKey, other, index, read);
    assert.equal(selected.resolution.contentKey, weekKey);
    const edition = { weekKey, game: other, packVersion: selected.resolution.packVersion };
    await submit("alice", { action: "prepare", ...edition });
    const round = other === "match"
      ? { elapsed: 0, choices: [0, 1, 2, 3] }
      : { elapsed: 2, target: 0, guess: 0 };
    pending.push({ ...edition, score: other === "match" ? 4000 : 5000,
      evidence: { game: other, rounds: [round] } });
    await ref.set(regular);
  }

  // The special quiz is replaced before Bob's offline upload arrives.
  await pointer.set({ weekKey: "2026-W28" });
  await doc.set({ ...original, weekKey: "special", isActive: false });
  now = new Date("2027-01-03T23:00:00Z");
  for (const attempt of pending) {
    await submit("alice", { ...attempt, score: 100 }, 422);
    assert.equal((await submit("alice", attempt)).points, 1000);
    assert.equal((await submit("alice", attempt)).idempotent, true);
  }
  assert.equal((await read("weekly_leaderboards/2026-W53/users/alice")).totalPoints, 3000);
  assert.equal((await read("weekly_all_time/alice")).totalPoints, 3000);
  await submit("bob", prepare, 422);
  await submit("bob", { ...input, weekKey: "2027-W01" }, 422);
  await submit("bob", { ...input, packVersion: "0".repeat(64) }, 422);
  assert.equal((await submit("bob", input)).points, 1000);
  assert.equal((await submit("bob", input)).idempotent, true);
  assert.equal((await submit("bob", { ...input, score: 2000 }, 409)).error, "already_submitted");
  const persisted = await read("weekly_score_submissions/2026-W53_bob_mcq");
  assert.equal(persisted.rawLimit, 3000);
  assert.equal(persisted.packVersion, packVersion);
  assert.ok(!("evidence" in persisted));
  assert.equal((await read("weekly_all_time/bob")).totalPoints, 1000);

  // An offline built-in pack remains verifiable even with a new exact-key edition.
  const scheduled = await selectWeeklyGame(weekKey, game, null, async () => null);
  await db.doc("weekly_mcq_packs/" + weekKey).set({ ...custom, weekKey });
  const offline = { ...input, packVersion: scheduled.resolution.packVersion,
    evidence: { game, rounds: [...evidence.rounds, ...Array(3).fill({ elapsed: 30, choice: null })] } };
  assert.equal((await submit("carol", offline)).points, 500);
  // Scoring for the original 0cea6746 calendar survives an offline retry
  // after rollover. Another week, game, incorrect score or evidence must fail.
  const queued = { ...offline, packVersion: "064690e8dae654ded5f0f2ca9eceb9131db72b7c88139bb6d52b36682ac368d0" };
  assert.notEqual(queued.packVersion, offline.packVersion);
  await submit("delayed", { ...queued, weekKey: "2027-W01" }, 422);
  await submit("delayed", { ...queued, game: "match" }, 422);
  await submit("delayed", { ...queued, score: 6000 }, 422);
  await submit("delayed", { ...queued, evidence }, 422);
  assert.equal((await submit("delayed", queued)).points, 500);
  assert.equal((await submit("delayed", queued)).idempotent, true);
  assert.equal((await read("weekly_score_submissions/2026-W53_delayed_mcq")).packVersion, queued.packVersion);
  assert.equal((await read("weekly_all_time/delayed")).totalPoints, 500);
  // Unmodified pre-season attempts still sync during the four-week retry window.
  await db.doc("weekly_mcq_packs/2026-W52").set({ ...original, weekKey: "2026-W52", isActive: false });
  const legacy = { weekKey: "2026-W52", game, score: 3000 };
  assert.equal((await submit("bob", legacy)).points, 500);
  assert.equal((await read("weekly_all_time/bob")).totalPoints, 1500);
  await submit("alice", { ...legacy, submissionId: "unknown:alice:mcq" }, 422);
  now = new Date("2027-02-01T10:00:00Z");
  await submit("alice", input, 400);
  console.log("Weekly API verified custom edition retries after rollover, offline calendar, auth, evidence and legacy uploads.");
} finally {
  await deleteApp(app);
  delete globalThis.weeklyFixtures;
}
