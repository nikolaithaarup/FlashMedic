import { additionalFocus, type VisualTargets } from "../../narration/regionTiming";
import { illustrations } from "../illustrations";
import { mechanisms } from "../mechanismModels";
import type { LearningStep } from "../types";
import { scenes } from "./catalogue";
import { sceneRegions } from "./plates";

/** Additional spoken landmarks only affect the presentation. Keep the
 * original focus, step IDs and question options intact for silent reading. */
export function focusForNarration(step: LearningStep) {
  const focus = step.illustration?.focus;
  const extra = additionalFocus[step.id];
  return extra?.length ? Array.from(new Set([...(focus ?? []), ...extra])) : focus;
}

export function narrationTargets(steps: readonly LearningStep[]): VisualTargets {
  return Object.fromEntries(steps.map(step => {
    const targets: { id: string; label: string }[] = [];
    const scene = scenes[step.id];
    if (step.illustration) {
      const plate = illustrations[step.illustration.id];
      const focus = focusForNarration(step);
      for (const point of plate.regions) {
        if (!focus?.length || focus.includes(point.id)) targets.push({ id: point.id, label: point.label });
      }
    } else if (scene && !step.check) {
      targets.push(...sceneRegions(scene));
      if (!scene.art.startsWith("chart-")) {
        scene.readings?.forEach(([label], i) => targets.push({ id: "reading:" + i, label }));
      }
    }
    const diagram = step.diagram;
    if (diagram?.mechanism) {
      mechanisms[diagram.mechanism].frames.forEach((frame, i) => targets.push({ id: "frame:" + i, label: frame.label }));
    } else if (diagram) {
      diagram.items.forEach((item, i) => targets.push({ id: "item:" + i, label: item.label }));
    }
    return [step.id, targets];
  }));
}
