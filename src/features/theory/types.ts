import type { Step } from "../patientCases/caseEngine";
import type { Level } from "../questionBank/questions";

export type CourseId =
  | "foundations" | "musculoskeletal" | "circulation" | "respiration"
  | "nervous" | "endocrine" | "renal" | "digestion"
  | "assessment" | "cardiology" | "respiratory-emergencies" | "resuscitation"
  | "infection" | "trauma" | "environment" | "pharmacology" | "poisoning"
  | "paediatrics" | "obstetrics" | "geriatrics" | "psychiatry"
  | "communication" | "law" | "operations" | "transport" | "research";

export type LearningStage = "foundation" | "assessment" | "clinical" | "practice";
export type TheoryModel = "cardiac" | "ventilation" | "halfLife" | "oxygenTransport" | "fluidBalance";
export type Course = {
  id: CourseId;
  title: string;
  description: string;
  pages: readonly number[];
  subject: string;
  stage?: LearningStage;
};
export type Lesson = {
  id: string;
  course: CourseId;
  title: string;
  minutes: number;
  objective: string;
  sections: readonly (readonly [string, string])[];
  flow?: readonly string[];
  hotspot?: Extract<Step, { kind: "hotspot" }>;
  model?: TheoryModel;
  clinical: string;
  recall: { prompt: string; points: readonly string[] };
  questionIds: readonly string[];
  sources: readonly { title: string; url: string }[];
  /** Complexity is educational, never authority to perform a clinical intervention. */
  level?: Level;
  scope?: "universal" | "danish-law" | "danish-guidance" | "regional";
  /** Specific points for independent clinical or professional review. */
  reviewNote?: string;
};
