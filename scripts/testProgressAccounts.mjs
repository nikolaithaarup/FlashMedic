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
  stdin: {
    resolveDir: process.cwd(),
    sourcefile: "progress-account-fixture.ts",
    loader: "ts",
    contents: `
      import { initializeApp } from "firebase/app";
      import { connectAuthEmulator, getAuth, signInAnonymously, signInWithCustomToken, signOut } from "firebase/auth";
      import { collection, connectFirestoreEmulator, getDocsFromServer, getFirestore } from "firebase/firestore";
      import { appStorage } from "./src/storage/appStorage.web.ts";
      import { createProgressSync } from "./src/sync/progressService.ts";
      import { loadStoredProfile, saveStoredProfile } from "./src/services/userService.ts";
      import { createProgressBackup, readProgressBackup } from "./src/storage/progressTransfer.ts";
      const { projectId, authHost, firestoreAddress, firestorePort } = ${JSON.stringify(options)};
      const app = initializeApp({ apiKey: "emulator-demo-key", projectId });
      const auth = getAuth(app);
      connectAuthEmulator(auth, "http://" + authHost, { disableWarnings: true });
      const db = getFirestore(app);
      connectFirestoreEmulator(db, firestoreAddress, firestorePort);
      const sync = createProgressSync(auth, db, appStorage);
      const card = id => ({ id, subject: "EKG", question: "fixture", answer: "fixture", difficulty: "medium" });
      window.progressTest = {
        start: sync.start,
        seed: appStorage.setItems,
        raw: appStorage.getItem,
        view: sync.view,
        signIn: token => signInWithCustomToken(auth, token).then(result => result.user.uid),
        signInGuest: () => signInAnonymously(auth).then(result => result.user.isAnonymous),
        signOut: () => signOut(auth),
        syncNow: () => sync.synchronize(true),
        profile: () => loadStoredProfile(auth.currentUser),
        saveProfile: nickname => saveStoredProfile({ userId: auth.currentUser.uid, nickname, isAnonymous: false }),
        backup: async owner => createProgressBackup(owner, await sync.exportProgress(owner), await loadStoredProfile(auth.currentUser)),
        canReadBackup: (backup, owner) => {
          try { readProgressBackup(backup, owner); return true; } catch { return false; }
        },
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

const browser = await chromium.launch();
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
  await checkEmpty(a);
  assert.equal(await a.evaluate(() => window.progressTest.signInGuest()), true);
  await waitOwner(a, null);
  await attempt(a, null, "guest-card", true);
  await waitCard(tab, null, "guest-card", 1);
  await waitCard(guest, null, "old-guest", 2);

  await signIn(a, alice);
  await waitOwner(tab, alice);
  await flush(a);
  await waitCard(tab, alice, "legacy-queued", 1);
  assert.equal((await view(a)).progress.stats["shared-private-snapshot"], undefined);
  assert.equal((await view(a)).progress.stats["shared-private-baseline"], undefined);
  assert.equal(await a.evaluate(uid => window.progressTest.raw("flashmedic_sync_queue_v1:" + uid), alice), legacyQueue);
  assert.equal((await view(a)).progress.stats["guest-card"], undefined);
  await a.evaluate(() => window.progressTest.saveProfile("Alice private nickname"));
  const aliceBackup = await a.evaluate(uid => window.progressTest.backup(uid), alice);
  assert.equal(aliceBackup.owner, alice);
  assert.match(aliceBackup.values.flashmedic_profile, /Alice private nickname/);
  assert.doesNotMatch(aliceBackup.values.flashmedic_card_stats, /shared-private-snapshot|guest-card/);
  await signIn(device, alice);
  await waitCard(device, alice, "legacy-queued", 1);

  await primary.setOffline(true);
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

  await a.evaluate(() => window.progressTest.signOut());
  await Promise.all([waitOwner(a, null), waitOwner(tab, null)]);
  await waitCard(a, null, "guest-card", 1);
  assert.equal((await view(a)).progress.stats["offline-card"], undefined);
  assert.equal((await view(a)).sync.pendingCount, 0);
  assert.equal(await a.evaluate(() => window.progressTest.raw("flashmedic_card_stats")), sharedStats);

  await primary.setOffline(false);
  await signIn(a, bob);
  await waitOwner(tab, bob);
  await checkEmpty(a);
  assert.equal(await a.evaluate(() => window.progressTest.profile()), null);
  const acceptedBackup = await a.evaluate(({ backup, uid }) => window.progressTest.canReadBackup(backup, uid), {
    backup: aliceBackup, uid: bob,
  });
  assert.equal(acceptedBackup, false);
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

  console.log("Authenticated browser clients passed guest migration, account switching, logout, offline answers, tab concurrency, reconnection, and cross-device synchronization.");
} finally {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
}
