import { mechanisms, type MechanismFrame } from "../src/features/theory/learning/mechanismModels";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { learningPath, learningSubjects, learningTopics, parseLearningRoute } from "../src/features/theory/learning/catalogue";
import { answerReady, assessAnswer, expectedAnswer } from "../src/features/theory/learning/assessment";
import { applyProgressAction, blankTopic, decodeLearningProgress, emptyProgress, latestFinished, learningProgressKey, revisionSteps, topicFraction, topicState, unfinishedAttempt, type ProgressAction } from "../src/features/theory/learning/progress";
import type { MedicalIllustration } from "../src/features/theory/learning/illustrations";
import type { IllustrationId, LearningQuestion, LearningTopic, Source } from "../src/features/theory/learning/types";
import { lessonById } from "../src/features/theory/lessons";
import { theoryProgressKey } from "../src/features/theory/progress";
import { questions as bankQuestions } from "../src/features/questionBank/questions";
import { assignPair, normalizeShortAnswer, parseNumber, type Answer } from "../src/features/patientCases/caseEngine";
import { modelOutput } from "../src/features/patientCases/visualModels";
import { measuredFluidBalance, relativeOxygenDelivery } from "../src/features/theory/theoryModels";
import { ventilationVolumes } from "../src/features/theory/learning/modelCalculations";
import { scenarioProblems } from "../src/features/theory/learning/scenario";

// Node does not render Metro's static PNG imports. Resolve them to their real paths
// for byte/dimension checks; do not mock React Native or change application modules.
const localRequire = createRequire(resolve("package.json"));
const previousPngLoader = localRequire.extensions[".png"];
const previousJpgLoader = localRequire.extensions[".jpg"];
let illustrations: Record<IllustrationId, MedicalIllustration>;
let foundationIntegrity: Record<string, { sha256: string; width: number; height: number; bytes: number }>;
try {
  localRequire.extensions[".png"] = (module, filename) => { module.exports = filename; };
  localRequire.extensions[".jpg"] = localRequire.extensions[".png"];
  illustrations = (localRequire("./src/features/theory/learning/illustrations.ts") as { illustrations: Record<IllustrationId, MedicalIllustration> }).illustrations;
  foundationIntegrity = {
    ...localRequire("./src/features/theory/learning/foundationIllustrations.ts").foundationIllustrationIntegrity,
    ...localRequire("./src/features/theory/learning/maternalChildIllustrations.ts").maternalChildIllustrationIntegrity,
    ...localRequire("./src/features/theory/learning/externalIllustrations.ts").externalIllustrationIntegrity,
    ...localRequire("./src/features/theory/learning/clinicalPhotoIllustrations.ts").clinicalPhotoIllustrationIntegrity,
    ...localRequire("./src/features/theory/learning/abdominalIllustrations.ts").abdominalIllustrationIntegrity,
  };
} finally {
  if (previousPngLoader) localRequire.extensions[".png"] = previousPngLoader;
  else delete localRequire.extensions[".png"];
  if (previousJpgLoader) localRequire.extensions[".jpg"] = previousJpgLoader;
  else delete localRequire.extensions[".jpg"];
}

// A full guided topic must include at least one source-traceable local visual.
const topicsWithoutLicensedArt = learningTopics.filter(topic => !topic.steps.some(step =>
  step.illustration || (step.diagram?.mechanism && mechanisms[step.diagram.mechanism].frames.some(frame => frame.visual.kind === "art")))
  && ![...topic.assessment, ...topic.steps.flatMap(step => step.check ? [step.check] : [])].some(question => question.kind === "anatomy"));
assert.deepEqual(topicsWithoutLicensedArt.map(topic => topic.id), [], "Every guided topic needs a locally licensed visual; text-only diagrams are not sufficient.");

const unique = (values: readonly string[], label: string) => {
  assert.ok(values.every(value => typeof value === "string" && value.trim().length > 0), label + " contains an empty ID/text");
  assert.equal(new Set(values).size, values.length, label + " contains duplicates");
};
const close = (actual: number, expected: number, label: string) => assert.ok(Math.abs(actual - expected) < 1e-8, `${label}: ${actual} != ${expected}`);
const wordCount = (text: string) => text.trim().split(/\s+/u).filter(Boolean).length;
const questionIndex = new Map<string, LearningQuestion>();
const sourceIndex = new Map<string, Source>();
const stepLengths: { topic: string; step: string; words: number; paragraphs: number }[] = [];
const allStepIds: string[] = [];
const familyCounts = new Map<string, number>();
const bankIds = new Set(bankQuestions.map(question => question.id));

function correctAnswer(question: LearningQuestion): Answer {
  switch (question.kind) {
    case "number": case "scale": return question.answer;
    case "oral": return "covered";
    default: return question.correct;
  }
}
function wrongAnswer(question: LearningQuestion): Answer {
  switch (question.kind) {
    case "choice": return question.options.find(option => option.id !== question.correct)!.id;
    case "anatomy": return question.regions.find(id => id !== question.correct)!;
    case "multi": return [question.options.find(option => !question.correct.includes(option.id))!.id];
    case "order": return [...question.correct].reverse();
    case "match": {
      const [a, b] = question.left;
      return { ...question.correct, [a.id]: question.correct[b.id], [b.id]: question.correct[a.id] };
    }
    case "classify": {
      const id = question.items[0].id;
      return { ...question.correct, [id]: question.categories.find(category => category.id !== question.correct[id])!.id };
    }
    case "number": return question.answer + Math.max(1, question.tolerance * 2);
    case "scale": return Math.abs(question.min - question.answer) > Math.abs(question.max - question.answer) ? question.min : question.max;
    case "short": return "ikke " + question.correct;
    case "oral": return "practice";
  }
}
function invalidAnswers(question: LearningQuestion): Answer[] {
  const invalid: Answer[] = [null, {}, []];
  switch (question.kind) {
    case "choice": case "anatomy": case "oral": return [...invalid, "", "unknown-region-or-option", 0];
    case "short": return [...invalid, "", " \t ", "—", 0];
    case "number": return [...invalid, "5,6", NaN, Infinity, -Infinity];
    case "scale": return [...invalid, NaN, Infinity, question.min - question.step, question.max + question.step, question.min + question.step / 2];
    case "multi": return [...invalid, [question.correct[0], question.correct[0]], ["unknown-option"]];
    case "order": return [...invalid, question.correct.slice(1), question.correct.map(() => question.correct[0]), [...question.correct.slice(1), "unknown-option"]];
    case "match": {
      const one = question.left[0].id;
      return [...invalid, { [one]: question.right[0].id }, Object.fromEntries(question.left.map(item => [item.id, question.right[0].id])), { ...question.correct, extra: question.right[0].id }];
    }
    case "classify": return [...invalid, { [question.items[0].id]: question.categories[0].id }, { ...question.correct, [question.items[0].id]: "unknown-category" }, { ...question.correct, extra: question.categories[0].id }];
  }
}

function validateQuestion(question: LearningQuestion, topic: LearningTopic) {
  assert.ok(!questionIndex.has(question.id), "Duplicate learning question ID: " + question.id);
  assert.ok(!bankIds.has(question.id), "A newly authored assessment silently reuses a scored QBank ID: " + question.id);
  questionIndex.set(question.id, question);
  familyCounts.set(question.kind, (familyCounts.get(question.kind) ?? 0) + 1);
  assert.ok(question.prompt.trim() && question.explanation.trim() && question.concept.trim(), question.id + " needs a task, explanation and revision concept");
  assert.ok(topic.steps.some(step => step.id === question.revisitStepId), question.id + " has no reachable revision step");
  assert.ok(question.sourceIds.length > 0, question.id + " lacks an answer-key source");
  unique(question.sourceIds, question.id + " source IDs");
  for (const id of question.sourceIds) assert.ok(topic.sources.some(source => source.id === id), question.id + " references missing source " + id);
  switch (question.kind) {
    case "choice": case "multi": case "order": {
      unique(question.options.map(option => option.id), question.id + " option IDs");
      unique(question.options.map(option => option.text), question.id + " option text");
      assert.ok(question.options.length >= 2, question.id + " has no meaningful choice");
      const correct = question.kind === "choice" ? [question.correct] : question.correct;
      unique(correct, question.id + " accepted option IDs");
      assert.ok(correct.length > 0 && correct.every(id => question.options.some(option => option.id === id)));
      if (question.kind === "order") assert.equal(correct.length, question.options.length, question.id + " omits an ordering item");
      else assert.ok(correct.length < question.options.length, question.id + " accepts every option");
      break;
    }
    case "match": case "classify": {
      const left = question.kind === "match" ? question.left : question.items;
      const right = question.kind === "match" ? question.right : question.categories;
      unique(left.map(item => item.id), question.id + " left/item IDs");
      unique(right.map(item => item.id), question.id + " right/category IDs");
      assert.ok(left.length >= 2 && right.length >= 2);
      assert.deepEqual(Object.keys(question.correct).sort(), left.map(item => item.id).sort(), question.id + " has missing/excess mapping keys");
      assert.ok(Object.values(question.correct).every(id => right.some(item => item.id === id)), question.id + " maps to an unknown item");
      if (question.kind === "match") unique(Object.values(question.correct), question.id + " must be a one-to-one match");
      break;
    }
    case "number": case "scale":
      assert.ok(Number.isFinite(question.answer) && Number.isFinite(question.tolerance) && question.tolerance >= 0 && question.unit.trim(), question.id + " has invalid numerical metadata");
      if (question.kind === "scale") assert.ok(Number.isFinite(question.min) && Number.isFinite(question.max) && question.max > question.min && Number.isFinite(question.step) && question.step > 0);
      break;
    case "short":
      assert.ok(normalizeShortAnswer(question.correct).length > 0);
      assert.ok(question.accepted.every(value => normalizeShortAnswer(value).length > 0));
      for (const synonym of question.accepted) assert.equal(assessAnswer(question, synonym).correct, true, question.id + " rejects listed synonym " + synonym);
      break;
    case "anatomy": {
      const image = illustrations[question.illustration];
      assert.ok(image, question.id + " has no local illustration");
      assert.notEqual(image.assessmentUse, "exploration-only", question.id + " uses a labelled teaching image as an identification question");
      unique(question.regions, question.id + " answer regions");
      assert.ok(question.regions.length >= 2 && question.regions.includes(question.correct), question.id + " has no identifiable correct region");
      for (const id of question.regions) assert.ok(image.regions.some(region => region.id === id), question.id + " uses unknown anatomical region " + id);
      break;
    }
    case "oral":
      assert.ok(question.points.length > 0, question.id + " has no transparent assessment rubric");
      unique(question.points, question.id + " oral rubric");
      break;
  }
  const correct = correctAnswer(question);
  assert.equal(answerReady(question, correct), true, question.id + " cannot be answered through its own input rules");
  const result = assessAnswer(question, correct);
  assert.equal(result.correct, true, question.id + " rejects its accepted answer");
  assert.equal(result.selfAssessed, question.kind === "oral", question.id + " mixes self-assessment with automated grading");
  assert.equal(result.revisitStepId, question.revisitStepId);
  const wrong = wrongAnswer(question);
  assert.equal(answerReady(question, wrong), true, question.id + " wrong-answer fixture is not a valid submission");
  assert.equal(assessAnswer(question, wrong).correct, false, question.id + " accepts a valid but incorrect answer");
  for (const answer of invalidAnswers(question)) {
    assert.equal(answerReady(question, answer), false, question.id + " accepts malformed/incomplete input " + JSON.stringify(answer));
    assert.throws(() => assessAnswer(question, answer), question.id + " grades an unready answer");
  }
  if (question.kind !== "anatomy") assert.ok(expectedAnswer(question).trim(), question.id + " cannot explain its expected answer");
}

unique(learningSubjects.map(subject => subject.id), "Subject IDs");
unique(learningTopics.map(topic => topic.id), "Topic IDs");
assert.ok(learningSubjects.some(subject => subject.id === "skin") && learningSubjects.some(subject => subject.id === "heart"), "Both representative pilots must be included");
for (const subject of learningSubjects) {
  assert.ok(subject.title.trim() && subject.description.trim() && subject.area.trim() && subject.topics.length > 0);
  assert.ok(illustrations[subject.illustration]);
  assert.ok(subject.curriculum.pages.length > 0 && subject.curriculum.pages.every(page => Number.isInteger(page) && page >= 1 && page <= 62), subject.id + " has invalid LUP pages");
  for (const topic of subject.topics) {
    assert.ok(topic.title.trim() && topic.objective.trim() && Number.isFinite(topic.minutes) && topic.minutes > 0);
    assert.ok(topic.steps.length > 0 && topic.assessment.length > 0, topic.id + " is an unfinished placeholder");
    assert.ok(new Set(topic.assessment.map(question => question.kind)).size >= 2, topic.id + " needs varied final assessment formats");
    assert.equal(topic.review.status, "independent-review-required", "Automated checks must not mark a topic professionally approved");
    assert.ok(topic.review.notes.some(note => note.trim().length > 0));
    unique(topic.sources.map(source => source.id), topic.id + " sources");
    assert.ok(topic.legacyLessonIds.length > 0, topic.id + " loses its existing curriculum/QBank linkage");
    unique(topic.legacyLessonIds, topic.id + " legacy links");
    for (const id of topic.legacyLessonIds) assert.ok(lessonById(id), topic.id + " links to missing legacy lesson " + id);
    for (const source of topic.sources) {
      assert.equal(new URL(source.url).protocol, "https:");
      assert.ok(source.title.trim() && /^\d{4}-\d{2}-\d{2}$/.test(source.checked) && Number.isFinite(Date.parse(source.checked)));
      const old = sourceIndex.get(source.id);
      if (old) assert.deepEqual(source, old, "Source ID has conflicting metadata: " + source.id);
      sourceIndex.set(source.id, source);
    }
    for (const id of topic.prerequisites ?? []) assert.ok(id !== topic.id && learningTopics.some(item => item.id === id), topic.id + " has an invalid prerequisite " + id);
    for (const step of topic.steps) {
      allStepIds.push(step.id);
      // A focused case already contains validated observations and explanations;
      // an extra introductory paragraph is not required above that interaction.
      assert.ok(step.title.trim() && (step.body.length > 0 || step.check || step.scenario) && step.body.every(paragraph => paragraph.trim().length > 0), step.id + " has neither teaching text nor an authored question/case");
      assert.ok(step.sourceIds.length > 0, step.id + " lacks a medical source");
      unique(step.sourceIds, step.id + " sources");
      for (const id of step.sourceIds) assert.ok(topic.sources.some(source => source.id === id), step.id + " references missing source " + id);
      stepLengths.push({ topic: topic.id, step: step.id, words: wordCount(step.body.join(" ")), paragraphs: step.body.length });
      if (step.illustration) {
        const image = illustrations[step.illustration.id];
        assert.ok(image, step.id + " has no local illustration");
        unique(step.illustration.focus ?? [], step.id + " illustration focus");
        for (const id of step.illustration.focus ?? []) assert.ok(image.regions.some(region => region.id === id), step.id + " references unknown anatomical region " + id);
      }
      if (step.model) {
        assert.ok(step.model.task.trim(), step.id + " uses a model without a learning task");
        assert.ok(["cardiac", "oxygenTransport", "ventilation", "fluidBalance", "halfLife", "diagnosticTest", "absoluteRisk", "pressureFlow", "distribution"].includes(step.model.kind), step.id + " uses an unsupported model");
      }
      if (step.diagram) {
        assert.ok(["sequence", "comparison"].includes(step.diagram.kind));
        assert.ok(step.diagram.title.trim() && step.diagram.items.length >= 2 && step.diagram.items.length <= 4, step.id + " needs a small, meaningful diagram");
        unique(step.diagram.items.map(item => item.label), step.id + " diagram labels");
        for (const item of step.diagram.items) assert.ok(item.detail.trim());
        if (step.diagram.mechanism) {
          const model = mechanisms[step.diagram.mechanism];
          assert.ok(model, step.id + " missing a mechanism");
          for (const frame of model.frames as readonly MechanismFrame[]) {
            if (frame.visual.kind === "art") assert.ok(illustrations[frame.visual.id], step.id + " references missing source image");
          }
        }
      }
      if (step.scenario) {
        assert.deepEqual(scenarioProblems(step.scenario), [], step.id + " has an invalid branching case");
        assert.ok(!step.check && !step.model && !step.illustration && !step.diagram && !step.trace, step.id + " must keep one focused case interaction");
      }
      if (step.terms) for (const term of step.terms) assert.ok(term.term.trim() && term.definition.trim(), step.id + " contains an empty glossary entry");
      if (step.check) validateQuestion(step.check, topic);
    }
    for (const question of topic.assessment) validateQuestion(question, topic);
    const route = { view: "topic" as const, subject: subject.id, topic: topic.id };
    assert.deepEqual(parseLearningRoute(learningPath(route).slice(1)), route);
    for (const step of topic.steps) assert.deepEqual(parseLearningRoute(learningPath({ ...route, step: step.id }).slice(1)), { ...route, step: step.id });
    assert.deepEqual(parseLearningRoute(learningPath({ ...route, assessment: true }).slice(1)), { ...route, assessment: true });
  }
}
unique(allStepIds, "Learning step IDs");
const visitPrerequisites = (id: string, trail: readonly string[] = []) => {
  assert.ok(!trail.includes(id), "Cyclic learning prerequisites: " + [...trail, id].join(" -> "));
  for (const previous of learningTopics.find(topic => topic.id === id)!.prerequisites ?? []) visitPrerequisites(previous, [...trail, id]);
};
for (const topic of learningTopics) visitPrerequisites(topic.id);
assert.ok(learningTopics.filter(topic => topic.level === "Elev").length > learningTopics.length / 2, "Elev must remain the learning priority");
assert.deepEqual(parseLearningRoute("#/theory?lesson=heart-anatomy"), { view: "legacy" });
assert.deepEqual(parseLearningRoute("#/theory?subject=missing&topic=missing&step=missing"), { view: "home" });
assert.deepEqual(parseLearningRoute("#/theory?subject=skin&topic=missing"), { view: "subject", subject: "skin" });

// These answer checks are independently stated anatomical/physiological expectations,
// not values read out of `correct` and supplied back to the same implementation.
function expectAnswer(id: string, answer: Answer, expected: boolean) {
  const question = questionIndex.get(id);
  assert.ok(question, "Missing representative educational check " + id);
  assert.equal(assessAnswer(question, answer).correct, expected, id + ": unexpected grading of " + JSON.stringify(answer));
}
expectAnswer("skin-final-avascular", "epidermis", true);
expectAnswer("skin-final-avascular", "dermis", false);
expectAnswer("skin-final-layer-order", ["epidermis", "dermis", "subcutis"], true);
expectAnswer("skin-final-layer-order", ["epidermis", "subcutis", "dermis"], false);
expectAnswer("skin-final-sweat-duct", "sweat-duct", true);
expectAnswer("skin-final-sweat-duct", "sweat-gland", false);
expectAnswer("skin-final-evaporation", "  FORDAMPNING!  ", true);
expectAnswer("skin-final-evaporation", "fordamping", true);
expectAnswer("skin-final-evaporation", "ingen fordampning", false);
expectAnswer("skin-final-heat-response", ["flow-up", "evaporate"], true);
expectAnswer("skin-final-heat-response", ["flow-up", "flow-down"], false);
expectAnswer("skin-final-burn-findings", { "red-intact": "superficial", "pink-wet": "partial", leathery: "full" }, true);
expectAnswer("skin-final-burn-findings", { "red-intact": "superficial", "pink-wet": "partial", leathery: "superficial" }, false);
expectAnswer("skin-final-burn-fluid-chain", ["inflammation", "permeability", "fluid-shift", "volume"], true);
expectAnswer("skin-final-layer-explanation", "practice", false);
assert.equal(assessAnswer(questionIndex.get("skin-final-layer-explanation")!, "covered").selfAssessed, true);
expectAnswer("theory-heart-chamber-identify", "ra", true);
expectAnswer("theory-heart-chamber-identify", "la", false);
expectAnswer("theory-heart-valves-match", { t: "ra-rv", m: "la-lv", a: "lv-aorta" }, true);
expectAnswer("theory-heart-valves-match", { t: "la-lv", m: "ra-rv", a: "lv-aorta" }, false);
expectAnswer("theory-heart-muscle-term", "  MYOCARDIUM! ", true);
expectAnswer("theory-heart-muscle-term", "endokardium", false);
expectAnswer("theory-heart-pulmonary-route", ["rv", "pa", "cap", "pv", "la"], true);
expectAnswer("theory-heart-pulmonary-route", ["rv", "pv", "cap", "pa", "la"], false);
expectAnswer("theory-heart-vessels-classify", { aorta: "away", pv: "toward", pa: "away", cava: "toward" }, true);
expectAnswer("theory-heart-vessels-classify", { aorta: "away", pv: "away", pa: "toward", cava: "toward" }, false);
expectAnswer("theory-heart-conduction-location", "av", true);
expectAnswer("theory-heart-conduction-location", "sa", false);
expectAnswer("theory-heart-conduction-order", ["sa", "av", "his", "branches", "purkinje"], true);
expectAnswer("theory-heart-ecg-match", { p: "ad", qrs: "vd", t: "vr" }, true);
expectAnswer("theory-heart-ecg-match", { p: "ad", qrs: "vr", t: "vd" }, false);
expectAnswer("theory-heart-output-trend-check", 4.2, true);
expectAnswer("theory-heart-output-trend-check", 4.21, true);
expectAnswer("theory-heart-output-trend-check", 4.211, false);
expectAnswer("theory-heart-output-trend-check", 8.4, false);
expectAnswer("theory-heart-output-calculate", 5.5, true);
expectAnswer("theory-heart-output-calculate", 5500, false);
expectAnswer("theory-heart-saturation-limits", ["hb", "flow"], true);
expectAnswer("theory-heart-saturation-limits", ["hb"], false);
expectAnswer("theory-heart-oxygen-scale", 50, true);
expectAnswer("theory-heart-oxygen-scale", 100, false);

assert.equal(parseNumber(" 5,6 "), 5.6);
assert.equal(parseNumber("5.6"), 5.6);
for (const input of ["", " ", "5,6 ml", "5.6abc", "5,6.1", "1e3", "Infinity", "NaN"]) assert.equal(parseNumber(input), null, "Unsafe numerical input: " + input);
assert.equal(normalizeShortAnswer("AV–knuden!"), "av knuden");
assert.deepEqual(assignPair({ a: "x", b: "y" }, "a", "y"), { a: "y" }, "Reassignment must release the old matching pair");
close(modelOutput("co", 70, 80), 5.6, "80/min × 70 ml/slag");
close(modelOutput("co", 40, 100), 4, "100/min × 40 ml/slag");
close(relativeOxygenDelivery(50, 98, 100), 50, "Half Hb with unchanged saturation and flow");
close(relativeOxygenDelivery(50, 98, 50), 25, "Half Hb and half flow");
assert.deepEqual(ventilationVolumes(12, 500, 150), { minute: 6, alveolar: 4.2, deadSpace: 1.8 });
assert.deepEqual(ventilationVolumes(24, 250, 150), { minute: 6, alveolar: 2.4, deadSpace: 3.6 }, "Equal minute ventilation does not imply equal alveolar ventilation");
assert.deepEqual(ventilationVolumes(12, 100, 150), { minute: 1.2, alveolar: 0, deadSpace: 1.2 }, "Teaching model must never show negative alveolar volume");
assert.deepEqual(ventilationVolumes(40, 1000, 50), { minute: 40, alveolar: 38, deadSpace: 2 });
for (const value of [-1, NaN, Infinity]) {
  assert.throws(() => ventilationVolumes(value, 500, 150));
  assert.throws(() => ventilationVolumes(12, value, 150));
  assert.throws(() => ventilationVolumes(12, 500, value));
}
assert.equal(measuredFluidBalance(1500, 1000 + 300), 200);
assert.equal(measuredFluidBalance(0, 3000 + 2000), -5000);
assert.equal(measuredFluidBalance(3000, 0), 3000);

expectAnswer("body-final-laterality", "viewer-right", true);
expectAnswer("body-final-laterality", "viewer-left", false);
expectAnswer("body-check-osmosis", "out", true);
expectAnswer("body-check-osmosis", "in", false);
expectAnswer("body-final-transport-sort", { oxygen: "diffusion", water: "osmosis", pump: "active" }, true);
expectAnswer("body-final-cell-jobs", { membrane: "boundary", nucleus: "dna", ribosome: "protein" }, true);
expectAnswer("move-final-bone-periosteum", "periosteum", true);
expectAnswer("move-final-work-types", { lift: "concentric", hold: "isometric", lower: "eccentric" }, true);
expectAnswer("move-final-work-types", { lift: "eccentric", hold: "isometric", lower: "concentric" }, false);
expectAnswer("move-check-pulse", "not-exclude", true);
expectAnswer("move-check-pulse", "exclude", false);

// Preserve factual originals: asset replacement requires an intentional register update.
const assetHashes: Record<string, string> = {
  "skin-servier": "6609cc621f38566f98faf6ed485adaa17fa2d2190032af70437d94eb47aa1187",
  "skin-epidermis": "9ef76c2c8a0472ac2a091b189ecff6e60150c7863732439fa443004726104f46",
  "heart-internal": "be3921e58a52f7999e444aa63a6824fb9a7787ebae490f1a486ff123ad45edb7",
  "heart-conduction": "a3a34aee5a77a0db32cb6c7927ea3f17839a40ab9b8864ff6b3f45e31df5480a",
  ...Object.fromEntries(Object.entries(foundationIntegrity).map(([id, value]) => [id, value.sha256])),
};
function dimensions(data: Buffer) {
  if (data.subarray(0, 8).toString("hex") === "89504e470d0a1a0a") return { width: data.readUInt32BE(16), height: data.readUInt32BE(20) };
  assert.equal(data.subarray(0, 2).toString("hex"), "ffd8", "Original must be PNG or JPEG");
  for (let offset = 2; offset + 8 < data.length;) {
    assert.equal(data[offset], 0xff, "Invalid JPEG marker");
    while (data[offset] === 0xff) offset++;
    const marker = data[offset++];
    const length = data.readUInt16BE(offset);
    if ([0xc0, 0xc1, 0xc2].includes(marker)) return { width: data.readUInt16BE(offset + 5), height: data.readUInt16BE(offset + 3) };
    assert.ok(length >= 2, "Invalid JPEG segment length");
    offset += length;
  }
  throw new Error("JPEG dimensions were not found");
}
let assetBytes = 0;
for (const asset of Object.values(illustrations)) {
  const data = readFileSync(asset.image as unknown as string);
  assetBytes += data.length;
  assert.deepEqual(dimensions(data), { width: asset.width, height: asset.height }, asset.id + " dimensions break marker placement");
  if (foundationIntegrity[asset.id]) assert.equal(data.length, foundationIntegrity[asset.id].bytes, asset.id + " byte count differs from the original");
  assert.equal(createHash("sha256").update(data).digest("hex"), assetHashes[asset.id], asset.id + " differs from its verified original");
  assert.ok(asset.alt.trim() && asset.attribution.creator.trim() && asset.attribution.title.trim() && asset.attribution.changes.trim());
  assert.ok(["CC BY 4.0", "CC BY 3.0", "CC BY 3.0 US", "CC BY-SA 3.0", "CC BY-SA 4.0", "CC0", "Public domain"].includes(asset.attribution.license));
  assert.equal(new URL(asset.attribution.sourceUrl).protocol, "https:");
  assert.equal(new URL(asset.attribution.licenseUrl).protocol, "https:");
  unique(asset.regions.map(region => region.id), asset.id + " anatomical region IDs");
  for (const region of asset.regions) {
    assert.ok([region.x, region.y].every(value => Number.isFinite(value) && value >= 0 && value <= 100));
    assert.ok(region.label.trim() && region.description.trim() && region.detail.trim());
    assert.notEqual(region.description, region.label, "An assessment alternative must not just reveal the answer label");
  }
}

// Pure progress transitions: UI clicks alone cannot become green completion evidence.
const topic = learningTopics.find(item => item.id === "skin-layers")!;
const questionIds = topic.assessment.map(question => question.id);
const now = "2026-12-14T12:00:00.000Z";
let clock = 0;
const nextTime = () => new Date(Date.parse(now) + ++clock * 1000).toISOString();
let raw: string | null = null;
const commit = (action: ProgressAction) => {
  raw = applyProgressAction(raw, action);
  return decodeLearningProgress(raw).topics[topic.id];
};
assert.deepEqual(decodeLearningProgress(null), emptyProgress());
assert.equal(topicState(topic), "not-started");
assert.equal(topicFraction(topic), 0);
let record = commit({ kind: "bookmark", topicId: topic.id, value: true, now: nextTime() });
assert.equal(topicState(topic, record), "not-started", "A bookmark is not learning evidence");
record = commit({ kind: "view", topicId: topic.id, stepId: topic.steps[0].id, now: nextTime() });
assert.equal(topicState(topic, record), "learning");
assert.deepEqual(record.completedStepIds, []);
assert.equal(topicFraction(topic, record), 0, "Viewing a step must not count as completion");
record = commit({ kind: "view", topicId: topic.id, stepId: topic.steps[0].id, now: nextTime() });
assert.equal(record.viewedStepIds.length, 1);
for (const step of topic.steps) record = commit({ kind: "complete-step", topicId: topic.id, stepId: step.id, now: nextTime() });
assert.equal(topicState(topic, record), "learning", "Next through every slide is not demonstrated understanding");
close(topicFraction(topic, record), topic.steps.length / (topic.steps.length + 1), "Final test remains outstanding");
commit({ kind: "start-assessment", topicId: topic.id, attemptId: "attempt-failed", now: nextTime() });
for (const [index, question] of topic.assessment.entries()) record = commit({ kind: "answer", topicId: topic.id, attemptId: "attempt-failed", result: assessAnswer(question, index === 0 ? wrongAnswer(question) : correctAnswer(question)), questionIds, now: nextTime() });
assert.equal(topicState(topic, record), "practice");
assert.deepEqual(revisionSteps(topic, record), [topic.assessment[0].revisitStepId]);
assert.equal(unfinishedAttempt(record), undefined);
const failedAttempt = JSON.stringify(latestFinished(record));
record = commit({ kind: "answer", topicId: topic.id, attemptId: "attempt-failed", result: assessAnswer(topic.assessment[0], correctAnswer(topic.assessment[0])), questionIds, now: nextTime() });
assert.equal(JSON.stringify(latestFinished(record)), failedAttempt, "Repeated submission rewrote a completed result");
record = commit({ kind: "start-assessment", topicId: topic.id, attemptId: "attempt-retry", now: nextTime() });
assert.equal(unfinishedAttempt(record)?.id, "attempt-retry");
assert.equal(topicState(topic, record), "practice", "Starting a retry must not erase the previous result");
for (const question of topic.assessment) record = commit({ kind: "answer", topicId: topic.id, attemptId: "attempt-retry", result: assessAnswer(question, correctAnswer(question)), questionIds, now: nextTime() });
assert.equal(topicState(topic, record), "complete");
assert.equal(topicFraction(topic, record), 1);
assert.equal(record.attempts.length, 2);
assert.equal(JSON.stringify(record.attempts[0]), failedAttempt, "Retry deleted or modified historical evidence");
record = commit({ kind: "start-assessment", topicId: topic.id, attemptId: "attempt-retry", now: nextTime() });
assert.equal(record.attempts.length, 2, "Duplicate start duplicated an attempt");
const changedTopic = { ...topic, assessment: [...topic.assessment, { ...topic.assessment[0], id: "added-in-later-content-version" }] };
assert.equal(topicState(changedTopic, record), "practice", "A historical assessment cannot certify a later, untested question");
assert.ok(latestFinished(record)?.completedAt, "Historical attempt completion must remain intact after a content update");
assert.throws(() => applyProgressAction(raw, { kind: "answer", topicId: topic.id, attemptId: "attempt-retry", result: { ...assessAnswer(topic.assessment[0], correctAnswer(topic.assessment[0])), questionId: "added-in-later-content-version" }, questionIds: changedTopic.assessment.map(question => question.id), now: nextTime() }), "A later question must start a fresh attempt, not alter a finished one");
assert.throws(() => applyProgressAction(raw, { kind: "answer", topicId: topic.id, attemptId: "missing-attempt", result: assessAnswer(topic.assessment[0], correctAnswer(topic.assessment[0])), questionIds, now: nextTime() }));
assert.throws(() => applyProgressAction(raw, { kind: "answer", topicId: topic.id, attemptId: "attempt-retry", result: { ...assessAnswer(topic.assessment[0], correctAnswer(topic.assessment[0])), questionId: "unknown-question" }, questionIds, now: nextTime() }));
const answersWithoutSteps = { ...record, viewedStepIds: [], completedStepIds: [] };
assert.equal(topicState(topic, answersWithoutSteps), "learning", "Successful answers do not silently tick off unseen teaching steps");

// Unknown future fields survive routine mutations; invalid records fail before any write.
const future = {
  version: 1,
  extension: { revision: 99 },
  topics: {
    [topic.id]: { ...blankTopic(now), viewedStepIds: ["future-step"], completedStepIds: ["future-step"], extra: "keep", attempts: [{ id: "future-attempt", startedAt: now, completedAt: now, extra: "keep-attempt", results: [{ questionId: "future-question", correct: false, selfAssessed: false, concept: "Future concept", revisitStepId: "future-step", extra: "keep-result" }] }] },
    "future-topic": { ...blankTopic(now), extra: "keep-topic" },
  },
};
const futureAfter = JSON.parse(applyProgressAction(JSON.stringify(future), { kind: "bookmark", topicId: topic.id, value: true, now: nextTime() }));
assert.deepEqual(futureAfter.extension, future.extension);
assert.deepEqual(futureAfter.topics["future-topic"], future.topics["future-topic"]);
assert.deepEqual(futureAfter.topics[topic.id].attempts, future.topics[topic.id].attempts);
assert.deepEqual(futureAfter.topics[topic.id].completedStepIds, ["future-step"]);
assert.equal(futureAfter.topics[topic.id].extra, "keep");
assert.deepEqual(revisionSteps(topic, futureAfter.topics[topic.id]), [], "Unknown future revision links must not crash or create dead buttons");
const retiredQuestion = { ...futureAfter.topics[topic.id], attempts: [{ ...futureAfter.topics[topic.id].attempts[0], results: [{ ...futureAfter.topics[topic.id].attempts[0].results[0], revisitStepId: topic.steps[0].id }] }] };
assert.deepEqual(revisionSteps(topic, retiredQuestion), [], "A retired/unknown question must not recommend practice solely because its old step still exists");

const badTopic = (change: object) => JSON.stringify({ version: 1, topics: { [topic.id]: { ...blankTopic(now), ...change } } });
const badResult = { questionId: "q", correct: true, selfAssessed: false, concept: "c", revisitStepId: "s" };
const validAttempt = { id: "a", startedAt: now, results: [badResult] };
const corrupt = [
  "not-json", "null", "[]", '{"version":2,"topics":{}}', '{"version":1,"topics":[]}',
  badTopic({ viewedStepIds: [12] }), badTopic({ completedStepIds: [""] }), badTopic({ updatedAt: "invalid" }), badTopic({ bookmark: "yes" }),
  badTopic({ attempts: [{ ...validAttempt, results: [{ ...badResult, correct: "true" }] }] }),
  badTopic({ attempts: [{ ...validAttempt, results: [badResult, badResult] }] }),
  badTopic({ attempts: [validAttempt, validAttempt] }),
];
for (const invalid of corrupt) {
  assert.throws(() => decodeLearningProgress(invalid));
  assert.throws(() => applyProgressAction(invalid, { kind: "view", topicId: topic.id, stepId: topic.steps[0].id, now }), "A corrupt record must never become a new empty progress record");
}
const owners = ["synthetic-a", "synthetic-b", "local-guest", "synthetic/a", "synthetic%2Fa"];
unique(owners.map(learningProgressKey), "Encoded account storage keys");
const stores = new Map<string, string>();
stores.set(learningProgressKey(owners[0]), raw!);
stores.set(learningProgressKey(owners[1]), applyProgressAction(null, { kind: "bookmark", topicId: "skin-sensation", value: true, now }));
assert.equal(topicState(topic, decodeLearningProgress(stores.get(learningProgressKey(owners[0]))!).topics[topic.id]), "complete");
assert.equal(decodeLearningProgress(stores.get(learningProgressKey(owners[1]))!).topics[topic.id], undefined);
assert.deepEqual(decodeLearningProgress(stores.get(learningProgressKey(owners[2])) ?? null), emptyProgress());
for (const owner of owners) assert.notEqual(learningProgressKey(owner), theoryProgressKey(owner), "New evidence must not overwrite legacy read flags");

const lengths = stepLengths.map(step => step.words).sort((a, b) => a - b);
console.log(`Theory learning validated: ${learningSubjects.length} subjects, ${learningTopics.length} topics, ${allStepIds.length} learning steps, ${questionIndex.size} distinct questions, ${sourceIndex.size} source records.`);
console.log("Question formats:", Object.fromEntries([...familyCounts.entries()].sort()));
console.log(`Step body length: min ${lengths[0]}, median ${lengths[Math.floor(lengths.length / 2)]}, max ${lengths.at(-1)} words. Longest five (editorial review, not an arbitrary pass/fail cap):`);
console.log([...stepLengths].sort((a, b) => b.words - a.words).slice(0, 5));
console.log(`Verified ${Object.keys(illustrations).length} licensed local originals (${assetBytes} bytes); deterministic grading, historical progress, retry immutability, corruption rejection and isolated owner keys. Browser/account-switch/storage tests and independent clinical review remain separate gates.`);
