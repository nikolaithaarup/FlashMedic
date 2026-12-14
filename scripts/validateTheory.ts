import assert from "node:assert/strict";
import {courses,lessons,courseLessons,lessonById} from "../src/features/theory/lessons";
import {changeReadingStatus,decodeTheoryProgress,theoryProgressKey} from "../src/features/theory/progress";
import {questions} from "../src/features/questionBank/questions";
import {modelOutput,diagrams} from "../src/features/patientCases/visualModels";
import {grade,ready} from "../src/features/patientCases/caseEngine";

assert.equal(new Set(courses.map(c=>c.id)).size,courses.length);
assert.equal(new Set(lessons.map(l=>l.id)).size,lessons.length);
const bank=new Map(questions.map(q=>[q.id,q]));
for(const c of courses){assert.ok(courseLessons(c.id).length>0);assert.ok(c.pages.length>0);}
for(const l of lessons){
  assert.ok(courses.some(c=>c.id===l.course));assert.equal(lessonById(l.id),l);
  assert.ok(l.sections.length>=2&&l.sections.every(([title,text])=>title.trim()&&text.trim()));
  assert.ok(l.minutes>0&&l.objective.trim()&&l.clinical.trim()&&l.recall.prompt.trim()&&l.recall.points.length>=2);
  assert.ok(l.sources.length>0&&l.sources.every(s=>s.title.trim()&&s.url.startsWith("https://")));
  assert.ok(l.questionIds.length>=3&&new Set(l.questionIds).size===l.questionIds.length);
  for(const id of l.questionIds){assert.ok(bank.has(id),"Missing question "+id+" in "+l.id);assert.equal(bank.get(id)?.level,"Elev");}
  if(l.hotspot){assert.ok(diagrams[l.hotspot.diagram].regions.some(r=>r.id===l.hotspot!.correct));assert.ok(ready(l.hotspot,l.hotspot.correct));assert.ok(grade(l.hotspot,l.hotspot.correct));assert.equal(grade(l.hotspot,null),false);}
}
assert.ok(Math.abs(modelOutput("co",70,80)-5.6)<1e-8);
assert.equal(modelOutput("mv",500,12),6);
assert.equal(modelOutput("av",500,12),4.2);
assert.equal(modelOutput("mv",250,24),6);
assert.equal(modelOutput("av",250,24),2.4);
const store=new Map<string,string>();
const a=theoryProgressKey("synthetic-a"),b=theoryProgressKey("synthetic-b"),g=theoryProgressKey("local-guest");
assert.equal(new Set([a,b,g]).size,3);
store.set(a,changeReadingStatus(null,"cardiac-output",true));
store.set(b,changeReadingStatus(null,"ventilation",true));
assert.deepEqual(decodeTheoryProgress(store.get(a)??null),["cardiac-output"]);
assert.deepEqual(decodeTheoryProgress(store.get(b)??null),["ventilation"]);
assert.deepEqual(decodeTheoryProgress(store.get(g)??null),[]);
assert.equal(changeReadingStatus(store.get(a)!,"cardiac-output",true),store.get(a));
assert.deepEqual(decodeTheoryProgress(changeReadingStatus(store.get(a)!,"cardiac-output",false)),[]);
assert.throws(()=>decodeTheoryProgress('{"invalid":true}'));
assert.throws(()=>changeReadingStatus("invalid","ventilation",true));
assert.deepEqual(decodeTheoryProgress(changeReadingStatus('["future-lesson"]',"blood",true)),["blood","future-lesson"]);
console.log("Theory validated:",courses.length,"courses,",lessons.length,"lessons; linked Elev questions, models, diagrams and separate reading status.");
