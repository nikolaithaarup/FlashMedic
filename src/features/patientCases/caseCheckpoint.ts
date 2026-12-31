import {sha256} from '@noble/hashes/sha2';
import {bytesToHex} from '@noble/hashes/utils';
import type {PatientCase} from './caseEngine';
import {monthlyCase,monthEdition} from './monthlyCase';
import { normalizeCaseResults, type CaseResult } from './caseRecordingHold';
export type CaseCheckpoint={version:1;attemptId?:string;caseId:string;edition:string;fingerprint:string;results:CaseResult[];imagePolicy?:"contained-v1"};
// The original v1 hash included every field, including editorial copy.
// Compare it only to the exact old edition. It cannot prove a partial match.
function legacyFingerprint(c:PatientCase):string{
 const value=JSON.stringify(c);let hash=2166136261;
 for(let i=0;i<value.length;i++)hash=Math.imul(hash^value.charCodeAt(i),16777619);
 return (hash>>>0).toString(16);
}
// A graded checkpoint stores booleans by position, not the learner's input.
// Keep the scenario, prompts, option meanings, step order and all grading
// parameters. Labels outside the task, feedback and sources can be edited.
function answerFingerprint(c:PatientCase):string{
 const {id,familyId,edition,intro,vitals}=c;
 const steps=c.steps.map(step=>({...step,explanation:undefined}));
 const value=JSON.stringify({id,familyId,edition,intro,vitals,steps},(_,item)=>{
  if(typeof item==='string')return item.normalize('NFC').trim().replace(/\s+/g,' ');
  if(item&&typeof item==='object'&&!Array.isArray(item)){
   return Object.fromEntries(Object.keys(item).sort().map(key=>[key,item[key]]));
  }
  return item;
 });
 return 'a1-'+bytesToHex(sha256(value));
}
export function createCaseCheckpoint(c:PatientCase,results:CaseResult[],attemptId?:string):CaseCheckpoint{
 const today=new Date();
 const edition=c.edition??monthEdition(today).key;
 const selected=c.edition?c:{...monthlyCase(c,today),edition};
 return {version:1,attemptId,caseId:c.id,edition,fingerprint:answerFingerprint(selected),imagePolicy:"contained-v1",results:normalizeCaseResults(selected,results)};
}
export function parseCaseCheckpoint(raw:string|null):CaseCheckpoint|null{
 if(raw===null||raw==='null')return null;
 const x=JSON.parse(raw);
 if(!x||(x.attemptId!==undefined&&(typeof x.attemptId!=='string'||!x.attemptId.length||x.attemptId.length>180))||x.version!==1||typeof x.caseId!=='string'||typeof x.edition!=='string'||!/^\d{4}-(0[1-9]|1[0-2])$/.test(x.edition)||typeof x.fingerprint!=='string'||!Array.isArray(x.results)||x.results.length>1000||!x.results.every((r:unknown)=>typeof r==='boolean'||(r===null&&x.imagePolicy==='contained-v1'))||(x.imagePolicy!==undefined&&x.imagePolicy!=='contained-v1'))throw new Error('Invalid case checkpoint');
 if(!/^(?:[0-9a-f]{1,8}|a1-[0-9a-f]{64})$/.test(x.fingerprint))throw new Error('Invalid case revision');
 return x;
}
export function restoreCaseCheckpoint(saved:CaseCheckpoint,cases:readonly PatientCase[]){
 const original=cases.find(c=>c.id===saved.caseId);
 if(!original)return null;
 const date=new Date(saved.edition+'-15T12:00:00Z');
 if(!Number.isFinite(date.getTime()))return null;
 const c={...monthlyCase(original,date),edition:saved.edition};
 if(saved.results.length>=c.steps.length)return null;
 const expected=saved.fingerprint.startsWith('a1-')?answerFingerprint(c):legacyFingerprint(c);
 if(expected!==saved.fingerprint)return null;
 try { return {case:c,results:normalizeCaseResults(c,saved.results,!saved.imagePolicy),legacyImagesSkipped:!saved.imagePolicy&&saved.results.some((_,i)=>!!c.steps[i]?.imageKey)}; }
 catch { return null; }
}

// Permit a legacy trace result to become an ungraded null only after restoring the
// exact original case revision. Unrelated or conflicting progress still wins.
export function caseCheckpointPrefixMatches(saved:CaseCheckpoint,next:CaseCheckpoint,cases:readonly PatientCase[]){
 const restored=restoreCaseCheckpoint(saved,cases);
 return restored ? restored.results.every((answer,i)=>next.results[i]===answer) :
   saved.results.every((answer,i)=>next.results[i]===answer);
}
export function caseAttemptId(saved?:CaseCheckpoint){
 if(saved)return saved.attemptId??('legacy-'+saved.edition+'-'+saved.fingerprint);
 return globalThis.crypto?.randomUUID?.()??(Date.now().toString(36)+'-'+Math.random().toString(36).slice(2));
}
export function clearMatchingCheckpoint(raw:string|null,attemptId:string){
 const saved=parseCaseCheckpoint(raw);
 return saved&&caseAttemptId(saved)!==attemptId?raw!:'null';
}
