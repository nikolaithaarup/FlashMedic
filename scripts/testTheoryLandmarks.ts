import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import type { MedicalIllustration } from "../src/features/theory/learning/illustrations";
import type { IllustrationId } from "../src/features/theory/learning/types";
import { mechanisms, mechanismView, type MechanismFrame } from "../src/features/theory/learning/mechanismModels";
import { CONDUCTION_TARGETS, conductionScene } from "../src/features/theory/narration/conductionDiagramModel";

const load = createRequire(resolve("package.json"));
const { ".png": png, ".jpg": jpg } = load.extensions;
let art: Record<IllustrationId, MedicalIllustration>;
try {
  load.extensions[".png"] = load.extensions[".jpg"] = (module, filename) => { module.exports = filename; };
  art = load("./src/features/theory/learning/illustrations.ts").illustrations;
} finally {
  if (png) load.extensions[".png"] = png;
  else delete load.extensions[".png"];
  if (jpg) load.extensions[".jpg"] = jpg;
  else delete load.extensions[".jpg"];
}

// Small windows around visually checked points in the *source raster*, independent
// of the percentage registry. Recheck on the original plate if the art changes.
const landmarks = [
  ["heart-internal", "tricuspid", 110, 291, 114, 296],
  ["heart-internal", "mitral", 261, 265, 266, 270],
  ["heart-internal", "lv", 276, 373, 283, 381],
  ["heart-internal", "pulmonary-veins", 330, 195, 336, 201],
  ["heart-conduction", "his", 146, 260, 152, 264],
  ["heart-conduction", "purkinje", 296, 397, 301, 401],
  ["resp-airways", "epiglottis", 438, 420, 442, 426],
  ["resp-lungs", "main-bronchi", 240, 334, 248, 342],
  ["renal-kidney", "renal-vein", 246, 187, 256, 192],
  ["renal-nephron", "glomerulus", 143, 137, 153, 143],
  ["renal-nephron", "proximal", 195, 27, 204, 35],
  ["renal-nephron", "loop", 325, 617, 331, 624],
  ["skin-servier", "sweat-gland", 956, 855, 967, 866],
  ["skin-servier", "sweat-duct", 971, 488, 979, 495],
  ["obstetric-fetal-circulation", "umbilical-arteries", 386, 497, 392, 503],
  ["obstetric-fetal-circulation", "umbilical-vein", 432, 488, 440, 494],
] as const;
for (const [id, key, x0, y0, x1, y1] of landmarks) {
  const { regions, width, height } = art[id];
  const tip = regions.find(r => r.id === key);
  assert.ok(tip, key);
  const x = width * tip.x / 100, y = height * tip.y / 100;
  assert.ok(x >= x0 && x <= x1 && y >= y0 && y <= y1, key + " moved off its landmark");
}

for (const target of CONDUCTION_TARGETS) {
  const key = target.id === "sinus" ? "sa" : target.id;
  const tip = art["heart-conduction"].regions.find(r => r.id === key);
  assert.ok(tip && target.x === tip.x && target.y === tip.y, key);
  assert.ok(conductionScene(target.id).focus.some(f => f.x === tip.x && f.y === tip.y), key);
}
const electrical = conductionScene("purkinje", true);
const mechanical = conductionScene("contraction");
assert.equal(electrical.plate, "heart-conduction");
assert.equal(mechanical.plate, "heart-internal");
assert.notDeepEqual(electrical.focus, conductionScene("purkinje").focus);
assert.notDeepEqual(electrical.focus, mechanical.focus);

// NKCC2 is on the thick ascending limb. Check the yellow tubular segment
// above the bend and keep the descending limb left of the ring (PMID 26183401).
const loop = mechanisms.loop.frames[0].visual;
assert.equal(loop.id, "renal-nephron");
const nephron = art[loop.id];
const cx = nephron.width * loop.focus.x / 100, cy = nephron.height * loop.focus.y / 100;
assert.ok(cx >= 343 && cx <= 352 && cy >= 250 && cy <= 330);
assert.ok(cx - nephron.width * loop.focus.radius / 100 > 319);

const frames: MechanismFrame[] = Object.values(mechanisms).flatMap(m => [...m.frames]);
let layouts = 0;
for (const { visual } of frames) {
  if (visual.kind !== "art") continue;
  const plate = art[visual.id];
  if (visual.id === "pharm-clot-sem") {
    assert.ok(visual.focus);
    const x = plate.width * visual.focus.x / 100, y = plate.height * visual.focus.y / 100;
    assert.ok(x >= 352 && x <= 362 && y >= 300 && y <= 308, "Expected threads between red cells");
  }
  for (const [width, height] of [[250, 128], [320, 138], [450, 260], [640, 500]]) {
    for (const full of [false, true]) {
      const { x, y, diameter } = mechanismView(plate, width, height, visual.focus, full);
      assert.ok(x.viewport <= width && y.viewport <= height, visual.id);
      for (const axis of [x, y]) {
        if (full) assert.ok(axis.size <= axis.viewport + 1e-6, visual.id);
        if (visual.focus) assert.ok(axis.ringStart >= 5 &&
          axis.ringStart + diameter <= axis.viewport - 5, "Clipped ring on " + visual.id);
      }
      layouts++;
    }
  }
}
console.log(landmarks.length + " landmarks, conduction scenes and " + layouts + " mechanism layouts passed.");
