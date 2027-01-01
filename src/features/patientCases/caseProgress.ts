import type { PatientCase } from './caseEngine';
import { caseScore, normalizeCaseResults, type CaseResult } from './caseRecordingHold';
export type Score = {correct:number; total:number};
// Only new completions have receipts. Historical attempts were already counted
// by the device aggregate and must never be converted into new contributions.
export type CaseReceipt = Score & {attemptId:string};
export type CaseRecord = {attempts:number; receipts?:CaseReceipt[]; attemptIds?:string[]; missedStepIds?:string[]; first:Score; latest:Score; best:Score; edition?:string; completedAt:string};
export type Progress = Record<string,CaseRecord>;
export type ProgressFilter = 'Alle'|'Ikke gennemført'|'Gentag fejl';
export const progressFilters:ProgressFilter[]=['Alle','Ikke gennemført','Gentag fejl'];
export function progressKey(uid:string){return `flashmedic:patientcases:v1:${encodeURIComponent(uid)}`;}
function validScore(x:unknown):x is Score {if(!x||typeof x!=='object')return false;const s=x as Score;return Number.isInteger(s.total)&&s.total>0&&Number.isInteger(s.correct)&&s.correct>=0&&s.correct<=s.total;}
export function decodeProgress(raw:string|null):Progress{
 if(!raw)return {};const data:unknown=JSON.parse(raw);if(!data||typeof data!=='object'||Array.isArray(data))throw new Error('Invalid progress data');
 const result:Progress={};for(const [id,value] of Object.entries(data)){const r=value as CaseRecord;if(!r||!Number.isInteger(r.attempts)||r.attempts<1||!validScore(r.first)||!validScore(r.latest)||!validScore(r.best)||typeof r.completedAt!=='string'||!Number.isFinite(Date.parse(r.completedAt)))throw new Error('Invalid case record');if(r.edition!==undefined&&!/^\d{4}-(0[1-9]|1[0-2])$/.test(r.edition))throw new Error('Invalid edition');
 for(const ids of [r.attemptIds,r.missedStepIds]){
  if(ids!==undefined&&(!Array.isArray(ids)||ids.some(v=>typeof v!=='string'||!v.length||v.length>180)||new Set(ids).size!==ids.length))throw new Error('Invalid attempt or step identifiers');
 }
 if(r.receipts!==undefined){
  const known=new Set(r.attemptIds);
  if(!Array.isArray(r.receipts)||r.receipts.some(row=>!validScore(row)||Object.keys(row).length!==3||
    !Number.isSafeInteger(row.total)||row.total>1000||!known.delete(row.attemptId)))throw Error('Invalid case receipts');
 }
 if(!/^[a-z0-9-]+$/.test(id)||id==='constructor')throw new Error('Invalid case ID');result[id]=r;}return result;
}
export function recordCompletion(progress:Progress,c:PatientCase,answers:CaseResult[],now=new Date(),attemptId?:string):Progress{
 if(answers.length!==c.steps.length||answers.some(a=>typeof a!=='boolean'&&a!==null))throw new Error('Incomplete case');
 const graded=normalizeCaseResults(c,answers);
 const score=caseScore(graded);if(!score.total)throw Error('No graded case answers');
 const previous=progress[c.id];
 if(attemptId&&previous?.attemptIds?.includes(attemptId))return progress;
 const attemptIds=attemptId?[...(previous?.attemptIds??[]),attemptId]:previous?.attemptIds;
 const receipts=attemptId?[...(previous?.receipts??[]),{attemptId,...score}]:previous?.receipts;
 const missedStepIds=c.steps.filter((_,index)=>graded[index]===false).map(step=>step.id);
 const best=previous&&previous.best.correct/previous.best.total>=score.correct/score.total?previous.best:score;
 return {...progress,[c.id]:{attemptIds,receipts,missedStepIds,attempts:(previous?.attempts??0)+1,first:previous?.first??score,latest:score,best,edition:c.edition,completedAt:now.toISOString()}};
}
export function filterProgress(pool:PatientCase[],progress:Progress,filter:ProgressFilter){return pool.filter(c=>filter==='Alle'||(filter==='Ikke gennemført'?!progress[c.id]:!!progress[c.id]&&progress[c.id].latest.correct<progress[c.id].latest.total));}
export function summarizeProgress(pool:PatientCase[],progress:Progress){const records=pool.flatMap(c=>progress[c.id]?[progress[c.id]]:[]);const total=records.reduce((s,r)=>s+r.first.total,0);return {completed:records.length,total:pool.length,firstAccuracy:total?Math.round(records.reduce((s,r)=>s+r.first.correct,0)/total*100):null};}

// Retain lifetime records but display only the current monthly edition as completed.
export function progressForMonth(progress:Progress,month:string):Progress{
 return Object.fromEntries(Object.entries(progress).filter(([,r])=>{const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Copenhagen',year:'numeric',month:'2-digit'}).formatToParts(new Date(r.completedAt));const key=`${parts.find(p=>p.type==='year')?.value}-${parts.find(p=>p.type==='month')?.value}`;return (r.edition??key)===month;}));
}

export function subjectProgress(pool:PatientCase[],progress:Progress){
 const names=Array.from(new Set(pool.flatMap(c=>c.subjects)));
 return names.map(subject=>{
  const cases=pool.filter(c=>c.subjects.includes(subject));
  const records=cases.flatMap(c=>progress[c.id]?[progress[c.id]]:[]);
  const answered=records.reduce((sum,r)=>sum+r.latest.total,0);
  const correct=records.reduce((sum,r)=>sum+r.latest.correct,0);
  return {subject,completed:records.length,total:cases.length,answered,accuracy:answered?Math.round(100*correct/answered):null};
 }).sort((a,b)=>a.subject.localeCompare(b.subject,'da-DK'));
}
export function recommendedCase(pool:PatientCase[],progress:Progress,monthly:Progress,previous?:string):PatientCase|undefined{
 const other=pool.filter(c=>c.id!==previous);const eligible=other.length?other:pool;
 // Prioritize cases with errors in the latest recorded attempt; then unattempted
 // or uncompleted monthly cases. Already-perfect current cases are last.
 const score=(c:PatientCase)=>{
  const r=progress[c.id];if(r&&r.latest.correct<r.latest.total)return r.latest.correct/r.latest.total;
  if(!r)return 1;
  if(!monthly[c.id])return 2;
  return 3;
 };
 return [...eligible].sort((a,b)=>score(a)-score(b)||((progress[a.id]?.completedAt??'').localeCompare(progress[b.id]?.completedAt??''))||a.id.localeCompare(b.id))[0];
}

// IndexedDB read and write are one transaction. Duplicate tabs resuming the
// same checkpoint share an attempt ID, including across a lost response.
type AtomicStore={updateItem:(key:string,update:(value:string|null)=>string)=>Promise<string>};
export async function saveCompletion(store:AtomicStore,owner:string,c:PatientCase,answers:CaseResult[],attemptId:string,isCurrent=()=>true){
 if(!owner||!attemptId||attemptId.length>180)throw Error('Missing owner or attempt');
 let inserted=false;
 const raw=await store.updateItem(progressKey(owner),value=>{
  if(!isCurrent())throw Error('Inactive case owner');
  const before=decodeProgress(value);
  const after=recordCompletion(before,c,answers,new Date(),attemptId);
  inserted=before!==after;
  return JSON.stringify(after);
 });
 const progress=decodeProgress(raw);
 if(!progress[c.id]?.attemptIds?.includes(attemptId))throw Error('Missing saved case');
 return {progress,inserted,receipt:progress[c.id].receipts?.find(row=>row.attemptId===attemptId)};
}
export function casePool(pool:PatientCase[],progress:Progress,month:string,filter:ProgressFilter){
 return filterProgress(pool,filter==='Gentag fejl'?progress:progressForMonth(progress,month),filter);
}

// A local commit is the durability boundary, including when offline. An
// uncertain acknowledgement leaves the checkpoint in place. A retry reads
// back the first committed result before attempting cleanup again.
export async function finishCase(
 store:AtomicStore, owner:string, c:PatientCase, answers:CaseResult[], attemptId:string,
 isCurrent:()=>boolean, clearCompleted:(attemptId:string)=>Promise<void>,
){
 const saved=await saveCompletion(store,owner,c,answers,attemptId,isCurrent);
 if(!isCurrent())throw Error('Inactive case owner');
 await clearCompleted(attemptId);
 if(!isCurrent())throw Error('Inactive case owner');
 return saved;
}
