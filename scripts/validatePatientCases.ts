import { patientCases } from '../src/features/patientCases/cases';
import {backupMergers} from '../src/storage/backupMerges';
import {caseAttemptId,createCaseCheckpoint,parseCaseCheckpoint,restoreCaseCheckpoint} from '../src/features/patientCases/caseCheckpoint';
import { type Answer, grade, ready, parseNumber, pickCase, correctText } from '../src/features/patientCases/caseEngine';
function check(condition: unknown, message: string){ if(!condition)throw new Error(message); }
const ids=new Set<string>();const kinds=new Set<string>();let n=0;
for(const c of patientCases){check(!ids.has(c.id),`Duplicate case ${c.id}`);ids.add(c.id);check(c.sources.length>0&&c.steps.length>0,'Missing sources or steps');const stepIds=new Set<string>();for(const step of c.steps){n++;check(!stepIds.has(step.id),'Duplicate step ID');stepIds.add(step.id);kinds.add(step.kind);const answer:Answer=step.kind==='number'||step.kind==='scale'?step.answer:step.correct;check(ready(step,answer),`Invalid key ${c.id}/${step.id}`);check(grade(step,answer),`Wrong grade ${c.id}/${step.id}`);check(!grade(step,null),'Empty answer accepted');check(correctText(step).length>0&&step.explanation.length>0,'Missing feedback');if(step.kind==='choice')check(!grade(step,step.options.find(o=>o.id!==step.correct)!.id),'Wrong choice accepted');if(step.kind==='multi'||step.kind==='order')check(!grade(step,step.correct.slice(0,-1)),'Incomplete list accepted');if(step.kind==='order')check(!grade(step,[...step.correct].reverse()),'Wrong order accepted');if(step.kind==='number'||step.kind==='scale')check(!grade(step,step.answer+step.tolerance+1),'Wrong number accepted');if(step.kind==='match'){const wrong={...step.correct};const keys=Object.keys(wrong);[wrong[keys[0]],wrong[keys[1]]]=[wrong[keys[1]],wrong[keys[0]]];check(!grade(step,wrong),'Wrong pairs accepted');}}}
check(kinds.size===11,'Missing question type');check(parseNumber('4,2')===4.2&&parseNumber(' 4.2 ')===4.2,'Decimal parsing');check(parseNumber('')===null&&parseNumber('4,2x')===null&&parseNumber('Infinity')===null,'Invalid numeric input');check(pickCase([],undefined,()=>0)===undefined,'Empty random pool');check(pickCase(patientCases,patientCases[0].id,()=>0)?.id!==patientCases[0].id,'Repeated random case');check(pickCase([patientCases[0]],patientCases[0].id,()=>0)?.id===patientCases[0].id,'One-case pool');console.log(`${patientCases.length} cases, ${n} steps, ${kinds.size} question types: validation passed.`);
import { levels, subjects } from '../src/features/patientCases/caseEngine';
import { danishWeekStart, featuredCase, weeklySchedule } from '../src/features/patientCases/weeklyCase';
for(const c of patientCases){check(levels.includes(c.difficulty),'Invalid difficulty');check(c.subjects.length>0&&c.subjects.every(s=>subjects.includes(s)),'Missing subject');check(c.objectives.length>=2,'Missing objectives');check(c.status==='draft','Unreviewed publication');}
for(const level of levels)check(patientCases.some(c=>c.difficulty===level),`No ${level} cases`);
for(const subject of subjects)check(patientCases.some(c=>c.subjects.includes(subject)),`No ${subject} cases`);
check(new Set(weeklySchedule).size===weeklySchedule.length,'Duplicate weekly case');
for(const id of weeklySchedule)check(patientCases.some(c=>c.id===id),`Unknown weekly case ${id}`);
check(featuredCase(patientCases,new Date('2026-11-29T22:59:59Z'))?.id==='cardiac-01','Sunday before Copenhagen rollover');
check(featuredCase(patientCases,new Date('2026-11-29T23:00:00Z'))?.id==='sepsis-01','Monday Copenhagen rollover');
check(danishWeekStart(new Date('2027-03-28T21:59:59Z'))!==danishWeekStart(new Date('2027-03-28T22:00:00Z')),'DST rollover');
check(featuredCase(patientCases,new Date(Date.UTC(2026,10,23+7*(weeklySchedule.length+1),12)))===undefined,'Expired schedule must not repeat');
console.log('Curriculum tags, all levels, schedule and Copenhagen week boundaries passed.');
for(const level of levels)console.log(`${level}: ${patientCases.filter(c=>c.difficulty===level).length}`);

import { curriculumMap } from "../src/features/patientCases/curriculumMap";
for(const c of patientCases)check(Boolean(curriculumMap[c.id]),`Missing LUP mapping ${c.id}`);
check(Object.keys(curriculumMap).length===patientCases.length,"Extra LUP map entries");
check(weeklySchedule.length===patientCases.length,"Incomplete weekly schedule");
console.log("All cases mapped to a curriculum topic and scheduled once.");
import { assignPair } from '../src/features/patientCases/caseEngine';
import { familyVariants } from '../src/features/patientCases/caseFamilies';
for(const id of Object.keys(familyVariants)){
 const family=patientCases.filter(c=>c.familyId===id);
 check(family.length===3&&new Set(family.map(c=>c.difficulty)).size===3,`Incomplete family ${id}`);
 check(new Set(family.map(c=>c.intro)).size===1&&new Set(family.map(c=>c.title)).size===1,`Inconsistent family ${id}`);
 const prompts=family.flatMap(c=>c.steps.filter(s=>!s.id.startsWith('followup-')).map(s=>s.prompt));check(new Set(prompts).size===prompts.length,`Repeated prompt ${id}`);
}
const p1=assignPair({},'0','1');const p2=assignPair(p1,'2','1');check(p2['0']===undefined&&p2['2']==='1','Matching failed to move pair');
const p3=assignPair(p2,'2','0');check(p3['2']==='0'&&Object.keys(p3).length===1,'Matching failed to replace pair');
console.log(`${Object.keys(familyVariants).length} complete three-level families; matching reassignment passed.`);
import { ecgCases, ecgKeys } from '../src/features/patientCases/ecgCases';
import { monthlyCase, monthEdition, traumaPresets, respPresets, adrenalPresets, afPresets } from '../src/features/patientCases/monthlyCase';
check(monthEdition(new Date('2026-11-30T22:59:59Z')).key==='2026-11','Before month rollover');
check(monthEdition(new Date('2026-11-30T23:00:00Z')).key==='2026-12','After month rollover');
check(monthEdition(new Date('2027-03-31T22:00:00Z')).key==='2027-04','DST month rollover');
const original=JSON.stringify(patientCases);let monthly=0;
for(let i=0;i<24;i++){
 const date=new Date(Date.UTC(2026,10+i,15,12));const n=i%4;
 for(const c of patientCases){const current=monthlyCase(c,date);if(current.edition)monthly++;
  check(current.id===c.id&&current.steps.length===c.steps.length,'Changed case identity');
  for(const step of current.steps){const answer:Answer=step.kind==='number'||step.kind==='scale'?step.answer:step.correct;check(grade(step,answer),`Monthly invalid ${current.id}/${step.id}`);check(step.imageKey===c.steps.find(s=>s.id===step.id)?.imageKey,'ECG image drift');}
  if(c.id==='trauma-01'){const p=traumaPresets[n];const co=current.steps.find(s=>s.id==='co');const map=current.steps.find(s=>s.id==='map');check(co?.kind==='number'&&co.answer===p.hr*p.sv/1000,'CO mismatch');check(map?.kind==='scale'&&map.answer===Math.round((p.s+2*p.d)/3),'MAP mismatch');check(current.vitals.BT===`${p.s}/${p.d} mmHg`,'Trauma BP mismatch');}
  if(c.id==='resp-01'){const p=respPresets[n];const mv=current.steps.find(s=>s.id==='minute');const av=current.steps.find(s=>s.id==='alveolar');check(mv?.kind==='number'&&mv.answer===p.rf*p.tv/1000,'MV mismatch');check(av?.kind==='scale'&&av.answer===(p.tv-150)*p.rf/1000,'AV mismatch');}
  if(c.id==='adrenal-01'){const p=adrenalPresets[n];const q=current.steps.find(s=>s.id==='q4');check(q?.kind==='scale'&&q.answer===Math.round((p.s+2*p.d)/3),'Adrenal MAP mismatch');}
  if(c.familyId==='ekg-af'){const p=afPresets[n];check(current.vitals.BT===`${p.s}/${p.d} mmHg`,'AF BP mismatch');}
 }
 for(const id of ['trauma-01','resp-01','adrenal-01','ekg-af']){const family=patientCases.filter(c=>c.familyId===id).map(c=>monthlyCase(c,date));check(family.length===3&&new Set(family.map(c=>JSON.stringify(c.vitals))).size===1,'Monthly family inconsistency');}
}
check(JSON.stringify(patientCases)===original,'Base catalogue mutated');
for(const c of ecgCases)check(c.steps.some(s=>s.imageKey&&ecgKeys.some(key=>key===s.imageKey)),`Missing ECG ${c.id}`);
for(const key of ecgKeys)check(ecgCases.some(c=>c.steps.some(s=>s.imageKey===key)),`Unused ECG key ${key}`);
console.log(`${ecgCases.length} ECG cases; ${monthly} monthly case instantiations checked across 24 months; Copenhagen boundaries, calculations and fixed image keys passed.`);
for(const id of ['ekg-af','ekg-flutter','ekg-block']){
 const family=ecgCases.filter(c=>c.familyId===id);check(family.length===3&&new Set(family.map(c=>c.difficulty)).size===3,`Incomplete ECG family ${id}`);
 check(new Set(family.map(c=>c.intro)).size===1&&new Set(family.map(c=>JSON.stringify(c.vitals))).size===1,`Inconsistent ECG family ${id}`);
 const prompts=family.flatMap(c=>c.steps.filter(s=>!s.id.startsWith('followup-')).map(s=>s.prompt));check(new Set(prompts).size===prompts.length,`Repeated ECG family prompt ${id}`);
}
console.log('All 12 three-level families validated (9 previous + 3 ECG).');

import { scienceCases, scienceFamilyIds, scienceMonthlyIds, sciencePresets } from '../src/features/patientCases/scienceCases';
check(scienceCases.length===24&&scienceFamilyIds.length===8,'Unexpected science catalogue count');
for(const id of scienceFamilyIds){
 const family=scienceCases.filter(c=>c.familyId===id);check(family.length===3&&new Set(family.map(c=>c.difficulty)).size===3,'Missing science level');
 check(new Set(family.map(c=>c.intro)).size===1&&new Set(family.map(c=>JSON.stringify(c.vitals))).size===1,'Science family context mismatch');
 const prompts=family.flatMap(c=>c.steps.filter(s=>!s.id.startsWith('followup-')).map(s=>s.prompt));check(new Set(prompts).size===prompts.length,'Repeated science prompt');
}
const newEcgKeys=['ekg_img_svt_avnrt_1','ekg_img_tdp_hypokalaemia'];
const newEcg=scienceCases.filter(c=>c.steps.some(s=>s.imageKey));
check(newEcg.length===6,'Unexpected new ECG case count');for(const c of newEcg)check(c.steps.filter(s=>s.imageKey).every(s=>newEcgKeys.includes(s.imageKey!)),'Unapproved new ECG image key');
let scienceMonthly=0;
for(let i=0;i<24;i++){
 const date=new Date(Date.UTC(2026,10+i,15,12));const n=i%6;
 for(const id of scienceMonthlyIds){
  const family=scienceCases.filter(c=>c.familyId===id).map(c=>monthlyCase(c,date));scienceMonthly+=family.length;
  check(family.length===3&&new Set(family.map(c=>JSON.stringify(c.vitals))).size===1&&family.every(c=>c.edition===monthEdition(date).key),'New monthly family mismatch');
  const steps=family.flatMap(c=>c.steps);
  if(id==='science-pe'){const p=sciencePresets.pe[n],q=steps.find(s=>s.id==='index');check(q?.kind==='number'&&q.answer===Math.round(p.hr/p.s*100)/100&&q.prompt.includes(String(p.hr))&&q.prompt.includes(String(p.s)), 'Shock index mismatch');check(family[0].vitals.BT===`${p.s}/${p.d} mmHg`,'PE BP mismatch');}
  if(id==='science-renal'){const p=sciencePresets.renal[n],q=steps.find(s=>s.id==='balance'),m=steps.find(s=>s.id==='map');check(q?.kind==='number'&&q.answer===p.water-p.urine&&q.prompt.includes(String(p.water))&&q.prompt.includes(String(p.urine)),'Fluid balance mismatch');check(m?.kind==='scale'&&m.answer===Math.round((p.s+2*p.d)/3),'Renal MAP mismatch');}
  if(id==='science-calcium'){const p=sciencePresets.calcium[n],q=steps.find(s=>s.id==='calcium');check(q?.kind==='scale'&&q.answer===Math.round((1.15-p.ca)*100)/100,'Calcium difference mismatch');}
 }
}
check(scienceMonthly===216,'Science monthly count mismatch');
console.log(`${scienceFamilyIds.length} new complete families; ${newEcg.length} additional ECG cases; ${scienceMonthly} new monthly case instantiations verified.`);
console.log(`Total: ${patientCases.length} cases, ${patientCases.reduce((sum,c)=>sum+c.steps.length,0)} exercises, ${new Set(patientCases.map(c=>c.familyId??c.id)).size} patient encounters, ${patientCases.filter(c=>c.steps.some(s=>s.imageKey)).length} ECG cases, ${patientCases.filter(c=>monthlyCase(c).edition).length} monthly variants.`);

import { recordCompletion, decodeProgress, progressKey, filterProgress, summarizeProgress } from '../src/features/patientCases/caseProgress';
const sample=patientCases[0];const misses=sample.steps.map((_,i)=>i===0);const perfect=sample.steps.map(()=>true);
const first=recordCompletion({},sample,misses,new Date('2026-11-27T10:00:00Z'));
const second=recordCompletion(first,sample,perfect,new Date('2026-11-27T10:05:00Z'));
check(second[sample.id].attempts===2&&second[sample.id].first.correct===1&&second[sample.id].best.correct===sample.steps.length,'Progress first attempt overwritten');
check(JSON.stringify(decodeProgress(JSON.stringify(second)))===JSON.stringify(second),'Progress roundtrip');
check(filterProgress(patientCases,first,'Gentag fejl').length===1&&filterProgress(patientCases,second,'Gentag fejl').length===0,'Missed filter');
check(filterProgress(patientCases,second,'Ikke gennemført').length===patientCases.length-1,'Unfinished filter');
check(summarizeProgress(patientCases,second).firstAccuracy===Math.round(100/sample.steps.length),'First attempt accuracy');
check(progressKey('one')!==progressKey('two'),'Account separation');
let rejected=false;try{recordCompletion({},sample,[]);}catch{rejected=true;}check(rejected,'Incomplete case saved');
rejected=false;try{decodeProgress('{"bad":{}}');}catch{rejected=true;}check(rejected,'Corrupt progress accepted');
console.log('Progress: first/latest/best scores, repeat and unfinished filters, account keys and corrupt storage tests passed.');

import {progressForMonth} from '../src/features/patientCases/caseProgress';
import {currentVitals} from '../src/features/patientCases/caseEngine';
check(Object.keys(progressForMonth(second,'2026-11')).length===1,'Current month completion missing');
check(Object.keys(progressForMonth(second,'2026-12')).length===0,'Old month completion not reset');
const crossMonth=recordCompletion({}, {...sample,edition:'2026-11'}, perfect,new Date('2026-12-01T00:01:00Z'));
check(Object.keys(progressForMonth(crossMonth,'2026-12')).length===0,'Previous edition counted in new month');
const cardiacFlow=patientCases.find(c=>c.id==='cardiac-01')!;
check(cardiacFlow.steps.length===8,'Cardiac flow missing');
check(currentVitals(cardiacFlow,0).BT==='148/86 mmHg','Future vital leaked');
check(currentVitals(cardiacFlow,6).BT==='122/74 mmHg'&&currentVitals(cardiacFlow,7).BT==='94/58 mmHg','Reassessment vital failed');
console.log('Level library monthly completion and progressive vital updates validated.');

for(const c of patientCases){check(c.steps.length>=6,`Case too short: ${c.id}`);check(new Set(c.steps.map(s=>s.prompt)).size===c.steps.length,`Repeated question in case ${c.id}`);}
console.log('All cases have at least six distinct questions; monthly variants retain extended questions.');

import {normalizeShortAnswer} from '../src/features/patientCases/caseEngine';
check(normalizeShortAnswer('  BETA-2. ')===normalizeShortAnswer('beta 2'),'Short answer normalization');
const kindCounts:Record<string,number>={};for(const c of patientCases)for(const step of c.steps){kindCounts[step.kind]=(kindCounts[step.kind]??0)+1;if(step.kind==='short'){for(const a of step.accepted)check(grade(step,a),'Rejected spelling alias');check(!grade(step,'__wrong__'),'Incorrect written answer accepted');}if(step.kind==='classify'){const first=step.items[0].id;const wrong={...step.correct,[first]:step.categories.find(cat=>cat.id!==step.correct[first])!.id};check(!grade(step,wrong),'Wrong category accepted');const partial={...step.correct};delete partial[first];check(!ready(step,partial),'Incomplete classification accepted');}}
console.log('Question distribution: '+JSON.stringify(kindCounts));

import {diagrams,modelOutput} from '../src/features/patientCases/visualModels';
for(const c of patientCases)for(const step of c.steps){if(step.kind==='hotspot'){const regions=diagrams[step.diagram].regions;check(regions.length>=3,'Too few regions');check(regions.every(r=>r.x>=24&&r.x<=296&&r.y>=24&&r.y<=156),'Region clipped');check(!grade(step,regions.find(r=>r.id!==step.correct)!.id),'Wrong region accepted');}if(step.kind==='model'){check(Math.abs(modelOutput(step.model,step.correct,step.fixed)-step.target)<=step.tolerance,'Model goal mismatch');check(!grade(step,step.min-step.increment),'Invalid model value accepted');check(!grade(step,step.initial),'Model starts solved');}if(step.kind==='clues'){check(!grade(step,step.correct.slice(0,-1)),'Partial clues accepted');check(!grade(step,[...step.correct,step.options.find(o=>!step.correct.includes(o.id))!.id]),'Wrong clue accepted');}}
console.log('Visual models, hotspot positions and clue scoring passed.');

check(modelOutput('coRate',60,70)===4.2&&modelOutput('avRate',20,400)===5,'Adjustable rate formulas');
const visualCounts:Record<string,number>={};for(const c of patientCases)for(const step of c.steps){if(['hotspot','model','clues'].includes(step.kind))visualCounts[step.kind]=(visualCounts[step.kind]??0)+1;}check((visualCounts.hotspot??0)>=8&&(visualCounts.model??0)>=5&&(visualCounts.clues??0)>=6,'Missing visual exercise coverage');console.log('Visual exercise distribution: '+JSON.stringify(visualCounts));

check(modelOutput('halfLife',16,8)===25&&modelOutput('drugVolume',3,2)===6,'Pharmacology models');
import {subjectInteractionKeys} from '../src/features/patientCases/subjectInteractions';
for(const key of subjectInteractionKeys){const [id,stepId]=key.split('/');const c=patientCases.find(x=>x.id===id);const step=c?.steps.find(x=>x.id===stepId);check(step&&step.kind!=='choice',`Unapplied subject exercise ${key}`);}
console.log(`${subjectInteractionKeys.length} subject interactions verified; pharmacology models passed.`);

for(let i=0;i<24;i++){const date=new Date(Date.UTC(2026,10+i,15,12));for(const c of patientCases){const rotated=monthlyCase(c,date);for(const step of c.steps){const next=rotated.steps.find(s=>s.id===step.id);check(next?.kind===step.kind,`Monthly question type drift: ${c.id}/${step.id}`);if(c.familyId?.startsWith('science-')&&!['index','balance','map','calcium'].includes(step.id))check(JSON.stringify(next)===JSON.stringify(step),`Monthly exercise overwritten: ${c.id}/${step.id}`);}}}
check(modelOutput('flutterRate',2,300)===150,'Flutter conduction model');
console.log('Monthly interactive formats preserved across 24 months; conduction model passed.');

import {liveRhythmForStep,liveRhythmKeys,caseRhythmSeed} from '../src/features/patientCases/caseRhythms';
import {getRhythm,createTimeline,ecgAmplitude} from '../src/features/ekgTraining/game/rhythmModel';
const liveSteps=patientCases.flatMap(c=>c.steps.flatMap(step=>{const id=liveRhythmForStep(c.id,step);return id?[{key:c.id+'/'+step.id,id,step}]:[];}));
check(liveSteps.length===liveRhythmKeys.length,'Live rhythm mapping drift');
for(const item of liveSteps){const rhythm=getRhythm(item.id);const seed=caseRhythmSeed(item.key,item.step.id,'2026-11');const trace=createTimeline(rhythm,seed,-18,185);const extended=createTimeline(rhythm,seed,-18,370);check(JSON.stringify(trace.beats.filter(b=>b.time<180))===JSON.stringify(extended.beats.filter(b=>b.time<180)),'Extended timeline phase drift');check(Number.isFinite(ecgAmplitude(0,trace,rhythm)),'Invalid ECG waveform');}
for(const id of ['ekg-stemi-01','ekg-potassium-01']){const c=patientCases.find(c=>c.id===id)!;check(c.steps.some(s=>s.imageKey),'Diagnostic image lost');check(!c.steps.some(s=>liveRhythmForStep(c.id,s)),'Diagnostic image replaced with monitor');}
for(const c of patientCases){for(const s of monthlyCase(c,new Date('2027-01-15T12:00:00Z')).steps)check(liveRhythmForStep(c.id,s)===liveRhythmForStep(c.id,c.steps.find(q=>q.id===s.id)!),'Monthly rhythm drift');}
console.log(`${liveSteps.length} patientcase live ECG questions validated; diagnostic images retained.`);

import {rhythmFollowupKeys} from '../src/features/patientCases/rhythmFollowups';
import {readFileSync} from 'node:fs';
const imageLookupSource=readFileSync('src/data/ekg/legacyRecordings.ts','utf8');
for(const c of patientCases)for(const step of c.steps){if(step.imageKey)check(imageLookupSource.includes(step.imageKey+':'),`Missing image lookup ${c.id}/${step.id}`);}
for(const key of rhythmFollowupKeys){const [id,stepId]=key.split('/');const c=patientCases.find(c=>c.id===id);check(c?.steps.some(s=>s.id===stepId),`Unapplied follow-up ${key}`);}
const arrest=patientCases.find(c=>c.id==='arrest-01')!;check(arrest.steps.findIndex(s=>s.id==='organized-after-vf')===arrest.steps.findIndex(s=>s.id==='q2')+1,'Arrest timeline out of order');
check(liveRhythmForStep(arrest.id,arrest.steps.find(s=>s.id==='q2')!)==='vf'&&liveRhythmForStep(arrest.id,arrest.steps.find(s=>s.id==='organized-after-vf')!)==='sinus_tachy','Arrest rhythm transition missing');
console.log(`${rhythmFollowupKeys.length} clinical follow-ups and ECG image references passed.`);

import {microbiologyCases} from '../src/features/patientCases/microbiologyCases';
check(microbiologyCases.length===9,'Missing microbiology variants');
for(const c of microbiologyCases){check(c.steps.length===6&&c.steps.filter(s=>s.kind==='choice').length<=2,'Microbiology exercise mix');check(patientCases.some(x=>x.id===c.id),'Missing microbiology case');}
for(const family of new Set(microbiologyCases.map(c=>c.familyId))){check(microbiologyCases.filter(c=>c.familyId===family).length===3,'Microbiology level coverage');}
console.log('Nine microbiology cases, 54 varied exercises validated.');

import {targetedCases} from '../src/features/patientCases/targetedCases';
check(targetedCases.length===18,'Missing targeted cases');
for(const c of targetedCases){check(c.steps.length===6&&c.steps.every(s=>s.kind!=='choice'),'Targeted question variety');check(patientCases.some(x=>x.id===c.id),'Targeted case missing');}
check((kindCounts.choice??0)/n<.40,'Single-answer multiple choice share must remain below 40%');
console.log('Targeted expansion: 18 cases, 108 questions; conventional MCQ share '+((kindCounts.choice??0)/n*100).toFixed(1)+'%.');

check(targetedCases.every(c=>new Set(c.steps.map(s=>s.id)).size===c.steps.length),'Duplicate targeted exercise ID');
check(targetedCases.flatMap(c=>c.steps).filter(s=>s.kind==='number').every(s=>s.answer>=0),'Numeric keypad inaccessible negative answer');

const savedEdition='2026-12';
const caseFixture={...monthlyCase(patientCases[0],new Date(savedEdition+'-15T12:00:00Z')),edition:savedEdition};
const caseCheckpoint=createCaseCheckpoint(caseFixture,[true,false].slice(0,caseFixture.steps.length-1));
const decodedCase=parseCaseCheckpoint(JSON.stringify(caseCheckpoint));
check(decodedCase!==null,'Checkpoint decode');
const recoveredCase=restoreCaseCheckpoint(caseCheckpoint,patientCases);
check(recoveredCase?.case.edition===savedEdition&&JSON.stringify(recoveredCase.results)===JSON.stringify(caseCheckpoint.results),'Case resume must preserve edition and graded steps');
check(restoreCaseCheckpoint(caseCheckpoint,[{...patientCases[0],intro:'Changed case'}])===null,'Changed content must not resume');
check(restoreCaseCheckpoint({...caseCheckpoint,results:caseFixture.steps.map(()=>true)},patientCases)===null,'Completed case must not resume');
check(restoreCaseCheckpoint(caseCheckpoint,[])===null,'Missing case must not resume');
// A real pre-revision checkpoint from 9042676. No answer key or raw input
// was recorded, so only the exact old monthly case can establish compatibility.
const legacyCheckpoint={version:1 as const,caseId:'trauma-01',edition:savedEdition,fingerprint:'864f7b8b',results:[true,false]};
const legacyRestore=restoreCaseCheckpoint(legacyCheckpoint,patientCases);
check(legacyRestore?.results.join()==='true,false','Original checkpoint must resume');
check(caseAttemptId(legacyCheckpoint)==='legacy-2026-12-864f7b8b','Legacy retry id changed');
check(restoreCaseCheckpoint({...legacyCheckpoint,fingerprint:'deadbeef'},patientCases)===null,'Unknown legacy revision accepted');
const mergePause=backupMergers({uid:'synthetic',guest:false}).get('flashmedic:case-checkpoint:v1:synthetic')!;
const upgraded=createCaseCheckpoint(legacyRestore!.case,[true,false,true],caseAttemptId(legacyCheckpoint));
const oldPause=JSON.stringify(legacyCheckpoint),newPause=JSON.stringify(upgraded);
check(mergePause(oldPause,newPause)===newPause&&mergePause(newPause,oldPause)===newPause,'Upgraded checkpoint regressed');
for(const incompatible of [{attemptId:'other'},{edition:'2027-01'},{results:[false,false,true]},{fingerprint:'deadbeef'}]){
 check(mergePause(oldPause,JSON.stringify({...upgraded,...incompatible}))===oldPause,'Different pause replaced a saved checkpoint');
}
for(const original of patientCases){
 const current={...monthlyCase(original,new Date(savedEdition+'-15T12:00:00Z')),edition:savedEdition};
 const saved=createCaseCheckpoint(current,[false,true],'retry-1');
 const editorial={...original,title:'Ny titel',takeaway:'Opsummering',objectives:['Mål'],sources:[],
  vitals:Object.fromEntries(Object.entries(original.vitals).reverse()),
  steps:original.steps.map(step=>({...step,explanation:'Ny feedback'}))};
 const resumed=restoreCaseCheckpoint(saved,[editorial]);
 check(JSON.stringify(resumed?.results)===JSON.stringify(saved.results)&&resumed?.case.edition===savedEdition,'Editorial revision lost progress: '+original.id);
}
// Use a fixed case without a generated monthly override for independent
// edits to the scenario, answer values, IDs, numeric units and response order.
const fixedCase={...caseFixture,id:'fixed',familyId:'fixed'};
const fixedSave=createCaseCheckpoint(fixedCase,[true,false],'retry-2');
for(const change of [
 {...fixedCase,vitals:{...fixedCase.vitals,Puls:'98/min'}},
 {...fixedCase,steps:[...fixedCase.steps].reverse()},
 ...[{answer:1},{tolerance:2},{unit:'mL'},{id:'other'}].map(patch=>({...fixedCase,
   steps:fixedCase.steps.map(step=>step.kind==='number'?{...step,...patch}:step)})),
 {...fixedCase,steps:fixedCase.steps.map(step=>step.kind==='choice'?{...step,correct:'different'}:step)},
 {...fixedCase,steps:fixedCase.steps.map(step=>step.kind==='choice'?{...step,options:step.options.map(o=>({...o,text:'changed'}))}:step)},
]){
 check(restoreCaseCheckpoint(fixedSave,[change])===null,'Clinical or grading revision reused a prior answer');
}
check(restoreCaseCheckpoint({...fixedSave,edition:'2027-01'},[fixedCase])===null,'Wrong edition accepted');
console.log('Case checkpoints: edition, completed steps and content validation passed.');

import {monitorReadings, measuredRate, monitorRhythm, otherCaseObservations, monitorReadout} from '../src/features/patientCases/patientMonitorModel';
const monitorFixture=monitorReadings({'SpO₂':'94 %','EtCO₂':'4,5 kPa',Puls:'120/min',BT:'108/66 mmHg mellem episoder',RF:'22/min',Temp:'38,2 °C',Glukose:'4 mmol/L'});
check(monitorFixture.saturation==='94 %'&&monitorFixture.co2==='4,5 kPa'&&monitorFixture.pulse==='120/min','Monitor must retain case values and units');
check(monitorFixture.pressure==='108/66 mmHg mellem episoder','Monitor must retain measurement qualifiers');
check(monitorReadings({}).pulse===undefined&&monitorReadings({}).co2===undefined,'Monitor must not invent missing observations');
check(measuredRate('120/min')===120&&measuredRate('22,5/min')===22.5&&measuredRate('0/min')===undefined&&measuredRate('120–140/min')===undefined,'Only exact positive rates drive curves');
check(monitorReadings({Puls:'80/min',HR:'90/min'}).pulse==='90/min','Later recognized alias must win');
for(const c of patientCases)for(const [i,step] of c.steps.entries()){
 const before=JSON.stringify(c);
 const observed=currentVitals(c,i);
 const readings=monitorReadings(observed);
 for(const value of Object.values(readings))check(value===undefined||Object.values(observed).some(raw=>raw.trim()===value),'Monitor may only show current case observations');
 if(step.id==='mobitz-reference')check(monitorRhythm(c.id,step)===undefined,'Comparison strip must not become patient rhythm');
 check(JSON.stringify(c)===before,'Monitor must not mutate case data');
}
const rhythmCase=patientCases.find(c=>c.id==='arrest-01');
const rhythmStep=rhythmCase?.steps.find(s=>s.id==='q2');
check(rhythmStep&&monitorRhythm('arrest-01',rhythmStep)==='vf','Known case rhythm must remain available');
console.log('Patient monitor: observation integrity, missing values, and rhythm mapping checks passed.');

const displayFixture={'Puls':'120/min','BT':'108/66 mmHg mellem episoder','SpO₂':'94 %','RF':'22/min','EtCO₂':'4,5 kPa','Temp':'38,2 °C','Glukose':'4 mmol/L','GCS':'14'};
check(JSON.stringify(otherCaseObservations(displayFixture))===JSON.stringify([['Glukose','4 mmol/L'],['GCS','14']]),'Only non-monitor observations remain on case page');
check(otherCaseObservations({'SpO₂':'94 %','HR':'90/min','NIBP':'120/80 mmHg'}).length===0,'All monitor aliases must be hidden');
const displayedPressure=monitorReadout('pressure',displayFixture.BT);
check(displayedPressure.primary==='108'&&displayedPressure.secondary==='66'&&displayedPressure.unit==='mmHg'&&displayedPressure.qualifier==='mellem episoder','Stacked pressure must retain both values and qualifiers');
check(monitorReadout('co2',displayFixture['EtCO₂']).primary==='4,5'&&monitorReadout('co2',displayFixture['EtCO₂']).unit==='kPa','Capnography must retain original unit and decimal');
check(monitorReadout('pulse','120–140/min').primary==='120–140/min'&&monitorReadout('saturation').primary==='—','Unusual values and absent readings must remain intact');
console.log('ZOLL layout: reading format, missing measurements and monitor-only visibility checks passed.');

// Keep every source step/ID. Unavailable original recordings never earn or lose points.
import {heldCaseRecording,normalizeCaseResults,caseScore} from '../src/features/patientCases/caseRecordingHold';
import {caseCheckpointPrefixMatches} from '../src/features/patientCases/caseCheckpoint';
const recordingSteps=patientCases.flatMap(c=>c.steps.filter(step=>step.imageKey).map(step=>({c,step})));
check(recordingSteps.length===23,'Original recording source steps changed');
check(recordingSteps.filter(({c,step})=>heldCaseRecording(c.id,step)).length===8,'Web recording hold coverage');
check(recordingSteps.every(({c,step})=>heldCaseRecording(c.id,step,false)),'Native original recording fallback escaped');
for(const c of patientCases){
 const all=c.steps.map(()=>true);
 const normalized=normalizeCaseResults(c,all);
 const expected=c.steps.filter(step=>!heldCaseRecording(c.id,step)).length;
 check(expected>0&&caseScore(normalized).total===expected&&caseScore(normalized).correct===expected,'Held step scored: '+c.id);
 const record=recordCompletion({},c,all)[c.id];
 check(record.latest.correct===expected&&record.latest.total===expected&&record.missedStepIds?.length===0,'Held step altered score: '+c.id);
}
const originalImageCase=patientCases.find(c=>c.id==='ekg-stemi-01')!;
const imageCase={...monthlyCase(originalImageCase,new Date(savedEdition+'-15T12:00:00Z')),edition:savedEdition};
const firstHeld=imageCase.steps.findIndex(step=>heldCaseRecording(imageCase.id,step));
check(firstHeld>=0&&firstHeld<imageCase.steps.length-1,'No resumable held step fixture');
const legacyPrefix=imageCase.steps.slice(0,firstHeld+1).map(()=>true);
const {imagePolicy: _, ...previousImagePause}=createCaseCheckpoint(imageCase,legacyPrefix,'recording-pause');
const oldImagePause={...previousImagePause,results:legacyPrefix};
const recoveredImagePause=restoreCaseCheckpoint(oldImagePause,patientCases)!;
check(recoveredImagePause.results[firstHeld]===null&&recoveredImagePause.legacyImagesSkipped,'Legacy recording result reused');
const upgradedImagePause=createCaseCheckpoint(imageCase,[...recoveredImagePause.results,true],'recording-pause');
check(caseCheckpointPrefixMatches(oldImagePause,upgradedImagePause,patientCases),'Legacy prefix could not migrate');
check(caseAttemptId(oldImagePause)===caseAttemptId(upgradedImagePause),'Legacy attempt ID changed');
check(parseCaseCheckpoint(JSON.stringify(upgradedImagePause))?.results[firstHeld]===null,'Ungraded checkpoint corrupt');
const oldScore={attempts:1,attemptIds:['old-score'],first:{correct:2,total:6},latest:{correct:2,total:6},best:{correct:2,total:6},completedAt:'2026-12-01T00:00:00Z'};
const oldRecord=decodeProgress(JSON.stringify({[imageCase.id]:oldScore}));
check(JSON.stringify(oldRecord[imageCase.id])===JSON.stringify(oldScore),'Historical record rewritten');
const newRecord=recordCompletion(oldRecord,imageCase,imageCase.steps.map(()=>true),new Date(), 'contained-score')[imageCase.id];
check(newRecord.first.total===6&&newRecord.attempts===2&&newRecord.receipts?.[0]?.attemptId==='contained-score','Historical scores/ID lost');
console.log('ECG containment: all 23 original source steps retained, eight web and 23 native recording holds, legacy checkpoint migration, historical scores and synthetic scoring passed.');
