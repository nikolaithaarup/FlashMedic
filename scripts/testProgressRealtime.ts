import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { initializeTestEnvironment, assertFails } from "@firebase/rules-unit-testing";
import { collection, doc, setDoc, onSnapshot, disableNetwork, enableNetwork, getDocsFromServer } from "firebase/firestore";
import { createProgressEventCache } from "../src/sync/progressEventCache";
import { foldProgressEvents, type ProgressEvent } from "../src/sync/progressEvents";

const event = (id: string, type: ProgressEvent["type"], occurredAt: string, known: boolean|null): ProgressEvent => ({
  schemaVersion: 1, eventId: id, type, deviceId: "device-test-12345", occurredAt,
  cardId: type==="reset"?null:"fixture-card", subject: type==="reset"?null:"EKG", topic:null, subtopic:null,
  known, mode:type==="attempt"?"normal":null, seen:null, correct:null, incorrect:null, lastSeen:null,
  mistakeAddedAt:null, mistakeLastReviewedAt:null, mistakeIncorrectCount:null, mistakeReviewStatus:null,
});
async function waitFor(check:()=>boolean,label:string){
  const deadline=Date.now()+15000;
  while(!check()){ if(Date.now()>deadline)throw Error("Timed out: "+label); await new Promise(resolve=>setTimeout(resolve,30)); }
}
async function main(){
 const env=await initializeTestEnvironment({projectId:"demo-flashmedic",firestore:{rules:readFileSync("firestore.rules","utf8"),host:"127.0.0.1",port:8087}});
 const claims={synapse_email_verified:true,synapse_portal_user_id:"alice"};
 const a=env.authenticatedContext("alice",claims).firestore();
 const b=env.authenticatedContext("alice",claims).firestore();
 const other=env.authenticatedContext("bob",{synapse_email_verified:true,synapse_portal_user_id:"bob"}).firestore();
 const cache=createProgressEventCache(60000);
 const col=collection(a,"flashmedic_users","alice","progressEvents");
 const colB=collection(b,"flashmedic_users","alice","progressEvents");
 const initial=event("attempt-initial","attempt","2026-01-01T10:00:00.000Z",true);
 const late=event("attempt-delayed","attempt","2026-01-01T09:00:00.000Z",false);
 const reset=event("reset-realtime","reset","2026-01-01T11:00:00.000Z",null);
 let authoritative=false,confirmed=0,error:unknown=null,cacheSeen=false;
 const unsubscribe=onSnapshot(col,{includeMetadataChanges:true},snap=>{
   if(snap.metadata.fromCache){authoritative=false;cacheSeen=true;cache.disconnect("alice");return;}
   if(snap.metadata.hasPendingWrites){authoritative=false;return;}
   const docs=authoritative?snap.docChanges().filter(c=>c.type!=="removed").map(c=>c.doc):snap.docs;
   authoritative=true;cache.confirmLive("alice",docs.map(d=>d.data() as ProgressEvent),Date.now());confirmed++;
 },err=>{error=err;});
 try {
   await setDoc(doc(colB,initial.eventId),initial);
   await waitFor(()=>cache.withPending("alice",[]).length===1,"initial snapshot");
   assert.equal(cache.needsRefresh("alice",Date.now()+120000),false);
   await disableNetwork(a);
   await waitFor(()=>cacheSeen&&!authoritative,"listener disconnect");
   assert.equal(cache.needsRefresh("alice",Date.now()),true);
   await setDoc(doc(colB,late.eventId),late);
   await enableNetwork(a);
   await waitFor(()=>cache.withPending("alice",[]).length===2&&authoritative,"late event after reconnect");
   const stats=foldProgressEvents(cache.withPending("alice",[])).stats["fixture-card"];
   assert.equal(stats.correct,1);assert.equal(stats.incorrect,1);assert.equal(stats.seen,2);
   await setDoc(doc(colB,reset.eventId),reset);
   await waitFor(()=>cache.withPending("alice",[]).length===3,"incremental reset");
   assert.deepEqual(foldProgressEvents(cache.withPending("alice",[])).stats,{});
   assert.equal(error,null);assert.ok(confirmed>=3);
   await assertFails(getDocsFromServer(collection(other,"flashmedic_users","alice","progressEvents")));
   cache.clear();assert.deepEqual(cache.withPending("alice",[]),[]);
   console.log("Authenticated realtime listener, late offline event, reconnect, reset and cross-account denial passed.");
 }finally{unsubscribe();await env.cleanup();}
}
void main().catch(error=>{console.error(error);process.exitCode=1;});
