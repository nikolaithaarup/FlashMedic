import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { learningTopics } from "../src/features/theory/learning/catalogue";
import { highlightAt, parseLessonTimeline, type LessonTimeline } from "../src/features/theory/narration/batchTimeline";
import { pointFocus } from "../src/features/theory/narration/regionFocus";
import { withRegionTiming, type VisualTargets } from "../src/features/theory/narration/regionTiming";
import { presentedTime, reviewedNarrationEdit, sourceTime } from "../src/features/theory/narration/reviewedPlayback";
import { reviewedPointsAt } from "../src/features/theory/narration/reviewedPoints";
import pointData from "../src/features/theory/narration/teachingPoints.json";

// Resolve the same marker lists and IDs used by the player, with Metro asset
// imports stubbed only for Node. No recordings or network access are needed.
const load = createRequire(resolve("package.json"));
const backup = { ...load.extensions };
const extensions = [".png", ".jpg", ".jpeg", ".webp"];
let narrationTargets: typeof import("../src/features/theory/learning/visuals/targets").narrationTargets;
try {
  extensions.forEach(ext => { load.extensions[ext] = (m, f) => { m.exports = f; }; });
  narrationTargets = load("./src/features/theory/learning/visuals/targets.ts").narrationTargets;
} finally {
  for (const ext of extensions) {
    if (backup[ext]) load.extensions[ext] = backup[ext];
    else delete load.extensions[ext];
  }
}

const targets = new Map(learningTopics.map(topic => [topic.id, narrationTargets(topic.steps)]));
const forTopic = (id: string): VisualTargets => targets.get(id)!;
const heart: LessonTimeline = {
  sha256: pointData["heart-anatomy"].sha256, duration: 132.376, cues: [
    { start: 11.69, stepId: "heart-anatomy-chambers" },
    { start: 35.074, stepId: "heart-anatomy-wall" },
    { start: 58.904, stepId: "heart-anatomy-av-valves", regions: ["tricuspid"] },
    { start: 62.234, stepId: "heart-anatomy-av-valves", regions: ["mitral"] },
    { start: 67.214, stepId: "heart-anatomy-av-valves", regions: ["tricuspid", "mitral"] },
    { start: 81.754, stepId: "heart-anatomy-outflow" },
  ],
};
const ht = forTopic("heart-anatomy");
const timed = withRegionTiming("heart-anatomy", heart, ht)!;
assert.equal(withRegionTiming("heart-anatomy", undefined, ht), undefined);
assert.equal(withRegionTiming("heart-anatomy", heart), heart);
const stale = { ...heart, sha256: "f".repeat(64) };
assert.equal(withRegionTiming("heart-anatomy", stale, ht), stale);
assert.equal(withRegionTiming("other", heart, ht), heart);
assert.equal(heart.cues.length, 6);
assert.equal(highlightAt(timed, 11), null);
assert.deepEqual(highlightAt(timed, 11.69)?.regions, ["ra", "la"]);
assert.deepEqual(highlightAt(timed, 14.839)?.regions, ["ra", "la"]);
assert.deepEqual(highlightAt(timed, 14.84)?.regions, ["rv", "lv"]);
assert.deepEqual(highlightAt(timed, 18.04)?.regions, ["septum"]);
assert.deepEqual(highlightAt(timed, 24.12)?.regions, ["ra", "rv"]);
assert.deepEqual(highlightAt(timed, 38)?.regions, ["lv"]);
assert.deepEqual(highlightAt(timed, 62.234)?.regions, ["mitral"]);
assert.deepEqual(highlightAt(timed, 67.214)?.regions, ["tricuspid", "mitral"]);
assert.deepEqual(highlightAt(timed, 18.04)?.regions, ["septum"], "backward seek");
assert.equal(reviewedPointsAt("heart-anatomy", timed, highlightAt(timed, 18.04)!, 18.04).length, 3);
const partial = withRegionTiming("heart-anatomy", heart, { "heart-anatomy-chambers": [{ id: "ra", label: "RA" }] })!;
assert.deepEqual(partial.cues, heart.cues, "never show half an intended pair");
const preferred = { ...heart, cues: [{ ...heart.cues[0], regions: ["rv"] }] };
assert.deepEqual(withRegionTiming("heart-anatomy", preferred, ht)?.cues, preferred.cues, "a new explicit cue overrides the point plan");
const shifted = { ...heart, cues: [{ ...heart.cues[0], start: 17 }] };
assert.deepEqual(withRegionTiming("heart-anatomy", shifted, ht)?.cues, shifted.cues, "never compress cues into a changed boundary");
const release = { ...heart, cues: [heart.cues[0], { ...heart.cues[0], start: 19, regions: [] }] };
assert.deepEqual(withRegionTiming("heart-anatomy", release, ht)?.cues, release.cues, "preserve a multi-cue sequence with a deliberate release");

const blood: LessonTimeline = {
  sha256: pointData["blood-flow"].sha256, duration: 117.895, cues: [
    { start: 11.41, stepId: "blood-flow-return" },
    { start: 36.32, stepId: "blood-flow-lungs" },
    { start: 57.269, stepId: "blood-flow-body" },
    { start: 79.187, stepId: "blood-flow-series" },
  ],
};
const flow = withRegionTiming("blood-flow", blood, forTopic("blood-flow"))!;
const edit = reviewedNarrationEdit("blood-flow", blood.sha256, blood.duration)!;
for (const [at, expected] of [[61.58, ["aorta", "aortic"]], [41.19, ["capillary-bed"]], [45.43, ["pulmonary-venule"]]] as const) {
  const seek = sourceTime(presentedTime(at, edit), edit);
  assert.deepEqual(highlightAt(flow, seek)?.regions, expected);
}

// The unversioned app should never depend on private media to run tests.
// Supply the deployed timelines.json as an optional final release check.
const manifest = process.argv[2] ? JSON.parse(readFileSync(process.argv[2], "utf8")) : undefined;
const tracks = pointData as unknown as Record<string, { sha256: string; steps: Record<string, [number, string][]> }>;
const checked = new Set<string>();
let topics = 0, withMarkers = 0, changes = 0, original = 0, litSteps = 0, distinct = 0;
for (const topic of learningTopics) {
  const track = tracks[topic.id];
  if (!track) continue;
  const visual = forTopic(topic.id);
  const known = Object.fromEntries(topic.steps.map(step => [step.id, step.illustration?.focus ?? []]));
  const steps = Object.entries(track.steps);
  const input = manifest ? parseLessonTimeline(manifest, topic.id, known) : {
    sha256: track.sha256,
    duration: Math.max(...steps.flatMap(([, points]) => points.map(p => p[0]))) + 1,
    cues: steps.map(([stepId, points]) => ({ stepId, start: points[0][0] })).sort((a, b) => a.start - b.start),
  } as LessonTimeline;
  assert.ok(input, topic.id);
  assert.equal(input.sha256, track.sha256, topic.id + " recording changed");
  const output = withRegionTiming(topic.id, input, visual)!;
  const labelsAt = (at: number) => {
    const cue = highlightAt(output, at);
    return cue?.regions?.map(id => visual[cue.stepId].find(v => v.id === id)?.label);
  };
  // Scene indices and frame order must still mean the same thing on the actual
  // plate. A test of numeric IDs alone would miss a reordered set of pins.
  if (topic.id === "blood") {
    assert.deepEqual(labelsAt(18.28), []);
    assert.deepEqual(labelsAt(18.29), ["Erytrocyt · rød blodcelle", "Neutrofil granulocyt"]);
    assert.deepEqual(labelsAt(24.91), ["Trombocyt · blodplade"]);
  }
  if (topic.id === "cardiac-output") {
    assert.deepEqual(labelsAt(11.87), ["Ét slag"]);
    assert.deepEqual(labelsAt(16.95), ["80 slag på ét minut"]);
  }
  if (topic.id === "pharm-kidney-perfusion") {
    assert.deepEqual(labelsAt(32.06), ["Genoptagelse"]);
    assert.deepEqual(labelsAt(37.48), ["Furosemid"]);
  }
  if (topic.id === "cardiology-pulmonary-embolism") {
    assert.deepEqual(labelsAt(35.67), ["Embolus"]);
    assert.deepEqual(labelsAt(39.79), ["Dyb vene", "Trombe"]);
    assert.deepEqual(labelsAt(76.242), ["Øget modstand", "Gren af lungearterien"]);
  }
  const changed = new Set<string>(), sets = new Map<string, Set<string>>();
  const clipping = reviewedNarrationEdit(topic.id, input.sha256, input.duration);
  const starts = new Map(input.cues.map(cue => [cue.start, cue]));
  const lit = (t: LessonTimeline) => t.cues.filter(cue => cue.regions?.length);
  for (const [i, cue] of output.cues.entries()) {
    assert.ok(cue.start > (output.cues[i - 1]?.start ?? -1) && cue.start < output.duration, cue.stepId);
    assert.equal(highlightAt(input, cue.start)?.stepId, cue.stepId, "no change to step boundaries");
    if (!starts.has(cue.start)) {
      assert.ok(track.steps[cue.stepId].some(p => p[0] === cue.start), cue.stepId + " has no approved anchor");
      assert.ok(cue.start < (clipping?.end ?? input.duration));
      assert.ok(!clipping?.skips.some(([from, to]) => cue.start >= from && cue.start < to));
    }
    if (!cue.regions?.length) continue;
    if (manifest && !starts.get(cue.start)?.regions?.length) {
      const back = sourceTime(presentedTime(cue.start, clipping), clipping);
      assert.equal(highlightAt(output, back), cue, cue.stepId + " lost a cue after seeking");
    }
    const groups = sets.get(cue.stepId) ?? new Set<string>();
    groups.add(cue.regions.join("|"));
    sets.set(cue.stepId, groups);
    if (!starts.get(cue.start)?.regions?.length) changed.add(cue.stepId);
  }
  for (const cue of lit(input)) assert.equal(highlightAt(output, cue.start), cue, "preserve hand-timed cues intact");
  for (const [stepId, points] of steps) {
    const plan = pointFocus[stepId];
    if (!plan) continue;
    assert.ok(!checked.has(stepId), stepId + " must be globally unique");
    checked.add(stepId);
    assert.ok(plan.length <= points.length && plan.some(group => group.length > 0), stepId);
    for (const group of plan) {
      assert.equal(new Set(group).size, group.length);
      for (const id of group) assert.ok(visual[stepId]?.some(v => v.id === id), stepId + " unknown target " + id);
    }
    assert.ok(changed.has(stepId), stepId + " has an unused timing plan");
  }
  topics++;
  withMarkers += Number(sets.size > 0);
  litSteps += sets.size;
  distinct += Array.from(sets.values()).filter(group => group.size > 1).length;
  changes += lit(output).length;
  original += lit(input).length;
}
assert.equal(checked.size, Object.keys(pointFocus).length, "unreachable point plan");
if (manifest) {
  assert.equal(withMarkers, topics, "each released track should have at least one visual cue");
  console.log("Deployed timelines: " + topics + " tracks, " + withMarkers +
    " with visual targets, " + litSteps + " lit steps, " + distinct + " with multiple distinct groups, " +
    changes + " nonempty visual cues (" + original + " explicitly timed, " + (changes - original) + " linked to reviewed points).");
} else {
  console.log("Offline timing checks passed for " + topics + " tracks, " + checked.size + " point plans and " +
    changes + " highlights. Explicit media cues excluded from this count.");
}
