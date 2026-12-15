import assert from "node:assert/strict";
import { learningTopics } from "../src/features/theory/learning/catalogue";
import { decodeLearningProgress, topicState } from "../src/features/theory/learning/progress";
import { readLearningSnapshot, reconcileLearningProgress } from "../src/features/theory/learning/learningSyncModel";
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
