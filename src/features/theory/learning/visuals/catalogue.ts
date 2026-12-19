import { learningTopics } from "../catalogue";
import { bodyScenes } from "./body";
import { clinicalScenes } from "./clinical";
import { contextScenes } from "./context";
import { assessmentScenes } from "./assessment";
import type { Scene } from "./types";
import type { LearningStep } from "../types";

export const scenes: Readonly<Record<string, Scene | undefined>> = { ...bodyScenes, ...clinicalScenes, ...contextScenes };

// A repeated lesson now uses its licensed original directly. Assessment
// references may reuse the same pixels, never the teaching caption or answer.
const originals = new Map(learningTopics.flatMap(topic => topic.steps.flatMap(step =>
  step.illustration ? [[step.id, step.illustration] as const] : [])));

export function assessmentScene(id: string): Scene | undefined {
  const visual = assessmentScenes[id];
  if (!visual) return;
  if (!visual.art.startsWith("#")) return visual;
  const key = visual.art.slice(1);
  const plate = originals.get(key);
  if (plate) return { ...visual, art: "@" + plate.id, focus: plate.focus };
  const source = scenes[key];
  if (source) return { ...visual, art: source.art, pins: source.pins, focus: source.focus };
}

export function needsDrawing(step: LearningStep) {
  return !step.illustration && !step.diagram && !step.scenario && !step.model && !step.trace && step.check?.kind !== "anatomy";
}
