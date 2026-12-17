import { move } from "./move";
import { airway } from "./airway";
import { monitor } from "./monitor";
import { assessment } from "./assessment";
import { special } from "./special";
import type { Group, Station } from "./model";

export const stations: Station[] = [...airway, ...assessment, ...monitor, move, ...special];
const names: Record<Group, string> = {
  assessment: "Første kontakt og vurdering",
  airway: "Luftvej og vejrtrækning",
  monitor: "Målinger og genoplivning",
  access: "Kredsløb, adgang og medicin",
  trauma: "Traumer og håndtering",
  special: "Særlige patienter og samarbejde",
};
export const groups = (Object.keys(names) as Group[])
  .map((id) => ({
    id,
    name: names[id],
    items: stations.filter((s) => s.group === id),
  }))
  .filter((g) => g.items.length);
