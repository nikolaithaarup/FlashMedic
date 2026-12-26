import type { GasChart } from "../bloodGasTraining/guidedGas";
import type { DrugGraphic } from "../drugCalc/guidedDrug";
import type { DrugTask } from "../drugCalc/drugCheckModel";
import type { DrugCalcTopic } from "../drugCalc/drugCalcContent";
import type { Step } from "../patientCases/caseEngine";

export type ModuleId = "vgas" | "drug";
export type PracticeTarget =
  | { label: string; mode: "auscultation"; organ: "lung" | "heart" | "mixed"; related: string[] }
  | { label: string; mode: "values" | "patterns"; related: string[] }
  | { label: string; mode: "drug"; topics: DrugCalcTopic[] };

export type GuidedCheck =
  | Extract<Step, { kind: "choice" | "multi" | "order" | "classify" }>
  | DrugTask
  | { kind: "printout"; prompt: string; correct: string; explanation: string };

// Stable lesson and step IDs also identify future narration cues.
export type GuidedStep = {
  id: string;
  title: string;
  body: string[];
  example?: boolean;
  gas?: GasChart;
  drug?: DrugGraphic;
  check?: GuidedCheck;
};
export type GuidedLesson = {
  id: string;
  title: string;
  objective: string;
  steps: GuidedStep[];
  sources: { title: string; url: string }[];
  practice: PracticeTarget;
};
