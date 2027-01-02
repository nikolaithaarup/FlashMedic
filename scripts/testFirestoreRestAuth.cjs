// Actual pinned Firestore REST SDK, fake HTTP transport only. No ADC, WIF,
// real token, external API or emulator/project access is allowed in this test.
const assert = require("node:assert/strict");
const http = require("node:http");
const { ExternalAccountClient, GoogleAuth } = require("google-auth-library");
const { createFirestoreRestAuth } = require("../src/server/firestoreRestAuth.ts");
const { claimPortalOverview } = require("../src/server/portalAggregates.ts");

const projectId = "demo-flashmedic";
const guardName = `projects/${projectId}/databases/(default)/documents/portalAggregateGuards/overview`;
const sentinel = "synthetic-fm-only";
const observations = [];
let loopbackOrigin;
let supplierCalls = 0;

// Replace only the HTTP dispatch boundary of the actual REST stub, before
// loading Firestore. Assert its production endpoint, then redirect exclusively
// to this disposable loopback HTTP server. Request headers/body stay intact.
const fetchPath = require.resolve("node-fetch", { paths: [require.resolve("google-gax")] });
const original = require(fetchPath);
const loopbackFetch = (url, options) => {
  const target = new URL(String(url));
  assert.equal(target.origin, "https://firestore.googleapis.com");
  return original(loopbackOrigin + target.pathname + target.search, options);
};
Object.assign(loopbackFetch, original, { default: loopbackFetch });
require.cache[fetchPath].exports = loopbackFetch;
const { Firestore } = require("@google-cloud/firestore");

const server = http.createServer((request, response) => {
  let body = "";
  request.on("data", chunk => { body += chunk; });
  request.on("end", () => {
    const rpc = new URL(request.url, loopbackOrigin).pathname.split(":").at(-1);
    const authorized = request.headers.authorization === "Bearer " + sentinel;
    observations.push({ rpc, authorized });
    response.setHeader("Content-Type", "application/json");
    if (!authorized) {
      response.writeHead(403);
      response.end(JSON.stringify({ error: { code: 403, status: "PERMISSION_DENIED", message: "Synthetic token required." } }));
      return;
    }
    const input = JSON.parse(body);
    if (rpc === "batchGet" && input.documents?.length === 1 && input.documents[0] === guardName) {
      response.end(JSON.stringify([{ missing: guardName, readTime: "2026-01-01T00:00:00.000000Z", transaction: "dGVzdA==" }]));
    } else if (rpc === "commit" && input.writes?.length === 1 && input.writes[0].update?.name === guardName) {
      response.end(JSON.stringify({ writeResults: [{ updateTime: "2026-01-01T00:00:00.000000Z" }], commitTime: "2026-01-01T00:00:00.000000Z" }));
    } else {
      response.writeHead(400);
      response.end(JSON.stringify({ error: { code: 400, status: "INVALID_ARGUMENT", message: "Unexpected synthetic RPC." } }));
    }
  });
});

async function main() {
  assert.ok(!process.env.FIRESTORE_EMULATOR_HOST, "Run this test outside the emulator.");
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  loopbackOrigin = "http://127.0.0.1:" + server.address().port;
  const client = ExternalAccountClient.fromJSON({
    type: "external_account",
    audience: "//iam.googleapis.com/projects/123/locations/global/workloadIdentityPools/demo/providers/demo",
    subject_token_type: "urn:ietf:params:oauth:token-type:jwt",
    token_url: "https://sts.googleapis.com/v1/token",
    service_account_impersonation_url: "https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/synthetic@fake.invalid:generateAccessToken",
    subject_token_supplier: { getSubjectToken: async () => { supplierCalls++; throw new Error("External network forbidden"); } },
  });
  assert.ok(client);
  client.setCredentials({ access_token: sentinel, expiry_date: Date.now() + 3_600_000 });
  assert.deepEqual(client.scopes, ["https://www.googleapis.com/auth/cloud-platform"]);
  assert.ok(await client.getRequestHeaders() instanceof Headers);
  const nonce = "a".repeat(64);

  // Reproduce the original live read-stage category using the unchanged SDK.
  let db = new Firestore({ projectId, auth: new GoogleAuth({ authClient: client, projectId }), preferRest: true });
  try {
    await assert.rejects(claimPortalOverview(db, nonce), error => error.category === "claim_exception_read_grpc_7");
    assert.deepEqual(observations, [{ rpc: "batchGet", authorized: false }]);
  } finally { await db.terminate(); }

  observations.length = 0;
  db = new Firestore({ projectId, auth: createFirestoreRestAuth(client, projectId), preferRest: true });
  try {
    assert.equal(await claimPortalOverview(db, nonce), true);
    assert.deepEqual(observations, [{ rpc: "batchGet", authorized: true }, { rpc: "commit", authorized: true }]);
    // The real external client, including Firebase Admin's token accessor,
    // remains intact. No subject token refresh or extra scope was required.
    assert.equal(supplierCalls, 0);
    assert.equal((await client.getAccessToken()).token === sentinel, true);
    assert.ok(await client.getRequestHeaders() instanceof Headers);
    assert.deepEqual(client.scopes, ["https://www.googleapis.com/auth/cloud-platform"]);
  } finally { await db.terminate(); }
}
main().then(() => {
  console.log("Pinned Firestore REST: reproduced missing authorization/grpc7 and verified authorized guard read + commit using synthetic token only.");
}).catch(() => {
  console.error("Synthetic Firestore REST authorization test failed.");
  process.exitCode = 1;
}).finally(() => {
  server.close();
  require.cache[fetchPath].exports = original;
});
