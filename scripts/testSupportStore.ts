import assert from "node:assert/strict";
import { Firestore } from "@google-cloud/firestore";
import { saveSupportMessage, RECEIVED_LIMIT_PER_IP, RECEIVED_LIMIT_PER_DAY } from "../src/server/supportStore";
import type { SupportPayload } from "../src/features/contact/support";

async function main() {
  if (process.env.FIRESTORE_EMULATOR_HOST !== "127.0.0.1:8087" && process.env.FIRESTORE_EMULATOR_HOST !== "localhost:8087") throw new Error("Isolated Firestore emulator required");
  const db = new Firestore({ projectId: "demo-flashmedic" });
  const payload: SupportPayload = { category: "content", email: "tester@example.invalid", message: "Syntetisk supportbesked", requestId: "support-test-request-00001", appVersion: "2.2.0", platform: "web" };
  const now = new Date("2026-12-16T10:00:00.000Z");
  try {
    const results = await Promise.all([saveSupportMessage(db, payload, "192.0.2.1", now), saveSupportMessage(db, payload, "192.0.2.1", now)]);
    assert.ok(results.every(item => item.status === "received"));
    assert.equal(results.filter(item => item.status === "received" && item.created).length, 1);
    const result = results[0]; assert.equal(result.status, "received"); if (result.status !== "received") throw new Error("no receipt");
    const data = (await db.doc(`support_messages/${result.reference}`).get()).data();
    assert.equal(data?.message, payload.message); assert.equal(data?.status, "new"); assert.equal(data?.email, payload.email); assert.equal(data?.requestId, undefined); assert.equal(data?.ip, undefined);
    assert.equal((await saveSupportMessage(db, { ...payload, message: "different" }, "192.0.2.1", now)).status, "conflict");
    for (let i = 1; i < RECEIVED_LIMIT_PER_IP; i++) assert.equal((await saveSupportMessage(db, { ...payload, requestId: `support-test-request-extra-${i}` }, "192.0.2.1", now)).status, "received");
    assert.equal((await saveSupportMessage(db, { ...payload, requestId: "support-test-rate-limited" }, "192.0.2.1", now)).status, "rate_limit");
    assert.equal((await saveSupportMessage(db, payload, "192.0.2.1", now)).status, "received");
    await db.doc("support_internal/daily_limit").set({ day: "2026-12-16", total: RECEIVED_LIMIT_PER_DAY, ips: {} });
    assert.equal((await saveSupportMessage(db, { ...payload, requestId: "support-test-global-limit" }, "192.0.2.2", now)).status, "rate_limit");
    assert.equal((await saveSupportMessage(db, { ...payload, requestId: "support-test-new-day", email: "" }, "192.0.2.1", new Date("2026-12-17T10:00:00Z"))).status, "received");
    const daily = (await db.doc("support_internal/daily_limit").get()).data(); assert.equal(daily?.total, 1); assert.equal(Object.keys(daily?.ips ?? {}).length, 1);
    assert.ok(!JSON.stringify(daily).includes("192.0.2.1"));
    console.log("Support inbox emulator: atomic concurrent retry, conflicts, private data, quotas, duplicate receipt and day rollover passed.");
  } finally { await db.terminate(); }
}
void main().catch(error => { console.error(error); process.exitCode = 1; });
