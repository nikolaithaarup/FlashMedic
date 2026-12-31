import type { PatientCase, Step } from "./caseEngine";
import { liveRhythmForStep } from "./caseRhythms";

export type CaseResult = boolean | null;

// Only existing, explicitly authored schematic simulations are available on web.
// Do not substitute a single-lead monitor for a diagnostic recording.
export function heldCaseRecording(caseId: string, step: Step, syntheticAvailable = true): boolean {
  return !!step.imageKey && !(syntheticAvailable && liveRhythmForStep(caseId, step));
}
export function normalizeCaseResults(c: PatientCase, results: readonly CaseResult[], legacy = false): CaseResult[] {
  return results.map((answer, i) => {
    const step = c.steps[i];
    if (!step) throw new Error("Invalid case result position");
    if (heldCaseRecording(c.id, step) || (legacy && step.imageKey)) return null;
    if (answer === null && !step.imageKey) throw new Error("Only a held recording may be skipped");
    return answer;
  });
}
export function caseScore(results: readonly CaseResult[]) {
  return { correct: results.filter(answer => answer === true).length,
    total: results.filter(answer => answer !== null).length };
}
