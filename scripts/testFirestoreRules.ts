import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import path from "node:path";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from "@firebase/rules-unit-testing";
import {
  collection,
  collectionGroup,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  setDoc,
} from "firebase/firestore";
import { deviceCounters, sumDeviceCounters, type DeviceCounters } from "../src/features/stats/moduleCounters";

import { testGuidedProgressSync } from "./testGuidedProgressSync";
import { testModuleSync } from "./testModuleSync";

async function main() {
  const projectId = "demo-flashmedic";
  const testEnvironment = await initializeTestEnvironment({
    projectId,
    firestore: {
      rules: readFileSync(path.resolve("firestore.rules"), "utf8"),
      host: "127.0.0.1",
      port: 8087,
    },
  });

const event = {
  schemaVersion: 1,
  eventId: "attempt-device-12345678-event-1",
  type: "attempt",
  deviceId: "device-12345678",
  cardId: "card-1",
  subject: "EKG",
  topic: null,
  subtopic: null,
  occurredAt: "2026-11-05T12:00:00.000Z",
  known: true,
  mode: "normal",
  seen: null,
  correct: null,
  incorrect: null,
  lastSeen: null,
  mistakeAddedAt: null,
  mistakeLastReviewedAt: null,
  mistakeIncorrectCount: null,
  mistakeReviewStatus: null,
};

try {
  await testGuidedProgressSync(testEnvironment);
  await testModuleSync(testEnvironment);
  await testEnvironment.withSecurityRulesDisabled(async (context) => {
    const admin = context.firestore();
    await setDoc(doc(admin, "subjects/ekg/cards/card-1"), {
      question: "Educational card one",
    });
    await setDoc(doc(admin, "subjects/pharmacology/cards/card-2"), {
      question: "Educational card two",
    });
    await setDoc(doc(admin, "weekly_leaderboards/2026-W45/users/alice"), {
      uid: "alice",
      nickname: "Alice",
      totalPoints: 1000,
      rankKey: "999998999:alice",
    });
    await setDoc(doc(admin, "weekly_all_time/alice"), {
      uid: "alice",
      nickname: "Alice",
      totalPoints: 2000,
      rankKey: "999997999:alice",
    });
  });

  const alice = testEnvironment.authenticatedContext("alice", {
    synapse_email_verified: true,
    synapse_portal_user_id: "alice",
  }).firestore();
  const bob = testEnvironment.authenticatedContext("bob", {
    synapse_email_verified: true,
    synapse_portal_user_id: "bob",
  }).firestore();
  const anonymousUser = testEnvironment.authenticatedContext("anonymous-user", {
    firebase: { sign_in_provider: "anonymous" },
  }).firestore();
  const guest = testEnvironment.unauthenticatedContext().firestore();
  const eventRef = doc(alice, "flashmedic_users/alice/progressEvents", event.eventId);
  await testEnvironment.withSecurityRulesDisabled(async context => {
    await setDoc(doc(context.firestore(), "support_messages/synthetic-support"), { message: "Synthetic support fixture" });
    await setDoc(doc(context.firestore(), "support_internal/daily_limit"), { total: 1 });
  });
  for (const client of [alice, bob, anonymousUser, guest]) {
    for (const privatePath of ["support_messages/synthetic-support", "support_internal/daily_limit"]) {
      await assertFails(getDoc(doc(client, privatePath)));
      await assertFails(setDoc(doc(client, privatePath), { message: "Unauthorised write" }));
      await assertFails(deleteDoc(doc(client, privatePath)));
    }
    await assertFails(getDocs(collection(client, "support_messages")));
  }


  const deviceId = "device-0123456789abcdef";
  const devicePath = "flashmedic_users/alice/moduleDevices/" + deviceId;
  const zero = { correct: 0, total: 0 };
  const aggregate = { version: 1, deviceId, drug: { correct: 2, total: 3 }, ekg: zero, vgas: zero, cases: zero };
  await assertSucceeds(setDoc(doc(alice, devicePath), aggregate));
  await assertSucceeds(setDoc(doc(alice, devicePath), aggregate));
  await assertSucceeds(setDoc(doc(alice, devicePath), {...aggregate, drug: { correct: 3, total: 4 }}));
  await assertFails(setDoc(doc(alice, devicePath), aggregate));
  await assertFails(setDoc(doc(alice, devicePath), {...aggregate, drug: { correct: 5, total: 4 }}));
  await assertFails(setDoc(doc(alice, devicePath), {...aggregate, privateNote: "unexpected"}));
  await assertFails(setDoc(doc(bob, devicePath), aggregate));
  await assertFails(getDoc(doc(bob, devicePath)));
  await assertFails(getDocs(collection(bob, "flashmedic_users/alice/moduleDevices")));
  await assertFails(getDoc(doc(guest, devicePath)));
  await assertFails(setDoc(doc(anonymousUser, "flashmedic_users/anonymous-user/moduleDevices/" + deviceId), aggregate));
  await assertFails(deleteDoc(doc(alice, devicePath)));
  await assertSucceeds(getDoc(doc(alice, devicePath)));
  const secondDevice = testEnvironment.authenticatedContext("alice", {
    synapse_email_verified: true,
    synapse_portal_user_id: "alice",
  }).firestore();
  const secondId = "device-0123456789fedcba";
  await assertSucceeds(setDoc(
    doc(secondDevice, "flashmedic_users/alice/moduleDevices", secondId),
    deviceCounters(secondId, { drug: { correct: 1, total: 3 } }),
  ));
  const devices = await assertSucceeds(getDocs(collection(alice, "flashmedic_users/alice/moduleDevices")));
  assert.deepEqual(sumDeviceCounters(devices.docs.map(item => item.data() as DeviceCounters)), {
    drug: { correct: 4, total: 7 },
  });

  await assertSucceeds(setDoc(eventRef, event));
  await assertSucceeds(setDoc(eventRef, event));
  await assertSucceeds(getDoc(eventRef));
  await assertSucceeds(getDocs(collection(alice, "flashmedic_users/alice/progressEvents")));
  await assertFails(getDoc(doc(bob, "flashmedic_users/alice/progressEvents", event.eventId)));
  await assertFails(getDocs(collection(bob, "flashmedic_users/alice/progressEvents")));
  await assertFails(getDoc(doc(guest, "flashmedic_users/alice/progressEvents", event.eventId)));
  await assertFails(setDoc(
    doc(anonymousUser, "flashmedic_users/anonymous-user/progressEvents", event.eventId),
    event,
  ));
  await assertFails(setDoc(eventRef, { ...event, known: false }));
  await assertFails(setDoc(doc(alice, "flashmedic_users/alice/progressEvents/oversized-event"), {
    ...event,
    eventId: "oversized-event",
    subject: "x".repeat(201),
  }));
  await assertFails(setDoc(doc(alice, "flashmedic_users/alice/progressEvents/unknown-field"), {
    ...event,
    eventId: "unknown-field",
    privileged: true,
  }));
  await assertFails(setDoc(doc(alice, "flashmedic_users/alice/progressEvents/invalid-mode"), {
    ...event,
    eventId: "invalid-mode",
    mode: "admin",
  }));
  await assertFails(setDoc(doc(alice, "flashmedic_users/bob/progressEvents/forged-event"), {
    ...event,
    eventId: "forged-event",
  }));
  await assertFails(setDoc(doc(alice, "flashmedic_users/alice/progressEvents/reset-forged"), {
    ...event,
    eventId: "reset-forged",
    type: "reset",
    cardId: null,
    subject: null,
    known: null,
    mode: null,
    seen: 1,
  }));
  await assertFails(setDoc(doc(alice, "weekly_results/2026-W45/users/alice"), {
    uid: "alice",
    totalScore: 999999999,
  }));
  for (const client of [guest, anonymousUser, alice, bob]) {
    const paths = [
      "weekly_results/2026-W45/users/alice", "weekly_leaderboards/2026-W45/users/alice",
      "weekly_leaderboards/2026-W45/meta/state", "weekly_all_time/alice", "weekly_all_time_meta/state",
    ];
    for (const path of paths) {
      await assertFails(getDoc(doc(client, path)));
      await assertFails(getDocs(collection(client, path.slice(0, path.lastIndexOf("/")))));
    }
    await assertFails(getDocs(collectionGroup(client, "users")));
  }
  await assertFails(setDoc(doc(alice, "weekly_leaderboards/2026-W45/users/alice"), {
    uid: "alice",
    nickname: "Alice",
    totalPoints: 999999,
    rankKey: "000000000:alice",
  }));
  await assertFails(setDoc(doc(alice, "weekly_all_time/alice"), {
    uid: "alice",
    totalPoints: 999999,
  }));
  await assertFails(getDoc(doc(alice, "weekly_score_submissions/2026-W45_alice_mcq")));
  await assertFails(setDoc(doc(alice, "weekly_score_submissions/2026-W45_alice_mcq"), {
    score: 999999,
  }));
  await assertSucceeds(getDoc(doc(guest, "weekly_index/current")));
  await assertFails(getDoc(doc(guest, "weekly_score_packs/fixture")));
  await assertFails(getDoc(doc(alice, "weekly_score_packs/fixture")));
  await assertFails(setDoc(doc(alice, "weekly_score_packs/fixture"), { pack: "fake" }));
  await assertSucceeds(getDoc(doc(anonymousUser, "subjects/ekg/cards/card-1")));
  await assertSucceeds(getDoc(doc(anonymousUser, "cards/card-1")));
  const cardQuery = await getDocs(collectionGroup(anonymousUser, "cards"));
  if (cardQuery.size !== 2 || !cardQuery.docs.every((card) =>
    typeof card.data().question === "string" && card.data().question.startsWith("Educational card")
  )) {
    throw new Error("Existing collectionGroup('cards') query did not return expected educational content.");
  }
  console.log("Validated progress isolation, public leaderboard reads, private submissions, and blocked client writes.");
} finally {
  await testEnvironment.cleanup();
}
}

void main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
