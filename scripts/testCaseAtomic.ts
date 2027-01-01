import assert from 'node:assert/strict';
import { appStorage } from '../src/storage/appStorage.web';
import { patientCases } from '../src/features/patientCases/cases';
import { casePool, progressKey, decodeProgress, saveCompletion, finishCase } from '../src/features/patientCases/caseProgress';
import { clearMatchingCheckpoint, createCaseCheckpoint } from '../src/features/patientCases/caseCheckpoint';
import { caseCounters } from '../src/features/patientCases/caseCounters';
import { deviceCounters, sumDeviceCounters } from '../src/features/stats/moduleCounters';
const {indexedDB}=require('fake-indexeddb');
Object.assign(globalThis,{indexedDB,window:{localStorage:{getItem:()=>null,removeItem:()=>{}}}});
async function main(){
 const [a,b]=patientCases.map(c=>({...c,edition:'2026-11'}));
 const miss=a.steps.map((_,i)=>i!==1);
 const results=await Promise.all([
  saveCompletion(appStorage,'owner:A',a,miss,'attempt1'),
  saveCompletion(appStorage,'owner:A',b,b.steps.map(()=>true),'attempt2'),
  saveCompletion(appStorage,'owner:A',a,miss,'attempt1'),
  saveCompletion(appStorage,'owner:B',a,a.steps.map(()=>true),'attempt1')
 ]);
 assert.equal(results.filter(r=>r.inserted).length,3);
 const read=async(owner:string)=>decodeProgress(await appStorage.getItem(progressKey(owner)));
 const p=await read('owner:A');
 assert.equal(p[a.id].attempts,1);
 assert.equal(p[b.id].attempts,1);
 assert.deepEqual(p[a.id].missedStepIds,[a.steps[1].id]);
 assert.deepEqual(casePool([a,b],p,'2027-01','Gentag fejl'),[a]);
 assert.equal(casePool([a,b],p,'2027-01','Ikke gennemført').length,2);
 assert.equal((await read('owner:B'))[b.id],undefined);
 assert.deepEqual(await read('local-guest'),{});
 await saveCompletion(appStorage,'owner:A',a,a.steps.map(()=>true),'attempt3');
 assert.equal(casePool([a,b],await read('owner:A'),'2027-01','Gentag fejl').length,0);
 const checkpoint=JSON.stringify(createCaseCheckpoint(b,[false],'attempt2'));
 assert.equal(clearMatchingCheckpoint(checkpoint,'attempt1'),checkpoint);
 assert.equal(clearMatchingCheckpoint(checkpoint,'attempt2'),'null');
 await appStorage.setItem(progressKey('broken'),'{');
 await assert.rejects(saveCompletion(appStorage,'broken',a,miss,'attempt4'));
 assert.equal(await appStorage.getItem(progressKey('broken')),'{');
 // Block the persistence acknowledgement after the real IndexedDB commit.
 const owner='lost-response';
 const key='flashmedic:case-checkpoint:v1:'+owner;
 const checkpointA=JSON.stringify(createCaseCheckpoint(a,miss.slice(0,-1),'resume-id'));
 await appStorage.setItem(key,checkpointA);
 let committed!:()=>void;
 const atCommit=new Promise<void>(resolve=>{committed=resolve;});
 let release!:()=>void;
 const pending=new Promise<void>(resolve=>{release=resolve;});
 let cleanups=0;
 const clear=async(id:string)=>{
  cleanups++;
  await appStorage.updateItem(key,raw=>clearMatchingCheckpoint(raw,id));
 };
 const stalled={updateItem:async(...args:Parameters<typeof appStorage.updateItem>)=>{
  await appStorage.updateItem(...args);
  committed();
  await pending;
  throw Error('ack lost');
 }};
 const lost=finishCase(stalled,owner,a,miss,'resume-id',()=>true,clear);
 await atCommit;
 assert.equal((await read(owner))[a.id].attempts,1);
 assert.equal(await appStorage.getItem(key),checkpointA);
 assert.equal(cleanups,0);
 release();
 await assert.rejects(lost,/ack lost/);
 assert.equal(await appStorage.getItem(key),checkpointA);
 assert.equal(cleanups,0);
 const retry=()=>finishCase(appStorage,owner,a,miss,'resume-id',()=>true,clear);
 await assert.rejects(finishCase(appStorage,owner,a,miss,'resume-id',()=>true,async()=>{throw Error('cleanup interrupted');}),/cleanup interrupted/);
 assert.equal(await appStorage.getItem(key),checkpointA);
 const duplicate=await retry();
 assert.equal(duplicate.inserted,false);
 assert.equal(await appStorage.getItem(key),'null');
 await appStorage.setItem(key,checkpoint);
 await retry();
 assert.equal(await appStorage.getItem(key),checkpoint,'Keep a different tab’s replacement');
 const scores=caseCounters(await read(owner));
 assert.equal(scores.length,1);
 assert.deepEqual(sumDeviceCounters([...scores,...scores,deviceCounters('old-device',{cases:{total:9,correct:3}})]).cases,
  {correct:miss.filter(Boolean).length+3,total:miss.length+9});
 assert.equal(caseCounters({legacy:{...p[a.id],receipts:undefined}}).length,0);
 const invalid={...p[a.id],receipts:[{attemptId:'foreign',correct:0,total:1}]};
 assert.throws(()=>decodeProgress(JSON.stringify({test:invalid})));
 await assert.rejects(finishCase(appStorage,'signed-out',a,miss,'stale',()=>false,clear),/Inactive/);
 assert.deepEqual(await read('signed-out'),{});
 let active=true;
 await assert.rejects(finishCase({updateItem:async(...args)=>{
  const raw=await appStorage.updateItem(...args);active=false;return raw;
 }},'first-user',a,miss,'switched',()=>active,clear),/Inactive/);
 assert.equal((await read('first-user'))[a.id].attempts,1);
 assert.equal(await appStorage.getItem(key),checkpoint);
 const full={updateItem:async()=>{throw Error('disk full');}};
 await assert.rejects(finishCase(full,owner,b,b.steps.map(()=>true),'attempt2',()=>true,clear),/disk full/);
 assert.equal((await read(owner))[b.id],undefined);
 assert.equal(await appStorage.getItem(key),checkpoint);
 const held={id:"held-ecg",steps:[{id:"trace",imageKey:"ekg_img_example"},{id:"other"}]} as typeof a;
 const heldOwner="held-score";
 const firstHeld=await saveCompletion(appStorage,heldOwner,held,[null,true],"held-attempt");
 assert.deepEqual(firstHeld.receipt,{attemptId:"held-attempt",correct:1,total:1});
 const retriedHeld=await saveCompletion(appStorage,heldOwner,held,[true,true],"held-attempt");
 assert.equal(retriedHeld.inserted,false);
 assert.deepEqual(retriedHeld.receipt,firstHeld.receipt);
 assert.deepEqual((await read(heldOwner))["held-ecg"].missedStepIds,[]);
 assert.deepEqual(sumDeviceCounters(caseCounters(await read(heldOwner))).cases,{correct:1,total:1});
 console.log('Delayed and lost acknowledgements, retry, conditional cleanup, storage failure, owner switch, single score and legacy counters passed.');
 console.log('Case storage: concurrent completions, duplicate resume, owner change, month rollover, recovery and corrupt storage passed.');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
