/** ΔP = flow × resistance, expressed relative to a fixed reference for each term. */
export function relativePressureDifference(flowPercent: number, resistancePercent: number): number {
  if (!Number.isFinite(flowPercent) || !Number.isFinite(resistancePercent) || flowPercent < 0 || resistancePercent <= 0) {
    throw new RangeError("Flow must be finite/nonnegative and resistance finite/positive");
  }
  return flowPercent * resistancePercent / 100;
}
export const perfusionPlotMaximum = 250;
