import assert from "node:assert/strict";
import type { Answer } from "../src/features/patientCases/caseEngine";
import { createDrugPracticeGenerator, DRUG_TOPICS, type DrugCalcQuestion, type DrugCalcTopic } from "../src/features/drugCalc/drugCalcContent";
import { evaluateDrugResponse, parseDrugNumber } from "../src/features/drugCalc/drugCalcVariants";
import { drugTaskResult, practiceErrorHint, type DrugTask } from "../src/features/drugCalc/drugCheckModel";
import { snapVolume, syringeGeometry, syringeSpec, syringeTicks } from "../src/features/drugCalc/syringeGeometry";
import { syringeReadingLabel } from "../src/features/drugCalc/SyringeExerciseLabels";

const strength: DrugTask = { kind: "numeric", prompt: "Hvor mange mg?", unit: "mg", units: ["mg", "µg", "mL"],
  answer: 0.125, decimals: 3, explanation: "125 µg / 1000 = 0,125 mg." };
for (const value of ["0,125", "0.125", " ,125 ", ".125", "0,1250"]) {
  assert.equal(parseDrugNumber(value), 0.125);
  assert.equal(drugTaskResult(strength, { value, unit: "mg" })?.correct, true);
}
for (const value of ["", "NaN", "1.2,5", "0,125 mg", "-0,125", "1e2", "0x10", "0,", "1 000", "9".repeat(400)]) {
  assert.equal(parseDrugNumber(value), null);
  assert.equal(drugTaskResult(strength, { value, unit: "mg" }), null);
}
const incomplete: Answer[] = [null, [], {}, "0,125", { value: "0,125", unit: "" }, { value: "0,125", unit: "kg" }];
for (const answer of incomplete) {
  assert.equal(drugTaskResult(strength, answer), null);
}
for (const [value, unit, diagnostic] of [
  ["0,125", "mL", /valgte mL/], ["125", "µg", /spørger efter mg/],
  ["125", "mg", /1000/], ["1.25", "mg", /kommaet/], ["0,0125", "mg", /for lille/],
  ["0,13", "mg", /afrunding/],
] as const) {
  const result = drugTaskResult(strength, { value, unit });
  assert.equal(result?.correct, false);
  assert.match(result!.feedback, diagnostic);
}
for (const [answer, decimals, expected, rejected] of [
  [1.005, 2, "1,01", "1,00"], [100 / 3, 2, "33.33", "33,333"],
  [12.5, 0, "13", "12,5"], [12.4, 0, "12", "13"],
] as const) {
  const task: DrugTask = { ...strength, answer, decimals };
  assert.equal(drugTaskResult(task, { value: expected, unit: "mg" })?.correct, true);
  assert.equal(drugTaskResult(task, { value: rejected, unit: "mg" })?.correct, false);
  assert.match(drugTaskResult(task, { value: rejected, unit: "mg" })!.feedback, /afrunding/);
}

// Independent expected number of intervals and major tick spacing in the four drawings.
for (const [capacity, intervals, majorEvery] of [[1, 10, 2], [2, 20, 5], [5, 25, 5], [10, 20, 2]] as const) {
  const spec = syringeSpec(capacity);
  const step = capacity / intervals;
  assert.equal(spec.increment, step);
  assert.equal(snapVolume(spec, -1), 0);
  assert.equal(snapVolume(spec, capacity + 2), capacity);
  const ticks = syringeTicks(spec);
  assert.equal(ticks.length, intervals + 1);
  for (let i = 0; i <= intervals; i++) {
    const mL = capacity * i / intervals;
    assert.deepEqual(ticks[i], { volume: mL, major: i % majorEvery === 0 });
    assert.equal(snapVolume(spec, mL + step * 0.49), mL);
    assert.equal(snapVolume(spec, mL - step * 0.49), mL);
    assert.ok(Math.abs(syringeGeometry(spec, mL).piston - (32 + 130 * i / intervals)) < 1e-8);
    assert.ok(syringeReadingLabel(spec, mL).includes(" " + i + " interval"));
    const task: DrugTask = { kind: "syringe", prompt: "Træk op", answer: mL, spec, explanation: "Aflæs stempelfronten." };
    assert.equal(drugTaskResult(task, mL)?.correct, true);
    assert.equal(drugTaskResult(task, i === 0 ? step : 0)?.correct, false);
    for (const invalid of [-1, null, NaN, step / 2, capacity + 1]) assert.equal(drugTaskResult(task, invalid), null);
  }
}

// Recompute from the question as seen by the learner. Each row follows the
// family ID order. A value array represents separate fields, never an answer key.
type Expected = number | number[];
type Equation = (given: number[]) => Expected;
const equations: Record<Exclude<DrugCalcTopic, "errorCheck">, Equation[]> = {
  strength: [
    ([mg, ml]) => [mg / ml, mg * 1000 / ml],
    ([mg]) => mg * 1000,
    ([count, mg, ml]) => count * mg / (count * ml),
    ([ug, ml]) => ug / (1000 * ml),
    ([ml, c, added]) => ml * c / (ml + added),
    ([v1, c1, v2, c2]) => (c1 * v1 + c2 * v2) / (v1 + v2),
  ],
  dose: [
    ([kg, per]) => kg * per,
    ([kg, per]) => kg * per,
    ([per, mg]) => mg / per,
    ([kg, per, max]) => [kg * per, Math.min(kg * per, max)],
    ([kg, mg]) => mg / kg,
    ([kg, per, given]) => per * kg - given,
    ([kg, ug]) => kg * ug / 1000,
    ([kg, per, c]) => [kg * per, kg * per / c],
    ([kg, per]) => 2 * kg * per,
    ([kg, per, limit, given]) => Math.min(limit, per * kg) - given,
  ],
  volume: [
    ([mg, c]) => mg / c,
    ([c, mg]) => mg / c,
    ([c, ml]) => c * ml,
    ([ml]) => ml,
    ([kg, per, c]) => kg * per / c,
    ([mg, c]) => mg / c,
    ([mg, ug]) => 1000 * mg / ug,
    ([mg, given, c]) => (mg - given) / c,
  ],
  percentage: [
    ([pct, ml]) => [1000 * pct / 100, ml * pct / 100],
    ([pct, base, g]) => base * g / pct,
    ([c, base]) => c * base / 1000,
    ([ml, g, base]) => g * base / ml,
    ([ml, pct, base]) => 1000 * ml * pct / base,
    ([ml, pct, , added]) => pct * ml / (ml + added),
  ],
  conversion: [
    ([g]) => [1000 * g, 1_000_000 * g],
    ([mg]) => mg * 1000,
    ([ug]) => ug / 1000,
    ([mg]) => mg / 1000,
    ([l]) => 1000 * l,
    ([ml]) => ml / 1000,
    ([h]) => 60 * h,
    ([ug, mg]) => ug + mg * 1000,
  ],
  tablets: [
    ([total, given, strength]) => (total - given) / strength,
    ([mg, count]) => mg * count,
    ([mg, strength]) => mg / strength,
    ([count, mg]) => mg / count,
    ([g, mg]) => 1000 * g / mg,
    ([count, strength, given]) => (count - given) * strength,
  ],
  dilution: [
    ([v, c, target]) => [v * c / target, v * (c / target - 1)],
    ([v, c, final]) => [final - v, c * v / final],
    ([final, target, c]) => target * final / c,
    ([v, c]) => v * c,
    ([final, target, c]) => [final * target / c, final * (1 - target / c)],
    ([v, , final]) => final / v,
  ],
  drops: [
    ([factor, rate]) => rate * 60 / factor,
    ([factor, rate]) => rate * factor / 60,
    ([ml, min, factor]) => ml * factor / min,
    ([rate, min, factor]) => rate * min / factor,
    ([ml, rate, factor]) => ml * factor / rate,
    ([rate, drops]) => drops * 60 / rate,
  ],
  infusion: [
    ([kg, pct]) => kg * pct * 3,
    ([kg, pct]) => kg * pct * 1.5,
    ([kg, pct, , , , given, bag]) => Math.ceil((kg * pct * 1.5 - given) / bag),
    ([kg, pct, elapsed, given]) => Math.round((kg * pct * 1.5 - given) / (8 - elapsed)),
    ([kg, pct]) => kg * pct * 1.5 / 16,
    ([total, given, bag]) => Math.ceil((total - given) / bag),
    ([ml, min]) => ml * 60 / min,
    ([c, rate, min]) => rate * min * c / 60,
    ([target, c]) => target / c,
    ([total, given, rate]) => (total - given) * 60 / rate,
    ([a, t, b, u]) => (a * t + b * u) / 60,
    ([c, dose, min]) => 60 * dose / (c * min),
  ],
  oxygen: [
    ([size, rate, min, reserve]) => reserve + rate * min / size,
    ([size, pressure, rate, reserve]) => [size * (pressure - reserve), size * (pressure - reserve) / rate],
    ([size, pressure, rate, min]) => pressure - rate * min / size,
    ([size, pressure, reserve, min]) => size * (pressure - reserve) / min,
    ([size, p1, p2, reserve]) => size * (p1 + p2 - 2 * reserve),
    ([size, pressure, reserve, rate, min, next]) => (size * (pressure - reserve) - rate * min) / next,
  ],
  time: [
    ([ml, rate, min]) => ml - rate * min / 60,
    ([ml, rate]) => 60 * ml / rate,
    ([rate, min]) => rate * min / 60,
    ([hour, , ml, rate]) => hour + ml / rate,
    ([ml, min]) => 60 * ml / min,
    ([ml, min, rate, next]) => (ml * 60 - rate * min) / next,
  ],
  multiStep: [
    ([kg, per]) => kg * per,
    ([kg, per, c]) => [kg * per, kg * per / 1000, kg * per / c],
    ([kg, per, given, c]) => [kg * per - given, (kg * per - given) / c],
    ([kg, per, c]) => [kg * per / 1000, kg * per / c],
    ([kg, per, min, c]) => kg * per * 60 / (c * min),
    ([kg, per, limit, c]) => Math.min(kg * per, limit) / c,
  ],
};
// First incorrect line, zero-based: multiply instead of divide, wrong prefix,
// inverted fraction, decimal place, time conversion, missing added volume.
const errorLines = [1, 1, 0, 2, 1, 2];
const conversionUnits = [["mg", "µg"], ["µg"], ["mg"], ["g"], ["mL"], ["L"], ["min"], ["µg"]];

function verifyVariant(q: DrugCalcQuestion) {
  const family = Number(q.familyId!.split(":")[1]);
  if (q.topic === "errorCheck") {
    for (let choice = 0; choice < 3; choice++) {
      const raw = JSON.stringify({ values: [], choice });
      assert.equal(evaluateDrugResponse(q, raw), choice === errorLines[family], q.text);
    }
    return;
  }
  const visible = [q.text, q.labelData?.strength, q.labelData?.detail].join(" ");
  // Ordinal burn depths describe which area counts, not calculation inputs.
  if (q.topic === "infusion" && family < 5) {
    assert.match(visible, /modificeret Parkland med 3 mL/);
    assert.match(visible, /24 timer.*2\. og 3\. grad.*første 8 timer/);
  }
  const given = (visible.replace(/2\. og 3\. grad/g, "").match(/\d+(?:,\d+)?/g) ?? []).map(v => Number(v.replace(",", ".")));
  if (q.syringe) given.push(q.syringe.volume);
  const result = equations[q.topic][family](given);
  const values = Array.isArray(result) ? result : [result];
  const fields = q.exercise?.kind === "fields" ? q.exercise.fields : null;
  assert.equal(values.length, fields?.length ?? 1);
  if (q.topic === "conversion") {
    assert.deepEqual(fields?.map(field => field.unit) ?? [q.unit], conversionUnits[family]);
  }
  for (const separator of [",", "."]) {
    const inputs = values.map((n, i) => {
      assert.ok(Number.isFinite(n), visible);
      const precision = fields?.[i].decimals ?? q.answerDecimals;
      return (Math.round(n * 10 ** precision) / 10 ** precision).toString().replace(".", separator);
    });
    const raw = fields ? JSON.stringify({ values: inputs }) : inputs[0];
    assert.equal(evaluateDrugResponse(q, raw), true, q.familyId + " " + visible + " → " + inputs);
    if (q.topic === "conversion") {
      const wrong = inputs.map(v => String(Number(v.replace(",", ".")) * 1000));
      const mistaken = fields ? JSON.stringify({ values: wrong }) : wrong[0];
      assert.equal(evaluateDrugResponse(q, mistaken), false);
      assert.match(practiceErrorHint(q, mistaken), /1000/);
    }
  }
}

const generate = createDrugPracticeGenerator();
const families = new Set<string>();
const random = Math.random;
let seed = 1987;
try {
  Math.random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (const { id } of DRUG_TOPICS) {
    const count = id === "errorCheck" ? errorLines.length : equations[id].length;
    for (let i = 0; i < count * 8; i++) {
      const question = generate([id]);
      assert.equal(question.topic, id);
      families.add(question.familyId!);
      verifyVariant(question);
    }
    for (let i = 0; i < count; i++) assert.ok(families.has(id + ":" + i));
  }
} finally {
  Math.random = random;
}
console.log("Verified comma/point, units, rounding, 4 syringe scales and 8 examples per family across " + families.size + " practice families.");
