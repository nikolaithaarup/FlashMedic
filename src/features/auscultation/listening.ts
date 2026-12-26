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

// Only the cardiac series and the indicated lung pairs share a subject.
// Lung heights outside the source labels are illustrative, never a radiation map.
const lungSites = {
  front: ["l10", "l12", "p07", "p06", "l11", "l02"],
  back: ["p07", "p06", "p09", "p08", "l11", "l02"],
};
const wheeze = {
  front: ["p11", "p12", "p01", "p10", "p11", "p12"],
  back: ["p01", "p10", "p01", "p10", "p11", "p12"],
};
export function soundFor(aspect: Aspect, point: Point, scenario?: Scenario["id"]) {
  const sites = aspect === "heart" ? ["h04", "h05", "h06", scenario === "murmur" ? "u09" : "h07"]
    : scenario === "wheeze" ? wheeze[aspect]
    : scenario === "bases" ? ["l10", "l12", "l11", "l01", "l05", "l13"]
    : lungSites[aspect];
  return clips.find(clip => clip.id === sites[point.site - 1]);
}
export function readyToAnswer(scenario: Scenario["id"], visited: string[]) {
  if (scenario === "murmur") return ["aortic", "pulmonary", "tricuspid", "mitral"].every(id => visited.includes(id));
  const pair = (level: number) => ["front", "back"].some(side =>
    visited.includes(side + level) && visited.includes(side + (level + 1)));
  return scenario === "bases" ? pair(0) && pair(4) : pair(0) || pair(2) || pair(4);
}
