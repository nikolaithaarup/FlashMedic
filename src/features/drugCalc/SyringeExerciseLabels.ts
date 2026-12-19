import type { SyringeSpec } from "./syringeGeometry";

// Describe the same visible graduation marks without reading out the solution.
export function syringeReadingLabel(spec: SyringeSpec, value: number) {
  const count = Math.round(value / spec.increment);
  return "Sprøjte på " + spec.capacity + " mL. Hvert interval er " +
    spec.increment.toLocaleString("da-DK") + " mL. Stempelfronten er " + count +
    (count === 1 ? " interval" : " intervaller") + " fra nul.";
}
