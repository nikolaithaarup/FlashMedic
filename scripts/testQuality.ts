import { encounters, nextPhase, firstAction } from "../src/features/patientCases/encounters";
import assert from "node:assert/strict";
import {questions} from "../src/features/questionBank/questions";
import {makeSession} from "../src/features/questionBank/model";
import {decodeSession,encodeSession,sessionKey} from "../src/features/questionBank/session";
import {caseTopics,evidence,moduleTopics,objectiveRoute,stationTopics} from "../src/features/stats/objectives";
import {relatedTheory} from "../src/features/patientCases/relatedTheory";
import {patientCases} from "../src/features/patientCases/cases";
import {courses} from "../src/features/guidedModules/navigation";
import {auscultationLessons} from "../src/features/auscultation/lessons";
import {blankTopic} from "../src/features/theory/learning/progress";

const deck=makeSession(questions,10,"training",{});
const snapshot=encodeSession({mode:"training",deck,index:0,selected:0,confirmed:true,answers:[{id:deck[0].id,option:0,correct:false}]});
assert.notEqual(sessionKey("a:b","c"),sessionKey("a","b:c"));
assert.equal(decodeSession(snapshot)?.answers[0].correct,deck[0].correct===0);
assert.deepEqual(decodeSession(snapshot)?.deck,deck);
assert.equal(decodeSession(snapshot,["other"]),null);
for(const patch of [{index:10},{mode:"exam"},{version:2},{options:[-1]},{deck:[{id:deck[0].id,order:[1,1,1,1]}]}]){
 assert.equal(decodeSession(JSON.stringify({...JSON.parse(snapshot),...patch})),null);
}
for(const c of patientCases){
 const {route,reading,missing}=relatedTheory(c);
 assert.ok(route && reading.length && !missing,c.id);
 assert.ok(reading.every(source=>!source.url.includes("/details/books/")&&
   !/^https:\/\/(www\.msdmanuals\.com\/professional|produktresume\.dk)\/?$/.test(source.url)),c.id);
}
assert.equal(Object.keys(stationTopics).length,16);
for(const l of [...courses.drug,...courses.vgas,...auscultationLessons])assert.ok(moduleTopics[l.id],l.id);
for(const id of Object.keys(caseTopics))assert.ok(patientCases.some(c=>(c.familyId??c.id)===id),id);
for(const id of Object.keys(moduleTopics))assert.ok([...courses.drug,...courses.vgas,...auscultationLessons].some(l=>l.id===id),id);
for(const id of [...Object.values(caseTopics),...Object.values(moduleTopics),...Object.values(stationTopics)])assert.ok(objectiveRoute(id),id);
const now="2026-12-01T10:00:00Z";
const result={questionId:"a",revisitStepId:"b",concept:"c",correct:false,selfAssessed:false};
const attempts=[{id:"1",startedAt:now,results:[result,{...result,questionId:"oral",selfAssessed:true}]},
 {id:"2",startedAt:"2026-12-02T10:00:00Z",results:[{...result,correct:true}]}];
assert.deepEqual(evidence({version:1,topics:{x:{...blankTopic(now),attempts:attempts.reverse()}}}),{correct:1,total:2,self:1,missed:[]});
console.log("Practice resume, scoped drills, objective references, revision and separate self-assessment passed.");

for(const e of encounters){
 assert.ok(patientCases.some(c=>c.id===e.caseId),e.caseId);
 assert.ok(objectiveRoute(e.topic),e.topic);
 assert.equal(e.survey.length,5);
 if(e.id==="mixed")assert.ok(firstAction(e,1)&&firstAction(e,2));
 if(e.id==="child")assert.ok(firstAction(e,2));
 if(e.id==="collision")assert.ok(firstAction(e,2)&&firstAction(e,3));
 assert.equal(e.handover.length,5);
 assert.equal(nextPhase(e,"decision",e.priority),"reassess");
 assert.equal(nextPhase(e,"decision",1-e.priority),"recover");
 assert.equal(nextPhase(e,"check",e.repeat),"handover");
 assert.equal(nextPhase(e,"check",1-e.repeat),"compare");
}
console.log(encounters.length,"review encounters and all decision paths verified.");
