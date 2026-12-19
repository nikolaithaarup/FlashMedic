import assert from "node:assert/strict";
import { gasLessons } from "../src/features/bloodGasTraining/guidedGas";
import { checkResult } from "../src/features/guidedModules/course";
import type { Answer } from "../src/features/patientCases/caseEngine";

const steps = gasLessons.flatMap(lesson => lesson.steps);
const charts = steps.flatMap(step => step.gas ? [step.gas] : []);
const units: Record<string, string> = {
  ph: "", pco2: "kPa", hco3: "mmol/L", be: "mmol/L", lactate: "mmol/L",
  glucose: "mmol/L", sodium: "mmol/L", potassium: "mmol/L", crp: "mg/L",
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
  // solubility from PMC8000709, and the
  // standard base excess approximation in PMC11651497. Not a clinical engine.
  const ph = values.get("ph")!;
  const bicarbonate = 0.23 * values.get("pco2")! * 10 ** (ph - 6.1);
  const standardBE = bicarbonate - 24.8 + (ph - 7.4) * 16.2;
  assert.ok(Math.abs(values.get("hco3")! - bicarbonate) < 0.6, sample + " bicarbonate");
  assert.ok(Math.abs(values.get("be")! - standardBE) < 0.6, sample + " BE");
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
