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
  { id: "purkinje", label: "Purkinjefibrene", number: "3", x: 78, y: 88 },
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
  his: [{ x: 39, y: 59, radius: 7 }],
  branches: [{ x: 56, y: 70, radius: 12 }],
  purkinje: [{ x: 24, y: 83, radius: 10 }, { x: 78, y: 88, radius: 9 }],
  contraction: [{ x: 36, y: 78, radius: 15 }, { x: 78, y: 78, radius: 13 }],
};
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
