import { nextFlashMedicAccessStep } from "../src/server/portalAccess";
import assert from "node:assert/strict";
import { createHmac, randomBytes } from "node:crypto";
import { claimWindow, servePortalAggregates } from "../src/server/portalAggregates";

export async function testPortalAggregates() {
  const owner = { verifiedOwnerUid: "operator", platformOperator: true };
  const hold = { uid: "u", confirmed: true, expectedRevision: "r1", action: "hold-flashmedic" } as const;
  const target = { uid: "u", project: "flashmedic-edf96", verifiedOtpPortalUid: "u", emailVerified: true,
    disabled: true, refreshRevoked: true, outstandingIdTokensRejected: true, revision: "r1" };
  assert.equal(nextFlashMedicAccessStep(owner, { ...target, verifiedOtpPortalUid: null }, hold), "unlinked");
  assert.equal(nextFlashMedicAccessStep(owner, { ...target, revision: "r2" }, hold), "conflict");
  assert.equal(nextFlashMedicAccessStep(owner, { ...target, disabled: false }, hold), "disable-product-account");
  assert.equal(nextFlashMedicAccessStep(owner, { ...target, refreshRevoked: false }, hold), "revoke-refresh-tokens");
  assert.equal(nextFlashMedicAccessStep(owner, { ...target, outstandingIdTokensRejected: false }, hold), "await-token-invalidation");
  assert.equal(nextFlashMedicAccessStep(owner, target, hold), "confirmed");
  const key = randomBytes(32);
  const mac = (purpose: string, text: string) =>
    createHmac("sha256", key).update(purpose + "\n" + text).digest("hex");
  const config = {
    enabled: "enabled", key: key.toString("hex"), ownerUid: "owner-fixture",
    environment: "production", projectId: "flashmedic-edf96",
  };
  const nonce = randomBytes(24).toString("hex");
  const request = (change = {}, extra = {}) => {
    const text = JSON.stringify({
      v: 1, project: config.projectId, issuer: "https://portal.synapsestudio.dk",
      audience: "flashmedic:aggregates:v1", role: "PLATFORM_OPERATOR", environment: config.environment,
      owner: mac("owner", config.ownerUid), scope: "overview.read", nonce, issued: Date.now(), days: 7, ...change,
    });
    return new Request("https://flashmedic.synapsestudio.dk/api/portal-aggregates", {
      method: "POST", body: text,
      headers: { "Content-Type": "application/json", "X-Portal-Mac": mac("request", text), ...extra },
    });
  };
  let reads = 0;
  let recent = {};
  const provider = () => ({
    projectId: config.projectId,
    isOwnerActive: async (uid: string) => uid === config.ownerUid,
    claim: async (hash: string) => {
      const window = claimWindow(recent, hash, 0);
      if (window) recent = window;
      return !!window;
    },
    overview: async () => {
      reads++;
      return {
        generatedAt: new Date().toISOString(), supportNew: 0, email: "private-fixture",
        accounts: { registered: 501, disabled: 4, unknown: 2, likelyAnonymous: 5, partial: true,
          newRegistered30d: 2, signedInRegistered30d: 0, private: "private-fixture" },
        activity: { drug: 0, cases: null, ekg: 12, vgas: 7, flashcards: 5, answer: "private-fixture" },
        weeks: [{ weekKey: "2027-W01", participants: 2, submissions: 3 }],
      };
    },
  });
  const run = (input: Request) => servePortalAggregates(input, config, provider);
  for (const violation of [
    { issuer: "other" }, { environment: "preview" }, { audience: "other" }, { project: "other" },
    { role: "ADMIN" }, { scope: "users" }, { issued: Date.now() - 21_000 }, { question: "private" },
    { owner: mac("owner", "some-other-account") }, { days: 8 }, { extra: "x".repeat(1_100) },
  ]) assert.equal((await run(request(violation))).status, 404);
  assert.equal((await run(request({}, { Origin: "https://portal.synapsestudio.dk" }))).status, 404);
  assert.equal((await run(request({}, { "X-Portal-Mac": "invalid" }))).status, 404);
  assert.equal((await servePortalAggregates(request(), { ...config, enabled: undefined }, provider)).status, 404);
  assert.equal((await servePortalAggregates(request(), config, () => ({ ...provider(), projectId: "other" }))).status, 404);
  assert.equal((await servePortalAggregates(request({ nonce: "a".repeat(48) }), config,
    () => ({ ...provider(), isOwnerActive: async () => false }))).status, 404);
  assert.equal(reads, 0);
  const response = await run(request());
  assert.equal(response.status, 200);
  assert.match(response.headers.get("Cache-Control")!, /no-store/);
  const body = await response.text();
  assert.equal(response.headers.get("X-Product-Mac"), mac("response", body));
  assert.doesNotMatch(body, /private-fixture|owner-fixture|answer|weekKey/);
  assert.equal(JSON.parse(body).counts.drug, 0);
  assert.equal(JSON.parse(body).counts.cases, null);
  assert.equal(JSON.parse(body).partialAccounts, true);
  assert.equal((await run(request())).status, 404);
  assert.equal(reads, 1);
  while (Object.keys(recent).length < 8) recent = claimWindow(recent, randomBytes(32).toString("hex"), 0)!;
  assert.equal(claimWindow(recent, "9".repeat(64), 100), null);
  assert.equal(Object.keys(claimWindow(recent, "9".repeat(64), 61_000)!).length, 1);
}
