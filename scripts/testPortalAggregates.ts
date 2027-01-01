import { nextFlashMedicAccessStep } from "../src/server/portalAccess";
import assert from "node:assert/strict";
import { createHmac, randomBytes } from "node:crypto";
import { claimWindow, servePortalAggregates, serveReviewAggregates, type AggregateDenialCategory } from "../src/server/portalAggregates";
import type { Firestore } from "@google-cloud/firestore";
import type { UserRecord } from "firebase-admin/auth";
import { readPortalOverview } from "../src/server/adminStore";

async function testReadLimits() {
  const reads: string[] = [];
  let matches = 10_000;
  const query = (path: string) => {
    let bounded = false;
    const result = (data: object) => ({ get: async () => {
      reads.push(path);
      if (!bounded) throw Error("unbounded read");
      return { data: () => data };
    } });
    return {
      where() { return this; },
      limit(n: number) { bounded = n === 10_001; return this; },
      count() { return result({ count: matches }); },
      aggregate() { return result({ rows: matches, total: 0 }); },
    };
  };
  const db = { collection: query, collectionGroup: query } as unknown as Firestore;
  let pages = 0;
  const auth = { listUsers: async (limit?: number) => {
    assert.equal(limit, 1_000);
    return { users: [], pageToken: String(++pages) };
  } };
  const time = new Date("2027-01-03T23:15:00Z");
  const inaccessible = await readPortalOverview({
    listUsers: async () => ({ users: [{
      uid: "auth-only-fixture", email: "private-fixture@example.invalid", providerData: [],
      disabled: false, metadata: { creationTime: "2026-12-15T00:00:00Z", lastSignInTime: "2027-01-01T00:00:00Z" },
    } as unknown as UserRecord] }),
  }, new Proxy({} as Firestore, { get() { throw Error("Firestore used for Auth-only reporting"); } }), time);
  assert.equal(reads.length, 0); // No known-denied Firestore aggregate calls.
  assert.deepEqual(inaccessible.accounts, {
    registered: 1, likelyAnonymous: 0, unknown: 0, disabled: 0,
    newRegistered30d: 1, signedInRegistered30d: 1, partial: false,
  });
  assert.deepEqual(inaccessible.activity, { drug: null, vgas: null, ekg: null, cases: null, flashcards: null });
  assert.deepEqual(inaccessible.weeks, [{ weekKey: "2027-W01", participants: null, submissions: null }]);
  assert.equal(inaccessible.supportNew, null);
  assert.doesNotMatch(JSON.stringify(inaccessible), /private-fixture|auth-only-fixture/);
  const exact = await readPortalOverview(auth, db, time, true);
  assert.equal(pages, 10);
  assert.equal(exact.accounts?.partial, true);
  assert.deepEqual(exact.weeks, [{ weekKey: "2027-W01", participants: 10_000, submissions: 10_000 }]);
  assert.equal(exact.supportNew, 10_000);
  assert.deepEqual(exact.activity, { drug: 0, ekg: 0, vgas: 0, cases: 0, flashcards: 10_000 });
  assert.equal(reads.length, 9);
  matches = 10_001;
  const overflow = await readPortalOverview(auth, db, time, true);
  assert.equal(overflow.supportNew, null);
  assert.deepEqual(overflow.weeks, [{ weekKey: "2027-W01", participants: null, submissions: null }]);
  assert.ok(Object.values(overflow.activity).every(value => value === null));
  assert.equal(reads.length, 14); // No per-module queries for an oversized device group.
  matches = 0;
  const empty = await readPortalOverview(auth, db, time, true);
  assert.equal(empty.supportNew, 0);
  assert.equal(empty.activity.drug, null); // No device fields to sum.
}

export async function testPortalAggregates() {
  await testReadLimits();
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
  // Neither entry point may accept the other audience/project, even with a valid MAC.
  const review = { ...config, projectId: "demo-flashmedic", environment: "review" };
  const demo = () => new Request("https://flashmedic.invalid/api/portal-aggregates",
    request({ project: review.projectId, issuer: "urn:synapse:portal:review", environment: "review" }));
  assert.equal((await servePortalAggregates(demo(), review, provider)).status, 404);
  assert.equal((await serveReviewAggregates(request(), config, provider)).status, 404);
  assert.equal((await serveReviewAggregates(demo(), review, provider)).status, 404);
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
  const demoResponse = await serveReviewAggregates(demo(), review, () => ({
    ...provider(), projectId: review.projectId, claim: async () => true,
  }));
  if (process.env.NODE_ENV === "test") {
    assert.equal(demoResponse.status, 200);
    const raw = await demoResponse.text();
    assert.equal(demoResponse.headers.get("X-Product-Mac"), mac("response", raw));
    assert.equal(JSON.parse(raw).project, review.projectId);
    assert.equal(JSON.parse(raw).environment, "review");
    assert.equal(reads, 2);
  } else {
    assert.equal(demoResponse.status, 404);
    assert.equal(reads, 1);
  }
  while (Object.keys(recent).length < 8) recent = claimWindow(recent, randomBytes(32).toString("hex"), 0)!;
  assert.equal(claimWindow(recent, "9".repeat(64), 100), null);
  assert.equal(Object.keys(claimWindow(recent, "9".repeat(64), 61_000)!).length, 1);

  // The actual production protocol never discloses a reason to a caller.
  // Only an authenticated MAC can cause one coarse operator log, without
  // any identifiers, request material or provider exception messages.
  const diagnostics: AggregateDenialCategory[] = [];
  const report = (category: AggregateDenialCategory) => diagnostics.push(category);
  const diagnosticProvider = () => ({ ...provider(), claim: async (_: string) => true });
  const denied = async (
    category: AggregateDenialCategory | null, input: Request,
    settings: Parameters<typeof servePortalAggregates>[1] = config,
    source: Parameters<typeof servePortalAggregates>[2] = diagnosticProvider,
  ) => {
    const before = diagnostics.length;
    const rejected = await servePortalAggregates(input, settings, source, report);
    assert.equal(rejected.status, 404);
    assert.equal(await rejected.text(), "");
    assert.equal(rejected.headers.get("Cache-Control"), "private, no-store");
    assert.equal(rejected.headers.get("X-Product-Mac"), null);
    assert.deepEqual(diagnostics.slice(before), category ? [category] : []);
  };
  const rawRequest = (body: string) => new Request("https://flashmedic.synapsestudio.dk/api/portal-aggregates", {
    method: "POST", body,
    headers: { "Content-Type": "application/json", "X-Portal-Mac": mac("request", body) },
  });
  const throwFixture = () => { throw Error("private diagnostic fixture"); };

  await denied(null, request({}, { "X-Portal-Mac": "invalid" }));
  await denied(null, request({}, { Origin: "https://portal.synapsestudio.dk", "X-Portal-Mac": "invalid" }));
  await denied(null, request(), { ...config, key: "invalid" });
  await denied(null, request(), { ...config, environment: "preview" });
  await denied("configuration", request(), { ...config, enabled: undefined });
  await denied("configuration", request(), { ...config, ownerUid: undefined });
  await denied("configuration", request(), { ...config, projectId: "other" });
  await denied("request_target", new Request("https://flashmedic.invalid/api/portal-aggregates", request()));
  await denied("request_headers", request({}, { Origin: "https://portal.synapsestudio.dk" }));
  await denied("request_headers", request({}, { Cookie: "private diagnostic fixture" }));
  await denied("request_headers", request({}, { "Content-Type": "application/json; charset=utf-8" }));
  await denied("request_payload", rawRequest("private diagnostic fixture"));
  await denied("request_contract", request({ role: "ADMIN" }));
  await denied("request_contract", request({ nonce: "private diagnostic fixture" }));
  await denied("owner_proof", request({ owner: mac("owner", "some-other-account") }));
  await denied("request_clock", request({ issued: Date.now() - 21_000 }));
  await denied("source_initialization", request(), config, throwFixture);
  await denied("source_project", request(), config, () => ({ ...diagnosticProvider(), projectId: "other" }));
  await denied("claim_denied", request(), config, () => ({ ...diagnosticProvider(), claim: async () => false }));
  await denied("claim_exception", request(), config, () => ({ ...diagnosticProvider(), claim: async () => throwFixture() }));
  await denied("owner_inactive", request(), config, () => ({ ...diagnosticProvider(), isOwnerActive: async () => false }));
  await denied("owner_exception", request(), config, () => ({ ...diagnosticProvider(), isOwnerActive: async () => throwFixture() }));
  await denied("overview_exception", request(), config, () => ({ ...diagnosticProvider(), overview: async () => throwFixture() }));
  await denied("deadline", request(), config, () => ({
    ...diagnosticProvider(), claim: () => new Promise<boolean>(() => { /* Intentionally pending. */ }),
  }));
  await denied("internal", request(), config, () => ({
    ...diagnosticProvider(), get projectId() { return throwFixture(); },
  }));
  assert.doesNotMatch(JSON.stringify(diagnostics), /private diagnostic fixture|owner-fixture|private-fixture/);
  const beforeSuccess = diagnostics.length;
  assert.equal((await servePortalAggregates(request(), config, diagnosticProvider, report)).status, 200);
  assert.equal(diagnostics.length, beforeSuccess);
  const afterThrowingLogger = await servePortalAggregates(
    request({ role: "ADMIN" }), config, diagnosticProvider, throwFixture,
  );
  assert.equal(afterThrowingLogger.status, 404);
  assert.equal(await afterThrowingLogger.text(), "");
}
