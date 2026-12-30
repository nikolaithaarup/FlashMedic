import type {PatientCase} from './caseEngine';
import {monthlyCase,monthEdition} from './monthlyCase';
export type CaseCheckpoint={version:1;attemptId?:string;caseId:string;edition:string;fingerprint:string;results:boolean[]};
function fingerprint(c:PatientCase):string{
 const value=JSON.stringify(c);let hash=2166136261;
 for(let i=0;i<value.length;i++)hash=Math.imul(hash^value.charCodeAt(i),16777619);
 return (hash>>>0).toString(16);
}
export function createCaseCheckpoint(c:PatientCase,results:boolean[],attemptId?:string):CaseCheckpoint{
 return {version:1,attemptId,caseId:c.id,edition:c.edition??monthEdition().key,fingerprint:fingerprint(c),results:[...results]};
}
export function parseCaseCheckpoint(raw:string|null):CaseCheckpoint|null{
 if(raw===null||raw==='null')return null;
 const x=JSON.parse(raw);
 if(!x||(x.attemptId!==undefined&&(typeof x.attemptId!=='string'||!x.attemptId.length||x.attemptId.length>180))||x.version!==1||typeof x.caseId!=='string'||typeof x.edition!=='string'||!/^\d{4}-(0[1-9]|1[0-2])$/.test(x.edition)||typeof x.fingerprint!=='string'||!Array.isArray(x.results)||x.results.length>1000||!x.results.every((r:unknown)=>typeof r==='boolean'))throw new Error('Invalid case checkpoint');
 return x;
}
export function restoreCaseCheckpoint(saved:CaseCheckpoint,cases:readonly PatientCase[]){
 const original=cases.find(c=>c.id===saved.caseId);
 if(!original)return null;
 const date=new Date(saved.edition+'-15T12:00:00Z');
 if(!Number.isFinite(date.getTime()))return null;
 const c={...monthlyCase(original,date),edition:saved.edition};
 if(saved.results.length>=c.steps.length||fingerprint(c)!==saved.fingerprint)return null;
 return {case:c,results:[...saved.results]};
}

export function caseAttemptId(saved?:CaseCheckpoint){
 if(saved)return saved.attemptId??('legacy-'+saved.edition+'-'+saved.fingerprint);
 return globalThis.crypto?.randomUUID?.()??(Date.now().toString(36)+'-'+Math.random().toString(36).slice(2));
}
export function clearMatchingCheckpoint(raw:string|null,attemptId:string){
 const saved=parseCaseCheckpoint(raw);
 return saved&&caseAttemptId(saved)!==attemptId?raw!:'null';
}
