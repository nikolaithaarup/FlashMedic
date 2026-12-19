import type { HeartStageId } from "./types";

export type ConductionTarget = "sinus" | "av" | "purkinje";
export type ConductionDiagramProps = {
  expanded?: boolean;
  maxWidth?: number;
  stage: HeartStageId;
  ventricularActivation?: boolean;
  reducedMotion?: boolean;
  interactive?: boolean;
  selected?: ConductionTarget;
  onSelect?: (target: ConductionTarget) => void;
  compact?: boolean;
};

/** Positions on the unmodified Servier Heart conduction / Heart images (383×460).
 * Percentages are of the original uncropped raster. Highlights do not depict measured conduction times. */
export const CONDUCTION_TARGETS = [
  { id: "sinus", label: "Sinusknuden", number: "1", x: 19, y: 46 },
  { id: "av", label: "AV-knuden", number: "2", x: 32, y: 56 },
  { id: "purkinje", label: "Purkinjefibrene", number: "3", x: 78, y: 86.75 },
] as const;
export type Focus = { x: number; y: number; radius: number };
export const CONDUCTION_STAGE_LABELS: Record<HeartStageId, string> = {
  overview: "Hjertets anatomi",
  sinus: "Sinusknuden",
  atria: "Elektrisk aktivering af atrierne",
  av: "AV-knuden · kort forsinkelse",
  his: "His’ bundt",
  branches: "Ledningsgrene",
  purkinje: "Purkinjefibre",
  contraction: "Mekanisk sammentrækning",
};
export const STAGE_FOCUS: Record<HeartStageId, readonly Focus[]> = {
  overview: [],
  sinus: [{ x: 19, y: 46, radius: 8 }],
  atria: [{ x: 20, y: 49, radius: 13 }, { x: 68, y: 45, radius: 13 }],
  av: [{ x: 32, y: 56, radius: 8 }],
  his: [{ x: 39, y: 57, radius: 7 }],
  branches: [{ x: 56, y: 70, radius: 12 }],
  purkinje: [{ x: 21.5, y: 79.5, radius: 9 }, { x: 78, y: 86.75, radius: 9 }],
  contraction: [{ x: 36, y: 78, radius: 15 }, { x: 73, y: 82, radius: 14 }],
};
// The voice contrasts activation with contraction twice. On the electrical
// plate, point to the ventricular walls near the terminal conducting fibres.
// Then switch to the internal view and frame the chambers as a whole.
const ventricularWalls: readonly Focus[] = [
  { x: 35.5, y: 87, radius: 9 }, { x: 87, y: 81.5, radius: 9 },
];
export function conductionScene(stage: HeartStageId, ventricularActivation = false) {
  const activation = stage === "purkinje" && ventricularActivation;
  const electrical = stage !== "overview" && stage !== "atria" && stage !== "contraction";
  return {
    plate: electrical ? "heart-conduction" : "heart-internal",
    phase: activation ? "ventricular-activation" : stage,
    focus: activation ? ventricularWalls : STAGE_FOCUS[stage],
  } as const;
}
const descriptions: Record<HeartStageId, string> = {
  overview: "Hjertets fire kamre i rolig oversigt.",
  sinus: "Sinusknuden fremhæves højt i højre atrium.",
  atria: "Begge atrier er fremhævet. Impulsen breder sig gennem atriernes muskelvæv.",
  av: "AV-knuden er ringet ind. Impulsen ledes kortvarigt langsommere her; varigheden er ikke vist i skala.",
  his: "Det korte His-bundt ind mod ventrikelseptum er fremhævet.",
  branches: "Ledningsgrenene ned langs skillevæggen er fremhævet.",
  purkinje: "Områder med Purkinjefibre langs begge ventriklers væg er fremhævet.",
  contraction: "Begge ventrikler fremhæves separat som led i den efterfølgende mekaniske sammentrækning.",
};
export function conductionDescription(stage: HeartStageId, interactive = false, selected?: ConductionTarget) {
  const orientation = "Servier Medical Art, anatomisk illustration set forfra. Patientens højre side er til venstre i figuren. ";
  if (!interactive) return orientation + descriptions[stage];
  return orientation + "Tre valgmarkører viser sinusknuden, AV-knuden og Purkinjefibrene. Vælg den struktur, hvor impulsen ledes kortvarigt langsommere." +
    (selected ? " Valgt: " + CONDUCTION_TARGETS.find(target => target.id === selected)!.label : "");
}
