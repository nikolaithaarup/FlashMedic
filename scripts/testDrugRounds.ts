import assert from "node:assert/strict";
import { checkResult } from "../src/features/guidedModules/course";
import type { GuidedStep } from "../src/features/guidedModules/types";
import { drugLessons } from "../src/features/drugCalc/guidedDrug";
import { drugRound, drugSimulation } from "../src/features/drugCalc/drugRounds";

// Solve the learner-facing prompts, labels and charts, independent of the
// authored answers, hint, feedback, arithmetic helpers and grading tolerance.
type Equation = [string, number, (visible: number[]) => number];
const equations: Record<string, Equation> = {
  "units-micro": ["µg", 0, ([mg]) => 1000 * mg],
  "units-milli": ["mg", 2, ([ug]) => ug / 1000],
  "units-combine": ["µg", 0, ([mg, ug]) => ug + mg * 1000],
  "strength-vial": ["mg/mL", 0, ([mg, ml]) => mg / ml],
  "strength-prefix": ["mg/mL", 2, ([ug, ml]) => ug / 1000 / ml],
  "strength-pool": ["mg/mL", 0, ([n, mg, ml]) => n * mg / (n * ml)],
  "percent-strength": ["mg/mL", 0, ([p]) => p * 1000 / 100],
  "percent-bag": ["g", 0, ([p, ml]) => ml / 100 * p],
  "percent-inverse": ["%", 1, ([g, ml]) => g / (ml / 100)],
  "dose-mg": ["mg", 0, ([kg, mgKg]) => mgKg * kg],
  "dose-volume": ["mL", 1, ([c, , per, kg]) => kg * per / c],
  "dose-prefix": ["mL", 1, ([ugKg, kg, c]) => ugKg * kg / 1000 / c],
  "syringe-small": ["syringe", 1, ([mg, c]) => mg / c],
  "syringe-medium": ["syringe", 5, ([c, , mg]) => mg / c],
  "syringe-weight": ["syringe", 2, ([kg, per, c]) => per * kg / c],
  "dilution-add": ["mL", 0, ([start, target]) => target - start],
  "dilution-target": ["mg/mL", 1, ([c, ml, target]) => c * ml / target],
  "dilution-added": ["mg/mL", 1, ([ml, c, added]) => c / (1 + added / ml)],
  "infusion-start-rate": ["mL/time", 0, ([ml, minutes]) => ml / (minutes / 60)],
  "infusion-pump": ["mL/time", 0, ([ml, minutes]) => ml / (minutes / 60)],
  "infusion-rest": ["mL/time", 1, ([total, used, time]) => (total - used) / (time / 60)],
  "time-remaining": ["min", 0, ([ml, speed]) => ml / speed * 60],
  "time-used": ["min", 0, ([total, used, speed]) => (total - used) / speed * 60],
  "time-changed": ["min", 0, ([ml, speed, time, next]) => (ml - time / 60 * speed) / next * 60],
  "drops-factor": ["dr/min", 0, ([ml, time, factor]) => ml / time * factor],
  "drops-set": ["dr/min", 0, ([factor, rate]) => rate / 60 * factor],
  "drops-remainder": ["dr/min", 0, ([ml, used, factor, time]) => (ml - used) / time * factor],
  "oxygen-litres": ["L", 0, ([size, bar, keep]) => bar * size - keep * size],
  "oxygen-time": ["min", 0, ([size, bar, keep, flow]) => (bar - keep) / flow * size],
  "oxygen-switch": ["min", 0, ([size, bar, keep, time, first, last]) => ((bar - keep) * size - time * first) / last],
  "mixed-mass": ["mg", 2, ([kg, ugKg]) => kg * ugKg / 1000],
  "mixed-volume": ["mL", 1, ([c, , per, kg]) => kg * (per / 1000) / c],
  "mixed-rate": ["mL/time", 1, ([per, kg, c, time]) => per / 1000 * kg / c / (time / 60)],
  "errors-mixture": ["mg/mL", 0, ([, ml, c, add]) => ml * c / (add + ml)],
  "errors-dose": ["mL", 1, ([, kg, per, c]) => kg * per / c],
  "parkland-day": ["mL", 0, ([kg, pct]) => kg * pct * 3],
  "parkland-fluid": ["mL", 0, ([kg, pct, given]) => kg * pct * 1.5 - given],
  "parkland-time": ["mL/time", 0, ([kg, pct, time, given]) => (kg * pct * 1.5 - given) / (8 - time)],
};
const numbers = (s: string) => (s.match(/\d+(?:,\d+)?/g) ?? []).map(n => Number(n.replace(",", ".")));
const label = (step: GuidedStep) => {
  const d = step.drug;
  if (d?.kind === "label") return d.strength + " " + d.detail;
  if (d?.kind === "readings") return d.rows.map(([, v]) => v).join(" ");
  return "";
};
function verifyNumber(step: GuidedStep, unit: string, precision: number, result: number) {
  const { check, id } = step;
  assert.ok(check);
  assert.equal(checkResult(check, null), null, id);
  assert.ok(Number.isFinite(result) && result > 0, id);
  if (unit === "syringe") {
    assert.equal(check.kind, "syringe");
    const tick = precision === 10 ? 0.5 : precision === 5 ? 0.2 : 0.1;
    assert.deepEqual(check.spec, { capacity: precision, increment: tick });
    assert.ok(result <= precision && Math.abs(result / tick - Math.round(result / tick)) < 1e-8, id);
    assert.ok(checkResult(check, Number(result.toFixed(2))), id);
    assert.equal(checkResult(check, Number((result - tick).toFixed(2))), false, id);
    return;
  }
  assert.equal(check.kind, "numeric");
  assert.equal(check.decimals, precision);
  assert.ok(check.units.includes(unit));
  assert.equal(new Set(check.units).size, check.units.length);
  const rounded = Math.round(result * 10 ** precision) / 10 ** precision;
  for (const sep of [",", "."]) {
    const value = rounded.toFixed(precision).replace(".", sep);
    assert.equal(checkResult(check, { value, unit }), true, id + " " + value);
    for (const wrong of check.units.filter(u => u !== unit)) {
      assert.equal(checkResult(check, { value, unit: wrong }), false, id);
    }
  }
  assert.equal(checkResult(check, { value: String(rounded * 10), unit }), false, id);
  if (Math.abs(rounded - result) > 1e-8) {
    assert.equal(checkResult(check, { value: String(result), unit }), false, id + " must apply rounding");
  }
}

const cases = new Set<string>();
for (const lesson of drugLessons) {
  const ids = drugRound(lesson.id, 0).map(step => step.id);
  assert.equal(ids.length, 3);
  assert.equal(new Set(ids).size, 3);
  for (let variant = 0; variant < 6; variant++) {
    const steps = drugRound(lesson.id, variant);
    assert.deepEqual(steps, drugRound(lesson.id, variant));
    assert.deepEqual(steps.map(step => step.id), ids, "Retry by missed skill must still work");
    assert.ok(steps[0].body.length > 0 && !steps[2].body.length, "Fade support on the third exercise");
    for (const step of steps) {
      const q = step.check;
      assert.ok(q && q.prompt && q.explanation);
      assert.equal(checkResult(q, null), null);
      const visible = label(step) + " " + q.prompt;
      assert.doesNotMatch(visible, /NaN|undefined|Infinity|\d\.\d/);
      assert.equal(cases.has(visible), false, "Retry must change the prompt or case data " + visible);
      cases.add(visible);
      const given = numbers(visible);
      if (lesson.id === "drug-syringe") assert.equal(q.kind, "syringe");
      if (lesson.id === "drug-infusion") assert.doesNotMatch(visible, /parkland|forbrænd/i);
      if (step.id === "errors-first") {
        assert.equal(q.kind, "choice");
        const [mg, strength] = given;
        const firstResult = numbers(q.options[0].text).at(-1);
        const firstError = firstResult === mg / strength ? 1 : 0;
        for (const [i, option] of q.options.entries()) assert.equal(checkResult(q, option.id), i === firstError);
      } else {
        const [unit, precision, solve] = equations[step.id];
        verifyNumber(step, unit, precision, solve(given));
      }
    }
  }
}
assert.equal(cases.size, 234);

const capacities = new Set<number>();
const selectedLabels = new Set<string>();
for (let variant = 0; variant < 6; variant++) {
  const steps = drugSimulation(variant);
  assert.deepEqual(steps, drugSimulation(variant));
  assert.deepEqual(steps.map(s => s.id), ["prep-label", "prep-dose", "prep-select", "prep-draw", "prep-verify"]);
  const [vial, dose, select, draw, verify] = steps;
  const order = vial.body[0];
  const [per, kg, strength] = numbers(order);
  const mg = kg * per;
  const ml = mg / strength;
  assert.equal(vial.drug?.kind, "tray");
  assert.equal(vial.check?.kind, "choice");
  const matches = vial.drug.labels.filter(item => {
    const [amount, size] = numbers(item.strength);
    return order.includes(item.name) && amount / size === strength;
  });
  assert.equal(matches.length, 1, "The order should identify one label");
  selectedLabels.add(matches[0].code);
  for (const option of vial.check.options) {
    assert.equal(checkResult(vial.check, option.id), option.text === "Etiket " + matches[0].code);
  }
  assert.equal(dose.body[0], order);
  verifyNumber(dose, "mg", 0, mg);
  assert.equal(select.check?.kind, "choice");
  assert.deepEqual(numbers(select.body[0]), [mg, strength]);
  const choices = select.check.options.map(o => numbers(o.text));
  const capacity = Math.min(...choices.filter(([size, tick]) =>
    ml <= size && Math.abs(Math.round(ml / tick) - ml / tick) < 1e-8
  ).map(([size]) => size));
  capacities.add(capacity);
  for (const option of select.check.options) {
    assert.equal(checkResult(select.check, option.id), numbers(option.text)[0] === capacity);
  }
  assert.equal(draw.drug?.kind, "label");
  assert.equal(draw.drug.strength, matches[0].strength);
  assert.equal(draw.drug.name, matches[0].name);
  assert.equal(numbers(draw.check!.prompt)[0], mg);
  verifyNumber(draw, "syringe", capacity, ml);
  const [otherAmount, otherSize] = numbers(label(verify));
  const other = otherAmount / otherSize;
  assert.ok(order.includes("Øvelse – ikke klinisk vejledning."));
  assert.match(order, /lægens øvelsesordination/);
  assert.doesNotMatch(order, /i\.v\.|i\.m\.|hovedtraume|inkarceration|sedation|opioidkrævende|neurointensiv/i, "The order is given mathematics, not treatment selection or a clinical protocol");
  assert.match(verify.check!.prompt, /må ikke gives/);
  assert.match(vial.check.explanation, /Stop/);
  // Independently confirm the Danish marketed label combinations used in the exercise.
  const permitted = new Set(["Morfin|10|1","Morfin|20|1","Morfin|5|2","Ketamin|10|5","Ketamin|50|5","Midazolam|5|1","Midazolam|1|5","Midazolam|5|3","Esketamin|25|2","Esketamin|5|5"]);
  for (const item of vial.drug.labels) {
    const [amount, size] = numbers(item.strength);
    assert.ok(permitted.has(item.name + "|" + amount / size + "|" + size));
  }
  assert.notEqual(other, strength);
  assert.deepEqual(numbers(verify.check!.prompt), [ml, mg]);
  verifyNumber(verify, "mg", 2, ml * other);
}
assert.equal(capacities.size, 4);
assert.equal(selectedLabels.size, 3);
console.log("Verified 234 focused medication tasks and 6 five-step preparations from visible case inputs, including all syringe sizes and modified Parkland.");
