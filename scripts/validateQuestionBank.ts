import { checkEditorialCoverage } from "./lib/editorialCoverage";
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
for (let seed = 1; seed <= 30; seed++) {
  let state = seed;
  const exam = makeSession(all,20,"exam",{},0,() => (state = (Math.imul(state,1664525) + 1013904223) >>> 0) / 2**32);
  assert.equal(new Set(exam.map(q => q.category)).size, categories.length);
  assert.equal(new Set(exam.map(q => q.id)).size, 20);
  assert.deepEqual(["Elev", "Behandler", "Paramediciner"].map(level => exam.filter(q => q.level === level).length), [12,6,2]);
}
assert.equal(makeSession([all[0], all[0]], 20, "exam", {}).length, 1);
assert.ok(makeSession(eligible(["EKG"], "Elev", "exam", {}), 10, "exam", {}).every(q => q.category === "EKG" && q.level === "Elev"));

// A learner should not be able to pick the key by spotting three identical
// qualifiers. Keep this narrower than the non-blocking length screen.
const revised = [
  "hyg-03", "ger-05", "ger-07", "ger-11", "sik-02", "sik-07", "sik-11",
  "uds-01", "uds-02", "pat-03", "mik-09", "pat-26", "vga-13", "sik-10",
  "tra-13", "vga-25", "mik-19", "pra-10", "kom-13",
];
for (const key of revised) {
  const item = questions.find(q => q.id === key)!;
  const wrong = item.choices.filter((_, i) => i !== item.correct);
  assert.ok(!wrong.every(t => /\b(?:kun|altid|aldrig|nødvendigvis|enhver|udelukkende)\b/i.test(t)), key);
  const opening = (text: string) => text.split(/[ ,]/)[0];
  const prefixes = new Set(wrong.map(opening));
  if (prefixes.size === 1) assert.ok(prefixes.has(opening(item.choices[item.correct])), key);
}
function keyText(key: string) {
  const q = questions.find(item => item.id === key)!;
  return q.choices[q.correct];
}
assert.match(keyText("vga-25"), /forhøjet arterielt CO₂/i);
assert.match(keyText("vga-13"), /vævet.*optaget ilt/i);
assert.match(keyText("pra-10"), /systoliske.*for højt/i);
assert.match(keyText("tra-13"), /^Indad.*udvides/);
assert.match(keyText("sik-07"), /den unge selv/i);
assert.match(keyText("kom-13"), /^Hvad /);
checkEditorialCoverage(process.argv.includes("--update-review"));
console.log("Question bank validated:",questions.length,"questions");
