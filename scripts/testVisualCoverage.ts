import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { courses } from "../src/features/guidedModules/navigation";
import { moduleScenes } from "../src/features/guidedModules/moduleScenes";
import { learningSubjects, learningTopics } from "../src/features/theory/learning/catalogue";
import { placePins, markerSize, type Point } from "../src/features/theory/learning/imageViewport";
import { hasVisualPractice } from "../src/features/theory/learning/visualPractice";
import { bodyScenes } from "../src/features/theory/learning/visuals/body";
import { clinicalScenes } from "../src/features/theory/learning/visuals/clinical";
import { contextScenes } from "../src/features/theory/learning/visuals/context";
import { assessmentScene, needsDrawing, scenes } from "../src/features/theory/learning/visuals/catalogue";
import type { Scene } from "../src/features/theory/learning/visuals/types";
import type { LearningStep, LearningTopic } from "../src/features/theory/learning/types";

const load = createRequire(resolve("package.json"));
const { ".png": png, ".jpg": jpg } = load.extensions;
const folder = "./src/features/theory/learning/";
type Tile = { image: string; row: number; column: number };
let images: Record<string, Tile>, library: Record<string, { assessmentUse?: string }>;
try {
  load.extensions[".png"] = load.extensions[".jpg"] = (m, f) => { m.exports = f; };
  images = load(folder + "visuals/images.ts").sceneImages;
  library = load(folder + "illustrations.ts").illustrations;
} finally {
  if (png) load.extensions[".png"] = png; else delete load.extensions[".png"];
  if (jpg) load.extensions[".jpg"] = jpg; else delete load.extensions[".jpg"];
}

const drawings: Record<string, string> = {};
for (const name of ["assessment", "body", "clinical", "context", "module"]) {
  const family = load("./scripts/theory-art/" + name + ".mjs")[name + "Art"];
  for (const [id, markup] of Object.entries<string>(family)) {
    assert.ok(!drawings[id] && id.startsWith(name + "-"), id);
    assert.doesNotMatch(markup, /NaN|undefined|<text|<image|href=/);
    drawings[id] = markup;
  }
}
const proof: Record<string, { sha256: string; tiles: Record<string, string> }> = load("./scripts/theory-art/integrity.json");
const hash = (data: string | Buffer) => createHash("sha256").update(data).digest("hex");
const dir = "assets/images/theory-scenes/";
assert.deepEqual(readdirSync(dir).sort(), Object.keys(proof).map(file => file.slice(dir.length)).sort());
const seen = new Set<string>();
let size = 0;
for (const [file, info] of Object.entries(proof)) {
  const bytes = readFileSync(file);
  size += bytes.length;
  assert.equal(hash(bytes), info.sha256, file);
  assert.equal(bytes.readUInt32BE(16), 2520);
  assert.equal(bytes.readUInt32BE(20), 840);
  Object.entries(info.tiles).forEach(([id, digest], i) => {
    assert.ok(!seen.has(id) && i < 6, id);
    seen.add(id);
    assert.equal(hash(drawings[id]), digest, "Render again after editing " + id);
    assert.deepEqual(images[id], { image: resolve(file), column: i % 3, row: Math.floor(i / 3) });
  });
}
assert.deepEqual(new Set(Object.keys(drawings)), seen);
assert.deepEqual(new Set(Object.keys(images)), seen);

const used = new Set<string>();
function inspect(scene: Scene, question: boolean, id: string) {
  assert.ok(scene.title.trim(), id);
  if (scene.art.startsWith("@")) {
    const source = library[scene.art.slice(1)];
    assert.ok(source && !scene.pins, id);
    if (question) assert.notEqual(source.assessmentUse, "exploration-only", id);
  } else {
    assert.ok(images[scene.art], id + " has missing image " + scene.art);
    used.add(scene.art);
  }
  for (const [label, x, y] of scene.pins ?? []) {
    assert.ok(label.trim() && x >= 18 && x <= 342 && y >= 17 && y <= 163, id + " has a clipped pin");
  }
  if (!scene.pins?.length) return;
  for (const width of [216, 250, 266, 300, 360, 520, 800]) {
    const height = width / 2;
    const points: Point[] = scene.pins.map(([, x, y]) => ({ x: x / 3.6, y: y / 1.8 }));
    const pins = placePins({ width, height, imageWidth: width }, { width, height, top: 0, left: 0 }, points);
    assert.equal(pins.length, points.length, id + " is missing a marker");
    for (const { index, button } of pins) {
      for (const other of pins) {
        assert.ok(Math.hypot(button.x - other.anchor.x, button.y - other.anchor.y) >= 20, id + " covers another target");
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
  if (scene) inspect(scene, !!step.check, step.id);
}
for (const topic of learningTopics) {
  const inTest = new Set<string>();
  for (const q of topic.assessment) {
    const scene = assessmentScene(q.id);
    if (!scene) continue;
    inspect(scene, true, q.id);
    assert.ok(!inTest.has(scene.art), "Repeated test image " + q.id);
    inTest.add(scene.art);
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
assert.deepEqual(used, seen, "Unused artwork");

const priorGap = (s: LearningStep) => !s.illustration && !s.diagram && !s.trace && !s.scenario && !s.model;
function row(title: string, topics: readonly LearningTopic[]) {
  const lesson = topics.flatMap(t => t.steps);
  const old = lesson.filter(s => s.illustration);
  const plateIds = new Set(old.map(s => s.illustration!.id));
  const tests = topics.flatMap(t => t.assessment);
  return "| " + [title, topics.length, lesson.length, old.length + " / " + plateIds.size, lesson.filter(priorGap).length,
    lesson.filter(s => s.diagram && !s.diagram.mechanism).length,
    lesson.filter(s => scenes[s.id]).length, old.filter(s => scenes[s.id]).length,
    tests.filter(q => q.kind === "anatomy" || assessmentScene(q.id)).length + " / " + tests.length,
    topics.filter(t => hasVisualPractice(t.id)).length].join(" | ") + " |";
}
const frequent = new Map<string, number>();
for (const { illustration: plate } of steps) if (plate) frequent.set(plate.id, (frequent.get(plate.id) ?? 0) + 1);
const top = [...frequent.entries()].sort((a,b) => b[1] - a[1]).slice(0,6).map(([id,n]) => id + " (" + n + ")").join(", ");
const checks = steps.filter(s => s.check);
const empty = steps.filter(s => priorGap(s) && !s.check);
const diagrams = steps.filter(s => s.diagram && !s.diagram.mechanism);
const report = [
  "# Illustrationer i FlashMedic", "",
  "Optællingen følger de trin og spørgsmål, eleven ser i Faglig teori. Derudover er de to særskilte forløb i VGAS & CRP og lægemiddelregning med i kontrollen nedenfor.", "",
  "## Før og efter", "",
  "Tidligere havde " + empty.length + " trin kun tekst. Yderligere " + checks.length + " trin bestod af et spørgsmål uden en særskilt figur. Tre af spørgsmålene havde allerede en interaktiv anatomitegning. Alle disse trin har nu en tegning eller en interaktiv figur.", "",
  "De hyppigste originaler var " + top + ". På gentagne opslag kan et udsnit vise den aktuelle struktur. Ved udvalgte gentagelser kan eleven skifte mellem skitsen og originalen. Tidskoder peger fortsat på originalens koordinater.", "",
  "De " + diagrams.length + " oversigter over forløb og sammenligninger har fået tydeligere trin, som kan fremhæves. " + diagrams.filter(s => scenes[s.id]).length + " af dem har også fået tegninger. De øvrige er stadig primært tekst med visuel struktur. Modeller, cases og kurver tælles ikke som nye tegninger.", "",
  "| Fag | Emner | Trin | Oprindelige billeder / unikke | Uden særskilt figur før | Tekstoversigter før | Trin med tilføjet figur | Heraf alternative visninger | Prøvespørgsmål med figur / alle | Emner med billedøvelser |",
  "| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |",
  ...learningSubjects.map(s => row(s.title, s.topics)), row("**I alt**", learningTopics), "",
  "En figur kan bruges flere steder. Kolonnen med tilføjede figurer tæller trin. Korte spørgsmål undervejs indgår i antallet af trin. Sidste spørgsmålskolonne tæller kun emnetesten. Der er bevidst ingen billeder til en del af prøveopgaverne, fx når et billede ville afsløre et svar.", "",
  "## De to særskilte forløb", "",
  "De " + modules.length + " lektioner rummer " + modules.flatMap(m => m.steps).length + " trin. De eksisterende øvelsesudskrifter, etiketter, regneeksempler og sprøjter er bevaret. Der er tilføjet " + supplement.length + " illustrationer til spørgsmål med faste eksempler. Variable træningsrunder får ikke disse faste værdier.", "",
  "## Betjening og kontrol", "",
  "- Tryk på et bogstav eller et navn for at se detaljen. I den store visning kan man zoome, flytte udsnittet og vende tilbage til hele figuren. Nye skitser bruger tal og tydelige streger. Navne og uddybninger kan læses uden for billedet.",
  "- I spørgsmål skjules facitmarkeringer, indtil eleven har svaret. [Billedøvelser](visual-practice.md) er frivillige og uden point. De ændrer hverken fremskridt eller prøveresultater.",
  "- Få en underviser til at gennemgå de skematiske forhold, træffelterne og de kliniske situationer før udgivelse. Kurver og kropsdele er forenklede. Kontrollér også oplæsningens faktiske timing og skærmlæser på en fysisk telefon.", "",
  "## Kilder og vedligeholdelse", "",
  "De " + seen.size + " nye skitser er tegnet til FlashMedic ud fra lektionernes eksisterende indhold og kilder. Der er ikke hentet nye eksterne billeder. De oprindelige illustrationer beholder kilde, ophav, licens og bearbejdning i billedkataloget. Udsnit og markeringer lægges oven på originalen i afspilleren.", "",
  "Kildetegningerne ligger i scripts/theory-art. Kør `node scripts/theory-art/render.mjs` fra projektroden med sharp 0.35.6 ved ændringer. Det danner " + Object.keys(proof).length + " lokale billedark på i alt " + (size / 1e6).toFixed(2).replace(".", ",") + " MB, en statisk Metro-oversigt og kontrolsummer. Der kræves ingen billedtjeneste eller netforbindelse ved visning af hentede figurer.", "",
  "Kør `npx tsx scripts/testVisualCoverage.ts --write` for at opdatere rapporten og `npm run test:theory-visuals` for at kontrollere referencer, markeringer og indhold. Efter webeksport kan `node scripts/testTheoryFiguresBrowser.mjs http://127.0.0.1:4145` afprøve en lokal server med Playwright.", ""
].join("\n");
const reportFile = "docs/theory-visual-audit.md";
if (process.argv.includes("--write")) writeFileSync(reportFile, report);
else assert.ok(readFileSync(reportFile, "utf8") === report, "Update the theory visual audit with --write");
console.log(row("Theory", learningTopics), seen.size, "original drawings validated.");
