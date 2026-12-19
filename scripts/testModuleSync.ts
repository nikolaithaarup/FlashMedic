import assert from "node:assert/strict";
import { assertFails, type RulesTestEnvironment } from "@firebase/rules-unit-testing";
import { collection, deleteDoc, disableNetwork, doc, enableNetwork, getDoc, getDocs, setDoc, type Firestore } from "firebase/firestore";
import { moduleProgressKey } from "../src/features/guidedModules/course";
import { moduleConnector } from "../src/features/guidedModules/moduleSync";
import { courses } from "../src/features/guidedModules/navigation";
import { buildRound, outcome } from "../src/features/guidedModules/rounds";
import type { ModuleId } from "../src/features/guidedModules/types";
import type { LearningSession, SyncStatus } from "../src/features/theory/learning/learningSync";
import { applyProgressAction, decodeLearningProgress, type ProgressAction } from "../src/features/theory/learning/progress";

const owner = "specialist-a";
const other = "specialist-b";
const claims = (uid: string) => ({ synapse_email_verified: true, synapse_portal_user_id: uid });
const identity = (uid: string, isAnonymous = false) => ({ uid, isAnonymous, getIdTokenResult: async () => ({ claims: claims(uid) }) });
type Account = LearningSession["currentUser"];
const time = (seconds: number) => new Date(Date.UTC(2026, 11, 19, 12, 0, seconds)).toISOString();
const step = (stepId: string, second: number): ProgressAction =>
  ({ kind: "complete-step", topicId: "gas-sample", stepId, now: time(second) });
const attemptId = "r2-m5-abcdefgh";
const start = (topicId: string): ProgressAction => ({ kind: "start-assessment", now: time(4), topicId, attemptId });
const theory = (correct: boolean): ProgressAction => ({
  kind: "complete-step", topicId: "gas-method", stepId: "gas-second-value", now: time(8),
  check: { id: "t-abcdef1234", result: { questionId: "gas-second-value", revisitStepId: "gas-second-value",
    concept: "gas-second-value", correct, selfAssessed: false } },
});
const result = (topicId: string, index: number, correct: boolean): ProgressAction => ({
  kind: "answer", topicId, attemptId, now: time(5 + index), questionIds: ["q1", "q3"],
  result: { questionId: "q" + index, correct, concept: "Observation", revisitStepId: "q" + index, selfAssessed: false },
});

async function until(label: string, ready: () => boolean) {
  const end = Date.now() + 18000;
  while (!ready()) {
    if (Date.now() > end) throw new Error("Specialist sync timeout: " + label);
    await new Promise(resolve => setTimeout(resolve, 40));
  }
}

function device(db: Firestore, moduleId: ModuleId, uid: string, initial: string | null = null, account: Account = identity(uid)) {
  let notify: (user: Account) => void = () => {};
  const session = {
    currentUser: account,
    onIdTokenChanged(next: typeof notify) { notify = next; next(this.currentUser); return () => { notify = () => {}; }; },
    login(changed: Account) { this.currentUser = changed; notify(changed); },
  };
  let raw = initial;
  let state: SyncStatus = "local";
  let updates = 0;
  const connect = moduleConnector(session, db, moduleId);
  assert.ok(connect);
  const handle = connect(uid, {
    async updateItem(key, mutation) {
      assert.equal(key, moduleProgressKey(moduleId, uid));
      updates++;
      raw = mutation(raw);
      return raw;
    },
  }, value => assert.equal(value, raw), value => { state = value; });
  return {
    session, state: (): SyncStatus => state, updates: () => updates, stop: handle.stop, raw: () => raw,
    topic: (id: string) => decodeLearningProgress(raw).topics[id],
    save(action: ProgressAction) { raw = applyProgressAction(raw, action); handle.saved(); },
  };
}

// Exercise the real catalogue and the multi-transaction upload path. New
// lesson/step IDs must fit both the portable schema and the server rules.
function completeCatalogue(moduleId: ModuleId) {
  let raw: string | null = null;
  let second = 0;
  const save = (action: ProgressAction) => { raw = applyProgressAction(raw, action); };
  for (const lesson of [...courses[moduleId], undefined]) {
    const topicId = lesson?.id ?? moduleId + "-final";
    for (const item of lesson?.steps ?? []) {
      save({ kind: "complete-step", topicId, stepId: item.id, now: time(++second),
        check: item.check ? { id: "t-" + second, result: outcome(item, true) } : undefined });
    }
    const round = buildRound(moduleId, lesson);
    save({ kind: "start-assessment", now: time(++second), topicId, attemptId: round.id });
    for (const item of round.steps) {
      save({ kind: "answer", topicId, attemptId: round.id, now: time(++second),
        questionIds: round.steps.map(s => s.id), result: outcome(item, false) });
    }
  }
  return raw;
}

export async function testModuleSync(env: RulesTestEnvironment) {
  const database = (uid: string) => env.authenticatedContext(uid, claims(uid)).firestore() as unknown as Firestore;
  const first = database(owner);
  const second = database(owner);
  const originalFlag = process.env.EXPO_PUBLIC_GUIDED_MODULE_SYNC;
  const devices: ReturnType<typeof device>[] = [];
  const connect = (...args: Parameters<typeof device>) => {
    const client = device(...args);
    devices.push(client);
    return client;
  };
  try {
    delete process.env.EXPO_PUBLIC_GUIDED_MODULE_SYNC;
    const unused: LearningSession = { currentUser: identity(owner), onIdTokenChanged: () => assert.fail("Disabled sync must not connect") };
    assert.equal(moduleConnector(unused, first, "vgas"), undefined);
    process.env.EXPO_PUBLIC_GUIDED_MODULE_SYNC = "true";
    const local = JSON.stringify({ ...decodeLearningProgress(applyProgressAction(null, step("gas-sample-intro", 1))), draft: "device-only" });
    const phone = connect(first, "vgas", owner, local);
    const pc = connect(second, "vgas", owner);
    const drug = connect(first, "drug", owner);
    const another = connect(database(other), "vgas", other);
    const guest = connect(first, "vgas", owner, null, identity(owner, true));
    const wrong = connect(first, "vgas", owner, null, identity(other));
    await until("first import", () => pc.topic("gas-sample")?.completedStepIds.length === 1 && phone.state() === "synced");
    assert.ok(phone.raw()?.includes("device-only"));
    assert.ok(!pc.raw()?.includes("device-only"));
    assert.equal(drug.topic("gas-sample"), undefined);
    assert.equal(another.topic("gas-sample"), undefined);
    assert.equal(guest.updates(), 0);
    assert.equal(wrong.updates(), 0);

    // Reconnect after two devices answered the same question differently.
    // The local unfinished fork must retain its exercise variant and subset.
    phone.save(start("gas-sample"));
    await until("unfinished round", () => pc.topic("gas-sample")?.attempts.length === 1);
    await disableNetwork(second);
    await until("offline", () => pc.state() === "pending");
    phone.save(result("gas-sample", 1, true));
    phone.save(result("gas-sample", 3, true));
    phone.save(theory(true));
    pc.save(step("gas-first-value", 2));
    pc.save(result("gas-sample", 1, false));
    pc.save(theory(false));
    await until("phone commit", () => phone.state() === "synced");
    await enableNetwork(second);
    await until("offline fork recovered", () => [phone, pc].every(client =>
      client.state() === "synced" && client.topic("gas-sample").attempts.length === 2 &&
      client.topic("gas-method")?.attempts.length === 2));
    for (const client of [phone, pc]) {
      const topic = client.topic("gas-sample");
      assert.deepEqual([...topic.completedStepIds].sort(), ["gas-first-value", "gas-sample-intro"]);
      const [complete, unfinished] = topic.attempts;
      assert.ok(complete.completedAt);
      assert.equal(unfinished.completedAt, undefined);
      assert.match(unfinished.id, /^r2-m5-fork-/);
      assert.equal(unfinished.results[0].correct, false);
      const checks = client.topic("gas-method").attempts;
      assert.ok(checks.every(attempt => attempt.id.startsWith("t-") && attempt.completedAt));
      assert.deepEqual(checks.map(attempt => attempt.results[0].correct).sort(), [false, true]);
    }

    pc.session.login(null);
    pc.session.login(identity(other));
    pc.save(start("vgas-final"));
    drug.save(start("drug-final"));
    drug.save(result("drug-final", 1, true));
    await until("independent drug simulation", () => drug.state() === "synced");
    assert.equal(phone.topic("vgas-final"), undefined);
    assert.equal(phone.topic("drug-final"), undefined);
    assert.equal(another.topic("vgas-final"), undefined);
    pc.session.login(identity(owner));
    await until("owner signs back in", () => phone.topic("vgas-final")?.attempts.length === 1);
    const drugPC = connect(second, "drug", owner);
    await until("partially completed medication simulation", () => drugPC.topic("drug-final")?.attempts[0].results.length === 1);
    assert.equal(drugPC.topic("vgas-final"), undefined);

    const root = "flashmedic_users/" + owner + "/guidedModules/";
    const path = root + "vgas/evidence";
    const key = "t-gas-sample";
    const activity = doc(first, path, key);
    const data = (await getDoc(activity)).data()!;
    const test = doc(first, path, "a-gas-sample~" + attemptId);
    const done = (await getDoc(test)).data()!;
    assert.equal((await getDocs(collection(first, "flashmedic_users", owner, "guidedLearning"))).size, 0);
    await assertFails(setDoc(doc(first, root + "drug/evidence", key), data));
    await assertFails(setDoc(doc(first, root + "other/evidence", key), data));
    await assertFails(getDocs(collection(first, root + "other/evidence")));
    await assertFails(setDoc(test, { ...done, completedAt: null }));
    await assertFails(setDoc(activity, { ...data, completedStepIds: [] }));
    await assertFails(setDoc(activity, { ...data, draft: "extra" }));
    await assertFails(deleteDoc(activity));
    await env.withSecurityRulesDisabled(async context => {
      await setDoc(doc(context.firestore(), path, "t-drug-units"), { ...data, topicId: "drug-units" });
    });
    await until("foreign module quarantined", () => phone.state() === "partial");
    assert.equal(phone.topic("drug-units"), undefined);
    for (const actor of [
      env.unauthenticatedContext(), env.authenticatedContext(other, claims(other)),
      env.authenticatedContext(owner, { ...claims(owner), firebase: { sign_in_provider: "anonymous" } }),
      env.authenticatedContext(owner, claims(other)), env.authenticatedContext(owner, { ...claims(owner), synapse_email_verified: false }),
    ]) {
      const client = actor.firestore();
      await assertFails(getDocs(collection(client, path)));
      await assertFails(getDoc(doc(client, path, key)));
      await assertFails(setDoc(doc(client, path, key), data));
    }
    for (const moduleId of ["drug", "vgas"] as const) {
      const local = completeCatalogue(moduleId);
      const upload = connect(database(other), moduleId, other, local);
      const download = connect(database(other), moduleId, other);
      const finalId = moduleId + "-final";
      await until(moduleId + " full catalogue", () => upload.state() === "synced" &&
        download.state() === "synced" && !!download.topic(finalId)?.attempts.at(-1)?.completedAt);
      const original = decodeLearningProgress(local);
      assert.equal(decodeLearningProgress(download.raw()).lastTopicId, finalId);
      for (const [topicId, topic] of Object.entries(original.topics)) {
        assert.deepEqual(download.topic(topicId).attempts, topic.attempts);
        assert.deepEqual([...download.topic(topicId).completedStepIds].sort(), [...topic.completedStepIds].sort());
      }
    }
    console.log("Specialist module sync passed for gated rollout, offline forks, guest/account isolation, both simulations and immutable evidence.");
  } finally {
    for (const client of devices) client.stop();
    if (originalFlag === undefined) delete process.env.EXPO_PUBLIC_GUIDED_MODULE_SYNC;
    else process.env.EXPO_PUBLIC_GUIDED_MODULE_SYNC = originalFlag;
  }
}
