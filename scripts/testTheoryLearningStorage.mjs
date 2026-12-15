import assert from "node:assert/strict";
import { build } from "esbuild";
import { resolve } from "node:path";

/**
 * Real Chromium IndexedDB and the actual React owner-scoped hook. The fixture uses
 * synthetic users in an isolated browser context and never contacts Firebase.
 * Read/write gates change timing only; successful operations still use appStorage.web.
 */
export async function assertTheoryLearningStorage(browser, origin) {
  const fixture = await build({
    stdin: {
      contents: `
        import {createElement} from "react";
        import {createRoot} from "react-dom/client";
        import {flushSync} from "react-dom";
        import {appStorage} from "./src/storage/appStorage.web";
        import {theoryProgressKey} from "./src/features/theory/progress";
        import {applyProgressAction, blankTopic, decodeLearningProgress, emptyProgress,
          learningProgressKey, latestFinished, revisionSteps, topicFraction, topicState,
          unfinishedAttempt} from "./src/features/theory/learning/progress";
        import {useLearningProgress} from "./src/features/theory/learning/useLearningProgress";
        import {skinSubject} from "./src/features/theory/learning/skinContent";

        const gates = {read: null, write: null};
        const originalRead = appStorage.getItem.bind(appStorage);
        const originalWrite = appStorage.updateItem.bind(appStorage);
        const pause = async (kind, key, operation) => {
          const gate = gates[kind];
          if (!gate || gate.key !== key || gate.used) return operation();
          gate.used = true;
          await gate.promise;
          try { return await operation(); }
          finally { gate.settled = true; }
        };
        appStorage.getItem = key => pause("read", key, () => originalRead(key));
        appStorage.updateItem = (key, update) => pause("write", key, () => originalWrite(key, update));
        let hookRoot;
        const api = {
          storage: appStorage, theoryProgressKey, applyProgressAction, blankTopic,
          decodeLearningProgress, emptyProgress, key: learningProgressKey, latestFinished,
          revisionSteps, topicFraction, topicState, unfinishedAttempt,
          topic: skinSubject.topics[0],
          time: index => new Date(Date.UTC(2026, 11, 14, 17, 0, index)).toISOString(),
          hold(kind, owner) {
            let release;
            const promise = new Promise(resolve => { release = resolve; });
            gates[kind] = {key: learningProgressKey(owner), promise, release, used: false, settled: false};
          },
          release(kind) { gates[kind]?.release(); },
          gateState(kind) { const g = gates[kind]; return {used: !!g?.used, settled: !!g?.settled}; },
          mount(owner) {
            hookRoot ??= createRoot(document.getElementById("learning-hook-root"));
            flushSync(() => hookRoot.render(createElement(HookHarness, {owner})));
            return {owner: api.hook.owner, status: api.hook.status, progress: api.hook.progress};
          },
        };
        function HookHarness({owner}) {
          const state = useLearningProgress(owner);
          api.hook = {owner, ...state};
          return createElement("pre", {id: "learning-hook-state"}, JSON.stringify({
            owner, status: state.status, progress: state.progress, saveError: state.saveError,
          }));
        }
        window.theoryLearningStorageFixture = api;
      `,
      resolveDir: resolve("."),
      loader: "ts",
    },
    bundle: true,
    write: false,
    format: "iife",
    platform: "browser",
    define: { "process.env.NODE_ENV": '"production"' },
    plugins: [{
      name: "use-real-web-storage",
      setup(builder) {
        builder.onResolve({ filter: /storage\/appStorage$/ }, () => ({ path: resolve("src/storage/appStorage.web.ts") }));
      },
    }],
  });
  const bundle = fixture.outputFiles[0].text;
  const owners = { a: "learning-synthetic/a", b: "learning-synthetic%2Fa", guest: "local-guest" };
  const fixtureUrl = new URL("/__theory_learning_storage_fixture", origin).href;
  const context = await browser.newContext({ serviceWorkers: "block" });
  await context.route("**/*", route => {
    if (route.request().url() === fixtureUrl) {
      return route.fulfill({ contentType: "text/html", body: '<!doctype html><html lang="da"><body><div id="learning-hook-root"></div></body></html>' });
    }
    return new URL(route.request().url()).origin === origin ? route.continue() : route.abort();
  });
  const loadFixture = async page => {
    await page.goto(fixtureUrl);
    await page.addScriptTag({ content: bundle });
  };
  const waitForOwner = async (page, owner, status = "ready") => {
    await page.waitForFunction(({ owner: expected, status: expectedStatus }) => {
      const hook = window.theoryLearningStorageFixture.hook;
      return hook?.owner === expected && hook.status === expectedStatus;
    }, { owner, status });
  };
  try {
    const page = await context.newPage();
    await loadFixture(page);
    const second = await context.newPage();
    await loadFixture(second);
    await context.setOffline(true);

    const seeded = await page.evaluate(async owners => {
      const f = window.theoryLearningStorageFixture;
      const topic = f.topic;
      const futureTopic = { ...f.blankTopic(f.time(0)), viewedStepIds: ["future-step"], completedStepIds: ["future-step"], extension: { revision: 3 } };
      const initialA = {
        ...f.emptyProgress(),
        envelopeFromNewerClient: { retained: true },
        topics: {
          "future-topic": futureTopic,
          [topic.id]: { ...f.blankTopic(f.time(0)), viewedStepIds: ["future-learning-step"], completedStepIds: ["future-learning-step"], extension: "retain this topic metadata" },
        },
      };
      const sentinels = Object.values(owners).flatMap((owner, index) => [
        [f.theoryProgressKey(owner), JSON.stringify(["heart-anatomy", "future-legacy-lesson", "owner-" + index])],
        ["flashmedic:question-bank:v1:" + encodeURIComponent(owner), '{ "ana-01": { "attempts": 3, "correct": 2, "lastCorrect": false, "lastAnsweredAt": ' + (index + 1) + ' } }'],
      ]);
      await f.storage.setItems([
        [f.key(owners.a), JSON.stringify(initialA)],
        [f.key(owners.b), JSON.stringify(f.emptyProgress())],
        [f.key(owners.guest), JSON.stringify(f.emptyProgress())],
        ...sentinels,
      ]);
      let owner = owners.a;
      const pendingA = f.storage.updateItem(f.key(owner), old => f.applyProgressAction(old, { kind: "view", topicId: topic.id, stepId: topic.steps[0].id, now: f.time(1) }));
      owner = owners.b;
      const pendingB = f.storage.updateItem(f.key(owner), old => f.applyProgressAction(old, { kind: "view", topicId: topic.id, stepId: topic.steps[0].id, now: f.time(2) }));
      owner = owners.guest;
      await f.storage.updateItem(f.key(owner), old => f.applyProgressAction(old, { kind: "view", topicId: topic.id, stepId: topic.steps.at(-1).id, now: f.time(3) }));
      await Promise.all([pendingA, pendingB]);
      return { sentinels, futureTopic, distinctKeys: f.key(owners.a) !== f.key(owners.b), topicId: topic.id, stepIds: topic.steps.map(step => step.id) };
    }, owners);
    assert.equal(seeded.distinctKeys, true, "Escaped owner IDs must not collide");

    // Two tabs update the same account concurrently; read-modify-write must be atomic.
    await Promise.all([
      page.evaluate(async owner => {
        const f = window.theoryLearningStorageFixture;
        await Promise.all(f.topic.steps.map((step, index) => f.storage.updateItem(f.key(owner), old => f.applyProgressAction(old, {
          kind: "view", topicId: f.topic.id, stepId: step.id, now: f.time(10 + index),
        }))));
      }, owners.a),
      second.evaluate(async owner => {
        const f = window.theoryLearningStorageFixture;
        await Promise.all(f.topic.steps.map((step, index) => f.storage.updateItem(f.key(owner), old => f.applyProgressAction(old, {
          kind: "complete-step", topicId: f.topic.id, stepId: step.id, now: f.time(20 + index),
        }))));
      }, owners.a),
    ]);
    await second.close();

    const assessments = await page.evaluate(async owners => {
      const f = window.theoryLearningStorageFixture;
      const topic = f.topic;
      const readA = async () => f.decodeLearningProgress(await f.storage.getItem(f.key(owners.a)));
      const save = action => f.storage.updateItem(f.key(owners.a), old => f.applyProgressAction(old, action));
      const questionIds = topic.assessment.map(question => question.id);
      const answer = (attemptId, question, correct, index) => save({
        kind: "answer", topicId: topic.id, attemptId, questionIds, now: f.time(index),
        result: { questionId: question.id, correct, selfAssessed: question.kind === "oral", concept: question.concept, revisitStepId: question.revisitStepId },
      });
      const before = await readA();
      const noAssessmentState = f.topicState(topic, before.topics[topic.id]);
      const noAssessmentFraction = f.topicFraction(topic, before.topics[topic.id]);
      await save({ kind: "start-assessment", topicId: topic.id, attemptId: "first-attempt", now: f.time(30) });
      await Promise.all(topic.assessment.slice(0, -1).map((question, index) => answer("first-attempt", question, true, 31 + index)));
      const incomplete = (await readA()).topics[topic.id];
      const incompleteState = f.topicState(topic, incomplete);
      const incompleteAttempt = f.unfinishedAttempt(incomplete);
      // The final oral check is not inferred from the preceding automatic answers.
      await answer("first-attempt", topic.assessment.at(-1), false, 40);
      const failed = (await readA()).topics[topic.id];
      const firstFinished = f.latestFinished(failed);
      const failedState = f.topicState(topic, failed);
      const failedRevision = f.revisionSteps(topic, failed);
      await Promise.all([41, 42].map(index => save({ kind: "start-assessment", topicId: topic.id, attemptId: "second-attempt", now: f.time(index) })));
      await Promise.all(topic.assessment.slice(0, -1).map((question, index) => answer("second-attempt", question, true, 43 + index)));
      const retryPartial = (await readA()).topics[topic.id];
      const retryPartialState = f.topicState(topic, retryPartial);
      await answer("second-attempt", topic.assessment.at(-1), true, 50);
      // Replay cannot replace a historical wrong answer or a newly completed right one.
      await answer("first-attempt", topic.assessment.at(-1), true, 51);
      await answer("second-attempt", topic.assessment[0], false, 52);
      const after = await readA();
      const a = after.topics[topic.id];
      return {
        a: after,
        b: f.decodeLearningProgress(await f.storage.getItem(f.key(owners.b))),
        guest: f.decodeLearningProgress(await f.storage.getItem(f.key(owners.guest))),
        noAssessmentState, noAssessmentFraction, incompleteState, incompleteAttempt,
        firstFinished, failedState, failedRevision, retryPartialState,
        completeState: f.topicState(topic, a), completeFraction: f.topicFraction(topic, a),
        currentRevision: f.revisionSteps(topic, a),
      };
    }, owners);
    const aTopic = assessments.a.topics[seeded.topicId];
    assert.deepEqual(new Set(aTopic.viewedStepIds), new Set([...seeded.stepIds, "future-learning-step"]));
    assert.deepEqual(new Set(aTopic.completedStepIds), new Set([...seeded.stepIds, "future-learning-step"]));
    assert.deepEqual(assessments.a.topics["future-topic"], seeded.futureTopic);
    assert.deepEqual(assessments.a.envelopeFromNewerClient, { retained: true });
    assert.equal(aTopic.extension, "retain this topic metadata");
    assert.equal(assessments.noAssessmentState, "learning");
    assert.ok(assessments.noAssessmentFraction > 0 && assessments.noAssessmentFraction < 1);
    assert.equal(assessments.incompleteState, "learning", "An incomplete assessment must not turn a topic green");
    assert.equal(assessments.incompleteAttempt.completedAt, undefined);
    assert.equal(assessments.failedState, "practice");
    assert.ok(assessments.failedRevision.length > 0);
    assert.equal(assessments.retryPartialState, "practice");
    assert.equal(assessments.completeState, "complete");
    assert.equal(assessments.completeFraction, 1);
    assert.deepEqual(assessments.currentRevision, []);
    assert.equal(aTopic.attempts.length, 2, "Retry and double-click must not delete or duplicate attempts");
    assert.deepEqual(aTopic.attempts[0], assessments.firstFinished, "A replay must preserve the first completed assessment");
    assert.equal(aTopic.attempts[1].results[0].correct, true, "Submitted results must be immutable");
    assert.ok(aTopic.attempts[1].results.some(result => result.selfAssessed));
    assert.deepEqual(assessments.b.topics[seeded.topicId].viewedStepIds, [seeded.stepIds[0]]);
    assert.deepEqual(assessments.b.topics[seeded.topicId].attempts, []);
    assert.deepEqual(assessments.guest.topics[seeded.topicId].viewedStepIds, [seeded.stepIds.at(-1)]);
    assert.deepEqual(assessments.guest.topics[seeded.topicId].attempts, []);

    // Exercise the real hook across an account switch while a save is still pending.
    await page.evaluate(owner => window.theoryLearningStorageFixture.mount(owner), owners.a);
    await waitForOwner(page, owners.a);
    const immediateSwitch = await page.evaluate(owners => {
      const f = window.theoryLearningStorageFixture;
      f.staleSave = f.hook.save;
      f.hold("write", owners.a);
      f.pendingSave = f.hook.save({ kind: "bookmark", topicId: f.topic.id, value: true, now: f.time(60) });
      return { held: f.gateState("write").used, current: f.mount(owners.b) };
    }, owners);
    assert.equal(immediateSwitch.held, true);
    assert.equal(immediateSwitch.current.owner, owners.b);
    assert.equal(immediateSwitch.current.status, "loading");
    assert.deepEqual(immediateSwitch.current.progress.topics, {}, "The previous owner's progress must disappear immediately");
    await waitForOwner(page, owners.b);
    const switched = await page.evaluate(async owners => {
      const f = window.theoryLearningStorageFixture;
      const savedB = await f.hook.save({ kind: "complete-step", topicId: f.topic.id, stepId: f.topic.steps[1].id, now: f.time(61) });
      const staleAccepted = await f.staleSave({ kind: "complete-step", topicId: f.topic.id, stepId: "stale-handler-must-not-save", now: f.time(62) });
      f.release("write");
      const oldSaveMayAdvanceCurrentUI = await f.pendingSave;
      return {
        savedB, staleAccepted, oldSaveMayAdvanceCurrentUI,
        a: f.decodeLearningProgress(await f.storage.getItem(f.key(owners.a))),
        b: f.decodeLearningProgress(await f.storage.getItem(f.key(owners.b))),
        visible: { owner: f.hook.owner, progress: f.hook.progress },
      };
    }, owners);
    assert.equal(switched.savedB, true);
    assert.equal(switched.staleAccepted, false, "A stale account callback must be rejected before writing");
    assert.equal(switched.oldSaveMayAdvanceCurrentUI, false, "Finishing A's write must not advance B's UI");
    assert.equal(switched.a.topics[seeded.topicId].bookmark, true, "The pending write must still be committed for A");
    assert.equal(switched.b.topics[seeded.topicId].bookmark, false);
    assert.deepEqual(switched.b.topics[seeded.topicId].completedStepIds, [seeded.stepIds[1]]);
    assert.equal(switched.visible.owner, owners.b);
    assert.equal(switched.visible.progress.topics["future-topic"], undefined);
    for (const record of [switched.a, switched.b]) {
      assert.equal(record.topics[seeded.topicId].completedStepIds.includes("stale-handler-must-not-save"), false);
    }

    await page.evaluate(owner => window.theoryLearningStorageFixture.mount(owner), owners.a);
    await waitForOwner(page, owners.a);
    assert.equal(await page.evaluate(() => {
      const fixture = window.theoryLearningStorageFixture;
      return fixture.staleSave({ kind: "bookmark", topicId: fixture.topic.id, value: false, now: fixture.time(63) });
    }), false, "Signing back into A must not reactivate callbacks from an older A session");
    await page.evaluate(owner => window.theoryLearningStorageFixture.mount(owner), owners.b);
    await waitForOwner(page, owners.b);

    // A late read from A must not replace B's current account state either.
    await page.evaluate(owner => { const f = window.theoryLearningStorageFixture; f.hold("read", owner); f.mount(owner); }, owners.a);
    await page.waitForFunction(() => window.theoryLearningStorageFixture.gateState("read").used);
    await page.evaluate(owner => window.theoryLearningStorageFixture.mount(owner), owners.b);
    await waitForOwner(page, owners.b);
    await page.evaluate(() => window.theoryLearningStorageFixture.release("read"));
    await page.waitForFunction(() => window.theoryLearningStorageFixture.gateState("read").settled);
    await page.evaluate(() => new Promise(resolveFrame => requestAnimationFrame(() => requestAnimationFrame(resolveFrame))));
    const afterLateRead = await page.evaluate(() => JSON.parse(document.getElementById("learning-hook-state").textContent));
    assert.equal(afterLateRead.owner, owners.b);
    assert.equal(afterLateRead.status, "ready");
    assert.equal(afterLateRead.progress.topics["future-topic"], undefined);
    assert.deepEqual(afterLateRead.progress.topics[seeded.topicId].attempts, []);
    await page.evaluate(owner => window.theoryLearningStorageFixture.mount(owner), owners.guest);
    await waitForOwner(page, owners.guest);
    const guestView = await page.evaluate(() => JSON.parse(document.getElementById("learning-hook-state").textContent));
    assert.deepEqual(guestView.progress.topics[seeded.topicId].viewedStepIds, [seeded.stepIds.at(-1)]);
    assert.deepEqual(guestView.progress.topics[seeded.topicId].completedStepIds, []);

    const invalid = await page.evaluate(async owners => {
      const f = window.theoryLearningStorageFixture;
      const cases = ['{"version":1,"topics":', JSON.stringify({ version: 99, topics: { "future-topic": { opaqueData: true } }, keep: "newer client" })];
      const results = [];
      for (const raw of cases) {
        await f.storage.setItem(f.key(owners.b), raw);
        let rejected = false;
        try {
          await f.storage.updateItem(f.key(owners.b), current => f.applyProgressAction(current, {
            kind: "complete-step", topicId: f.topic.id, stepId: f.topic.steps[0].id, now: f.time(70),
          }));
        } catch { rejected = true; }
        results.push({ raw, rejected, after: await f.storage.getItem(f.key(owners.b)) });
      }
      // Aborting a lazy migration must preserve its source as well as the database.
      const localKey = f.key("learning-invalid-local");
      const localRaw = '{"version":1,"topics":{"broken":true}}';
      localStorage.setItem(localKey, localRaw);
      let localRejected = false;
      try {
        await f.storage.updateItem(localKey, current => f.applyProgressAction(current, {
          kind: "view", topicId: f.topic.id, stepId: f.topic.steps[0].id, now: f.time(71),
        }));
      } catch { localRejected = true; }
      return { results, localRejected, localRaw, localAfter: localStorage.getItem(localKey), localStored: (await f.storage.getAllKeys()).includes(localKey) };
    }, owners);
    for (const result of invalid.results) {
      assert.equal(result.rejected, true);
      assert.equal(result.after, result.raw, "Invalid or newer data must not be overwritten with empty progress");
    }
    assert.equal(invalid.localRejected, true);
    assert.equal(invalid.localAfter, invalid.localRaw);
    assert.equal(invalid.localStored, false);
    await page.evaluate(owner => window.theoryLearningStorageFixture.mount(owner), owners.b);
    await waitForOwner(page, owners.b, "error");
    const refusedSave = await page.evaluate(() => {
      const f = window.theoryLearningStorageFixture;
      return f.hook.save({ kind: "bookmark", topicId: f.topic.id, value: true, now: f.time(72) });
    });
    assert.equal(refusedSave, false, "An unreadable account must remain read-only until recovered");

    const beforeReload = await page.evaluate(async ({ owners, sentinels }) => {
      const f = window.theoryLearningStorageFixture;
      return {
        records: await Promise.all(Object.values(owners).map(owner => f.storage.getItem(f.key(owner)))),
        sentinels: await Promise.all(sentinels.map(async ([key]) => [key, await f.storage.getItem(key)])),
      };
    }, { owners, sentinels: seeded.sentinels });
    assert.deepEqual(beforeReload.sentinels, seeded.sentinels, "Existing reading flags and QBank blobs must remain byte-for-byte unchanged");
    await context.setOffline(false);
    await page.reload();
    await page.addScriptTag({ content: bundle });
    const afterReload = await page.evaluate(async ({ owners, sentinels }) => {
      const f = window.theoryLearningStorageFixture;
      return {
        records: await Promise.all(Object.values(owners).map(owner => f.storage.getItem(f.key(owner)))),
        sentinels: await Promise.all(sentinels.map(async ([key]) => [key, await f.storage.getItem(key)])),
      };
    }, { owners, sentinels: seeded.sentinels });
    assert.deepEqual(afterReload, beforeReload, "Offline writes and retained history must survive reconnect and reload");
    await page.evaluate(owner => window.theoryLearningStorageFixture.mount(owner), owners.a);
    await waitForOwner(page, owners.a);
    const restoredA = await page.evaluate(() => JSON.parse(document.getElementById("learning-hook-state").textContent));
    assert.equal(restoredA.progress.topics[seeded.topicId].attempts.length, 2);
    assert.equal(restoredA.progress.topics[seeded.topicId].bookmark, true);
    await page.evaluate(owner => window.theoryLearningStorageFixture.mount(owner), owners.b);
    await waitForOwner(page, owners.b, "error");

    console.log("Theory learning IndexedDB: two accounts and guest, React owner-switch races, concurrent tabs, assessment retries, offline/reload, legacy preservation and corrupt/newer-data protection passed.");
  } finally {
    await context.close();
  }
}
