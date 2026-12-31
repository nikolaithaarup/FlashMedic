import { Buffer } from "node:buffer";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { build } from "esbuild";
import { chromium } from "playwright";

const projectId = "demo-flashmedic";
const authHost = process.env.FIREBASE_AUTH_EMULATOR_HOST;
const firestoreHost = process.env.FIRESTORE_EMULATOR_HOST;
assert.match(authHost ?? "", /^(?:127\.0\.0\.1|localhost):\d+$/);
assert.match(firestoreHost ?? "", /^(?:127\.0\.0\.1|localhost):\d+$/);
const [firestoreAddress, firestorePort] = firestoreHost.split(":");
const options = { projectId, authHost, firestoreAddress, firestorePort: Number(firestorePort) };
const suffix = Date.now().toString(36);
const alice = "progress-alice-" + suffix;
const bob = "progress-bob-" + suffix;

function customToken(uid) {
  const part = value => Buffer.from(JSON.stringify(value)).toString("base64url");
  return [
    part({ alg: "none", typ: "JWT" }),
    part({
      uid,
      aud: "https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit",
      claims: { synapse_email_verified: true, synapse_portal_user_id: uid },
    }),
    "",
  ].join(".");
}

const bundle = await build({
  bundle: true,
  format: "iife",
  platform: "browser",
  resolveExtensions: [".web.ts", ".web.tsx", ".ts", ".tsx", ".mjs", ".js", ".json"],
  write: false,
  plugins: [{
    name: "emulator-only",
    setup(builder) {
      builder.onResolve({ filter: /\/firebase\/firebase$/ }, () => ({ path: "fixture", namespace: "demo" }));
      builder.onLoad({ filter: /.*/, namespace: "demo" }, () => ({
        resolveDir: process.cwd(), contents: `
          import { initializeApp } from "firebase/app";
          import { connectAuthEmulator, getAuth } from "firebase/auth";
          import { connectFirestoreEmulator, getFirestore } from "firebase/firestore";
          const { projectId, authHost, firestoreAddress, firestorePort } = ${JSON.stringify(options)};
          const app = initializeApp({ apiKey: "emulator-demo-key", projectId });
          export const auth = getAuth(app);
          connectAuthEmulator(auth, "http://" + authHost, { disableWarnings: true });
          export const db = getFirestore(app);
          connectFirestoreEmulator(db, firestoreAddress, firestorePort);
        `,
      }));
    },
  }],
  stdin: {
    resolveDir: process.cwd(),
    sourcefile: "progress-account-fixture.ts",
    loader: "ts",
    contents: `
      import { signInAnonymously, signInWithCustomToken, signOut } from "firebase/auth";
      import { collection, getDocsFromServer } from "firebase/firestore";
      import { auth, db } from "./src/firebase/firebase";
      import { appStorage } from "./src/storage/appStorage.web.ts";
      import { createProgressSync } from "./src/sync/progressService.ts";
      import { loadStoredProfile, saveStoredProfile } from "./src/services/userService.ts";
      import { createProgressBackup, restoreProgressBackup } from "./src/storage/progressTransfer.ts";
      import { recordModuleResult, loadSyncedModuleProgress } from "./src/features/stats/moduleProgress.ts";
      import { saveCompletion, finishCase } from "./src/features/patientCases/caseProgress.ts";
      import { clearMatchingCheckpoint } from "./src/features/patientCases/caseCheckpoint.ts";
      import { claimWeeklyAttempt } from "./src/features/weekly/weeklyLockModel.ts";
      const identity = user => ({ uid: user?.uid ?? "local-guest", guest: !user || user.isAnonymous });
      const sync = createProgressSync(auth, db, appStorage);
      const card = id => ({ id, subject: "EKG", question: "fixture", answer: "fixture", difficulty: "medium" });
      window.progressTest = {
        start: sync.start,
        seed: appStorage.setItems,
        backup() {
          const user = auth.currentUser;
          return createProgressBackup(identity(user), () => auth.currentUser === user);
        },
        restore(file, interrupt) {
          const user = auth.currentUser;
          let checks = 0;
          return restoreProgressBackup(file, identity(user), () => auth.currentUser === user && (!interrupt || ++checks < 3));
        },
        result: (correct, total) => recordModuleResult(auth.currentUser.uid, "drug", correct, total),
        totals: () => loadSyncedModuleProgress(auth.currentUser.uid),
        finishCase: (caseId,attemptId,answers=[true,false]) => saveCompletion(appStorage,auth.currentUser.uid,
          {id:caseId,edition:"2026-11",steps:[{id:"survey"},{id:"reassess"}]},answers,attemptId),
        resumeCase: async (uid, loseAck=false) => {
          const key="flashmedic:case-checkpoint:v1:"+uid;
          const cp=JSON.parse(await appStorage.getItem(key));
          const store={updateItem:async (key,update)=>{
            const saved=await appStorage.updateItem(key,update);
            if(loseAck)throw Error("commit acknowledgement lost");
            return saved;
          }};
          return finishCase(store,uid,{id:cp.caseId,edition:cp.edition,steps:[{id:"survey"},{id:"reassess"},{id:"handover"}]},
            [true,false,true],cp.attemptId,()=>auth.currentUser?.uid===uid,async id=>{
              await appStorage.updateItem(key,raw=>clearMatchingCheckpoint(raw,id));
            });
        },
        claim: key => claimWeeklyAttempt(appStorage, key, () => true),
        raw: appStorage.getItem,
        view: sync.view,
        signIn: token => signInWithCustomToken(auth, token).then(result => result.user.uid),
        signInGuest: () => signInAnonymously(auth).then(result => result.user.isAnonymous),
        signOut: () => signOut(auth),
        syncNow: () => sync.synchronize(true),
        profile: () => loadStoredProfile(auth.currentUser),
        saveProfile: nickname => saveStoredProfile({ userId: auth.currentUser.uid, nickname, isAnonymous: false }),
        attempt: (owner, id, known) => sync.recordAttempt(owner, card(id), known, "normal"),
        snapshot: owner => getDocsFromServer(collection(db, "flashmedic_users", owner, "progressEvents"))
          .then(result => result.size, error => error.code),
      };
    `,
  },
});

const server = createServer((request, response) => {
  if (request.url === "/fixture.js") {
    response.writeHead(200, { "content-type": "text/javascript" });
    response.end(bundle.outputFiles[0].contents);
    return;
  }
  response.writeHead(200, {
    "content-type": "text/html",
    "content-security-policy": `default-src 'none'; script-src 'self'; connect-src http://${authHost} http://${firestoreHost}`,
  });
  response.end('<!doctype html><meta charset="utf-8"><script src="/fixture.js"></script>');
});

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH });
const open = async (context, seed) => {
  const page = await context.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}`);
  await page.waitForFunction(() => Boolean(window.progressTest));
  if (seed) await page.evaluate(entries => window.progressTest.seed(entries), seed);
  await page.evaluate(() => window.progressTest.start());
  return page;
};
const view = page => page.evaluate(() => window.progressTest.view());
const waitOwner = (page, owner) => page.waitForFunction(uid => {
  const value = window.progressTest.view();
  return value.owner === uid && value.ready;
}, owner);
const waitCard = (page, owner, card, seen) => page.waitForFunction(({ owner, card, seen }) => {
  const value = window.progressTest.view();
  return value.owner === owner && value.progress.stats[card]?.seen === seen;
}, { owner, card, seen });
const signIn = async (page, owner) => {
  assert.equal(await page.evaluate(token => window.progressTest.signIn(token), customToken(owner)), owner);
  await waitOwner(page, owner);
};
const attempt = (page, owner, card, known = false) => page.evaluate(({ owner, card, known }) =>
  window.progressTest.attempt(owner, card, known), { owner, card, known });
const flush = page => page.evaluate(() => window.progressTest.syncNow());
const checkEmpty = async page => {
  const value = await view(page);
  assert.deepEqual(value.progress, { stats: {}, mistakes: [] });
  assert.equal(value.sync.pendingCount, 0);
};

try {
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const primary = await browser.newContext();
  const secondDevice = await browser.newContext();
  const guestDevice = await browser.newContext();
  const oldAttempt = {
    schemaVersion: 1, eventId: "attempt-old-saved-progress", type: "attempt",
    deviceId: "old-device-abcdef", occurredAt: "2026-01-01T10:00:00.000Z",
    cardId: "legacy-queued", subject: "EKG", topic: null, subtopic: null,
    known: false, mode: "normal", seen: null, correct: null, incorrect: null,
    lastSeen: null, mistakeAddedAt: null, mistakeLastReviewedAt: null,
    mistakeIncorrectCount: null, mistakeReviewStatus: null,
  };
  const sharedStats = JSON.stringify({ "shared-private-snapshot": { seen: 1, correct: 0, incorrect: 1, lastSeen: null } });
  const unverifiedBaseline = {
    ...oldAttempt, eventId: "baseline-from-shared-projection", type: "baseline", cardId: "shared-private-baseline",
    known: null, mode: null, seen: 3, correct: 2, incorrect: 1,
  };
  const legacyQueue = JSON.stringify([oldAttempt, unverifiedBaseline]);
  const a = await open(primary, [
    ["flashmedic_card_stats", sharedStats],
    ["flashmedic_sync_linked_uid_v1", alice],
    ["flashmedic_profile", JSON.stringify({ userId: alice, isAnonymous: false, nickname: "Fixture" })],
    ["flashmedic_sync_queue_v1:" + alice, legacyQueue],
  ]);
  const tab = await open(primary);
  const device = await open(secondDevice);
  const guest = await open(guestDevice, [
    ["flashmedic_card_stats", JSON.stringify({ "old-guest": { seen: 2, correct: 1, incorrect: 1, lastSeen: null } })],
    ["flashmedic_profile", JSON.stringify({ userId: null, isAnonymous: true, nickname: "Guest" })],
  ]);

  await waitOwner(a, null);
  assert.equal(await a.evaluate(() => window.progressTest.profile()), null, "A marker alone cannot authorize an account");
  await checkEmpty(a);
  assert.equal(await a.evaluate(() => window.progressTest.signInGuest()), true);
  await waitOwner(a, null);
  await attempt(a, null, "guest-card", true);
  await waitCard(tab, null, "guest-card", 1);
  await waitCard(guest, null, "old-guest", 2);

  const guestBackup = await a.evaluate(() => window.progressTest.backup());
  assert.equal(guestBackup.owner.guest, true);
  assert.doesNotMatch(JSON.stringify(guestBackup), /shared-private|legacy-queued/);
  await assert.rejects(guest.evaluate(file => window.progressTest.restore(file), guestBackup));

  await signIn(a, alice);
  await waitOwner(tab, alice);
  await assert.rejects(a.evaluate(file => window.progressTest.restore(file), guestBackup));
  await flush(a);
  await waitCard(tab, alice, "legacy-queued", 1);
  assert.equal((await view(a)).progress.stats["shared-private-snapshot"], undefined);
  assert.equal((await view(a)).progress.stats["shared-private-baseline"], undefined);
  assert.equal(await a.evaluate(uid => window.progressTest.raw("flashmedic_sync_queue_v1:" + uid), alice), legacyQueue);
  assert.equal((await view(a)).progress.stats["guest-card"], undefined);
  const finish = (page,id,attempt) => page.evaluate(([caseId,attemptId]) =>
    window.progressTest.finishCase(caseId,attemptId), [id,attempt]);
  const outcomes=await Promise.all([
    finish(a,"trauma-01","run-first"), finish(tab,"peds-01","run-second"), finish(tab,"trauma-01","run-first")
  ]);
  assert.equal(outcomes.filter(result=>result.inserted).length,2);
  const twoCases=JSON.parse(await tab.evaluate(uid=>window.progressTest.raw("flashmedic:patientcases:v1:"+uid),alice));
  assert.equal(twoCases["trauma-01"].attempts,1);
  assert.deepEqual(twoCases["peds-01"].missedStepIds,["reassess"]);
  await a.evaluate(() => window.progressTest.saveProfile("Alice private nickname"));
  const at = "2026-12-30T12:00:00.000Z";
  const score = { correct: 1, total: 2 };
  const course = (topic, answer = false) => ({ version: 1, lastTopicId: topic, topics: { [topic]: {
    updatedAt: at, viewedStepIds: ["intro"], completedStepIds: ["intro"], bookmark: true,
    attempts: [{ id: "fixture-round", startedAt: at, completedAt: at, results: [{
      questionId: "intro", revisitStepId: "intro", concept: "test", correct: answer, selfAssessed: false,
    }] }],
  } } });
  const queued = uid => ({
    id: "2026-W53:" + uid + ":word", attemptId: "2026-W53:" + uid + ":word", uid,
    canonicalWeekKey: "2026-W53", resultKey: "2026-W53", game: "word", nickname: uid, score: 0,
    completedAt: at, status: "pending",
  });
  const weekly = "flashmedic_weekly_pending_results_v1";
  const lockKey = uid => "flashmedic:weekly-lock:v2:account:" + uid + ":weekly_lock_word_2026-W53";
  const keys = {
    theory: "flashmedic:theory-course:v1:" + alice,
    reading: "flashmedic:theory:v1:" + alice,
    bank: "flashmedic:question-bank:v1:" + alice,
    cases: "flashmedic:patientcases:v1:" + alice,
    checkpoint: "flashmedic:case-checkpoint:v1:" + alice,
    training: "flashmedic:training-checkpoint:v1:" + alice,
    drug: "flashmedic:guided-module:v1:drug:" + alice,
    gas: "flashmedic:guided-module:v1:vgas:" + alice,
    sounds: "flashmedic:guided-module:v1:auscultation:" + alice,
  };
  const trial = { first: score, best: score, latest: score, attempts: 1, attemptIds: ["run-a"], missedStepIds: ["abc"], completedAt: at };
  const checkpoint = { version: 1, attemptId: "run-b", caseId: "resp-01", edition: "2026-12", fingerprint: "a7", results: [true] };
  const seed = (page, values) => page.evaluate(rows => window.progressTest.seed(rows),
    Object.entries(values).map(([key, value]) => [key, JSON.stringify(value)]));
  const read = (page, key) => page.evaluate(async k => JSON.parse(await window.progressTest.raw(k)), key);
  await seed(a, {
    [weekly]: [queued(alice), queued(bob)], [lockKey(bob)]: 1, weekly_lock_mcq_2026_OLD: 1,
    [keys.theory]: course("skin-layers"), [keys.reading]: ["tissues"],
    [keys.bank]: { "ana-22": { attempts: 2, correct: 1, lastCorrect: false, streak: 0, due: 123 } },
    [keys.cases]: { "resp-01": trial }, [keys.checkpoint]: checkpoint,
    [keys.training]: { version: 1, mode: "normal", currentId: "card-a", historyIds: [], upcomingIds: [], showAnswer: false, savedAt: at },
    [keys.drug]: course("drug-1"), [keys.gas]: course("gas-1"), [keys.sounds]: course("aus-sounds"),
    ["flashmedic:patientcases:v1:" + bob]: { "bob-private": trial },
  });
  const claimed = await Promise.all([a, tab].map(page => page.evaluate(key => window.progressTest.claim(key), lockKey(alice))));
  assert.deepEqual(claimed.sort(), [false, true], "Only one tab can start the game");
  await a.evaluate(() => window.progressTest.result(2, 3));
  assert.deepEqual(await a.evaluate(() => window.progressTest.totals()), { scope: "cloud", progress: { drug: { correct: 2, total: 3 } } });
  const backup = await a.evaluate(() => window.progressTest.backup());
  assert.equal(backup.schemaVersion, 2);
  assert.equal(backup.owner.uid, alice);
  assert.ok(!JSON.stringify(backup).includes(bob));
  assert.doesNotMatch(JSON.stringify(backup), /shared-private|legacy-queued-private|guest-card|Alice private nickname|bob-private|OLD/);
  assert.deepEqual(JSON.parse(backup.values[weekly]), [queued(alice)]);
  assert.equal(backup.values[lockKey(alice)], "1");
  for (const key of Object.values(keys)) assert.ok(backup.values[key], "Missing " + key);
  await signIn(device, alice);
  await waitCard(device, alice, "legacy-queued", 1);
  await seed(device, {
    [keys.theory]: course("skin-layers", true), [keys.reading]: ["other"],
    [keys.cases]: { "resp-01": { ...trial, attemptIds: ["run-c"] } },
    [keys.checkpoint]: { ...checkpoint, results: [true, false] },
    [weekly]: [queued(bob)],
  });
  await device.evaluate(() => window.progressTest.result(1, 2));
  const restore = file => device.evaluate(data => window.progressTest.restore(data), file);
  await assert.rejects(restore({ ...backup, schemaVersion: 3 }));
  await assert.rejects(restore({ ...backup, unknown: true }));
  await assert.rejects(restore({ ...backup, owner: { ...backup.owner, uidOverride: bob } }));
  const withRaw = (key, raw) => ({ ...backup, values: { ...backup.values, [key]: raw } });
  const tampered = (key, mutate) => {
    const value = JSON.parse(backup.values[key]);
    mutate(value);
    return withRaw(key, JSON.stringify(value));
  };
  const progressKey = "flashmedic:progress:v2:account:" + alice;
  const countersKey = "flashmedic:module-archive:v1:" + alice;
  const bad = [
    withRaw(keys.cases, '{"__proto__":{"unsafe":true}}'),
    withRaw(keys.cases, '{"constructor":{"prototype":{"unsafe":true}}}'),
    withRaw(keys.theory, '{"version":1,"topics":{"toString":{}}}'),
    tampered(weekly, q => { q[0].attemptId = queued(bob).attemptId; }),
    tampered(weekly, q => { q[0].id = queued(bob).id; }),
    tampered(weekly, q => { q[0].unknown = true; }),
    tampered(weekly, q => { q[0].constructor = {}; }),
    tampered(weekly, q => { q[0].packVersion = "0".repeat(64); q[0].evidence = { game: "mcq", rounds: [] }; }),
    tampered(weekly, q => { q.push(q[0]); }),
    tampered(keys.cases, x => { x["resp-01"].first.unknown = true; }),
    tampered(keys.cases, x => { x["resp-01"].attemptIds.push("second"); }),
    tampered(keys.checkpoint, x => { x.profile = "foreign"; }),
    tampered(keys.training, x => { x.owner = bob; }),
    tampered(keys.bank, x => { x["ana-22"].notes = "private"; }),
    tampered(keys.theory, x => { x.topics["skin-layers"].attempts[0].results[0].text = "private"; }),
    tampered(keys.sounds, x => { x.topics["aus-sounds"].bookmarkAt = 123456789012345; }),
    tampered(progressKey, x => { x.local.stats = null; }),
    tampered(progressKey, x => { x.local.owner = bob; }),
    tampered(progressKey, x => { x.confirmed[0].extra = "private"; }),
    tampered(progressKey, x => { x.confirmed[0].cardId = "__proto__"; }),
    tampered(progressKey, x => { x.restoredIds = [bob]; }),
    tampered(countersKey, x => { x[0].drug.total = -1; }),
    tampered(countersKey, x => { x[0].drug.owner = bob; }),
  ];
  for (const [index, file] of bad.entries()) await assert.rejects(restore(file), "Malformed backup " + index);
  assert.equal(await device.evaluate(() => ({}).unsafe), undefined);
  assert.equal(await read(device, keys.bank), null, "Invalid import must leave the entire transaction untouched");
  await assert.rejects(restore({ ...backup, values: { ...backup.values, [lockKey(bob)]: "1" } }));
  await assert.rejects(restore({ ...backup, values: { ...backup.values, [weekly]: JSON.stringify([queued(bob)]) } }));
  await assert.rejects(restore({ ...backup, values: { ...backup.values, [keys.cases]: "[]" } }));
  await assert.rejects(device.evaluate(file => window.progressTest.restore(file, true), backup));
  assert.equal(await read(device, keys.bank), null, "Interrupted restore must roll back");
  await restore(backup);
  await restore(backup);
  assert.equal((await read(device, keys.theory)).topics["skin-layers"].attempts.length, 2, "Divergent answers must survive exactly once");
  assert.deepEqual(await read(device, keys.reading), ["other", "tissues"]);
  assert.equal((await read(device, keys.cases))["resp-01"].attempts, 2);
  assert.deepEqual((await read(device, keys.checkpoint)).results, [true, false]);
  assert.deepEqual(await read(device, weekly), [queued(bob), queued(alice)]);
  assert.deepEqual(await device.evaluate(() => window.progressTest.totals()), { scope: "cloud", progress: { drug: { correct: 3, total: 5 } } });
  await device.evaluate(() => window.progressTest.result(1, 1));
  assert.deepEqual(await device.evaluate(() => window.progressTest.totals()), { scope: "cloud", progress: { drug: { correct: 4, total: 6 } } });
  await flush(device);
  assert.equal(await device.evaluate(uid => window.progressTest.snapshot(uid), alice), 1);

  // A well-formed file can contain a stale or invented "confirmed" event.
  // Never publish it, and stop showing it on the next full server snapshot.
  await secondDevice.setOffline(true);
  await restore(tampered(progressKey, x => {
    x.confirmed.push({ ...oldAttempt, eventId: "attempt-not-on-the-server", cardId: "unverified-card" });
  }));
  await flush(device);
  await waitCard(device, alice, "unverified-card", 1);
  assert.equal((await view(device)).sync.status, "offline");
  await secondDevice.setOffline(false);
  await flush(device);
  assert.equal((await view(device)).progress.stats["unverified-card"], undefined);
  assert.equal(await device.evaluate(uid => window.progressTest.snapshot(uid), alice), 1);

  await primary.setOffline(true);
  assert.equal((await a.evaluate(() => window.progressTest.profile())).nickname, "Alice private nickname",
    "A genuine offline owner must retain access to their own profile");
  await Promise.all([
    a.evaluate(async uid => {
      await Promise.all(Array.from({ length: 10 }, () => window.progressTest.attempt(uid, "offline-card", true)));
    }, alice),
    tab.evaluate(async uid => {
      await Promise.all(Array.from({ length: 10 }, () => window.progressTest.attempt(uid, "offline-card", false)));
    }, alice),
  ]);
  await waitCard(a, alice, "offline-card", 20);
  await waitCard(tab, alice, "offline-card", 20);
  assert.equal((await view(a)).sync.pendingCount, 20);
  assert.equal((await view(device)).progress.stats["offline-card"], undefined);
  assert.equal((await view(tab)).progress.mistakes.find(item => item.cardId === "offline-card")?.incorrectCount, 10);

  const queuedBackup = await a.evaluate(() => window.progressTest.backup());
  await restore(queuedBackup);
  await restore(queuedBackup);
  await flush(device);
  await waitCard(device, alice, "offline-card", 20);
  assert.equal(await device.evaluate(uid => window.progressTest.snapshot(uid), alice), 21);
  await a.evaluate(() => window.progressTest.signOut());
  await Promise.all([waitOwner(a, null), waitOwner(tab, null)]);
  assert.equal(await a.evaluate(() => window.progressTest.profile()), null, "Sign-out cannot fall back to the last account");
  await waitCard(a, null, "guest-card", 1);
  assert.equal((await view(a)).progress.stats["offline-card"], undefined);
  assert.equal((await view(a)).sync.pendingCount, 0);
  assert.equal(await a.evaluate(() => window.progressTest.raw("flashmedic_card_stats")), sharedStats);

  await primary.setOffline(false);
  await signIn(a, bob);
  await waitOwner(tab, bob);
  await checkEmpty(a);
  await assert.rejects(a.evaluate(file => window.progressTest.restore(file), backup));
  assert.equal(await a.evaluate(() => window.progressTest.profile()), null);
  assert.equal(await a.evaluate(uid => window.progressTest.snapshot(uid), alice), "permission-denied");
  await attempt(a, alice, "stale-ui-answer");
  await checkEmpty(a);
  await attempt(a, bob, "bob-card");
  await flush(a);
  await waitCard(tab, bob, "bob-card", 1);
  assert.equal((await view(device)).progress.stats["bob-card"], undefined);

  await signIn(a, alice);
  await waitOwner(tab, alice);
  await waitCard(a, alice, "offline-card", 20);
  await flush(a);
  await waitCard(device, alice, "offline-card", 20);
  assert.equal((await view(device)).progress.stats["offline-card"].correct, 10);
  assert.equal((await view(device)).progress.stats["bob-card"], undefined);
  assert.equal((await view(device)).progress.stats["stale-ui-answer"], undefined);
  assert.equal((await view(a)).sync.pendingCount, 0);

  await primary.setOffline(true);
  await attempt(tab, alice, "reconnect-card");
  await waitCard(a, alice, "reconnect-card", 1);
  await primary.setOffline(false);
  await waitCard(device, alice, "reconnect-card", 1);
  await a.reload();
  await a.waitForFunction(() => Boolean(window.progressTest));
  await a.evaluate(() => window.progressTest.start());
  await waitCard(a, alice, "offline-card", 20);
  await waitCard(a, alice, "reconnect-card", 1);

  // Both devices hold the same restored checkpoint, while two tabs on
  // the primary share IndexedDB. Do not retry under a different owner.
  const resumeCase=(page,loseAck=false)=>page.evaluate(([owner,fail])=>window.progressTest.resumeCase(owner,fail),[alice,loseAck]);
  assert.equal((await read(a,keys.checkpoint)).attemptId,checkpoint.attemptId);
  assert.equal((await read(device,keys.checkpoint)).attemptId,checkpoint.attemptId);
  await primary.setOffline(true);
  await secondDevice.setOffline(true);
  await assert.rejects(resumeCase(a,true),/acknowledgement lost/);
  assert.deepEqual(await read(tab,keys.checkpoint),checkpoint);
  await signIn(guest,bob);
  await guest.evaluate(([k,cp])=>window.progressTest.seed([[k,JSON.stringify(cp)]]),[keys.checkpoint,checkpoint]);
  await assert.rejects(resumeCase(guest),/Inactive case owner/);
  assert.deepEqual(await read(guest,keys.checkpoint),checkpoint);
  assert.deepEqual((await guest.evaluate(()=>window.progressTest.totals())).progress,{});
  const [retry, independent]=await Promise.all([resumeCase(tab),resumeCase(device)]);
  assert.equal(retry.inserted,false);
  assert.equal(independent.inserted,true);
  assert.equal(await read(a,keys.checkpoint),null);
  assert.equal(await read(device,keys.checkpoint),null);
  const caseTotals=async page=>page.evaluate(async()=>{
    const result=await window.progressTest.totals();
    return [result.scope,result.progress.cases];
  });
  const expected={correct:2,total:3};
  assert.deepEqual(await caseTotals(a),["pending",expected]);
  assert.deepEqual(await caseTotals(device),["pending",expected]);
  await primary.setOffline(false);
  await secondDevice.setOffline(false);
  for(const totals of await Promise.all([caseTotals(a),caseTotals(tab),caseTotals(device)]))
    assert.deepEqual(totals,["cloud",expected]);
  const completedBackup=await a.evaluate(()=>window.progressTest.backup());
  await restore(completedBackup);
  await restore(completedBackup);
  assert.equal((await read(device,keys.cases))["resp-01"].receipts.length,1);
  assert.deepEqual(await caseTotals(device),["cloud",expected]);
  await finish(device,"resp-01","independent-case-run");
  assert.deepEqual(await caseTotals(device),["cloud",{correct:3,total:5}]);
  assert.deepEqual(await caseTotals(tab),["cloud",{correct:3,total:5}]);
  const stripReceipt = tamperedFile => {
    const data=JSON.parse(tamperedFile.values[keys.cases]);
    delete data["resp-01"].receipts;
    return {...tamperedFile,values:{...tamperedFile.values,[keys.cases]:JSON.stringify(data)}};
  };
  await assert.rejects(restore(stripReceipt(completedBackup)),/dobbelttælling/);
  const completedRows=await read(a,keys.cases);
  const oldRows=JSON.parse(stripReceipt(completedBackup).values[keys.cases]);
  await seed(a,{[keys.cases]:oldRows});
  await assert.rejects(a.evaluate(file=>window.progressTest.restore(file),completedBackup),/dobbelttælling/);
  assert.deepEqual(await read(a,keys.cases),oldRows);
  await seed(a,{[keys.cases]:completedRows});
  // A divergent same-ID result must not overwrite the remote attempt or
  // block an unrelated answer during reconciliation.
  await finish(a,"new-case","same-attempt");
  assert.deepEqual(await caseTotals(a),["cloud",{correct:4,total:7}]);
  await secondDevice.setOffline(true);
  await device.evaluate(()=>window.progressTest.finishCase("new-case","same-attempt",[true,true]));
  await finish(device,"other-case","separate-attempt");
  await secondDevice.setOffline(false);
  assert.equal((await caseTotals(device))[0],"pending");
  assert.deepEqual(await caseTotals(tab),["cloud",{correct:5,total:9}]);
  assert.equal((await caseTotals(device))[0],"pending");
  assert.deepEqual(await caseTotals(tab),["cloud",{correct:5,total:9}]);
  console.log("Mixed-version import refused in both directions. Conflicting scores isolated from independent attempts.");
  console.log("Case acknowledgement lost, offline retry in another tab, switched account, two restored devices and independent retake passed.");
  console.log("Owner-only multi-mode backups, repeated imports, device counters, malformed data and account changes passed.");
  console.log("Authenticated browser clients passed guest migration, account switching, logout, offline answers, tab concurrency, reconnection, and cross-device synchronization.");
} finally {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
}
