import { modelOutput } from "../../patientCases/visualModels";

/** Fixed-window teaching curve, reusing the existing case/legacy calculation. */
export const halfLifeWindowHours = 12;
export function halfLifePercent(hours: number, halfLifeHours: number): number {
  if (!Number.isFinite(hours) || hours < 0 || !Number.isFinite(halfLifeHours) || halfLifeHours <= 0) {
    throw new Error("Invalid half-life model input");
  }
  return modelOutput("halfLife", hours, halfLifeHours);
}
export function halfLifeCurve(halfLifeHours: number): readonly { hours: number; percent: number }[] {
  return Array.from({ length: 49 }, (_, index) => {
    const hours = index * halfLifeWindowHours / 48;
    return { hours, percent: halfLifePercent(hours, halfLifeHours) };
  });
}
