import type { Clip } from "./clips";

// Seconds from the start of each v1 excerpt. These are teaching thresholds,
// not universal respiratory rates or expert-annotated phase boundaries.
// Recheck the audible pattern if a clip is recut. See docs/auscultation-listening.md.
const minimum: Readonly<Record<string, number>> = {
  l01: 3.8, l02: 3.8, l03: 4.3, l04: 5.8, l05: 3.8, l06: 3.2,
  // p04 includes both annotated wheezes, then another crackle through 5.96 s.
  p01: 2.8, p02: 3.2, p03: 2.7, p04: 6.1, p05: 4.7,
  h01: 2.4, h02: 2.4, h03: 2.4,
  m01: 2.4, m02: 2.4, m03: 2.4, m04: 2.4, m05: 2.4, m06: 2.4, m07: 2.4,
  m08: 3, m09: 3, m10: 3, m11: 2.6, m12: 2.6, m13: 2.6, m14: 2.6, m15: 2.6, m16: 2.6,
  // Both phases of the roughly 5.45 s repeating pattern in the manikin lung clips.
  m21: 5.6, m22: 5.6, m23: 5.6, m24: 5.6, m25: 5.6, m26: 5.6,
  m31: 5.8, m32: 5.8, m33: 5.8, m34: 5.8, m35: 5.8, m36: 5.8,
  m41: 5.6, m42: 5.6, m43: 5.6, m44: 5.6, m45: 5.6, m46: 5.6, m47: 5.6, m48: 5.6,
};

export function listenSeconds(clip: Pick<Clip, "id" | "start" | "end">) {
  return minimum[clip.id] ?? (clip.end - clip.start);
}
