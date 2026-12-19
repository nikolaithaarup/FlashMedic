import assert from "node:assert/strict";
import { bloodGasTrainingCases } from "../src/features/bloodGasTraining/bloodGasTrainingCases";
import { bloodGasPatternTrainingCases } from "../src/features/bloodGasTraining/bloodGasPatternTrainingCases";
import { practiceOrder } from "../src/features/bloodGasTraining/practiceOrder";
import { completedCount, courseSummary, moduleProgressKey, resumeIndex } from "../src/features/guidedModules/course";
import { courses, lessonQuery, moduleLessonFromHash, routeLesson } from "../src/features/guidedModules/navigation";
import { applyProgressAction, decodeLearningProgress, learningProgressKey } from "../src/features/theory/learning/progress";

const owners = ["local-guest", "student:a", "student%3Aa"];
const keys = owners.flatMap(owner => [
  learningProgressKey(owner), moduleProgressKey("drug", owner), moduleProgressKey("vgas", owner),
]);
assert.equal(new Set(keys).size, keys.length);
// The older decks use their own marking scheme. Keep the known borderline
// cases available but never promote them as examples of the lesson intervals.
const reviewCases = new Set([
  "trainer-respiratory-acidosis-compensated",
  "trainer-renal-hyperkalaemia-mild-acidosis",
  "trainer-mixed-acidotic-picture",
]);
const now = "2026-12-19T13:15:00Z";
const storage = new Map<string, string>();

for (const moduleId of ["drug", "vgas"] as const) {
  const drug = moduleId === "drug";
  const lessons = courses[moduleId];
  const screen = drug ? "drugCalcLearn" : "bloodGasLearn";
  const path = drug ? "#/drug-calculation/learn" : "#/vgas/learn";
  const key = moduleProgressKey(moduleId, owners[1]);
  const read = () => decodeLearningProgress(storage.get(key) ?? null);
  const summary = () => courseSummary(lessons, read());
  assert.equal(summary().started, false);
  assert.equal(summary().next, lessons[0]);
  assert.equal(summary().fraction, 0);
  assert.equal(moduleLessonFromHash(screen, path), undefined);
  assert.equal(moduleLessonFromHash(screen, path + "?lesson=unknown"), undefined);
  assert.equal(routeLesson(screen, courses[drug ? "vgas" : "drug"][0].id), undefined);
  assert.equal(new Set(lessons.map(l => l.id)).size, lessons.length);

  // Jump directly to a later lesson and then complete the remaining ones in order.
  for (const [index, lesson] of [lessons[1], lessons[0], ...lessons.slice(2)].entries()) {
    const { id: topicId, practice } = lesson;
    assert.equal(moduleLessonFromHash(screen, path + lessonQuery(lesson)), lesson);
    const target = practice.mode === "drug" ? "drugCalcPractice" :
      practice.mode === "values" ? "bloodGasValueTrainer" : "bloodGasPatternTrainer";
    assert.equal(routeLesson(target, topicId), lesson);
    assert.equal(routeLesson("home", topicId), undefined);
    if (practice.mode !== "drug") {
      const values = practice.mode === "values";
      assert.equal(routeLesson(values ? "bloodGasPatternTrainer" : "bloodGasValueTrainer", topicId), undefined);
      const deck = [...(values ? bloodGasTrainingCases : bloodGasPatternTrainingCases)].reverse();
      const original = deck.map(item => item.id);
      const ids = practice.related;
      assert.ok(ids.length > 0);
      assert.ok(ids.every(id => !reviewCases.has(id)), "Review clinical intervals before prioritising this case");
      assert.equal(practiceOrder(deck), deck);
      const ordered = practiceOrder(deck, ids).map(item => item.id);
      assert.deepEqual(ordered.slice(0, ids.length).sort(), [...ids].sort(), topicId);
      assert.deepEqual(ordered, [...original.filter(id => ids.includes(id)), ...original.filter(id => !ids.includes(id))]);
      assert.deepEqual(deck.map(item => item.id), original);
    }
    const saved = () => read().topics[topicId];
    for (const [position, { id: stepId }] of lesson.steps.entries()) {
      const action = { topicId, stepId, now };
      const view = { ...action, kind: "view" as const };
      assert.throws(() => applyProgressAction('{"version":2}', view));
      storage.set(key, applyProgressAction(storage.get(key) ?? null, view));
      assert.equal(summary().next, lesson);
      assert.equal(summary().count, index);
      assert.equal(resumeIndex(lesson, saved()), position);
      // Simply opening a question or staying on the feedback never completes it.
      assert.equal(completedCount(lesson, saved()), position);
      for (let i = 0; i < 2; i++) {
        storage.set(key, applyProgressAction(storage.get(key)!, { ...action, kind: "complete-step" }));
      }
      assert.equal(resumeIndex(lesson, saved()), position + 1);
    }
    assert.equal(summary().count, index + 1);
    assert.equal(resumeIndex(lesson, saved()), lesson.steps.length);
    if (index === 0) assert.equal(summary().next, lessons[0]);
    assert.ok(!storage.has(moduleProgressKey(moduleId, owners[0])));
    assert.ok(!storage.has(moduleProgressKey(moduleId, owners[2])));
  }
  assert.equal(summary().complete, true);
  assert.equal(summary().fraction, 1);
}

assert.equal(storage.size, 2);
console.log("Guided modules passed for guest and two account keys, progress, lesson URLs and focused case order.");
