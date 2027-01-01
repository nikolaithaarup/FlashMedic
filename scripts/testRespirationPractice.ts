import assert from "node:assert/strict";
import { bundledFlashcards } from "../src/data/bundledFlashcards";
import { learningSubjects } from "../src/features/theory/learning/catalogue";
import { ownedRelatedPractice, subjectPracticeOptions, practiceActivityFromHash, practiceSubjectFromHash, respirationCardTopicTags, eligibleRelatedCase, eligibleRelatedCard } from "../src/features/theory/learning/relatedPractice";
import { subjectPracticeRegistry } from "../src/features/theory/learning/subjectPracticeRegistry";
import { topicPractice } from "../src/features/theory/learning/topicPractice";
import { caseTopics, moduleTopics } from "../src/features/stats/objectives";

assert.equal(learningSubjects.length,27);
assert.deepEqual(Object.keys(subjectPracticeRegistry).sort(), learningSubjects.map(s=>s.id).sort());
for (const subject of learningSubjects) {
  const entry=subjectPracticeRegistry[subject.id], options=subjectPracticeOptions(bundledFlashcards,subject.id)!;
  const topicIds=new Set(subject.topics.map(t=>t.id));
  const direct=[...new Set(subject.topics.map(topicPractice).filter(p=>p&&!p.foundations).flatMap(p=>p!.ids))];
  assert.ok(direct.length);
  assert.deepEqual(options.questionFocus.questionIds,direct);
  for (const [actual,expected] of [[options.cards.map(c=>c.id),entry.cardIds],[options.cases.map(c=>c.id),entry.caseIds],[options.gas.map(x=>x.id),entry.vgasIds],[options.drug.map(x=>x.id),entry.drugIds],[options.auscultation.map(x=>x.id),entry.auscultationIds]] as const) {
    assert.equal(new Set(expected).size,expected.length);
    assert.deepEqual(actual,expected,subject.id);
  }
  assert.ok(options.cards.every(eligibleRelatedCard));
  assert.ok(options.cases.every(c=>eligibleRelatedCase(c)&&topicIds.has(caseTopics[c.familyId??c.id])));
  assert.ok([...options.gas,...options.drug,...options.auscultation].every(l=>topicIds.has(moduleTopics[l.id])));
  assert.equal(practiceSubjectFromHash("#/question-bank?practiceSubject="+subject.id,"questionBank"),subject.id);
  console.log(subject.id, direct.length,options.cards.length,options.cases.length,options.gas.length,options.drug.length,options.auscultation.length,options.generalEkg);
}
const broad=subjectPracticeOptions(bundledFlashcards,"respiration")!;
assert.equal(Object.values(respirationCardTopicTags).flat().length,29);
assert.equal(Object.keys(respirationCardTopicTags).length,23);
assert.equal(broad.cards.length,23);
assert.equal(broad.questionFocus.questionIds.length,26);
assert.equal(broad.cases.length,4);
assert.equal(broad.gas.length,3);
assert.equal(subjectPracticeOptions([],"respiration")!.cards.length,0);
const opted=broad.cards[0];
assert.equal(subjectPracticeOptions([opted,opted],"respiration")!.cards.length,1);
assert.equal(subjectPracticeOptions([{...opted,reviewStatus:"retired"}],"respiration")!.cards.length,0);
assert.equal(subjectPracticeOptions([{...opted,imageKey:"held"}],"respiration")!.cards.length,0);
const origin={view:"subject" as const,subject:"respiration"}, activity={kind:"cases" as const,subjectId:"respiration"};
assert.ok(ownedRelatedPractice({owner:"a",origin,activity},"a"));
assert.equal(ownedRelatedPractice({owner:"a",origin,activity},"b"),undefined);
assert.equal(ownedRelatedPractice({owner:"a",origin:{...origin,subject:"heart"},activity},"a"),undefined);
assert.equal(ownedRelatedPractice({owner:"a",origin:{...origin,topic:"resp-gas-exchange"},activity},"a"),undefined);
assert.equal(practiceSubjectFromHash("#/patient-cases?practiceSubject=respiration","patientCases"),"respiration");
for(const invalid of ["respiration&practiceSubject=heart","__proto__","not-a-subject","respiration&lesson=ventilation"]) assert.equal(practiceSubjectFromHash("#/question-bank?practiceSubject="+invalid,"questionBank"),undefined);
assert.deepEqual(practiceActivityFromHash("#/vgas/learn?lesson=gas-patterns&practiceSubject=respiration","bloodGasLearn"),{kind:"vgas",lessonId:"gas-patterns",subjectId:"respiration"});
assert.equal(practiceActivityFromHash("#/vgas/learn?lesson=gas-patterns&practiceSubject=law","bloodGasLearn"),undefined);
assert.equal(practiceActivityFromHash("#/vgas/learn?lesson=gas-patterns&lesson=gas-method&practiceSubject=respiration","bloodGasLearn"),undefined);
assert.deepEqual(practiceActivityFromHash("#/ekg?practiceSubject=cardiology","ekgTrainingHome"),{kind:"ekg",subjectId:"cardiology"});
assert.equal(practiceActivityFromHash("#/ekg?practiceSubject=respiration","ekgTrainingHome"),undefined);
assert.deepEqual(practiceActivityFromHash("#/drug-calculation/round?lesson=drug-dose&practiceSubject=pharmacology","drugCalcRound"),{kind:"drug",lessonId:"drug-dose",subjectId:"pharmacology"});
assert.equal(practiceActivityFromHash("#/drug-calculation/round?lesson=gas-patterns&practiceSubject=pharmacology","drugCalcRound"),undefined);
assert.equal(practiceActivityFromHash("#/vgas/values?lesson=gas-patterns&practiceSubject=respiration","bloodGasValueTrainer"),undefined);
console.log("All 27 whole-subject mappings, deduplication, and scope passed");
