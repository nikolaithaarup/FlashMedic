/** Optional release gate. Reads a directory of actual MP3s and manifests, never a remote URL. */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { learningTopics } from "../src/features/theory/learning/catalogue";
import { guidedHeartId } from "../src/features/theory/narration/batchPreview";
import { parseLessonTimeline, type LessonTimeline, type StepRegionMap } from "../src/features/theory/narration/batchTimeline";
import { ownerMap, heartNarrationStages, heartPointsAt } from "../src/features/theory/narration/content";
import { reviewedNarrationEdit } from "../src/features/theory/narration/reviewedPlayback";
import { reviewedQuestionPrompt, validQuestionPrompt } from "../src/features/theory/narration/reviewedQuestionPrompts";
import teachingPoints from "../src/features/theory/narration/teachingPoints.json";
import { ekg, registered } from "./manuscripts/catalogue";

const dir = process.argv[2];
assert.ok(dir, "Supply the local release-media folder with timelines.json, ekg-timelines.json and MP3s");
const manifest = (name: string) => JSON.parse(readFileSync(join(dir, name), "utf8")) as { version: number; lessons: Record<string, LessonTimeline> };
const theory = manifest("timelines.json"), ecg = manifest("ekg-timelines.json");
const points = teachingPoints as unknown as Record<string, { sha256: string; steps: Record<string, [number, string][]> }>;
assert.deepEqual(Object.keys(theory.lessons).sort(), [...registered].filter(id => id !== guidedHeartId).sort());
assert.deepEqual(Object.keys(ecg.lessons).sort(), ekg.map(e => e.id).sort());
type Evidence = { durationSeconds: number; stepIds: string[]; questionIds: string[]; captionCount: number; pointCount: number };
const audit: Record<string, Evidence> = {};
const totals = { theory: 0, ekg: 0, stepsWithCues: 0, manualStepsWithoutCue: 0, questionClips: 0, remoteCaptions: 0, heartCaptions: ownerMap.cues.length, theoryPoints: 0, ekgPoints: 0 };

function decode(fileId: string, hash: string, duration: number) {
  const path = join(dir, fileId + ".mp3");
  assert.equal(createHash("sha256").update(readFileSync(path)).digest("hex"), hash, fileId + " media changed");
  const seconds = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path]));
  assert.ok(Math.abs(seconds - duration) <= 0.20, fileId + " duration mismatch");
  execFileSync("ffmpeg", ["-nostdin", "-v", "error", "-xerror", "-threads", "1", "-i", path, "-map", "0:a:0", "-f", "null", "-"]);
  return seconds;
}

function checkTrack(id: string, steps: StepRegionMap, isEkg: boolean) {
  const track = parseLessonTimeline(isEkg ? ecg : theory, id, steps);
  assert.ok(track, id + " invalid timing map");
  assert.equal(points[id]?.sha256, track.sha256, id + " stale bullet map");
  const edit = reviewedNarrationEdit(id, track.sha256, track.duration);
  const starts = track.cues.filter((cue, i) => track.cues[i - 1]?.stepId !== cue.stepId);
  const expected = starts.filter(s => !isEkg || !["intro", "outro"].includes(s.stepId));
  assert.deepEqual(Object.keys(points[id].steps).sort(), expected.map(s => s.stepId).sort(), id + " incomplete point coverage");
  for (const [i, cue] of starts.entries()) {
    const end = Math.min(starts[i + 1]?.start ?? track.duration, edit?.end ?? track.duration);
    for (const [at] of points[id].steps[cue.stepId] ?? []) {
      // The released bullet data is rounded to hundredths of a second.
      assert.ok(at >= cue.start - .01 && at < end && !edit?.skips.some(([a, b]) => at >= a && at < b), cue.stepId);
      if (isEkg) totals.ekgPoints++; else totals.theoryPoints++;
    }
  }
  totals.remoteCaptions += track.captions?.length ?? 0;
  const seconds = decode(id, track.sha256, track.duration);
  return { track, seconds, starts, edit };
}

for (const topic of learningTopics.filter(t => registered.has(t.id))) {
  totals.theory++;
  if (topic.id === guidedHeartId) {
    // The guided player's padded release differs from the original owner file.
    // Pin these bytes separately and leave the standalone pilot untouched.
    const seconds = decode("cardiac-cycle-opening", "b9d537eb29df6c35031baecf98eb6c6e0bde7bad9ccb0f897301db3d100ec7f8", ownerMap.duration + 4.41);
    audit[topic.id] = {
      durationSeconds: +seconds.toFixed(3), stepIds: ["cardiac-cycle-sinus", "cardiac-cycle-av"], questionIds: [],
      captionCount: ownerMap.cues.length, pointCount: heartNarrationStages.flatMap(s => heartPointsAt(ownerMap.duration, s.id)).length,
    };
    continue;
  }
  const steps = Object.fromEntries(topic.steps.map(step => [step.id, step.illustration?.focus ?? []]));
  const { track, seconds, starts, edit } = checkTrack(topic.id, steps, false);
  for (const step of topic.steps) {
    if (starts.some(c => c.stepId === step.id)) totals.stepsWithCues++;
    else {
      assert.ok(step.check || step.scenario, step.id + " missing a teaching cue");
      totals.manualStepsWithoutCue++;
    }
  }
  const questionIds: string[] = [];
  for (const question of topic.assessment) {
    const clip = reviewedQuestionPrompt(topic.id, question.id, question.prompt);
    if (!clip) continue;
    assert.ok(edit && clip.from >= edit.end && validQuestionPrompt(clip, track.sha256, seconds, track.duration), question.id);
    questionIds.push(question.id);
    totals.questionClips++;
  }
  audit[topic.id] = {
    durationSeconds: +seconds.toFixed(3), stepIds: starts.map(c => c.stepId), questionIds,
    captionCount: track.captions?.length ?? 0, pointCount: Object.values(points[topic.id].steps).flat().length,
  };
}
for (const lesson of ekg) {
  const steps = Object.fromEntries(lesson.steps.map(step => [step.stepId, step.parts.flatMap(p => p.regions)]));
  const { starts } = checkTrack(lesson.id, steps, true);
  assert.deepEqual(starts.map(c => c.stepId), lesson.steps.map(s => s.stepId));
  totals.ekg++;
}
const output = "docs/theory-audio-audit.json";
if (process.argv.includes("--write")) {
  const rows = Object.entries(audit).map(([id, entry]) => "  " + JSON.stringify(id) + ": " + JSON.stringify(entry));
  writeFileSync(output, "{\n" + rows.join(",\n") + "\n}\n");
} else assert.deepEqual(audit, JSON.parse(readFileSync(output, "utf8")), "Review the changed audio inventory before updating");
console.log("Verified decoded release media and cue boundaries", totals);
