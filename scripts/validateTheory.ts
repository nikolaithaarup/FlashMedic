import assert from "node:assert/strict";
import { courses, lessons, courseLessons, lessonById } from "../src/features/theory/lessons";
import { curriculumCoverage } from "../src/features/theory/curriculum";
import { defaultTheoryFilter, matchingLessons, parseTheoryRoute, theoryPath, questionBankLessonFromHash, lessonPracticePath } from "../src/features/theory/catalogue";
import { changeReadingStatus, decodeTheoryProgress, theoryProgressKey } from "../src/features/theory/progress";
import { measuredFluidBalance, relativeOxygenDelivery } from "../src/features/theory/theoryModels";
import { questions } from "../src/features/questionBank/questions";
import { modelOutput, diagrams } from "../src/features/patientCases/visualModels";
import { grade, ready } from "../src/features/patientCases/caseEngine";

assert.equal(new Set(courses.map(course => course.id)).size, courses.length);
assert.equal(new Set(lessons.map(lesson => lesson.id)).size, lessons.length);
assert.equal(new Set(lessons.map(lesson => lesson.title)).size, lessons.length, "Duplicate lesson titles obscure navigation");
const bank = new Map(questions.map(question => [question.id, question]));
const rank = { Elev: 0, Behandler: 1, Paramediciner: 2 };
for (const course of courses) {
  assert.ok(courseLessons(course.id).length > 0, "Empty course " + course.id);
  assert.ok(course.pages.length > 0 && course.pages.every(page => Number.isInteger(page) && page >= 1 && page <= 62));
  assert.ok(course.title.trim() && course.description.trim() && course.subject.trim());
}
for (const lesson of lessons) {
  assert.ok(courses.some(course => course.id === lesson.course));
  assert.equal(lessonById(lesson.id), lesson);
  assert.ok(lesson.sections.length >= 2 && lesson.sections.every(([title, text]) => title.trim() && text.trim()));
  assert.equal(new Set(lesson.sections.map(([title]) => title)).size, lesson.sections.length, "Repeated section in " + lesson.id);
  assert.ok(lesson.minutes > 0 && lesson.objective.trim() && lesson.clinical.trim() && lesson.recall.prompt.trim() && lesson.recall.points.length >= 2);
  assert.ok(lesson.sources.length > 0 && lesson.sources.every(source => source.title.trim() && new URL(source.url).protocol === "https:"));
  assert.equal(new Set(lesson.sources.map(source => source.url)).size, lesson.sources.length, "Duplicate source in " + lesson.id);
  assert.ok(lesson.questionIds.length >= 3 && new Set(lesson.questionIds).size === lesson.questionIds.length, lesson.id + " needs distinct targeted questions");
  for (const id of lesson.questionIds) {
    const question = bank.get(id);
    assert.ok(question, "Missing question " + id + " in " + lesson.id);
    assert.ok(rank[question.level] <= rank[lesson.level ?? "Elev"], "Question " + id + " exceeds the lesson level in " + lesson.id);
  }
  if (lesson.hotspot) {
    assert.ok(diagrams[lesson.hotspot.diagram].regions.some(region => region.id === lesson.hotspot!.correct));
    assert.ok(ready(lesson.hotspot, lesson.hotspot.correct));
    assert.ok(grade(lesson.hotspot, lesson.hotspot.correct));
    assert.equal(grade(lesson.hotspot, null), false);
    const wrong = diagrams[lesson.hotspot.diagram].regions.find(region => region.id !== lesson.hotspot!.correct)!;
    assert.equal(grade(lesson.hotspot, wrong.id), false);
  }
}
assert.ok(lessons.filter(lesson => (lesson.level ?? "Elev") === "Elev").length > lessons.length / 2, "Elev must remain the priority");
// Every LUP crosswalk must point to implemented material, and every course must have a place in it.
assert.equal(new Set(curriculumCoverage.map(area => area.id)).size, curriculumCoverage.length);
for (const area of curriculumCoverage) {
  assert.ok(area.pages.length && area.boundary.trim());
  for (const id of area.courses) assert.ok(courses.some(course => course.id === id), "Missing curriculum course " + id);
}
for (const course of courses) assert.ok(curriculumCoverage.some(area => area.courses.includes(course.id)), "Unmapped course " + course.id);

const close = (actual: number, expected: number) => assert.ok(Math.abs(actual - expected) < 1e-8, actual + " != " + expected);
close(modelOutput("co", 70, 80), 5.6);
assert.equal(modelOutput("mv", 500, 12), 6);
assert.equal(modelOutput("av", 500, 12), 4.2);
assert.equal(modelOutput("mv", 250, 24), 6);
assert.equal(modelOutput("av", 250, 24), 2.4);
assert.equal(modelOutput("av", 150, 12), 0);
assert.equal(modelOutput("halfLife", 0, 4), 100);
assert.equal(modelOutput("halfLife", 4, 4), 50);
assert.equal(modelOutput("halfLife", 8, 4), 25);
assert.equal(relativeOxygenDelivery(100, 98, 100), 100);
assert.equal(relativeOxygenDelivery(50, 98, 100), 50);
assert.equal(relativeOxygenDelivery(100, 98, 50), 50);
assert.equal(relativeOxygenDelivery(50, 98, 50), 25);
close(relativeOxygenDelivery(100, 100, 100), 10000 / 98);
assert.throws(() => relativeOxygenDelivery(100, 101, 100));
assert.throws(() => relativeOxygenDelivery(NaN, 98, 100));
assert.equal(measuredFluidBalance(2000, 1700), 300);
assert.equal(measuredFluidBalance(500, 1700), -1200);
assert.equal(measuredFluidBalance(0, 0), 0);
assert.throws(() => measuredFluidBalance(-1, 0));

const store = new Map<string, string>();
const a = theoryProgressKey("synthetic-a"), b = theoryProgressKey("synthetic-b"), guest = theoryProgressKey("local-guest");
assert.equal(new Set([a, b, guest, theoryProgressKey("synthetic/a")]).size, 4);
store.set(a, changeReadingStatus(null, "cardiac-output", true));
store.set(b, changeReadingStatus(null, "ventilation", true));
assert.deepEqual(decodeTheoryProgress(store.get(a) ?? null), ["cardiac-output"]);
assert.deepEqual(decodeTheoryProgress(store.get(b) ?? null), ["ventilation"]);
assert.deepEqual(decodeTheoryProgress(store.get(guest) ?? null), []);
assert.equal(changeReadingStatus(store.get(a)!, "cardiac-output", true), store.get(a));
assert.deepEqual(decodeTheoryProgress(changeReadingStatus(store.get(a)!, "cardiac-output", false)), []);
for (const invalid of ['{"invalid":true}', 'null', '[12]', '[""]', 'invalid']) assert.throws(() => decodeTheoryProgress(invalid));
assert.throws(() => changeReadingStatus("invalid", "ventilation", true));
assert.deepEqual(decodeTheoryProgress(changeReadingStatus('["future-lesson"]', "blood", true)), ["blood", "future-lesson"]);

assert.deepEqual(parseTheoryRoute("#/theory?lesson=cardiac-output"), { course: "circulation", lesson: "cardiac-output" });
assert.deepEqual(parseTheoryRoute("#/theory?course=unknown&lesson=unknown"), { course: null, lesson: null });
assert.deepEqual(parseTheoryRoute("#/question-bank?lesson=cardiac-output"), { course: null, lesson: null });
assert.equal(questionBankLessonFromHash("#/question-bank"), undefined);
assert.equal(questionBankLessonFromHash("#/question-bank?lesson=unknown"), undefined);
assert.equal(questionBankLessonFromHash("#/theory?lesson=cardiac-output"), undefined);
for (const lesson of lessons) {
  const route = { course: lesson.course, lesson: lesson.id };
  assert.deepEqual(parseTheoryRoute(theoryPath(route).slice(1)), route);
  assert.equal(questionBankLessonFromHash(lessonPracticePath(lesson).slice(1)), lesson);
}
assert.ok(matchingLessons("slagvolumen", defaultTheoryFilter, []).some(lesson => lesson.id === "cardiac-output"));
assert.ok(matchingLessons("væskebalance", defaultTheoryFilter, []).some(lesson => lesson.id === "renal-water"));
assert.ok(matchingLessons("", defaultTheoryFilter, []).every(lesson => (lesson.level ?? "Elev") === "Elev"));
assert.deepEqual(matchingLessons("", { level: "Alle", reading: "read" }, ["blood"]).map(lesson => lesson.id), ["blood"]);
assert.ok(!matchingLessons("", { level: "Alle", reading: "unread" }, ["blood"]).some(lesson => lesson.id === "blood"));
assert.deepEqual(matchingLessons("zxq-no-match", { level: "Alle", reading: "all" }, []), []);
console.log("Theory validated:", courses.length, "courses,", lessons.length, "lessons; curriculum, level-appropriate QBank links, five models, diagrams, routes, filters and stable reading status.");
