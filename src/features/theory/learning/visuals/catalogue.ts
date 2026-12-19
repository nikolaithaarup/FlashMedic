import { bodyScenes } from "./body";
import { clinicalScenes } from "./clinical";
import { contextScenes } from "./context";
import { assessmentScenes } from "./assessment";
import type { Scene } from "./types";
import type { LearningStep } from "../types";

export const scenes: Readonly<Record<string, Scene | undefined>> = { ...bodyScenes, ...clinicalScenes, ...contextScenes };

export function assessmentScene(id: string): Scene | undefined {
  const visual = assessmentScenes[id];
  if (!visual) return;
  if (!visual.art.startsWith("#")) return visual;
  const source = scenes[visual.art.slice(1)];
  if (source) return { ...visual, art: source.art, pins: source.pins };
}

export function needsDrawing(step: LearningStep) {
  return !step.illustration && !step.diagram && !step.scenario && !step.model && !step.trace && step.check?.kind !== "anatomy";
}
