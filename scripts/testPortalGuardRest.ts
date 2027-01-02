import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { Firestore } from "@google-cloud/firestore";
import { ExternalAccountClient } from "google-auth-library";
import { createFirestoreRestAuth } from "../src/server/firestoreRestAuth";
import { claimPortalOverview } from "../src/server/portalAggregates";

async function main() {
  const host=process.env.FIRESTORE_EMULATOR_HOST;
  assert.ok(/^127\.0\.0\.1:\d+$/.test(host ?? ""), "A local Firestore emulator is required.");
  const projectId="demo-flashmedic";
  // A cached emulator-only token, not WIF, user credentials or application
  // default credentials. Exercise the same external account client and fixed
  // REST adapter as product, with a supplier that cannot access any provider.
  const client=ExternalAccountClient.fromJSON({
    type:"external_account",
    audience:"//iam.googleapis.com/projects/123/locations/global/workloadIdentityPools/demo/providers/demo",
    subject_token_type:"urn:ietf:params:oauth:token-type:jwt",
    token_url:"https://sts.googleapis.com/v1/token",
    subject_token_supplier:{getSubjectToken:async()=>{throw new Error("External network forbidden");}},
  });
  assert.ok(client);
  client.setCredentials({access_token:"owner",expiry_date:Date.now()+3_600_000});
  const auth=createFirestoreRestAuth(client,projectId);
  const db=new Firestore({projectId,auth,preferRest:true});
  const ref=db.doc("portalAggregateGuards/overview");
  const nonce=()=>randomBytes(32).toString("hex");
  try {
    await ref.delete(); // This is the disposable demo database only.
    const first=nonce();
    assert.equal(await claimPortalOverview(db,first),true);
    assert.equal(await claimPortalOverview(db,first),false);
    const second=nonce();
    const results=await Promise.all([claimPortalOverview(db,second),claimPortalOverview(db,second)]);
    assert.deepEqual(results.sort(),[false,true]);
    for(let i=0;i<6;i++)assert.equal(await claimPortalOverview(db,nonce()),true);
    assert.equal(await claimPortalOverview(db,nonce()),false);
    const data=(await ref.get()).data();
    assert.deepEqual(Object.keys(data??{}),["window"]);
    assert.equal(Object.keys(data?.window??{}).length,8);
    assert.ok(Object.values(data?.window??{}).every(value=>typeof value==="number"&&value>Date.now()));
  } finally { await db.terminate(); }
  console.log("Pinned Firestore preferRest guard verified on isolated demo emulator: missing document, committed replay, concurrent duplicate and eight-slot bound.");
}
void main().catch(error=>{
  // Only test-local fixed error category; don't print SDK response details.
  console.error("Synthetic REST guard test failed", error instanceof Error ? error.name : "unknown");
  process.exitCode=1;
});
