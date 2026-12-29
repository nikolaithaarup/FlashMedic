// Offline catalogue binding proof. Run with node --import tsx. Never load a
// provider credential or inspect the live audio store.
const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const { writeFileSync } = require("node:fs");
// Node's source-only traversal needs the visual metadata, not asset bytes.
// Metro's image require gives an opaque handle; stub it only in this CLI.
for (const extension of [".png", ".jpg", ".jpeg", ".webp", ".svg"])
  require.extensions[extension] = (module, filename) => { module.exports = filename; };

const { learningTopics } = require("../src/features/theory/learning/catalogue.ts");
const { narrationTargets } = require("../src/features/theory/learning/visuals/targets.ts");
const { gasLessons } = require("../src/features/bloodGasTraining/guidedGas.ts");
const { drugLessons } = require("../src/features/drugCalc/guidedDrug.ts");
const { recordingQueue, clipText } = require("./manuscripts/queue.ts");
const digest = text => createHash("sha256").update(text, "utf8").digest("hex");
const lessons = recordingQueue.map(lesson => {
  const theory = lesson.category === "pharmacology";
  const displayed = (theory ? learningTopics : [...gasLessons, ...drugLessons]).find(t => t.id === lesson.id);
  assert.ok(displayed, lesson.id);
  const targetMap = theory ? narrationTargets(displayed.steps) : {};
  const steps = lesson.steps.map(cue => {
    const step = displayed.steps.find(s => s.id === cue.stepId);
    assert.ok(step, cue.stepId);
    const valid = theory ? targetMap[step.id].map(r => r.id)
      : step.check ? []
      : [...(step.gas?.rows.slice(0, step.gas.reveal).map(r => "row:" + r.id) ?? []),
         ...(step.drug?.kind === "calculation" ? ["field:goal", "field:units", "field:math", "field:check"] : [])];
    for (const region of cue.parts.flatMap(p => p.regions)) assert.ok(valid.includes(region), cue.stepId + "/" + region);
    assert.equal(cue.stop, step.check ? "question" : step.scenario ? "scenario" : undefined);
    // Specialist module prompts use a step-local recording ID. The actual
    // application's check ID is different in some cases; retain both.
    return {
      segmentId: lesson.id + "/" + cue.stepId, stepId: cue.stepId,
      allowedRegions: valid, usedRegions: cue.parts.flatMap(p => p.regions),
      spokenTextSha256: digest(clipText(cue)), stop: cue.stop ?? null,
      recordingQuestionId: cue.questionId ?? null,
      applicationQuestionId: step.check?.id ?? null,
      applicationQuestionKey: step.check ? (step.check.id ?? step.id) : null,
      displayPromptSha256: step.check ? digest(step.check.prompt) : null,
      scenarioId: step.scenario?.id ?? null,
    };
  });
  const assessment = lesson.assessment.map(cue => {
    const question = displayed.assessment.find(q => q.id === cue.questionId);
    assert.ok(question && cue.stop === "question" && cue.parts.every(p => !p.regions.length));
    return {
      segmentId: lesson.id + "/" + cue.stepId, recordingQuestionId: cue.questionId,
      applicationQuestionId: question.id, applicationQuestionKey: question.id, displayPromptSha256: digest(question.prompt),
      spokenTextSha256: digest(clipText(cue)), allowedRegions: [],
    };
  });
  return { lessonId: lesson.id, category: lesson.category, integration: theory ? "theory" : "guided-module", steps, assessment };
});
assert.equal(lessons.length, 37);
assert.equal(lessons.flatMap(l => [...l.steps,...l.assessment]).length, 238);
const output = process.argv[2];
if (!output) throw Error("Provide a new private JSON output path");
writeFileSync(output, JSON.stringify({
  version: 1, reviewedManifestSha256: "b19e8481fdee65cd32f71937ccd31c35728e4f1e8dc4fbdca64e173d9175e267",
  clinicalApproval: "pending", runtimeRegistration: "not-integrated", lessons,
}, null, 2)+"\n", {flag:"wx"});
console.log("Verified catalogue/visual/question bindings for", lessons.length, "lessons and 238 clips.");
