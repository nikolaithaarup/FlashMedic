import assert from "node:assert/strict";
import { assertFails, assertSucceeds, type RulesTestEnvironment } from "@firebase/rules-unit-testing";
import { collection, deleteDoc, disableNetwork, doc, enableNetwork, getDoc, getDocs, setDoc, type Firestore } from "firebase/firestore";
import { learningConnector, retryableLearningError, type SyncStatus } from "../src/features/theory/learning/learningSync";
import { readLearningDocument, readLearningSnapshot, reconcileLearningProgress } from "../src/features/theory/learning/learningSyncModel";
import { applyProgressAction, decodeLearningProgress, learningProgressKey, type ProgressAction } from "../src/features/theory/learning/progress";

const topicId = "skin-layers";
const attemptId = "skin-layers:2026-12-15T12:00:00.000Z:test";
const now = (second: number) => new Date(Date.UTC(2026, 11, 15, 12, 0, second)).toISOString();
const step = (stepId: string, second: number): ProgressAction => ({ kind: "complete-step", stepId, topicId, now: now(second) });
const bookmark = (value: boolean, second: number): ProgressAction => ({ kind: "bookmark", topicId, value, now: now(second) });
const start: ProgressAction = { kind: "start-assessment", now: now(3), topicId, attemptId };
const answer = (questionId: string, correct: boolean, second: number): ProgressAction => ({
  kind: "answer", topicId, attemptId, now: now(second), questionIds: ["q1", "q2"],
  result: { questionId, correct, concept: "Hudens lag", revisitStepId: "s1", selfAssessed: questionId === "q2" },
});

async function until(description: string, ready: () => boolean) {
  const end = Date.now() + 18000;
  while (!ready()) {
    if (Date.now() > end) throw new Error("Guided sync timeout: " + description);
    await new Promise(resolve => setTimeout(resolve, 40));
  }
}

const claims = (uid: string) => ({ synapse_email_verified: true, synapse_portal_user_id: uid });
const identity = (uid: string, anonymous = false) => ({ uid, isAnonymous: anonymous, async getIdTokenResult() { return { claims: claims(uid) }; } });
type Identity = ReturnType<typeof identity> | null;

function device(db: Firestore, owner: string, user: Identity, initial: string | null = null) {
  let notify: (user: Identity) => void = () => {};
  const session = {
    currentUser: user,
    onIdTokenChanged(next: typeof notify) { notify = next; next(this.currentUser); return () => { notify = () => {}; }; },
    login(changed: Identity) { this.currentUser = changed; notify(changed); },
  };
  let raw = initial;
  let state: SyncStatus = "local";
  let updates = 0;
  let hold: Promise<void> | undefined;
  const store = {
    async updateItem(key: string, update: (raw: string | null) => string) {
      assert.equal(key, learningProgressKey(owner));
      updates++;
      if (hold) await hold;
      raw = update(raw);
      return raw;
    },
  };
  const sync = learningConnector(session, db)(owner, store, value => assert.equal(value, raw), value => { state = value; });
  return { session, stop: sync.stop, state: (): SyncStatus => state, raw: () => raw, updates: () => updates,
    topic: () => decodeLearningProgress(raw).topics[topicId],
    pause: () => {
      let release!: () => void;
      hold = new Promise<void>(resolve => { release = resolve; });
      return release;
    },
    save(action: ProgressAction) { raw = applyProgressAction(raw, action); sync.saved(); },
  };
}

export async function testGuidedProgressSync(env: RulesTestEnvironment) {
  // The rules harness exposes compat clients. The modular Firebase SDK
  // unwraps their underlying clients before all reads/writes.
  const account = (uid: string) => env.authenticatedContext(uid, claims(uid)).firestore() as unknown as Firestore;
  const uid = "guided-a";
  const first = account(uid), second = account(uid), bob = account("guided-b");
  const guest = env.unauthenticatedContext().firestore();
  const anon = env.authenticatedContext("guided-anon", { firebase: { sign_in_provider: "anonymous" } }).firestore();
  const path = "flashmedic_users/" + uid + "/guidedLearning";
  const key = "t-" + topicId;
  const local = JSON.stringify({ ...decodeLearningProgress(applyProgressAction(null, step("s1", 1))), future: "local-only" });
  const a = device(first, uid, identity(uid), local);
  const b = device(second, uid, identity(uid));
  const other = device(bob, "guided-b", identity("guided-b"));
  const anonymous = device(first, uid, identity(uid, true));
  const switched = device(second, uid, identity("guided-b"));
  try {
    await until("original v1 data on second device", () => b.topic()?.completedStepIds.includes("s1") && a.state() === "synced");
    assert.equal(JSON.parse(a.raw()!).future, "local-only");
    assert.equal(JSON.parse(b.raw()!).future, undefined);
    assert.equal(other.topic(), undefined);
    assert.equal(anonymous.updates(), 0);
    assert.equal(switched.updates(), 0);
    a.save(bookmark(true, 2));
    a.save(start);
    await until("bookmark and unfinished assessment", () => b.topic()?.bookmark && b.topic()?.attempts.length === 1);
    a.save(answer("q1", false, 4));
    await until("immutable prefix", () => b.topic()?.attempts[0]?.results.length === 1);
    await disableNetwork(second);
    await until("offline", () => b.state() === "pending");
    a.save(bookmark(false, 5));
    a.save(step("s2", 6));
    a.save(answer("q2", true, 7));
    b.save(step("s3", 8));
    b.save(answer("q2", false, 9));
    await until("first device committed", () => a.state() === "synced");
    assert.equal(a.topic().attempts.length, 1);
    await enableNetwork(second);
    await until("divergent submissions preserved on both devices", () =>
      a.topic()?.attempts.length === 2 && b.topic()?.attempts.length === 2 && a.state() === "synced" && b.state() === "synced");
    for (const client of [a, b]) {
      assert.deepEqual([...client.topic().completedStepIds].sort(), ["s1", "s2", "s3"]);
      assert.equal(client.topic().bookmark, false);
      assert.equal(client.topic().lastStepId, "s3");
      assert.ok(client.topic().attempts.every(item => item.completedAt && !item.results[0].correct));
      assert.deepEqual(client.topic().attempts.map(item => item.results[1].correct).sort(), [false, true]);
    }
    const before = b.updates();
    const release = b.pause();
    a.save(step("s4", 10));
    await until("delayed owner read", () => b.updates() > before);
    b.session.login(null);
    b.session.login(identity("guided-b"));
    b.save(step("s5", 11));
    release();
    await until("first device confirmation", () => a.state() === "synced");
    assert.ok(!b.topic().completedStepIds.includes("s4"));
    assert.ok(!a.topic().completedStepIds.includes("s5"));
    assert.equal(other.topic(), undefined);
    b.session.login(identity(uid));
    await until("owner signs back in", () => a.topic()?.completedStepIds.includes("s5") && b.state() === "synced");
    assert.equal(a.topic().attempts.length, 2);

    const ref = doc(first, path, key);
    const data = (await assertSucceeds(getDoc(ref))).data()!;
    const test = doc(first, path, "a-" + topicId + "~" + attemptId);
    const done = (await assertSucceeds(getDoc(test))).data()!;
    await assertSucceeds(setDoc(test, done));
    await assertFails(setDoc(test, { ...done, results: done.results.slice(0, 1) }));
    await assertFails(setDoc(test, { ...done, completedAt: null }));
    await assertFails(setDoc(test, { ...done, results: done.results.map((r: object) => ({ ...r, correct: true })) }));
    await assertFails(setDoc(doc(first, path, "a-" + topicId + "~invalid"), {
      ...done, attemptId: "invalid", results: [{ ...done.results[0], note: "free text" }],
    }));
    for (const patch of [{ version: 2 }, { completedStepIds: [] }, { viewedStepIds: [null] }, { updatedAt: 0 }, { admin: true }, { topicId: "other" }]) {
      await assertFails(setDoc(ref, { ...data, ...patch }));
    }
    await assertFails(deleteDoc(ref));
    await assertFails(deleteDoc(test));
    for (const foreign of [env.authenticatedContext("guided-b", claims("guided-b")).firestore(), guest, anon, env.authenticatedContext(uid, claims("mismatch")).firestore(),
      env.authenticatedContext(uid, { ...claims(uid), synapse_email_verified: false }).firestore()]) {
      await assertFails(getDoc(doc(foreign, path, key)));
      await assertFails(getDocs(collection(foreign, path)));
      await assertFails(setDoc(doc(foreign, path, key), data));
    }
    await assertFails(setDoc(doc(anon, "flashmedic_users/guided-anon/guidedLearning", key), data));
    await assertFails(setDoc(doc(first, path, "forged"), data));
    assert.throws(() => readLearningDocument(key, { ...data, future: true }));
    assert.throws(() => readLearningDocument(key, { ...data, completedStepIds: [null] }));
    assert.throws(() => reconcileLearningProgress('{"version":99,"topics":{}}', new Map()));
    assert.equal(retryableLearningError({ code: "permission-denied" }), false);
    assert.equal(retryableLearningError({ code: "invalid-argument" }), false);
    assert.equal(retryableLearningError({ code: "unavailable" }), true);
    const broken = readLearningSnapshot([[key, data], ["a-unknown~x", { ...done, topicId: "unknown", attemptId: "x" }],
      ["a-" + topicId + "~y", { ...done, attemptId: "y", results: [done.results[0], done.results[0]] }]]);
    assert.equal(broken.documents.size, 1);
    assert.equal(broken.blocked.size, 2);
    const resumed = applyProgressAction(applyProgressAction(local, start), answer("q1", true, 12));
    const conflict = reconcileLearningProgress(resumed, readLearningSnapshot([[key, data], [test.id, done]]).documents);
    const versions = decodeLearningProgress(conflict.raw).topics[topicId].attempts;
    assert.equal(versions.length, 2);
    assert.equal(versions.at(-1)?.completedAt, undefined);
    assert.equal(versions.at(-1)?.results[0].correct, true);
    assert.ok(versions.at(-1)?.id.startsWith("fork-"));
    await env.withSecurityRulesDisabled(async context => {
      const bad = doc(context.firestore(), path, "a-" + topicId + "~bad");
      await setDoc(bad, { ...done, attemptId: "bad", results: [done.results[0], done.results[0]] });
    });
    await until("bad remote document quarantined", () => a.state() === "partial" && b.state() === "partial");
    a.save(step("s6", 12));
    await until("healthy steps still sync", () => b.topic().completedStepIds.includes("s6") && a.state() === "partial");
    assert.equal(b.topic().attempts.length, 2);
    console.log("Guided sync passed: two devices, two accounts, guests, offline fork, reauthentication, field limits and immutable attempts.");
  } finally { for (const client of [a, b, other, anonymous, switched]) client.stop(); }
}
