import assert from "node:assert/strict";
import { createTimeline, ecgAmplitude, getRhythm } from "../src/features/ekgTraining/game/rhythmModel";
import { createTeachingTrace } from "../src/features/theory/learning/ecgTeachingModel";

const display = createTeachingTrace();
const rhythm = getRhythm("sinus");
const source = createTimeline(rhythm, 41, -2, 4);
const [p, qrs, t] = display.regions;
const ventricularEvents = source.beats.filter(beat => beat.time >= display.from && beat.time <= display.to);
assert.equal(ventricularEvents.length, 1, "The teaching window must contain one ventricular event");
assert.equal(qrs.peak, ventricularEvents[0].time, "QRS must align with the existing model's beat time");
assert(source.pTimes.some(event => Math.abs(event.time - p.peak) < 1e-8), "P must align with an actual atrial event");
assert(Math.abs(qrs.peak - p.peak - 0.17) < 1e-8, "The selected sinus model has a 170 ms P-peak/R-peak separation");
assert(Math.abs(t.peak - qrs.peak - 0.235) < 1e-8, "T must align with the normal model's T-wave centre");
assert(p.end < qrs.start && qrs.end < t.start, "Teaching components must remain ordered and distinct");
for (const region of display.regions) {
  assert(region.start >= display.from && region.end <= display.to, "Highlight must stay in the rendered interval");
  assert(region.start < region.peak && region.peak < region.end, "Each highlight must contain its component centre");
}
for (const point of display.points) {
  assert(Number.isFinite(point.amplitude));
  assert.equal(point.amplitude, ecgAmplitude(point.time, source, rhythm), "Displayed waveform must reuse the source signal exactly");
  assert(point.amplitude > -0.5 && point.amplitude < 1.3, "The selected beat must fit the documented display range");
}
const amplitudes = display.regions.map(region => ecgAmplitude(region.peak, source, rhythm));
assert(amplitudes[0] > 0.1 && amplitudes[0] < 0.18, "P should be a small upright deflection in this schematic lead");
assert(amplitudes[1] > 0.95, "The QRS marker must coincide with the tall R deflection");
assert(amplitudes[2] > 0.2 && amplitudes[2] < 0.29, "T should be an upright lower-amplitude deflection");
assert.deepEqual(createTeachingTrace(), display, "The static teaching figure must be deterministic");
console.log("Validated static sinus teaching trace: one beat, P/QRS/T event alignment, exact signal reuse, bounded highlights and deterministic samples.");
