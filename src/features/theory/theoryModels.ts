/** Relative teaching model: Hb-bound O2 delivery compared with Hb 100%, SaO2 98%, flow 100%. */
export function relativeOxygenDelivery(haemoglobinPercent: number, saturationPercent: number, flowPercent: number): number {
  if ([haemoglobinPercent, saturationPercent, flowPercent].some(value => !Number.isFinite(value) || value < 0) || saturationPercent > 100) throw new Error("Invalid model input");
  return haemoglobinPercent * (saturationPercent / 98) * (flowPercent / 100);
}
/** Measured input minus measured output; not a fluid requirement or volume-status assessment. */
export function measuredFluidBalance(inputMl: number, outputMl: number): number {
  if ([inputMl, outputMl].some(value => !Number.isFinite(value) || value < 0)) throw new Error("Invalid fluid balance input");
  return inputMl - outputMl;
}
