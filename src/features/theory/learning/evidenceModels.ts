/** Synthetic cohorts, never estimates of an individual patient's risk. */
export function diagnosticExample(prevalencePercent: number) {
  if (!Number.isInteger(prevalencePercent) || prevalencePercent < 1 || prevalencePercent > 50) throw new RangeError("Prevalence must be an integer from 1 to 50");
  // 1,000 people; sensitivity and specificity fixed at 90%. Every cell is an integer.
  const truePositive = prevalencePercent * 9;
  const falseNegative = prevalencePercent;
  const falsePositive = 100 - prevalencePercent;
  const trueNegative = 900 - prevalencePercent * 9;
  return { truePositive, falseNegative, falsePositive, trueNegative,
    positivePredictivePercent: 100 * truePositive / (truePositive + falsePositive) };
}

export function riskExample(baselinePercent: number) {
  if (!Number.isInteger(baselinePercent) || baselinePercent < 1 || baselinePercent > 40) throw new RangeError("Baseline must be an integer from 1 to 40");
  // Two equal synthetic groups followed for the same stated period. RR is fixed at 0.5.
  const treatedPercent = baselinePercent / 2;
  const absoluteReduction = baselinePercent - treatedPercent;
  return { baselinePercent, treatedPercent, absoluteReduction, relativeReduction: 50,
    numberNeeded: Math.ceil(100 / absoluteReduction) };
}
