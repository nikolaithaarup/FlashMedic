import assert from "node:assert/strict";
import { learningTopics } from "../src/features/theory/learning/catalogue";
import { applyProgressAction, decodeLearningProgress, latestFinished, revisionSteps, topicState, unfinishedAttempt } from "../src/features/theory/learning/progress";
import { mergeSavedCourse, readLearningSnapshot, reconcileLearningProgress } from "../src/features/theory/learning/learningSyncModel";
import type { LearningProgress } from "../src/features/theory/learning/types";

// Exercise the format limits against the actual IDs and complete assessment
// results. Local v1 data deliberately has no per-field logical timestamps.
const v1: LearningProgress = { version: 1, topics: {} };
const privateText = "synthetic local draft";
for (const [i, topic] of learningTopics.entries()) {
  const startedAt = new Date(Date.UTC(2026, 0, 1, 0, i)).toISOString();
  const completedAt = new Date(Date.parse(startedAt) + 20000).toISOString();
  const stepIds = topic.steps.map(s => s.id);
  const results = topic.assessment.map(q => ({
    questionId: q.id, correct: true, selfAssessed: q.kind === "oral", concept: q.concept,
    revisitStepId: q.revisitStepId, draft: privateText,
  }));
  v1.topics[topic.id] = {
    viewedStepIds: stepIds, completedStepIds: stepIds, updatedAt: completedAt,
    bookmark: i % 2 === 0, lastStepId: stepIds.at(-1),
    attempts: [{ id: topic.id + ":" + startedAt + ":sample", startedAt, completedAt, results }],
  };
  v1.lastTopicId = topic.id;
}
const local = JSON.stringify(v1);
const upload = reconcileLearningProgress(local, new Map());
assert.equal(upload.changed.size, learningTopics.length * 2);
assert.ok(!JSON.stringify([...upload.changed]).includes(privateText));
const reversed = readLearningSnapshot([...upload.changed].reverse());
assert.equal(reversed.blocked.size, 0);
const first = reconcileLearningProgress(local, reversed.documents);
const second = reconcileLearningProgress(null, reversed.documents);
assert.ok(first.raw.includes(privateText), "Unknown local data survives round trip");
assert.ok(!second.raw.includes(privateText));
assert.equal(first.changed.size + second.changed.size, 0, "A fresh download should require no further writes");
const copy = decodeLearningProgress(second.raw);
assert.equal(copy.lastTopicId, v1.lastTopicId);
for (const topic of learningTopics) {
  const saved = copy.topics[topic.id], original = v1.topics[topic.id];
  assert.equal(topicState(topic, saved), "complete", topic.id);
  assert.equal(saved.lastStepId, original.lastStepId);
  assert.equal(saved.bookmark, original.bookmark);
  assert.equal(saved.attempts.length, 1);
  assert.equal(saved.attempts[0].id, original.attempts[0].id);
}
assert.equal(reconcileLearningProgress(second.raw, reversed.documents).raw, second.raw);
console.log("Guided v1 round trip passed for " + learningTopics.length + " topics with one full assessment per topic.");

// Older installations may have a finished test with a revision recommendation
// and an unfinished retry at the same time. Rebuild both on an empty device.
const legacy = decodeLearningProgress(local);
for (const topic of learningTopics) {
  const saved = legacy.topics[topic.id];
  const earlier = saved.attempts[0];
  const startedAt = new Date(Date.parse(earlier.startedAt) + 30000).toISOString();
  legacy.topics[topic.id] = {
    ...saved, updatedAt: startedAt,
    attempts: [
      { ...earlier, results: earlier.results.map((result, i) => ({ ...result, correct: i !== 0 })) },
      { id: earlier.id + ":retry", startedAt, results: earlier.results.slice(0, -1) },
    ],
  };
}
const retryUpload = reconcileLearningProgress(JSON.stringify(legacy), new Map());
const snapshot = readLearningSnapshot([...retryUpload.changed].reverse());
assert.equal(snapshot.blocked.size, 0);
const fresh = reconcileLearningProgress(null, snapshot.documents);
assert.equal(fresh.changed.size, 0);
const resumed = decodeLearningProgress(fresh.raw);
for (const topic of learningTopics) {
  const saved = resumed.topics[topic.id];
  const original = latestFinished(saved)!;
  const retry = unfinishedAttempt(saved)!;
  const last = topic.assessment.at(-1)!;
  const questionIds = topic.assessment.map(q => q.id);
  assert.equal(original.id, legacy.topics[topic.id].attempts[0].id);
  assert.equal(topicState(topic, saved), "practice");
  assert.deepEqual(revisionSteps(topic, saved), [topic.assessment[0].revisitStepId]);
  assert.equal(retry.id, original.id + ":retry");
  assert.deepEqual(retry.results.map(r => r.questionId), questionIds.slice(0, -1));
  // Isolate each topic for this mutation so test cost grows linearly.
  const raw = JSON.stringify({ version: 1, topics: { [topic.id]: saved } });
  const finished = applyProgressAction(raw, {
    kind: "answer", topicId: topic.id, attemptId: retry.id, questionIds,
    now: new Date(Date.parse(retry.startedAt) + 10000).toISOString(),
    result: { questionId: last.id, correct: true, selfAssessed: last.kind === "oral",
      concept: last.concept, revisitStepId: last.revisitStepId },
  });
  const updated = decodeLearningProgress(finished).topics[topic.id];
  assert.deepEqual(updated.attempts[0], original);
  assert.equal(updated.attempts.length, 2);
  assert.equal(latestFinished(updated)?.id, retry.id);
  assert.equal(unfinishedAttempt(updated), undefined);
  assert.equal(topicState(topic, updated), "complete");
  assert.deepEqual(revisionSteps(topic, updated), []);
}
console.log("Guided v1 revision history and unfinished retakes resumed for " + learningTopics.length + " topics.");

// Concept copy and review links are presentation metadata. Preserve the
// original server result and never fork or re-upload a finished assessment.
const edited=decodeLearningProgress(second.raw);
const sample=learningTopics[0].id;
const firstResult=edited.topics[sample].attempts[0].results[0];
firstResult.concept="Updated concept title";
firstResult.revisitStepId="updated-review-link";
const sameScore=reconcileLearningProgress(JSON.stringify(edited),reversed.documents);
assert.equal(sameScore.changed.size,0,"Editorial changes duplicated an attempt");
assert.equal(decodeLearningProgress(sameScore.raw).topics[sample].attempts.length,1);
const backup=mergeSavedCourse(second.raw,JSON.stringify(edited));
assert.equal(decodeLearningProgress(backup).topics[sample].attempts.length,1);
for(const patch of [{correct:!firstResult.correct},{selfAssessed:!firstResult.selfAssessed},{questionId:"other"}]){
 const changed=decodeLearningProgress(JSON.stringify(edited));
 Object.assign(changed.topics[sample].attempts[0].results[0],patch);
 const conflict=reconcileLearningProgress(JSON.stringify(changed),reversed.documents);
 assert.equal(decodeLearningProgress(conflict.raw).topics[sample].attempts.length,2,"Divergent evidence was overwritten");
}
