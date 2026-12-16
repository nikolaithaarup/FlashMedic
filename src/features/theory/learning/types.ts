import type { Step } from "../../patientCases/caseEngine";
import type { Level } from "../../questionBank/questions";

export type IllustrationId = "skin-servier" | "skin-epidermis" | "heart-internal" | "heart-conduction" | import("./foundationIllustrations").FoundationIllustrationId | import("./maternalChildIllustrations").MaternalChildIllustrationId | import("./traumaEnvironmentIllustrations").TraumaEnvironmentIllustrationId | import("./clinicalPhotoIllustrations").ClinicalPhotoIllustrationId | import("./abdominalIllustrations").AbdominalIllustrationId;
export type LearningModelKind = "cardiac" | "oxygenTransport" | "ventilation" | "fluidBalance" | "halfLife" | "diagnosticTest" | "absoluteRisk" | "pressureFlow" | "distribution";
export type Source = { id: string; title: string; url: string; scope: "anatomy" | "physiology" | "clinical" | "national" | "regional" | "methodology" | "law" | "professional"; checked: string };
export type TeachingDiagramData = {
  kind: "sequence" | "comparison";
  mechanism?: import("./mechanismModels").MechanismId;
  title: string;
  items: readonly { label: string; detail: string }[];
  /** Explain the figure's limits, not a second copy of the lesson. */
  caption?: string;
};
/** Authored exploration: choices reveal observations, never a calculated patient response. */
export type LearningScenario = {
  id: string;
  title: string;
  decisions: number;
  startNodeId: string;
  nodes: readonly ScenarioNode[];
};
export type ScenarioReading = { label: string; value: string; unit?: string };
export type ScenarioNode = { id: string; observation: string; readings?: readonly ScenarioReading[] } & ({
  kind: "decision";
  stage: number;
  prompt: string;
  choices: readonly {
    id: string;
    label: string;
    feedback: string;
    nextNodeId: string;
    /** Three successive observations, oldest to newest. Present for every choice in a monitor decision. */
    trend?: { field: "pulse" | "saturation" | "respiration"; unit: string; values: readonly [number, number, number] };
  }[];
} | {
  kind: "summary";
  points: readonly string[];
});
type ExistingQuestion = Extract<Step, { kind: "choice" | "multi" | "number" | "scale" | "match" | "order" | "short" | "classify" }>;
type QuestionContext = {
  /** One concept, used for specific revision recommendations rather than a competence score. */
  concept: string;
  revisitStepId: string;
  sourceIds: readonly string[];
};
export type LearningQuestion = QuestionContext & (ExistingQuestion | {
  id: string; kind: "anatomy"; prompt: string; explanation: string;
  illustration: IllustrationId; regions: readonly string[]; correct: string;
} | {
  id: string; kind: "oral"; prompt: string; explanation: string;
  points: readonly string[];
});

export type LearningStep = {
  id: string;
  title: string;
  /** Usually 1–2 short paragraphs, not an article split at arbitrary character counts. */
  body: readonly string[];
  sourceIds: readonly string[];
  illustration?: { id: IllustrationId; focus?: readonly string[]; caption?: string };
  model?: { kind: LearningModelKind; task: string };
  diagram?: TeachingDiagramData;
  scenario?: LearningScenario;
  trace?: "sinus-components";
  check?: LearningQuestion;
  /** A brief connection, not a second summary of the body. */
  clinical?: string;
  terms?: readonly { term: string; definition: string }[];
};
export type LearningTopic = {
  id: string;
  title: string;
  objective: string;
  minutes: number;
  level: Level;
  /** Existing lessons remain untouched; mappings preserve links and provide targeted QBank practice. */
  legacyLessonIds: readonly string[];
  prerequisites?: readonly string[];
  steps: readonly LearningStep[];
  assessment: readonly LearningQuestion[];
  sources: readonly Source[];
  review: { status: "independent-review-required"; notes: readonly string[] };
};
export type LearningSubject = {
  id: string;
  title: string;
  description: string;
  area: "Kroppen og dens funktion" | "Undersøgelse og behandling" | "Sygdomme og patientgrupper" | "Det præhospitale arbejde";
  illustration: IllustrationId;
  curriculum: { subject: string; pages: readonly number[]; note: string };
  topics: readonly LearningTopic[];
};

/** Learning evidence, separate from legacy read flags and all scored training. */
export type QuestionResult = { questionId: string; correct: boolean; selfAssessed: boolean; concept: string; revisitStepId: string };
export type AssessmentAttempt = { id: string; startedAt: string; completedAt?: string; results: readonly QuestionResult[] };
export type TopicProgress = {
  viewedStepIds: readonly string[];
  completedStepIds: readonly string[];
  lastStepId?: string;
  updatedAt: string;
  bookmark: boolean;
  /** Independent logical times, absent on original v1 devices. */
  bookmarkAt?: number;
  lastStepAt?: number;
  attempts: readonly AssessmentAttempt[];
};
export type LearningProgress = { version: 1; topics: Record<string, TopicProgress>; lastTopicId?: string };
export type ProgressState = "not-started" | "learning" | "practice" | "complete";
