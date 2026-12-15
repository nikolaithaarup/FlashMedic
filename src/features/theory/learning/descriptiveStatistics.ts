/** Pure calculations for fictional teaching data; not a patient calculator. */
export type SampleDescription = {
  count: number;
  sum: number;
  mean: number;
  median: number;
  minimum: number;
  maximum: number;
  range: number;
  firstQuartile: number;
  thirdQuartile: number;
  interquartileRange: number;
  sampleStandardDeviation: number;
};

const middle = (sorted: readonly number[]) => {
  const index = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[index] : sorted[index - 1] / 2 + sorted[index] / 2;
};

/**
 * Quartiles use medians of the two halves, excluding an odd sample's median.
 * Other software may use interpolated quantiles; do not silently mix methods.
 * Standard deviation uses n - 1 (sample SD), not the population denominator n.
 */
export function describeSample(values: readonly number[]): SampleDescription {
  if (values.length < 2 || values.some(value => !Number.isFinite(value))) {
    throw new RangeError("A teaching sample needs at least two finite observations.");
  }
  const sorted = [...values].sort((a, b) => a - b);
  const count = sorted.length;
  const sum = sorted.reduce((total, value) => total + value, 0);
  const mean = sum / count;
  const median = middle(sorted);
  const minimum = sorted[0];
  const maximum = sorted[count - 1];
  const firstQuartile = middle(sorted.slice(0, Math.floor(count / 2)));
  const thirdQuartile = middle(sorted.slice(Math.ceil(count / 2)));
  const sampleStandardDeviation = Math.sqrt(sorted.reduce((total, value) => total + (value - mean) ** 2, 0) / (count - 1));
  const result = {
    count, sum, mean, median, minimum, maximum, range: maximum - minimum,
    firstQuartile, thirdQuartile, interquartileRange: thirdQuartile - firstQuartile,
    sampleStandardDeviation,
  };
  if (Object.values(result).some(value => !Number.isFinite(value))) {
    throw new RangeError("The teaching sample exceeds finite calculation limits.");
  }
  return result;
}

export const DISTRIBUTION_INITIAL = 10;
export const DISTRIBUTION_MIN = 10;
export const DISTRIBUTION_MAX = 38;
export const DISTRIBUTION_AXIS_MAX = 40;

/** Only observation 7 changes. All bars keep the same 0–40-minute axis. */
export function distributionExample(lastObservation: number) {
  if (!Number.isInteger(lastObservation) || lastObservation < DISTRIBUTION_MIN || lastObservation > DISTRIBUTION_MAX) {
    throw new RangeError("The adjustable fictional observation must be an integer from 10 to 38 minutes.");
  }
  const values = [4, 5, 6, 7, 8, 9, lastObservation] as const;
  return { values, summary: describeSample(values) };
}
