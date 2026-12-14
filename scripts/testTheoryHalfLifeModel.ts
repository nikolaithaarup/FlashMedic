import assert from "node:assert/strict";
import { halfLifeCurve, halfLifePercent, halfLifeWindowHours } from "../src/features/theory/learning/halfLifeModel";

// Independently stated first-order examples, not values copied from the model.
assert.equal(halfLifePercent(0, 2), 100);
assert.equal(halfLifePercent(2, 2), 50);
assert.equal(halfLifePercent(4, 2), 25);
assert.equal(halfLifePercent(6, 2), 12.5);
assert.equal(halfLifePercent(4, 4), 50);
assert.equal(halfLifePercent(12, 6), 25);
assert.ok(Math.abs(halfLifePercent(1, 2) - 70.71067811865476) < 1e-10);
for (const halfLife of [1, 2, 6]) {
  const curve = halfLifeCurve(halfLife);
  assert.equal(curve[0].hours, 0);
  assert.equal(curve[0].percent, 100);
  assert.equal(curve.at(-1)!.hours, 12, "Every curve must use the same time axis");
  assert.equal(halfLifeWindowHours, 12);
  const atHalfLife = curve.find(point => point.hours === halfLife)!;
  assert.equal(atHalfLife.percent, 50, "The plotted curve must cross its half-life at 50%");
  assert.ok(curve.every(point => point.percent > 0 && point.percent <= 100));
  assert.ok(curve.slice(1).every((point, index) => point.hours > curve[index].hours && point.percent < curve[index].percent));
}
for (const [hours, halfLife] of [[-1, 2], [1, 0], [1, -2], [NaN, 2], [2, Infinity]]) {
  assert.throws(() => halfLifePercent(hours, halfLife));
}
console.log("Half-life teaching model: fixed axes, half-life crossings, known fractions, monotonic curve and invalid-input boundaries passed.");
