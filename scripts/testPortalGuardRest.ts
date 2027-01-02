import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { Firestore } from "@google-cloud/firestore";
import { GoogleAuth, OAuth2Client } from "google-auth-library";
import { claimPortalOverview } from "../src/server/portalAggregates";

async function main() {
  const host=process.env.FIRESTORE_EMULATOR_HOST;
  assert.ok(/^127\.0\.0\.1:\d+$/.test(host ?? ""), "A local Firestore emulator is required.");
  const projectId="demo-flashmedic";
  // A static emulator-only token, not WIF, user credentials or application
  // default credentials. Same pinned GoogleAuth and preferRest SDK as product.
  const client=new OAuth2Client();
  client.setCredentials({access_token:"owner"});
  const auth=new GoogleAuth({authClient:client,projectId});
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
