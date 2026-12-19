import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { courses } from "../src/features/guidedModules/navigation";
import { moduleScenes } from "../src/features/guidedModules/moduleScenes";
import { learningSubjects, learningTopics } from "../src/features/theory/learning/catalogue";
import { imageBox, imageFrame, placePins, markerSize, wholeImage } from "../src/features/theory/learning/imageViewport";
import { hasVisualPractice } from "../src/features/theory/learning/visualPractice";
import { bodyScenes } from "../src/features/theory/learning/visuals/body";
import { clinicalScenes } from "../src/features/theory/learning/visuals/clinical";
import { contextScenes } from "../src/features/theory/learning/visuals/context";
import { assessmentScene, needsDrawing, scenes } from "../src/features/theory/learning/visuals/catalogue";
import type { Scene } from "../src/features/theory/learning/visuals/types";
import type { LearningTopic } from "../src/features/theory/learning/types";

const load = createRequire(resolve("package.json"));
for (const ext of [".png", ".jpg", ".jpeg", ".webp"]) load.extensions[ext] = (m, f) => { m.exports = f; };
const { plates, sceneRegions, scenePlate, supplementalArt } =
  load("./src/features/theory/learning/visuals/plates.ts") as typeof import("../src/features/theory/learning/visuals/plates");
const dimensions = load("image-size").imageSize as (data: Buffer) => { width: number; height: number };
const assets = resolve("assets/images/theory-medical");
const files = new Set<string>();
const used = new Set<string>();
const issues: string[] = [];
for (const [id, plate] of Object.entries({ ...supplementalArt, "blood-smear": plates["blood-smear"] })) {
  assert.ok(plate && typeof plate.image === "string", id);
  const file = String(plate.image);
  files.add(file);
  const size = dimensions(readFileSync(file));
  assert.deepEqual([size.width, size.height], [plate.width, plate.height], id);
  const credit = plate.attribution;
  assert.ok(credit.creator && credit.title && credit.changes && credit.license, id);
  assert.match(credit.sourceUrl, /^https:\/\//, id);
  assert.match(credit.licenseUrl, /^https:\/\//, id);
  assert.doesNotMatch(credit.license, /NC|ND/, id);
}
for (const name of readdirSync(assets, { recursive: true, encoding: "utf8" })) {
  if (/\.(png|jpe?g|webp)$/i.test(name)) assert.ok(files.has(resolve(assets, name)), name + " lacks a source record");
}

const plots = ["chart-columns", "chart-bars", "chart-zones", "chart-interval", "chart-spread", "chart-sample", "chart-nnt"];
function inspect(scene: Scene, question: boolean, id: string) {
  assert.ok(scene.title.trim(), id);
  if (!scene.art.startsWith("@")) {
    if (!(scene.art === "data" || plots.includes(scene.art)) || !scene.readings?.length) issues.push(id + " missing visual " + scene.art);
    return;
  }
  const source = scenePlate(scene);
  if (!source) { issues.push(id + " unknown plate " + scene.art); return; }
  if (question && "assessmentUse" in source && source.assessmentUse === "exploration-only") issues.push(id + " labelled plate " + scene.art);
  used.add(scene.art.slice(1));
  const points = sceneRegions(scene);
  if (points.length !== (scene.pins?.length ?? scene.focus?.length ?? 0)) issues.push(id + " invalid focus");
  for (const { label, x, y } of points) assert.ok(label.trim() && x >= 0 && x <= 100 && y >= 0 && y <= 100, id);
  if (!points.length) return;
  for (const width of [216, 250, 266, 300, 360, 520, 800]) {
    const box = imageBox(source, width, width < 360 ? 108 : 215);
    const pins = placePins(box, imageFrame(box, wholeImage), points);
    if (pins.length !== points.length) issues.push(id + " lost marker at " + width);
    for (const { index, button } of pins) {
      for (const other of pins) {
        if (Math.hypot(button.x - other.anchor.x, button.y - other.anchor.y) < 20) issues.push(id + " covers target at " + width);
        if (index !== other.index) assert.ok(
          Math.max(Math.abs(button.x - other.button.x), Math.abs(button.y - other.button.y)) >= markerSize,
          id + " has overlapping buttons at " + width);
      }
    }
  }
}
const steps = learningTopics.flatMap(t => t.steps);
assert.equal(Object.keys(scenes).length, [bodyScenes, clinicalScenes, contextScenes].reduce((n, d) => n + Object.keys(d).length, 0));
for (const id of Object.keys(scenes)) assert.ok(steps.some(s => s.id === id), id);
for (const step of steps) {
  const scene = scenes[step.id];
  if (needsDrawing(step)) assert.ok(scene, "Missing figure on " + step.id);
  if (step.illustration) assert.ok(!scene, "Do not replace an original illustration " + step.id);
  if (scene) inspect(scene, !!step.check, step.id);
}
for (const topic of learningTopics) {
  for (const q of topic.assessment) {
    const scene = assessmentScene(q.id);
    if (scene) inspect(scene, true, q.id);
  }
}
const modules = Object.values(courses).flat();
const supplement = modules.flatMap(m => m.steps).filter(s => !s.gas && !s.drug && s.check?.kind !== "syringe");
assert.deepEqual(new Set(supplement.map(s => s.id)), new Set(Object.keys(moduleScenes)));
for (const s of supplement) {
  const scene = moduleScenes[s.id];
  inspect(scene, true, s.id);
  for (const pair of scene.readings ?? []) for (const n of pair.join(" ").match(/\d+(?:,\d+)?/g) ?? []) {
    assert.ok([s.check?.prompt, ...s.body].join(" ").includes(n), s.id + " has an unstated quantity " + n);
  }
}
for (const id of Object.keys(supplementalArt)) if (!used.has(id)) issues.push("Unused art " + id);
assert.equal(issues.length, 0, [...new Set(issues)].join("\n"));

function row(title: string, topics: readonly LearningTopic[]) {
  const lesson = topics.flatMap(t => t.steps);
  const original = lesson.filter(s => s.illustration);
  const extra = lesson.flatMap(s => scenes[s.id] ?? []);
  const art = extra.filter(s => s.art.startsWith("@"));
  const tests = topics.flatMap(t => t.assessment);
  return "| " + [title, topics.length, lesson.length, original.length, art.length, extra.length - art.length,
    tests.filter(q => q.kind === "anatomy" || assessmentScene(q.id)).length + " / " + tests.length,
    topics.filter(t => hasVisualPractice(t.id)).length].join(" | ") + " |";
}
const report = [
  "# Illustrationer i FlashMedic", "",
  "De oprindelige illustrationer vises også ved gentagelser. Eleven kan se et udsnit, åbne hele billedet og trykke på bogstaverne. En gylden markering med mørkt bogstav og lys kant følger oplæsningen. Tryk på bogstavet for at undersøge en detalje.", "",
  "| Fag | Emner | Trin | Oprindelige billedtrin | Flere billedtrin | Målinger og diagrammer tilføjet | Prøvespørgsmål med figur / alle | Emner med billedøvelser |",
  "| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |",
  ...learningSubjects.map(s => row(s.title, s.topics)), row("**I alt**", learningTopics), "",
  "Optællingen viser trin i Faglig teori. Et billede kan indgå i flere trin. Opgaver med egne målinger, kurver og beregninger bruger også visninger af de konkrete tal. Derudover har VGAS og lægemiddelregning " + supplement.length + " supplerende opgavevisninger.", "",
  "## Kilder", "",
  "Billedregistret nedenfor dækker de nye billeder. De tidligere kilder og licenser følger fortsat hvert originalbillede i illustrationskataloget. Kildeoplysningerne kan åbnes i afspilleren. [Billedøvelser](visual-practice.md) bruger de samme koordinater som undervisningen.", "",
  "| Id | Original og ophav | Licens | Bearbejdning |", "| --- | --- | --- | --- |",
  ...Object.entries({ ...supplementalArt, "blood-smear": plates["blood-smear"] }).sort(([a],[b]) => a.localeCompare(b, "en")).map(([id, plate]) => {
    const a = plate!.attribution;
    const escape = (s: string) => s.replace(/\|/g, "·");
    return "| " + id + " | [" + escape(a.title) + "](<" + a.sourceUrl + ">) · " + escape(a.creator) + " | [" + a.license + "](" + a.licenseUrl + ") | " + escape(a.changes) + " |";
  }), "",
  "En underviser bør kontrollere markeringer, timings og de kliniske situationer før udgivelse. De automatiske kontroller supplerer den faglige vurdering.", "",
].join("\n");
const reportFile = "docs/theory-visual-audit.md";
if (process.argv.includes("--write")) writeFileSync(reportFile, report);
else assert.ok(readFileSync(reportFile, "utf8") === report, "Update the theory visual audit with --write");
console.log(row("Theory", learningTopics), files.size, "licensed supplementary files verified.");
