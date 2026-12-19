import assert from "node:assert/strict";
import { courses } from "../src/features/guidedModules/navigation";
import { buildRound, outcome, pendingRound, progressLabel, type Round } from "../src/features/guidedModules/rounds";
import { applyProgressAction, decodeLearningProgress, type ProgressAction } from "../src/features/theory/learning/progress";

let time = Date.parse("2026-12-19T13:15:00Z");
const now = () => new Date(++time).toISOString();
for (const moduleId of ["drug", "vgas"] as const) {
  for (const lesson of [...courses[moduleId], undefined]) {
    const topicId = lesson?.id ?? moduleId + "-final";
    let raw: string | null = null;
    const save = (action: ProgressAction) => { raw = applyProgressAction(raw, action); };
    const saved = () => decodeLearningProgress(raw).topics[topicId];
    const start = (round: Round) => save({ kind: "start-assessment", topicId, attemptId: round.id, now: now() });
    function answer(round: Round, index: number, correct: boolean) {
      const current = saved().attempts.find(a => a.id === round.id)!;
      const action: ProgressAction = {
        kind: "answer", topicId, attemptId: round.id, result: outcome(round.steps[index], correct),
        questionIds: round.steps.map(step => step.id), priorAnswers: current.results, now: now(),
      };
      save(action);
      assert.throws(() => save(action), /Round has changed/, "Reject stale browser tab");
    }
    function reviewCheck(correct: boolean) {
      const step = lesson!.steps.find(item => item.check)!;
      save({ kind: "complete-step", topicId, now: now(), stepId: step.id,
        check: { id: "t-" + time, result: outcome(step, correct) } });
    }
    if (lesson) {
      assert.equal(progressLabel(lesson, saved()), "Ikke startet");
      for (const step of lesson.steps) save({ kind: "complete-step", topicId, stepId: step.id, now: now() });
      assert.equal(progressLabel(lesson, saved()), "Gennemgået");
      reviewCheck(false);
      assert.equal(progressLabel(lesson, saved()), "Skal øves");
      reviewCheck(true);
      assert.equal(progressLabel(lesson, saved()), "Gennemgået");
    }
    const first = buildRound(moduleId, lesson, saved());
    assert.equal(first.steps.length, lesson ? 3 : 5);
    assert.equal(first.simulation, !lesson);
    start(first);
    answer(first, 0, false);
    const resumed = buildRound(moduleId, lesson, saved());
    assert.deepEqual(resumed, { ...first, start: 1 });
    const fork = pendingRound(saved())!;
    for (let i = 1; i < first.steps.length; i++) answer(resumed, i, true);
    assert.equal(pendingRound(saved()), undefined);
    const completed = saved();
    const sibling = { ...fork, id: fork.id + "-fork" };
    const synced = { ...completed, attempts: [...completed.attempts, sibling] };
    assert.equal(buildRound(moduleId, lesson, synced).id, sibling.id);
    assert.equal(buildRound(moduleId, lesson, synced).start, 1);
    sibling.id = "r0-m999-corrupt";
    const clean = buildRound(moduleId, lesson, synced);
    assert.equal(clean.start, 0);
    assert.equal(clean.subset, false);
    const retry = buildRound(moduleId, lesson, saved(), [first.steps[0].id]);
    assert.notEqual(retry.id, first.id);
    assert.notDeepEqual(retry.steps[0], first.steps[0], topicId + " needs a new exercise");
    if (!lesson) {
      assert.equal(retry.steps.length, 5);
      assert.equal(retry.subset, false);
      continue;
    }
    assert.equal(progressLabel(lesson, saved()), "Skal øves");
    assert.equal(retry.subset, true);
    assert.deepEqual(retry.steps.map(step => step.id), [first.steps[0].id]);
    start(retry);
    answer(retry, 0, true);
    assert.equal(progressLabel(lesson, saved()), "Gennemgået");
    const full = buildRound(moduleId, lesson, saved(), []);
    start(full);
    for (let i = 0; i < 3; i++) answer(full, i, true);
    assert.equal(progressLabel(lesson, saved()), "Mestret");
    reviewCheck(false);
    assert.equal(progressLabel(lesson, saved()), "Skal øves");
  }
}
console.log("Passed progress, pause, stale tabs, sync forks, fresh variants, targeted retries and mastery for both modules.");
