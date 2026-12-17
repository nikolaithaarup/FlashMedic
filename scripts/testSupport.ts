import assert from "node:assert/strict";
import { createSupportHandler, POST } from "../api/support";
import { parseSupportPayload, SUPPORT_BODY_LIMIT, type SupportStoreResult } from "../src/server/supportStore";
import type { SupportPayload } from "../src/features/contact/support";

const endpoint = "https://flashmedic.example/api/support";
const payload = { category: "idea", email: "tester@example.invalid", message: "  Syntetisk forslag.  ", requestId: "fixture-support-request-0001", appVersion: "2.2.0", platform: "web" };
const req = (body: unknown = payload, headers: HeadersInit = { "Content-Type": "application/json" }) => new Request(endpoint, { method: "POST", headers, body: JSON.stringify(body) });
async function main() {
  const saved: SupportPayload[] = [];
  let notifyCount = 0;
  let next: SupportStoreResult = { status: "received", reference: "1234567890abcdef12345678", created: true };
  const handler = createSupportHandler({ clientIp: () => "192.0.2.1", save: async (value, ip) => { assert.equal(ip, "192.0.2.1"); saved.push(value); return next; }, notify: async () => { notifyCount++; } });
  const received = await handler(req());
  assert.equal(received.status, 200);
  assert.deepEqual(await received.json(), { status: "received", reference: "1234567890abcdef12345678" });
  assert.equal(received.headers.get("cache-control"), "no-store");
  assert.equal(saved[0].message, "Syntetisk forslag.");
  assert.equal(notifyCount, 1);
  next = { status: "received", reference: "1234567890abcdef12345678", created: false };
  assert.equal((await handler(req())).status, 200);
  assert.equal(notifyCount, 1);
  next = { status: "rate_limit" }; assert.equal((await handler(req())).status, 429);
  next = { status: "conflict" }; assert.equal((await handler(req())).status, 409);
  const n = saved.length;
  for (const body of [null, [], { ...payload, category: "invalid" }, { ...payload, message: " " }, { ...payload, message: "x".repeat(4001) }, { ...payload, email: "x@" }, { ...payload, email: "x@y.dk\nBCC: z@example.com" }, { ...payload, requestId: "../../admin" }, { ...payload, platform: "other" }, { ...payload, to: "someone@example.com" }]) assert.equal((await handler(req(body))).status, 400);
  assert.ok(parseSupportPayload({ ...payload, email: "" }));
  assert.equal((await handler(req(payload, { "Content-Type": "text/plain" }))).status, 415);
  assert.equal((await handler(req(payload, { "Content-Type": "application/json", Origin: "https://another.example" }))).status, 403);
  assert.equal((await handler(req({ ...payload, message: "x".repeat(SUPPORT_BODY_LIMIT + 10) }))).status, 413);
  assert.equal(saved.length, n);
  const noStore = createSupportHandler({ clientIp: () => "192.0.2.1", save: async () => { throw new Error("Synthetic unavailable"); } });
  assert.equal((await noStore(req())).status, 503);
  const noIp = createSupportHandler({ clientIp: () => null, save: async () => { throw new Error("Must never call storage"); } });
  assert.equal((await noIp(req())).status, 503);
  const notifyFails = createSupportHandler({ clientIp: () => "192.0.2.1", save: async () => ({ status: "received", reference: "1234567890abcdef12345678", created: true }), notify: async () => { throw new Error("Synthetic notification failure"); } });
  assert.equal((await notifyFails(req())).status, 200);
  // The actual route fails closed when no production environment is present.
  if (process.env.VERCEL_ENV !== "production") assert.equal((await POST(req())).status, 503);
  console.log("Support HTTP: validation, same origin, bounded requests, receipt, retry, rate limit, storage failure, notification failure and preview hold passed.");
}
void main().catch(error => { console.error(error); process.exitCode = 1; });
