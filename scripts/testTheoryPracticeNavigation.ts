import { bundledFlashcards } from "../src/data/bundledFlashcards";
import { questions } from "../src/features/questionBank/questions";
import { topicExercises } from "../src/features/theory/learning/topicExercises";
import { topicPractice, questionLesson, flashcardLesson, resolvePracticeFocus } from "../src/features/theory/learning/topicPractice";
import assert from "node:assert/strict";
import { lessonById } from "../src/features/theory/lessons";
import { lessonPracticePath } from "../src/features/theory/catalogue";
import { learningPath, learningSubjects, parseLearningRoute, type LearningRoute } from "../src/features/theory/learning/catalogue";
import { ownedPracticeReturn, practiceReturnFromHash, theoryPracticePath, validatedPracticeReturn, type TheoryPracticeContext } from "../src/features/theory/learning/practiceNavigation";

const lesson = lessonById("heart-anatomy")!;
const result: LearningRoute = { view: "topic", subject: "heart", topic: "heart-anatomy", assessment: true };
const focused = "/#/question-bank?lesson=heart-anatomy&returnSubject=heart&returnTopic=heart-anatomy&returnTest=1";
assert.equal(theoryPracticePath(lesson, result), focused, "The focused quiz URL carries a structured topic-result origin across reload");
const restored = practiceReturnFromHash(focused.slice(1));
assert.deepEqual(restored, result);
assert.equal(learningPath(restored!), "/#/theory?subject=heart&topic=heart-anatomy&test=1");
assert.deepEqual(parseLearningRoute(learningPath(restored!).slice(1)), result, "Returning resolves to the new player instead of the legacy lesson");

assert.equal(theoryPracticePath(lesson), lessonPracticePath(lesson), "Original legacy QBank URLs stay byte-for-byte unchanged");
assert.equal(practiceReturnFromHash("#/question-bank?lesson=heart-anatomy"), undefined, "Original lesson links acquire no new-topic destination");
assert.equal(theoryPracticePath(lesson, { view: "legacy" }), lessonPracticePath(lesson));

// Every declared topic→lesson relation must survive a URL round trip. A known
// lesson is insufficient on its own: it must belong to this particular topic.
let mappedRelations = 0;
for (const subject of learningSubjects) {
  for (const topic of subject.topics) {
    for (const legacyId of topic.legacyLessonIds) {
      const related = lessonById(legacyId)!;
      assert.ok(related);
      const origin: LearningRoute = { view: "topic", subject: subject.id, topic: topic.id, assessment: true };
      assert.deepEqual(practiceReturnFromHash(theoryPracticePath(related, origin).slice(1)), origin);
      const stepOrigin: LearningRoute = { view: "topic", subject: subject.id, topic: topic.id, step: topic.steps[0].id };
      assert.deepEqual(practiceReturnFromHash(theoryPracticePath(related, stepOrigin).slice(1)), stepOrigin, "Only actual topic steps can be resumed");
      mappedRelations++;
    }
  }
}

const invalidOrigins: LearningRoute[] = [
  { view: "home" },
  { view: "subject", subject: "heart" },
  { view: "topic", subject: "missing", topic: "heart-anatomy" },
  { view: "topic", subject: "skin", topic: "heart-anatomy" },
  { view: "topic", subject: "heart", topic: "blood-flow" },
  { view: "topic", subject: "heart", topic: "heart-anatomy", step: "skin-layers-dermis" },
  { view: "topic", subject: "heart", topic: "heart-anatomy", step: "" },
];
for (const origin of invalidOrigins) {
  assert.equal(validatedPracticeReturn(lesson.id, origin), undefined);
  assert.equal(theoryPracticePath(lesson, origin), lessonPracticePath(lesson), "Invalid origins preserve original lesson fallback");
}
assert.equal(validatedPracticeReturn("missing-lesson", result), undefined);
assert.equal(validatedPracticeReturn("found-tissue-skin", result), undefined, "A skin lesson cannot return to a heart topic");

const validHash = focused.slice(1);
for (const hash of [
  validHash.replace("#/question-bank", "#/theory"),
  validHash.replace("returnSubject=heart", "returnSubject=skin"),
  validHash.replace("returnTopic=heart-anatomy", "returnTopic=blood-flow"),
  validHash.replace("lesson=heart-anatomy", "lesson=found-tissue-skin"),
  validHash.replace("returnTest=1", "returnTest=true"),
  validHash.replace("returnTest=1", "returnTest=0"),
  validHash + "&returnStep=missing-step",
  validHash + "&returnTopic=heart-anatomy",
  validHash + "&lesson=heart-anatomy",
  "#/question-bank?lesson=heart-anatomy&returnTo=https%3A%2F%2Fexample.invalid%2F",
  "#/question-bank?lesson=heart-anatomy&returnSubject=https%3A%2F%2Fexample.invalid&returnTopic=heart-anatomy",
]) assert.equal(practiceReturnFromHash(hash), undefined, `Malformed/unrelated return context must be ignored: ${hash}`);

const accountA: TheoryPracticeContext = { owner: "synthetic-account-a", lessonId: lesson.id, returnTo: restored };
assert.deepEqual(ownedPracticeReturn(accountA, "synthetic-account-a"), result, "The same native account can return to its topic result");
for (const owner of ["synthetic-account-b", "local-guest", null, undefined]) {
  assert.equal(ownedPracticeReturn(accountA, owner), undefined, "Account switch/sign-out cannot reuse another learner's in-memory origin");
}
const guest = { ...accountA, owner: "local-guest" };
assert.deepEqual(ownedPracticeReturn(guest, "local-guest"), result);
assert.equal(ownedPracticeReturn(guest, "synthetic-account-a"), undefined);
assert.equal(ownedPracticeReturn({ ...accountA, lessonId: "found-tissue-skin" }, accountA.owner), undefined, "Owner match alone cannot authorise an unrelated destination");
assert.equal(ownedPracticeReturn(null, accountA.owner), undefined);
assert.ok(!theoryPracticePath(lesson, restored).includes(accountA.owner), "Public route context contains no account identifier or learner evidence");

console.log(`Theory practice return navigation passed: ${mappedRelations} curriculum relations, result/step reload routes, legacy fallback, malformed URLs and account/guest isolation.`);

const questionIds = new Set(questions.map(q => q.id));
const directQuestions = new Set<string>();
let foundations = 0;
const topics = learningSubjects.flatMap(s => s.topics);
assert.deepEqual(Object.keys(topicExercises).sort(), topics.map(t => t.id).sort());
for (const subject of learningSubjects) {
  for (const topic of subject.topics) {
    const practice = topicPractice(topic)!;
    const origin: LearningRoute = { view: "topic", subject: subject.id, topic: topic.id, assessment: true };
    const reloaded = practiceReturnFromHash(theoryPracticePath(practice.anchor, origin).slice(1));
    const focus = resolvePracticeFocus(practice.anchor, reloaded)!;
    assert.equal(focus.id, topic.id);
    assert.deepEqual(focus.questionIds, practice.ids);
    assert.ok(practice.ids.length && practice.ids.length === new Set(practice.ids).size);
    assert.equal(focus.title.startsWith("Relateret grundviden"), practice.foundations);
    if (practice.foundations) foundations++;
    for (const id of practice.ids) {
      assert.ok(questionIds.has(id), id);
      if (practice.foundations) {
        assert.notEqual(questionLesson(id)?.topic, topic.id);
      } else {
        assert.ok(!directQuestions.has(id), "Ambiguous primary topic for " + id);
        directQuestions.add(id);
        assert.equal(questionLesson(id)?.topic, topic.id);
      }
    }
  }
}
for (const [topic, term] of [
  ["pharm-beta-blockers","metoprolol"], ["pharm-fentanyl-naloxone","fentanyl"],
  ["pharm-ondansetron","ondansetron"], ["pharm-benzodiazepines","midazolam"],
] as const) {
  const match = topicExercises[topic];
  assert.equal(match.kind, "direct");
  assert.ok(questions.some(q => match.ids.includes(q.id) && q.prompt.toLowerCase().includes(term)), topic);
}
assert.equal(resolvePracticeFocus(lesson), lesson);
assert.equal(resolvePracticeFocus(lesson, {view:"topic", subject:"skin", topic:"skin-layers"}), lesson);
assert.equal(questionLesson("invalid"), undefined);
assert.equal(flashcardLesson({id:"unmapped"}), undefined);
assert.equal(flashcardLesson({id:"farmakodynamik_020", learningObjectiveId:"lo.farmakologi.farmakodynamik.grundlag"})?.topic, "pharm-fentanyl-naloxone");
let linkedCards = 0;
for (const card of bundledFlashcards) {
  const link = flashcardLesson(card);
  if (!link) continue;
  assert.ok(topics.some(t => t.id === link.topic));
  linkedCards++;
}
console.log("Practice links:", topics.length - foundations, "direct topics,", foundations, "related foundations,", directQuestions.size, "questions,", linkedCards, "cards.");
