import assert from "node:assert/strict";
import { categories, questions } from "../src/features/questionBank/questions";
import { lupSubjects } from "../src/features/questionBank/lupSubjects";
import { applyAnswers, decodeProgress, eligible, makeSession } from "../src/features/questionBank/model";
assert.equal(new Set(questions.map(q=>q.id)).size,questions.length);
assert.equal(new Set(questions.map(q=>q.prompt)).size,questions.length);
for(const category of categories){assert.ok(questions.some(q=>q.category===category));assert.ok(questions.filter(q=>q.category===category&&q.level==="Elev").length>=4,`For få introduktionsspørgsmål i ${category}`);assert.ok(lupSubjects[category].pages.length>0);}
assert.deepEqual(Object.keys(lupSubjects).sort(),[...categories].sort());
for(const q of questions){assert.equal(q.choices.length,4);assert.equal(new Set(q.choices).size,4);assert.ok(q.correct>=0&&q.correct<4);assert.ok(q.explanation&&q.reference.startsWith("https://"));}
const all=eligible(categories,"Alle","training",{});
const session=makeSession(all,100,"training",{},0,()=>0.5);
assert.equal(session.length,Math.min(100,questions.length));
const fullSession=makeSession(all,questions.length,"training",{},0,()=>0.5);
assert.equal(fullSession.length,questions.length);
assert.equal(new Set(fullSession.map(q=>q.id)).size,questions.length);
assert.equal(new Set(session.map(q=>q.id)).size,session.length);
for(const q of session)assert.deepEqual([...q.order].sort(),[0,1,2,3]);
const id=questions[0].id;
const p=applyAnswers({},[{id,correct:false}],0);
assert.equal(eligible(categories,"Alle","review",p).length,1);
const fixed=applyAnswers(p,[{id,correct:true}],0);
assert.equal(fixed[id].attempts,2);assert.equal(fixed[id].correct,1);assert.equal(eligible(categories,"Alle","review",fixed).length,0);
assert.deepEqual(decodeProgress(JSON.stringify(fixed)),fixed);
assert.throws(()=>decodeProgress("[]"));
assert.equal(makeSession([],10,"training",{}).length,0);
assert.ok(eligible(categories,"Elev","exam",{}).every(q=>q.level==="Elev"));
console.log("Question bank validated:",questions.length,"questions");
