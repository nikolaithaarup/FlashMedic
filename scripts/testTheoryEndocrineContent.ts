import assert from "node:assert/strict";
import { endocrineSubject } from "../src/features/theory/learning/endocrineContent";
import { answerReady, assessAnswer } from "../src/features/theory/learning/assessment";
import type { Answer } from "../src/features/patientCases/caseEngine";

// These expectations are stated independently of the content's answer keys.
// Generic IDs, source links, image regions and progress contracts are checked
// by validateTheoryLearning; this file guards medical teaching distinctions.
const questions = endocrineSubject.topics.flatMap(topic => [
  ...topic.steps.flatMap(step => step.check ? [step.check] : []),
  ...topic.assessment,
]);
const question = (id: string) => {
  const found = questions.find(item => item.id === id);
  assert.ok(found, "Required endocrine teaching check is missing: " + id);
  return found;
};
const expectAnswer = (id: string, answer: Answer, correct: boolean) => {
  const q = question(id);
  assert.equal(answerReady(q, answer), true, id + ": this must be a usable answer, not a rejected input");
  assert.equal(assessAnswer(q, answer).correct, correct, id + ": unexpected grading of " + JSON.stringify(answer));
};

// Exocrine fluid travels in a duct; endocrine hormones travel in blood.
expectAnswer("theory-endo-exocrine-route", "pancreatic-duct", true);
expectAnswer("theory-endo-exocrine-route", "pancreas", false);
expectAnswer("theory-endo-exocrine-route", "duodenum", false);
expectAnswer("theory-endo-receptor-response", "less", true);
expectAnswer("theory-endo-receptor-response", "same", false);
expectAnswer("theory-endo-feedback-prediction", "down", true);
expectAnswer("theory-endo-feedback-prediction", "up", false);

// A hormone, a storage polymer and a metabolic pathway are distinct things.
expectAnswer("theory-endo-glycogen-term", "  GLYKOGEN!  ", true);
expectAnswer("theory-endo-glycogen-term", "glycogen", true);
expectAnswer("theory-endo-glycogen-term", "glukagon", false);
expectAnswer("theory-endo-glycogen-term", "glukoneogenese", false);
expectAnswer("theory-endo-glucose-hormone-actions", { uptake: "insulin", release: "glucagon", storage: "insulin" }, true);
expectAnswer("theory-endo-glucose-hormone-actions", { uptake: "insulin", release: "insulin", storage: "insulin" }, false);
expectAnswer("theory-endo-diabetes-mechanisms", { type1: "autoimmune", type2: "resistance" }, true);
expectAnswer("theory-endo-diabetes-mechanisms", { type1: "resistance", type2: "autoimmune" }, false);

// No sweating does not exclude hypoglycaemia, a low value does not make oral
// administration safe, and one recovered measurement does not end drug action.
expectAnswer("theory-endo-hypo-no-sweat", "no-exclusion", true);
expectAnswer("theory-endo-hypo-no-sweat", "mild", false);
expectAnswer("theory-endo-hypo-symptom-groups", { sweat: "autonomic", confusion: "brain", palpitations: "autonomic", seizure: "brain" }, true);
expectAnswer("theory-endo-hypo-safe-route", "route", true);
expectAnswer("theory-endo-hypo-safe-route", "glucose", false);
expectAnswer("theory-endo-hypo-recovery", "recurrence", true);
expectAnswer("theory-endo-hypo-recovery", "resolved", false);

// DKA needs ketone and acid-base information; SpO2 and CRP cannot substitute.
// A normal blood concentration is compatible with total-body potassium loss.
expectAnswer("theory-endo-dka-mechanism-order", ["insulin", "fat", "ketones", "acidosis"], true);
expectAnswer("theory-endo-dka-mechanism-order", ["insulin", "ketones", "fat", "acidosis"], false);
expectAnswer("theory-endo-dka-additional-measures", ["ketones", "acid-base"], true);
expectAnswer("theory-endo-dka-additional-measures", ["ketones", "saturation"], false);
expectAnswer("theory-endo-dka-additional-measures", ["crp", "acid-base"], false);
expectAnswer("theory-endo-dka-potassium-meaning", "depleted", true);
expectAnswer("theory-endo-dka-potassium-meaning", "normal-store", false);

// Thyroid, cortex and medulla are distinct sources; steroid treatment or a
// known thyroid diagnosis cannot by itself explain every acute presentation.
expectAnswer("theory-endo-gland-match", { t4: "thyroid", cortisol: "cortex", adrenaline: "medulla" }, true);
expectAnswer("theory-endo-gland-match", { t4: "thyroid", cortisol: "medulla", adrenaline: "cortex" }, false);
expectAnswer("theory-endo-aldosterone-term", "aldosteron", true);
expectAnswer("theory-endo-aldosterone-term", "kortisol", false);
expectAnswer("theory-endo-thyroid-clinical-limit", "broad", true);
expectAnswer("theory-endo-thyroid-clinical-limit", "sole-cause", false);

for (const q of questions.filter(item => item.kind === "oral")) {
  assert.equal(answerReady(q, null), false, q.id + ": opening a self-assessment must not count as answering");
  assert.equal(assessAnswer(q, "covered").selfAssessed, true);
  assert.equal(assessAnswer(q, "practice").selfAssessed, true);
  assert.equal(assessAnswer(q, "practice").correct, false);
}

console.log("Endocrine content: independent endocrine/exocrine, feedback, glycogen/glucagon, hypo safety, DKA diagnostic/potassium and gland distinctions; oral self-assessment separation passed.");
