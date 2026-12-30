import assert from 'node:assert/strict';
import { appStorage } from '../src/storage/appStorage.web';
import { patientCases } from '../src/features/patientCases/cases';
import { casePool, progressKey, decodeProgress, saveCompletion } from '../src/features/patientCases/caseProgress';
import { clearMatchingCheckpoint, createCaseCheckpoint } from '../src/features/patientCases/caseCheckpoint';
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
 console.log('Case storage: concurrent completions, duplicate resume, owner change, month rollover, recovery and corrupt storage passed.');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
