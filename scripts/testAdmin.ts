import assert from "node:assert/strict";
import type { Firestore } from "@google-cloud/firestore";
import type { Auth, DecodedIdToken, UserRecord } from "firebase-admin/auth";
import { createAdminHandler } from "../api/admin";
import { readAdminHistory, readAdminOverview, readAdminUsers } from "../src/server/adminStore";

const email = "owner@example.invalid";
const uid = "synthetic-owner";
const endpoint = "https://flashmedic.example/api/admin";
const now = new Date("2027-01-05T12:00:00Z");
const base = {
  uid, email, email_verified: true,
  firebase: { sign_in_provider: "custom" },
  synapse_email_verified: true, synapse_portal_user_id: uid,
};
function record(fields: Partial<UserRecord> = {}): UserRecord {
  return {
    uid: "synthetic-guest", providerData: [], disabled: false, emailVerified: false,
    metadata: { creationTime: "2026-03-16T12:00:00Z", lastSignInTime: "2027-01-04T11:00:00Z" },
    ...fields,
  } as UserRecord;
}
const registered = record({
  uid, email, displayName: "Søren", emailVerified: true, passwordHash: "SECRET_HASH",
  customClaims: { internal: "SECRET_CLAIM" },
});
const records = [
  registered, record(), record({ customClaims: { anotherApp: true } }),
  record({ uid: "synthetic-phone", phoneNumber: "+4500000000", disabled: true }),
  ...Array.from({ length: 7 }, (_, i) => record({
    uid: "synthetic-user-" + i, email: "student" + i + "@example.invalid",
    metadata: { creationTime: "2026-12-2" + i + "T10:00:00Z", lastSignInTime: "invalid" } as UserRecord["metadata"],
  })),
];

function req(body: unknown, headers: HeadersInit = {}) {
  return new Request(endpoint, { method: "POST", headers: {
    "Content-Type": "application/json", Authorization: "Bearer mock", Origin: new URL(endpoint).origin, ...headers,
  }, body: JSON.stringify(body) });
}

// All calls use fixtures. A forbidden request must never reach listUsers or Firestore.
async function main() {
  let config: { uid?: string; email?: string } = { uid };
  let token: Record<string, unknown> = base;
  let current = registered;
  let revoked = false;
  let authProblem: Error | undefined;
  let disabledDirectory = false;
  let calls = 0;
  let checks = 0;
  let lookups = 0;
  const auth: Pick<Auth, "verifyIdToken" | "listUsers" | "getUser"> = {
    async verifyIdToken(value, checkRevoked) {
      checks++;
      assert.equal(value, "mock");
      assert.equal(checkRevoked, true);
      if (revoked) throw new Error("SECRET_AUTH_FAILURE");
      if (authProblem) throw authProblem;
      return token as DecodedIdToken;
    },
    async getUser(id) {
      assert.equal(id, uid);
      lookups++;
      return current;
    },
    async listUsers(limit, pageToken) {
      calls++;
      if (disabledDirectory) throw new Error("SECRET_DIRECTORY_FAILURE");
      assert.equal(limit, 1000);
      if (pageToken === "next") return { users: records.slice(4) };
      return { users: records.slice(0, 4), pageToken: "next" };
    },
  };
  const failedQuery = {
    where() { return this; },
    count() { return this; },
    aggregate() { return this; },
    async get() { throw new Error("SECRET_DATABASE_FAILURE"); },
  };
  const db = { collection: () => failedQuery, collectionGroup: () => failedQuery } as unknown as Firestore;
  const handler = createAdminHandler(() => ({ auth, db }), () => config);
  const capability = { operation: "capability" };
  const users = { operation: "users" };
  const overview = { operation: "overview" };
  const run = async (request: Request, status: number) => {
    const response = await handler(request);
    assert.equal(response.status, status);
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.equal(response.headers.get("access-control-allow-origin"), null);
    const raw = await response.text();
    assert.doesNotMatch(raw, /synthetic-|SECRET_|\+4500000000|customClaims|passwordHash/);
    if (status !== 200) assert.doesNotMatch(raw, /@example.invalid|Søren|generatedAt/);
    return JSON.parse(raw);
  };
  await run(new Request(endpoint), 405);
  await run(req(users, { Origin: "https://cross.example.invalid" }), 403);
  await run(req(users, { "Sec-Fetch-Site": "cross-site" }), 403);
  await run(req(users, { Authorization: "" }), 401);
  await run(req(users, { "Content-Type": "text/plain" }), 415);
  await run(req({ operation: "users", query: "x".repeat(3000) }), 413);
  for (const invalid of [null, [], { ...users, page: 0 }, { ...users, page: 1.5 },
    { ...users, uid }, { ...users, query: "a".repeat(255) }, { ...users, query: 32 },
    { operation: "history", page: 0 }, { operation: "history", query: "private" },
    { ...capability, admin: true }, { operation: "delete" }]) {
    await run(req(invalid), 400);
  }
  config = {};
  await run(req(users), 403);
  config = { uid };
  assert.equal(checks, 0);
  assert.deepEqual(await run(req(capability), 200), { allowed: true });
  assert.equal(lookups, 0);
  for (const invalid of [
    { ...base, uid: "other", synapse_portal_user_id: "other", admin: true },
    { ...base, synapse_portal_user_id: "other" },
    { ...base, synapse_email_verified: false },
    { ...base, firebase: { sign_in_provider: "anonymous" } },
    { ...base, firebase: { sign_in_provider: "password" } },
    { ...base, firebase: undefined },
  ]) {
    token = invalid;
    await run(req(overview), 403);
    await run(req({ operation: "history" }), 403);
    await run(req(users), 403);
  }
  token = base;
  revoked = true;
  await run(req(users), 401);
  revoked = false;
  authProblem = Object.assign(new Error("SECRET_PROVIDER_FAILURE"), { code: "auth/insufficient-permission" });
  await run(req(capability), 503);
  assert.equal(calls, 0);
  authProblem = undefined;
  config = { uid: "different", email }; // UID always wins, even with a matching email.
  await run(req(users), 403);
  config = { email: "  OWNER@example.invalid  " };
  assert.deepEqual(await run(req(capability), 200), { allowed: true });
  assert.equal(lookups, 1);
  token = { ...base, email_verified: false };
  await run(req(users), 403);
  token = { ...base, email: "owner+alias@example.invalid" };
  await run(req(users), 403);
  token = base;
  for (const user of [
    record({ uid, email, disabled: true, emailVerified: true }),
    record({ uid, email, emailVerified: false }),
    record({ uid, email: "other@example.invalid", emailVerified: true }),
    record({ uid: "other", email, emailVerified: true }),
  ]) {
    current = user;
    await run(req(users), 403);
  }
  current = registered;
  assert.equal(calls, 0);
  const found = await run(req({ ...users, query: " SØReN " }), 200);
  assert.equal(found.total, 1);
  assert.equal(found.users[0].email, email);
  assert.equal(calls, 2);
  assert.equal(lookups, 6);
  config = { uid };
  const first = await run(req(users), 200);
  const last = await run(req({ ...users, page: 2 }), 200);
  assert.equal(first.pageSize, 6);
  assert.equal(first.users.length, 6);
  assert.equal(last.users.length, 3);
  assert.equal(first.users[0].email, "student6@example.invalid");
  assert.equal(last.users[0].email, "student0@example.invalid");
  assert.equal(first.users[0].lastSignInAt, null);
  const partial = await readAdminUsers({ listUsers: async () => ({ users: [registered], pageToken: "more" }) });
  assert.equal(partial.partial, true);
  assert.equal(partial.total, 10);
  const result = await readAdminOverview(auth, db, now);
  assert.deepEqual(result.accounts, {
    registered: 9, likelyAnonymous: 1, unknown: 1, disabled: 1, partial: false,
    signedInRegistered30d: 2, newRegistered30d: 7,
  });
  assert.ok(Object.values(result.activity).every(v => v === null));
  assert.equal(result.supportNew, null);
  assert.deepEqual(result.weeks.map(week => week.weekKey), ["2027-W01", "2026-W53", "2026-W52", "2026-W51"]);
  assert.ok(result.weeks.every(week => week.submissions === null && week.participants === null));
  assert.doesNotMatch(JSON.stringify(result), /@example.invalid|Søren/);
  // The competition changes at Monday midnight in Copenhagen, even on a UTC server.
  const history = (date: string, page = 1) => readAdminHistory(db, page, new Date(date));
  assert.equal((await history("2025-12-28T22:59:59Z")).total, 0);
  assert.equal((await history("2026-01-04T22:59:59Z")).total, 0);
  assert.equal((await history("2026-01-04T23:00:00Z")).weeks[0].weekKey, "2026-W01");
  assert.equal((await history("2026-12-27T23:00:00Z")).weeks[0].weekKey, "2026-W52");
  assert.equal((await history("2027-01-03T22:59:59Z")).total, 52);
  assert.equal((await history("2027-01-03T23:00:00Z")).weeks[0].weekKey, "2026-W53");
  const january = await history("2027-01-10T23:00:00Z");
  assert.equal(january.total, 54);
  assert.deepEqual(january.weeks.map(week => week.weekKey),
    ["2027-W01", "2026-W53", "2026-W52", "2026-W51", "2026-W50", "2026-W49"]);
  assert.ok(january.weeks.every(week => week.state === "unavailable" && week.participants === null && week.submissions === null));
  assert.equal((await history("2027-01-10T23:00:00Z", 9)).weeks.at(-1)?.weekKey, "2026-W01");
  assert.deepEqual((await history("2027-01-10T23:00:00Z", 10)).weeks, []);
  const later = "2027-02-21T23:00:00Z";
  assert.equal((await history(later)).weeks.at(-1)?.weekKey, "2027-W02");
  assert.deepEqual((await history(later, 2)).weeks.slice(0, 2).map(week => week.weekKey), ["2027-W01", "2026-W53"]);
  const future = await history("2028-01-02T23:00:00Z");
  assert.equal(future.total, 105);
  assert.equal(future.weeks[0].weekKey, "2027-W52");
  assert.equal((await history("2033-01-02T23:00:00Z")).weeks[0].weekKey, "2032-W53");
  // Missing module indexes can use a small projection, never a partial sum.
  let deviceCount = 2;
  const noIndex = {
    ...failedQuery,
    aggregate() { return { get: async () => { throw Object.assign(new Error(), { code: 9 }); } }; },
    select(...fields: string[]) {
      assert.deepEqual(fields.slice().sort(), ["cases.total", "drug.total", "ekg.total", "vgas.total"]);
      return {
        limit(size: number) {
          assert.equal(size, 201);
          return { get: async () => ({
            size: deviceCount, docs: Array.from({ length: deviceCount }, (_, i) => ({ get: () => i + 1 })),
          }) };
        },
      };
    },
  };
  const withoutIndexes = {
    collection: () => failedQuery, collectionGroup: (name: string) => name === "moduleDevices" ? noIndex : failedQuery,
  } as unknown as Firestore;
  assert.equal((await readAdminOverview(auth, withoutIndexes, now)).activity.vgas, 3);
  deviceCount = 201;
  assert.equal((await readAdminOverview(auth, withoutIndexes, now)).activity.vgas, null);
  disabledDirectory = true;
  await run(req(users), 503);
  assert.equal((await run(req(overview), 200)).accounts, null);
  console.log("Admin HTTP passed for verified owner UID and email, revocation, rejection, privacy, pagination and unavailable data.");
}
void main().catch(error => { console.error(error); process.exitCode = 1; });
