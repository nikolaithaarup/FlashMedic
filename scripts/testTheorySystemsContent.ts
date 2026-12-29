import assert from "node:assert/strict";
import { answerReady, assessAnswer } from "../src/features/theory/learning/assessment";
import { foundationsLearningSubject } from "../src/features/theory/learning/foundationsLearningContent";
import { musculoskeletalSubject } from "../src/features/theory/learning/musculoskeletalContent";
import { respirationSubject } from "../src/features/theory/learning/respirationContent";
import { neuroSubject } from "../src/features/theory/learning/neuroContent";
import { lessonById } from "../src/features/theory/lessons";
import type { LearningQuestion } from "../src/features/theory/learning/types";
import type { Answer } from "../src/features/patientCases/caseEngine";

const subjects = [foundationsLearningSubject, musculoskeletalSubject, respirationSubject, neuroSubject];
const questionIndex = new Map<string, LearningQuestion>();
for (const subject of subjects) {
  for (const topic of subject.topics) {
    assert.equal(topic.review.status, "independent-review-required");
    for (const id of topic.legacyLessonIds) assert.ok(lessonById(id), "Missing legacy lesson: " + id);
    for (const step of topic.steps) {
      assert.ok(step.body.length <= 2, step.id + " is no longer a short teaching block");
      for (const id of step.sourceIds) assert.ok(topic.sources.some(source => source.id === id), step.id + " lacks source " + id);
    }
    for (const question of [...topic.steps.flatMap(step => step.check ? [step.check] : []), ...topic.assessment]) {
      assert.ok(!questionIndex.has(question.id), "Duplicate question: " + question.id);
      questionIndex.set(question.id, question);
      assert.ok(topic.steps.some(step => step.id === question.revisitStepId), question.id + " has no revision step");
      for (const id of question.sourceIds) assert.ok(topic.sources.some(source => source.id === id), question.id + " lacks source " + id);
    }
  }
}

// Expected answers are stated independently from content.correct; these are factual
// fixtures for the new batch, in addition to the generic learning-library validator.
function expectAnswer(id: string, answer: Answer, expected: boolean) {
  const question = questionIndex.get(id);
  assert.ok(question, "Missing factual fixture: " + id);
  assert.equal(answerReady(question, answer), true, id + ": fixture must be a complete usable answer");
  assert.equal(assessAnswer(question, answer).correct, expected, id + ": " + JSON.stringify(answer));
}

// Anatomical sides follow the patient; transport depends on the specified
// gradient, not on the mere presence of a membrane protein.
expectAnswer("body-check-distal", "wrist", true);
expectAnswer("body-check-distal", "shoulder", false);
expectAnswer("body-final-laterality", "viewer-right", true);
expectAnswer("body-final-laterality", "viewer-left", false);
expectAnswer("body-final-directions", { toward: "medial", away: "lateral", surface: "superficial" }, true);
expectAnswer("body-final-levels", ["cell", "tissue", "organ", "system"], true);
expectAnswer("body-final-levels", ["tissue", "cell", "organ", "system"], false);
expectAnswer("body-final-cell-jobs", { membrane: "boundary", nucleus: "dna", ribosome: "protein" }, true);
expectAnswer("body-final-energy-word", "  ATP!  ", true);
expectAnswer("body-final-energy-word", "glukose", false);
expectAnswer("body-check-osmosis", "out", true);
expectAnswer("body-check-osmosis", "in", false);
expectAnswer("body-final-transport-sort", { oxygen: "diffusion", water: "osmosis", pump: "active" }, true);
expectAnswer("body-final-channel", "passive", true);
expectAnswer("body-final-channel", "protein", false);
expectAnswer("body-final-feedback-order", ["change", "control", "response", "result"], true);
expectAnswer("body-final-compensation", "compensating", true);
expectAnswer("body-final-compensation", "resolved", false);

// Structure/function distinctions, sliding filaments and the difference
// between an arterial pulse and adequate tissue perfusion.
expectAnswer("move-final-bone-periosteum", "periosteum", true);
expectAnswer("move-final-bone-periosteum", "cartilage", false);
expectAnswer("move-final-bone-functions", ["blood", "mineral", "movement"], true);
expectAnswer("move-final-bone-functions", ["blood", "mineral", "movement", "impulse"], false);
expectAnswer("move-final-joint-cartilage", "cartilage", true);
expectAnswer("move-final-joint-cartilage", "capsule", false);
expectAnswer("move-final-tendon-ligament", { tendon: "force", ligament: "limit", cartilage: "friction" }, true);
expectAnswer("move-final-flexion", "  FLEKSION!  ", true);
expectAnswer("move-final-flexion", "flexion", true);
expectAnswer("move-final-flexion", "ekstension", false);
expectAnswer("move-final-signal-order", ["nerve", "electrical", "calcium", "force"], true);
expectAnswer("move-final-work-types", { lift: "concentric", hold: "isometric", lower: "eccentric" }, true);
expectAnswer("move-final-work-types", { lift: "eccentric", hold: "isometric", lower: "concentric" }, false);
expectAnswer("move-final-filaments", "slide", true);
expectAnswer("move-final-filaments", "shorten", false);
expectAnswer("move-check-pulse", "not-exclude", true);
expectAnswer("move-check-pulse", "exclude", false);
expectAnswer("move-final-dms-sort", { touch: "sensation", move: "motor", pulse: "circulation" }, true);
expectAnswer("move-final-document", "specific", true);
expectAnswer("move-final-document", "general", false);
expectAnswer("move-final-document", "pain", false);

expectAnswer("theory-resp-air-route-order", ["larynx", "trachea", "bronchi", "bronchioles", "alveoli"], true);
expectAnswer("theory-resp-air-route-order", ["larynx", "trachea", "bronchioles", "bronchi", "alveoli"], false);
expectAnswer("theory-resp-trachea-location", "trachea", true);
expectAnswer("theory-resp-trachea-location", "pharynx", false);
expectAnswer("theory-resp-inspiration-order", ["muscle", "volume", "pressure", "air"], true);
expectAnswer("theory-resp-pressure-choice", "higher", true);
expectAnswer("theory-resp-minute-calculate", 6.4, true);
expectAnswer("theory-resp-minute-calculate", 6400, false);
expectAnswer("theory-resp-alveolar-calculate", 4, true);
expectAnswer("theory-resp-alveolar-calculate", 7, false);
expectAnswer("theory-resp-pattern-compare", "a-higher", true);
expectAnswer("theory-resp-pattern-compare", "same-both", false);
expectAnswer("theory-resp-deadspace-types", { trachea: "anatomical", unperfused: "alveolar", bronchus: "anatomical" }, true);
expectAnswer("theory-resp-vq-classify", { "blocked-airway": "ventilation", "blocked-vessel": "perfusion", "thick-wall": "diffusion" }, true);
expectAnswer("theory-resp-gas-direction", "partial", true);
expectAnswer("theory-resp-spo2-missing", ["co2", "hb"], true);
expectAnswer("theory-resp-spo2-missing", ["co2", "saturation"], false);
expectAnswer("theory-resp-co2-trend", "rises", true);
expectAnswer("theory-resp-oximetry-quality", "uncertain", true);

expectAnswer("theory-neuro-cerebellum-location", "cerebellum", true);
expectAnswer("theory-neuro-cns-classify", { cord: "central", median: "peripheral", cerebellum: "central" }, true);
expectAnswer("theory-neuro-direction-classify", { touch: "afferent", motor: "efferent", stretch: "afferent" }, true);
expectAnswer("theory-neuro-direction-classify", { touch: "efferent", motor: "afferent", stretch: "efferent" }, false);
expectAnswer("theory-neuro-myelin-location", "myelin", true);
expectAnswer("theory-neuro-myelin-location", "axon", false);
expectAnswer("theory-neuro-synapse-order", ["arrival", "release", "receptor", "response"], true);
expectAnswer("theory-neuro-targets-classify", { hand: "somatic", sinus: "autonomic", sweat: "autonomic" }, true);
expectAnswer("theory-neuro-vagus-effect", "slower", true);
expectAnswer("theory-neuro-gcs-match", { opens: "eye", words: "verbal", obeys: "motor" }, true);
expectAnswer("theory-neuro-glucose-term", "  BLODSUKKER!  ", true);
expectAnswer("theory-neuro-glucose-term", "blodtryk", false);
expectAnswer("theory-neuro-awake-stroke", "does-not-exclude", true);
expectAnswer("theory-neuro-last-known-well", "uncertain", true);
expectAnswer("theory-neuro-last-known-well", "wake", false);
expectAnswer("theory-neuro-last-known-well", "sleep", false);
// Every candidate handover uses the two observations. The learner must
// distinguish discovery from onset rather than just count the timestamps.
const onset = questionIndex.get("theory-neuro-last-known-well");
assert.ok(onset?.kind === "choice");
for (const option of onset.options) {
  assert.match(option.text, /22\.30/);
  assert.match(option.text, /06\.45/);
}
expectAnswer("theory-neuro-crossed-side", "right", true);
expectAnswer("theory-neuro-crossed-side", "left", false);
expectAnswer("theory-neuro-stroke-mechanisms", { embolus: "ischaemic", bleed: "haemorrhagic", thrombus: "ischaemic" }, true);

for (const question of questionIndex.values()) {
  if (question.kind !== "oral") continue;
  assert.equal(assessAnswer(question, "covered").selfAssessed, true);
  assert.equal(assessAnswer(question, "practice").correct, false);
}
console.log(`System content fixtures passed: ${subjects.length} subjects, ${subjects.flatMap(subject => subject.topics).length} topics, ${questionIndex.size} questions; sources, revision links, factual answers and explicit oral self-assessment.`);
