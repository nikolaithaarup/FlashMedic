import { illustrations } from "../illustrations";
import { bloodSmear } from "../visualPracticeCells";
import { bodyArt } from "./bodyArt";
import { clinicalArt } from "./clinicalArt";
import { contextArt } from "./contextArt";
import { equipmentArt } from "./equipmentArt";
import type { MedicalPlate, Scene } from "./types";
import type { MedicalIllustration } from "../illustrations";

export const supplementalArt = { ...bodyArt, ...clinicalArt, ...contextArt, ...equipmentArt };
type Plate = MedicalPlate | MedicalIllustration;
export const plates: Readonly<Record<string, Plate | undefined>> = {
  ...illustrations, ...supplementalArt, "blood-smear": bloodSmear,
};

export function scenePlate(scene: Scene) {
  return scene.art.startsWith("@") ? plates[scene.art.slice(1)] : undefined;
}

export type SceneRegion = { id: string; label: string; x: number; y: number; description: string; detail?: string; tipDiameter?: number };
/** One source of truth for both the media clock and the visible markers.
 * A local numeric ID is stable across crop, zoom, labels and dialogue. */
export function sceneRegions(scene: Scene): SceneRegion[] {
  const plate = scenePlate(scene);
  if (!plate) return [];
  if (scene.focus && "regions" in plate) {
    return scene.focus.flatMap((id, i) => {
      const landmark = plate.regions.find(r => r.id === id);
      return landmark ? [{ ...landmark, id: String(i) }] : [];
    });
  }
  return (scene.pins ?? []).map(([label, x, y], i) => ({
    id: String(i), label, x: x / 3.6, y: y / 1.8, description: label,
  }));
}
