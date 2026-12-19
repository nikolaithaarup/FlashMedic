import assert from "node:assert/strict";
import { createDrugPracticeGenerator, DRUG_TOPICS } from "../src/features/drugCalc/drugCalcContent";
import { drugTaskResult } from "../src/features/drugCalc/drugCheckModel";
import { drugLessons } from "../src/features/drugCalc/guidedDrug";
import { checkResult } from "../src/features/guidedModules/course";

const expectedTopics = [
  "conversion", "strength", "percentage", "dose", "volume", "dilution",
  "infusion", "time", "drops", "oxygen", "multiStep", "errorCheck", "infusion",
];
const generate = createDrugPracticeGenerator();
assert.equal(drugLessons.length, expectedTopics.length);
assert.ok(DRUG_TOPICS.some(topic => topic.id === "tablets"), "Keep tablets in independent practice");

// Each row solves the learner's prompt and mock label without reading the answer,
// worked solution, explanation, or the practice generator's grading tolerances.
type NumericCase = [unit: string, decimals: number, solve: (values: number[]) => number];
const cases: Record<string, NumericCase> = {
  "units-check": ["mg", 2, ([micrograms]) => micrograms / 1000],
  "strength-check": ["mg/mL", 0, ([mg, ml]) => mg / ml],
  "percentage-check": ["g", 0, ([percentage, ml]) => ml * percentage / 100],
  "dose-check": ["mg", 0, ([kg, mgPerKg]) => kg * mgPerKg],
  "dilution-check": ["mg/mL", 0, ([ml, strength, added]) => ml * strength / (ml + added)],
  "infusion-check": ["mL/time", 1, ([ml, minutes]) => ml * 60 / minutes],
  "time-check": ["min", 0, ([total, used, rate]) => (total - used) * 60 / rate],
  "drops-check": ["dr/min", 0, ([dropsPerMl, ml, minutes]) => dropsPerMl * ml / minutes],
  "oxygen-check": ["min", 0, ([litres, bar, reserve, flow]) => litres * (bar - reserve) / flow],
  "mixed-check": ["mL/time", 0, ([microgramsPerKg, kg, strength, minutes]) => microgramsPerKg * kg * 60 / (1000 * strength * minutes)],
  "parkland-check": ["mL/time", 0, ([kg, pct, elapsed, given, hours]) => (3 * kg * pct / 2 - given) / (hours - elapsed)],
  "errors-verify": ["mL", 0, ([, mg, strength]) => mg / strength],
};
const ids = new Set<string>();
let checks = 0;
for (const [index, lesson] of drugLessons.entries()) {
  const { practice, steps } = lesson;
  assert.equal(practice.mode, "drug");
  assert.deepEqual(practice.topics, [expectedTopics[index]]);
  assert.equal(generate(practice.topics).topic, expectedTopics[index]);
  assert.ok(steps.at(-1)?.check);
  const worked = steps.find(step => step.example)?.drug;
  assert.ok(worked?.kind === "calculation");
  assert.ok(worked.goal && worked.units && worked.math && worked.check);
  for (const { id, drug, check } of steps) {
    assert.ok(!ids.has(id), id);
    ids.add(id);
    if (!check) continue;
    checks++;
    const label = drug?.kind === "label" ? drug.strength + " " + drug.detail :
      drug?.kind === "readings" ? drug.rows.map(([, value]) => value).join(" ") : "";
    const values = Array.from((label + " " + check.prompt).matchAll(/\d+(?:,\d+)?/g), match => Number(match[0].replace(",", ".")));
    if (check.kind === "numeric") {
      const [unit, decimals, solve] = cases[id];
      const raw = solve(values);
      const expected = Math.round(raw * 10 ** decimals) / 10 ** decimals;
      assert.deepEqual([check.unit, check.decimals], [unit, decimals], id);
      assert.ok(Math.abs(check.answer - raw) < 1e-8, id);
      for (const value of [String(expected), String(expected).replace(".", ",")]) {
        assert.equal(checkResult(check, { value, unit }), true, id);
        for (const wrong of check.units.filter(u => u !== unit)) {
          assert.equal(checkResult(check, { value, unit: wrong }), false, id);
        }
      }
      assert.equal(checkResult(check, { value: String(expected * 10), unit }), false, id);
      if (raw !== expected) {
        const result = drugTaskResult(check, { value: String(raw), unit });
        assert.equal(result?.correct, false);
        assert.match(result!.feedback, /afrunding/);
      }
    } else if (check.kind === "syringe") {
      const [mg, strength, increment] = values;
      const ml = mg / strength;
      assert.equal(check.spec.increment, increment);
      assert.ok(ml <= check.spec.capacity && Math.abs(ml / increment - Math.round(ml / increment)) < 1e-8);
      assert.equal(checkResult(check, ml), true);
      assert.equal(checkResult(check, Number((ml - increment).toFixed(2))), false);
    } else if (check.kind === "order") {
      assert.equal(checkResult(check, ["amount", "volume", "verify"]), true);
      assert.equal(checkResult(check, ["volume", "amount", "verify"]), false);
    } else if (check.kind === "choice") {
      assert.match(check.options.find(o => o.id === "time")!.text, /30 minutter = 0,3 timer/);
      assert.equal(checkResult(check, "time"), true);
      assert.equal(checkResult(check, "rate"), false);
    } else assert.fail("Unverified drug task " + id);
  }
}
assert.equal(checks, 16);
console.log("Guided medication calculations passed for", drugLessons.length, "lessons,", ids.size, "steps and", checks, "checks.");
