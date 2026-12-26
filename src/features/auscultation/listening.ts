import { clips } from "./clips";
import type { Scenario } from "./scenarios";

export type Aspect = "front" | "back" | "heart";
export type Point = { id: string; tag: string; label: string; x: number; y: number; site: number };
// Centres of intercostal spaces on the enlarged anterior plate. These are
// listening areas on the chest wall, not anatomical valve positions.
const valves: Point[] = [
  { id: "aortic", tag: "A", label: "Aorta · 2. interkostalrum ved højre brystbenskant", x: 146, y: 126, site: 1 },
  { id: "pulmonary", tag: "P", label: "Pulmonal · 2. interkostalrum ved venstre brystbenskant", x: 214, y: 126, site: 2 },
  { id: "tricuspid", tag: "T", label: "Trikuspidal · 4. interkostalrum ved venstre brystbenskant", x: 214, y: 200, site: 3 },
  { id: "mitral", tag: "M", label: "Mitral · 5. interkostalrum under midten af venstre kraveben (apex)", x: 292, y: 249, site: 4 },
];

export function pointsFor(aspect: Aspect): Point[] {
  if (aspect === "heart") return valves;
  const back = aspect === "back";
  const levels = back ? ["Øverst på ryggen", "Mellem skulderbladene", "Under skulderbladet"] : ["Under kravebenet", "Midt på brystkassen", "Nederst mod siden"];
  return levels.flatMap((name, level) => ["højre side", "venstre side"].map((side, i) => {
    const index = level * 2 + i;
    const dx = (back ? [40, 37, 71] : [70, 86, 103])[level];
    return { id: aspect + index, label: name + " · " + side, tag: String(index + 1), site: index + 1,
      x: 180 + (back === (i === 0) ? dx : -dx), y: (back ? [71, 145, 213] : [85, 146, 206])[level] };
  }));
}

// Separate teaching recordings mapped onto a simulated examination. The
// anterior manikin pairs are also used as examples at the posterior levels.
export function soundFor(aspect: Aspect, point: Point, scenario?: Scenario["id"]) {
  const site = point.site;
  const number = aspect === "heart" ? (scenario === "murmur" && site === 1 ? 8 : site)
    : scenario === "wheeze" ? 30 + site
    : scenario === "bases" && site >= 5 ? 36 + site : 20 + site;
  return clips.find(clip => clip.id === "m" + String(number).padStart(2, "0"));
}
export function readyToAnswer(scenario: Scenario["id"], visited: string[]) {
  if (scenario === "murmur") return ["aortic", "pulmonary", "tricuspid", "mitral"].every(id => visited.includes(id));
  const pair = (level: number) => ["front", "back"].some(side =>
    visited.includes(side + level) && visited.includes(side + (level + 1)));
  return scenario === "bases" ? pair(0) && pair(4) : pair(0) || pair(2) || pair(4);
}
