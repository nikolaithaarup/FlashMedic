import assert from "node:assert/strict";
import { Firestore } from "@google-cloud/firestore";
import { readAdminHistory, readAdminOverview } from "../src/server/adminStore";

async function main() {
  if (!["127.0.0.1:8087", "localhost:8087"].includes(process.env.FIRESTORE_EMULATOR_HOST ?? "")) {
    throw new Error("Isolated Firestore emulator required");
  }
  const db = new Firestore({ projectId: "demo-flashmedic" });
  const auth = { listUsers: async () => ({ users: [] }) };
  const time = new Date("2027-01-03T23:15:00Z");
  const fixtures: [string, object][] = [
    ["flashmedic_users/admin-fixture-one/moduleDevices/device-admin-fixture-1",
      { drug: { total: 3 }, vgas: { total: 10 }, ekg: { total: 1 }, cases: { total: 0 } }],
    ["flashmedic_users/admin-fixture-two/moduleDevices/device-admin-fixture-2",
      { drug: { total: 4 }, vgas: { total: 2 }, ekg: { total: 5 }, cases: { total: 3 } }],
    ["flashmedic_users/admin-fixture-one/progressEvents/fixture-attempt", { type: "attempt" }],
    ["flashmedic_users/admin-fixture-one/progressEvents/fixture-reset", { type: "reset" }],
    ["flashmedic_users/admin-fixture-two/progressEvents/fixture-baseline", { type: "baseline", seen: 14 }],
    ["support_messages/admin-fixture", { status: "new", message: "Secret message" }],
    ["support_messages/admin-fixture-done", { status: "closed" }],
    ["weekly_leaderboards/2027-W01/users/admin-fixture-one", { uid: "admin-fixture-one", nickname: "Secret nickname" }],
    ["weekly_score_submissions/admin-fixture-mcq", { weekKey: "2027-W01", game: "mcq" }],
    ["weekly_score_submissions/admin-fixture-word", { weekKey: "2027-W01", game: "word" }],
    ["weekly_score_submissions/admin-fixture-match", { weekKey: "2026-W53", game: "match" }],
    ["weekly_leaderboards/2026-W53/users/admin-fixture-two", { uid: "admin-fixture-two" }],
    ["weekly_index/2026-W53", { title: "Testuge 53" }],
    ["weekly_index/2026-W52", { title: "Testuge 52" }],
    ["weekly_results/2026-W53/users/admin-fixture-two", { nickname: "Secret nickname" }],
    ["weekly_results/2026-W51/users/admin-fixture-one", { score: 0 }],
    ["weekly_results/week_50/users/admin-fixture-one", { score: 100 }],
    ["weekly_leaderboards/2026-W49/users/admin-fixture-two", { uid: "admin-fixture-two" }],
  ];
  try {
    const before = await readAdminOverview(auth, db, time);
    const batch = db.batch();
    for (const [path, data] of fixtures) batch.create(db.doc(path), data);
    await batch.commit();
    const result = await readAdminOverview(auth, db, time);
    assert.deepEqual(result.weeks.map(week => week.weekKey), ["2027-W01", "2026-W53", "2026-W52", "2026-W51"]);
    assert.equal(result.weeks[0].participants, before.weeks[0].participants! + 1);
    assert.equal(result.weeks[0].submissions, before.weeks[0].submissions! + 2);
    assert.equal(result.weeks[1].submissions, before.weeks[1].submissions! + 1);
    assert.equal(result.supportNew, before.supportNew! + 1);
    assert.deepEqual(result.activity, {
      drug: before.activity.drug! + 7, vgas: before.activity.vgas! + 12,
      ekg: before.activity.ekg! + 6, cases: before.activity.cases! + 3,
      flashcards: before.activity.flashcards! + 1,
    });
    assert.doesNotMatch(JSON.stringify(result), /Secret|admin-fixture/);
    const history = await readAdminHistory(db, 1, time);
    assert.deepEqual(history.weeks.map(week => week.state), ["recorded", "none", "legacy", "missing", "unavailable", "missing"]);
    assert.deepEqual(history.weeks[0], {
      weekKey: "2026-W53", title: "Testuge 53", participants: 1, submissions: 1, legacy: 1, state: "recorded",
    });
    assert.equal(history.weeks[1].participants, 0);
    assert.equal(history.weeks[2].participants, null);
    assert.equal(history.weeks[2].legacy, 1);
    assert.equal(history.weeks[3].legacy, null);
    assert.equal(history.weeks[4].participants, null);
    assert.doesNotMatch(JSON.stringify(history), /Secret|admin-fixture/);
    const last = await readAdminHistory(db, 9, time);
    assert.equal(last.total, 53);
    assert.equal(last.weeks.length, 5);
    assert.equal(last.weeks.at(-1)?.weekKey, "2026-W01");
    assert.equal((await readAdminHistory(db, 1, new Date("2026-12-19T13:00:00Z"))).weeks[0].weekKey, "2026-W50");
    console.log("Admin emulator verified module totals, flashcard attempts, ISO week counts, archive states, support and privacy.");
  } finally {
    const release = db.batch();
    for (const [path] of fixtures) release.delete(db.doc(path));
    await release.commit();
    await db.terminate();
  }
}
void main().catch(error => { console.error(error); process.exitCode = 1; });
