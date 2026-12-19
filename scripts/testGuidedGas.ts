import assert from "node:assert/strict";
import { gasRound, gasSimulation } from "../src/features/bloodGasTraining/gasRounds";
import { gasReference } from "../src/features/bloodGasTraining/gasReferences";
import { bloodGasAnalytes } from "../src/features/bloodGasTraining/bloodGasTheoryContent";
import {
  bloodGasTrainingCases,
  measuredDirectionOptions,
  phStatusOptions,
  valueDirectionOptions,
} from "../src/features/bloodGasTraining/bloodGasTrainingCases";
import { bloodGasPatternTrainingCases } from "../src/features/bloodGasTraining/bloodGasPatternTrainingCases";
import type { GuidedStep } from "../src/features/guidedModules/types";
import { gasLessons } from "../src/features/bloodGasTraining/guidedGas";
import { checkResult } from "../src/features/guidedModules/course";
import type { Answer } from "../src/features/patientCases/caseEngine";

const steps = gasLessons.flatMap(lesson => lesson.steps);
const additional = Array.from({ length: 6 }, (_, index) =>
  [...gasLessons.flatMap(lesson => gasRound(lesson.id, index)), ...gasSimulation(index)]).flat();
const charts = [...steps, ...additional].flatMap(step => step.gas ? [step.gas] : []);
const units: Record<string, string> = {
  ph: "", pco2: "kPa", hco3: "mmol/L", be: "mmol/L", lactate: "mmol/L",
  glucose: "mmol/L", sodium: "mmol/L", potassium: "mmol/L", chloride: "mmol/L",
  crp: "mg/L", creatinine: "µmol/L", urea: "mmol/L",
};

assert.deepEqual(gasLessons.map(l => l.practice.mode),
  ["values", "values", "patterns", "patterns", "values", "patterns", "values"]);
assert.equal(new Set(steps.map(step => step.id)).size, steps.length);
assert.equal(steps[0].gas?.reveal, 0);
for (const lesson of gasLessons) {
  assert.ok(lesson.steps.some(s => s.example && s.gas));
  assert.ok(lesson.steps.at(-1)?.check);
  assert.ok(lesson.sources.length && lesson.sources.every(s => s.url.startsWith("https://")));
}

// A learner following the first trace sees pH, then pCO2, then the two base
// values. The printout challenge itself must not highlight the correct row.
assert.deepEqual(gasLessons[1].steps.slice(0, 3).map(s => s.gas?.focus),
  [["ph"], ["pco2"], ["hco3", "be"]]);
for (const { sample, rows, focus, reveal } of charts) {
  const values = new Map(rows.map(r => [r.id, Number(r.value.replace(",", ".").replace("−", "-"))]));
  assert.equal(values.size, rows.length, sample);
  for (const row of rows) {
    assert.equal(row.unit, units[row.id], row.label);
    assert.ok(row.range && Number.isFinite(values.get(row.id)));
    if (row.id === "crp") {
      assert.equal(rows.length, 1);
      assert.match(sample, /plasma · Separat CRP/);
    } else if (["glucose", "sodium", "potassium"].includes(row.id)) {
      assert.match(sample, /plasma, ikke fastende/);
    } else {
      assert.match(sample, /Perifert veneblod/);
    }
  }
  for (const id of focus ?? []) assert.ok(rows.slice(0, reveal).some(r => r.id === id));
  if (!values.has("pco2")) continue;

  // Independent plausibility check on the authored slips only. Allow rounding
  // to whole mmol/L. Henderson–Hasselbalch (PMC9596322) at 37 °C, pCO₂ in kPa,
  // solubility from PMC8000709 and BE(ecf) from Siemens BGEM §12.
  // Links in docs/vgas-practice-audit.md. Not a clinical engine.
  balance(Object.fromEntries(values), sample);
}

// Deliberately separate answer fixtures from the authored question keys.
const answers: Record<string, [Answer, Answer]> = {
  "gas-first-value": ["ph", "pco2"],
  "gas-limit": ["limited", "venous"],
  "gas-second-value": ["pco2", "be"],
  "gas-sequence": [["ph", "co2", "base", "response"], ["ph", "response", "co2", "base"]],
  "gas-predict": [{ ph: "low", pco2: "high", be: "reference" }, { ph: "low", pco2: "low", be: "reference" }],
  "gas-mixed": ["both", "met"],
  "gas-glucose": ["glucose", "potassium"],
  "gas-error": ["possible", "certain"],
  "gas-early": ["timing", "exclude"],
  "gas-ketones": ["possible", "certain"],
  "gas-new-case": ["resp", "met"],
  "gas-uncertainty": [["oxygen", "cause"], ["value", "oxygen"]],
};
assert.equal(steps.filter(s => s.check).length, Object.keys(answers).length);
for (const { id, gas, check } of steps) {
  if (!check) continue;
  const [yes, no] = answers[id];
  assert.equal(checkResult(check, null), null, id);
  assert.equal(checkResult(check, yes), true, id);
  assert.equal(checkResult(check, no), false, id);
  if (check.kind === "printout") {
    assert.ok(gas);
    assert.ok(gas.rows.some(row => row.id === yes));
    assert.ok(!gas.focus?.length);
  }
}
console.log("VGAS & CRP verified", gasLessons.length, "lessons,", steps.length, "steps,", Object.keys(answers).length, "checks.");

// These are the training-lab intervals specified in the source review. Keep this
// fixture independent from the display table so a changed interval needs review.
const limits: Record<string, [number, number, string]> = {
  ph: [7.3, 7.43, "7,30–7,43"], pco2: [5.1, 7.7, "5,1–7,7"], hco3: [22, 30, "22–30"],
  be: [-2, 4.5, "−2 til +4,5"], lactate: [0.4, 2, "0,4–2,0"],
  sodium: [137, 145, "137–145"], potassium: [3.5, 4.4, "3,5–4,4"], glucose: [3, 7.8, "3,0–7,8"],
  crp: [0, 5, "< 5"], creatinine: [60, 105, "60–105"], urea: [3.2, 8.1, "3,2–8,1"],
  chloride: [98, 108, "98–108"],
};
assert.deepEqual(valueDirectionOptions.map(x => x.id), ["low", "reference", "high", "uncertain"]);
assert.deepEqual(measuredDirectionOptions.map(x => x.id), ["low", "reference", "high"]);
assert.deepEqual(phStatusOptions.map(x => x.id), ["acidaemia", "reference", "alkalaemia"]);
assert.deepEqual(bloodGasAnalytes.map(x => x.id).sort(), Object.keys(limits).sort());
for (const { id } of bloodGasAnalytes) {
  const expected = limits[id][2] + (units[id] ? " " + units[id] : "");
  assert.ok(gasReference(id)?.endsWith(" · " + expected), id);
}
function number(text: string) {
  const value = Number(text.replace(",", ".").replace("−", "-"));
  assert.ok(Number.isFinite(value));
  return value;
}
function direction(id: string, value: string) {
  const [min, max, range] = limits[id];
  assert.ok(gasReference(id)?.includes(range), id);
  const x = number(value);
  return x < min ? "low" : x > max || (id === "crp" && x === max) ? "high" : "reference";
}
function balance(values: Record<string, number>, name: string) {
  if (values.hco3 === undefined) return;
  const hco3 = values.pco2 === undefined ? values.hco3 : 0.23 * values.pco2 * 10 ** (values.ph - 6.1);
  const be = hco3 - 24.8 + (values.ph - 7.4) * 16.2;
  assert.ok(Math.abs(values.hco3 - hco3) < 0.6, name + " HCO₃");
  assert.ok(Math.abs(values.be - be) < 0.6, name + " BE");
}
assert.equal(bloodGasTrainingCases.length, 18);
for (const item of bloodGasTrainingCases) {
  const values: Record<string, number> = {};
  for (const v of item.values) {
    const { analyteId: id } = v;
    assert.equal(v.unit, units[id] || "uden enhed", item.id + " " + id);
    values[id] = number(v.value);
    const expected = direction(id, v.value);
    assert.equal(v.direction, expected, item.id + " " + id);
    assert.equal(item.expected.valueDirections[id], expected);
    if (id === "ph") {
      assert.equal(item.expected.phStatus, { low: "acidaemia", reference: "reference", high: "alkalaemia" }[expected], item.id);
    }
    if (id === "creatinine" || id === "urea") assert.match(item.clinicalContext, /[2-4]\d-årig mand/);
  }
  balance(values, item.id);
  assert.ok(!item.acceptedAlternatives?.phStatus?.length);
  assert.doesNotMatch(item.clinicalContext, /acidæmi|alkalæmi|høj pCO₂|lavt? (?:natrium|bikarbonat)|forhøjet (?:laktat|glukose|kalium|CRP)/iu);
}
const glucoseCase = bloodGasTrainingCases.find(x => x.id === "trainer-hyperglycaemia-without-acidosis");
assert.equal(glucoseCase?.expected.patternId, "hyperglycaemia-without-acidosis");
assert.equal(glucoseCase?.expected.primaryProcess, "insufficient-information");

// Clinical prediction fixtures. The first symbol is the teaching answer.
// Later symbols are also accepted. "=" means in range and "?" uncertain.
const suggestions: Record<string, Record<string, string>> = {
  "primary-metabolic-acidosis": { ph: "↓=", hco3: "↓", be: "↓", pco2: "?↓", lactate: "?" },
  "respiratory-acidosis": { ph: "↓=?", pco2: "↑", hco3: "?=↑", be: "?=↑" },
  "respiratory-alkalosis": { ph: "↑=?", pco2: "↓", hco3: "?=↓", be: "?=↓" },
  "hyperglycaemic-acidosis": { glucose: "↑?", ph: "↓", hco3: "↓", be: "↓", potassium: "?=↑" },
  "elevated-lactate": { lactate: "↑?", ph: "?↓=", be: "?↓", pco2: "?" },
  "inflammation-crp": { crp: "↑?", ph: "?", pco2: "?", hco3: "?", lactate: "?" },
  "renal-electrolyte": { creatinine: "↑", urea: "↑", potassium: "?↑", hco3: "?↓", ph: "?↓" },
  "hyponatraemia": { sodium: "↓", ph: "=?", hco3: "=?", glucose: "?" },
  "broadly-unremarkable": { ph: "=?", pco2: "=?", hco3: "=?", be: "=?", lactate: "=?" },
  "mixed-uncertain": { ph: "?", pco2: "?", hco3: "?", be: "?", lactate: "?" },
  "metabolic-acidosis-compensation": { ph: "↓=?", hco3: "↓", be: "↓", pco2: "↓?" },
  "hyperglycaemia-without-acidosis": { glucose: "↑?", ph: "=?", hco3: "=?", be: "=?", potassium: "?" },
  "crp-with-unremarkable-vgas": { crp: "↑?", ph: "=?", pco2: "=?", hco3: "=?", be: "=?", lactate: "?" },
  "lactate-after-strain": { lactate: "↑?", ph: "=↓?", be: "?↓=", pco2: "?↓=" },
  "renal-hyperkalaemia": { potassium: "↑?", creatinine: "↑", urea: "↑", hco3: "?↓", ph: "?↓=" },
  "mixed-respiratory-circulatory-strain": { lactate: "↑?", ph: "?↓=", pco2: "↓?", hco3: "?↓", be: "?↓" },
};
const symbols: Record<string, string> = { low: "↓", high: "↑", reference: "=", uncertain: "?" };
assert.equal(bloodGasPatternTrainingCases.length, Object.keys(suggestions).length);
for (const item of bloodGasPatternTrainingCases) {
  const expected = suggestions[item.id.replace(/^pattern-/, "")];
  assert.deepEqual(item.valuesToPredict.map(v => v.analyteId).sort(), Object.keys(expected).sort());
  assert.equal(item.neutralTitle, "Mønstercase");
  const prompt = item.scenario + " " + item.taskPrompt;
  assert.doesNotMatch(prompt, /(?:pCO₂|pH|CRP|glukose|kalium|natrium|laktat).{0,26}(?:høj|lav|stiger|falder|ned)|(?:høj\w*|lav\w*) (?:pCO₂|pH|CRP|glukose|kalium|natrium|laktat)/iu);
  assert.doesNotMatch(prompt, /du forventer|forventes forhøjet|hyperglykæmi|hyperkaliæmi|hyponatriæmi|CO₂-retention/iu);
  for (const target of item.valuesToPredict) {
    assert.ok(gasReference(target.analyteId), item.id + " " + target.analyteId);
    assert.equal(target.unit, units[target.analyteId] || "uden enhed", item.id);
    const choices = [target.expectedDirection, ...(item.acceptedAlternatives?.[target.analyteId] ?? [])];
    assert.equal(new Set(choices).size, choices.length);
    assert.ok(choices.length < 4, item.id);
    assert.equal(choices.map(id => symbols[id]).join(""), expected[target.analyteId], item.id + " " + target.analyteId);
    if (target.analyteId === "creatinine" || target.analyteId === "urea") assert.match(item.scenario, /[2-4]\d-årig mand/);
  }
}

function verifyTask(step: GuidedStep, expected: Answer) {
  const { check, gas, id } = step;
  assert.ok(check && check.explanation.length && check.prompt.length, id);
  assert.equal(checkResult(check, expected), true, id);
  assert.equal(checkResult(check, null), null);
  let wrong: Answer;
  if (check.kind === "choice") wrong = check.options.find(o => o.id !== expected)!.id;
  else if (check.kind === "printout") {
    assert.equal(gas?.focus, undefined);
    assert.ok(gas && gas.rows.some(r => r.id === expected));
    wrong = gas.rows.find(r => r.id !== expected)!.id;
  } else if (check.kind === "classify") {
    const first = check.items[0].id;
    const record = expected as Record<string, string>;
    wrong = { ...record, [first]: check.categories.find(c => c.id !== record[first])!.id };
  } else if (check.kind === "order") {
    assert.notDeepEqual(check.options.map(o => o.id), expected, id);
    wrong = (expected as string[]).slice().reverse();
  } else if (check.kind === "multi") wrong = (expected as string[]).slice(1);
  else assert.fail("Unexpected check " + check.kind);
  assert.equal(checkResult(check, wrong), false, id);
}
const patients = new Set<string>();
for (let variant = 0; variant < 6; variant++) {
  const i = variant % 3;
  const respiratory = i === 1;
  const keys: Record<string, Answer[]> = {
    "gas-sample": ["venous", ["above", "inside", "below"][i], ["ph", "oxygen"]],
    "gas-method": ["pco2", respiratory ? { co2: "high", base: "reference", be: "reference" } :
      { co2: "low", base: "low", be: "low" }, ["sample", "ph", "co2", "base"]],
    "gas-patterns": ["pco2", respiratory ? { ph: "low", hco3: "low", be: "low" } :
      { ph: "high", hco3: "high", be: "high" }, ["acid", "air", "base"][i]],
    "gas-compensation": [respiratory ? "down" : "up", respiratory ? "response" : "mixed", "possible"],
    "gas-context": [["sodium", "potassium", "glucose"][i], "consider", ["exercise", "examine"]],
    "gas-crp": [respiratory ? "normal" : "high", "soon", ["support", "unknown"]],
    "gas-cases": ["measured", respiratory ? "respiratory" : "metabolic", "ketones"],
  };
  for (const lesson of gasLessons) {
    const tasks = gasRound(lesson.id, variant);
    assert.equal(tasks.length, 3);
    const next = gasRound(lesson.id, variant + 1);
    assert.deepEqual(tasks.map(t => t.id), next.map(t => t.id));
    assert.equal(new Set(tasks.map(t => t.id)).size, 3);
    assert.notDeepEqual(tasks, next);
    tasks.forEach((step, index) => verifyTask(step, keys[lesson.id][index]));
  }
  const sim = gasSimulation(variant);
  assert.equal(sim.length, 5);
  assert.deepEqual(sim, gasSimulation(variant));
  assert.deepEqual(sim.map(step => step.id), gasSimulation(0).map(step => step.id));
  patients.add(sim[0].body.join(""));
  const observations = Object.fromEntries(sim[0].gas!.rows.map(r => [r.id, direction(r.id, r.value)]));
  const key: Answer[] = [observations, ["metabolic", "respiratory", "combined"][i], ["ketones", "inflammation", "error"][i],
    ["finding", "interpretation", "limit"], ["story", "measured", "interpretation", "limit"]];
  sim.forEach((step, index) => {
    assert.ok(!step.gas?.focus);
    verifyTask(step, key[index]);
  });
}
assert.equal(patients.size, 6);
console.log("VGAS practice verified 18 numeric cases, 16 predictions, 7 focused rounds and 6 handover simulations.");
