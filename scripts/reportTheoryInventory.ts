import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { learningPath, learningSubjects, learningTopics } from "../src/features/theory/learning/catalogue";
import { categoriesFor, groupFor } from "../src/features/theory/learning/classification";
import { mechanisms } from "../src/features/theory/learning/mechanismModels";
import { visualTasks } from "../src/features/theory/learning/visualPractice";
import { assessmentScene, scenes } from "../src/features/theory/learning/visuals/catalogue";
import { pendingTheory, registered } from "./manuscripts/catalogue";

const load = createRequire(resolve("package.json"));
for (const ext of [".png", ".jpg", ".jpeg", ".webp"]) load.extensions[ext] = (m, f) => { m.exports = f; };
const { illustrations } = load("./src/features/theory/learning/illustrations.ts") as typeof import("../src/features/theory/learning/illustrations");
const { plates } = load("./src/features/theory/learning/visuals/plates.ts") as typeof import("../src/features/theory/learning/visuals/plates");
type Audio = { durationSeconds: number; stepIds: string[]; questionIds: string[]; captionCount: number; pointCount: number };
const audio: Record<string, Audio> = JSON.parse(readFileSync("docs/theory-audio-audit.json", "utf8"));
const goals = readFileSync("docs/LUP_OBJECTIVES.md", "utf8").split("\n")
  .filter(line => /^\| [A-Z]+\d*\.\d+ \|/.test(line))
  .map(line => line.split("|").map(cell => cell.trim()));
const fields = [
  "Fag-id", "Fag", "Fagområde", "Emne-id", "Emne", "Rute", "Status", "Niveau", "Læringsmål", "Kategorier", "Lægemiddelgruppe",
  "LUP-sider (fag)", "LUP-mål (direkte henvisninger)", "Trin", "Diagrammer", "Billed-id'er", "Opgaver", "Opgave-id og format",
  "Faglige kilder", "Registreret lyd", "Kontrol af udgivne filer", "Sekunder", "Trin med lyd", "Opgaveklip", "Synkrone punkter", "Tekstsignaler", "Opfølgning",
];
const csv = (values: (string | number)[]) => values.map(value => '"' + String(value).replace(/"/g, '""').replace(/[\r\n]+/g, " ") + '"').join(",");
const ids = new Set<string>(), images = new Set<string>(), files = new Set<string>(), questions = new Set<string>();
const rows = learningSubjects.flatMap(subject => subject.topics.map(topic => {
  assert.ok(!ids.has(topic.id), topic.id);
  ids.add(topic.id);
  const items = [...topic.steps.flatMap(step => step.check ? [step.check] : []), ...topic.assessment];
  const art = new Set<string>();
  const add = (id?: string) => {
    if (!id) return;
    const plate = plates[id];
    assert.ok(plate?.attribution.sourceUrl && plate.attribution.licenseUrl, id);
    art.add(id);
    images.add(id);
    files.add(String(plate.image));
  };
  for (const step of topic.steps) {
    add(step.illustration?.id);
    const scene = scenes[step.id];
    if (scene?.art.startsWith("@")) add(scene.art.slice(1));
    if (step.diagram?.mechanism) for (const frame of mechanisms[step.diagram.mechanism].frames)
      if (frame.visual.kind === "art") add(frame.visual.id);
  }
  for (const question of items) {
    assert.ok(!questions.has(question.id), question.id);
    questions.add(question.id);
    if (question.kind === "anatomy") add(question.illustration);
    const scene = assessmentScene(question.id);
    if (scene?.art.startsWith("@")) add(scene.art.slice(1));
  }
  for (const task of visualTasks(topic.id, illustrations, () => .5)) add(task.image.id);
  const evidence = goals.filter(row => row[5].includes("`" + topic.id + "`")).map(row => row[1] + " " + row[4]);
  const recorded = registered.has(topic.id), media = audio[topic.id];
  const pending = pendingTheory.some(m => m.id === topic.id);
  const missingSteps = topic.steps.filter(s => !s.check && !s.scenario && s.body.length && !media?.stepIds.includes(s.id));
  const followUp = [...topic.review.notes];
  if (!evidence.length) followUp.push("Kontrollér direkte målkobling. Fagets sidetal angiver kun tema.");
  if (!art.size) followUp.push("Undersøg behov for illustration.");
  if (media) {
    assert.ok(recorded && media.durationSeconds > 0, topic.id);
    for (const id of media.stepIds) assert.ok(topic.steps.some(s => s.id === id), id);
    for (const id of media.questionIds) assert.ok(items.some(q => q.id === id), id);
    if (missingSteps.length) followUp.push("Læs selv: " + missingSteps.map(s => s.id).join(", "));
  } else followUp.push(recorded ? "Kontrollér lydfil og tidskoder." : pending ? "Manuskript klar til gennemgang." : "Manuskript mangler.");
  return csv([
    subject.id, subject.title, subject.area, topic.id, topic.title, learningPath({ view: "topic", subject: subject.id, topic: topic.id }),
    topic.steps.length && topic.assessment.length ? "Guidet" : "Kladde", topic.level, topic.objective,
    categoriesFor(topic.id).map(c => c.label).join(" | "), groupFor(topic.id)?.label ?? "",
    subject.curriculum.pages.join(", "), evidence.join(" | "), topic.steps.length, topic.steps.filter(s => s.diagram).length, [...art].join(" | "),
    items.length, items.map(q => q.id + " (" + q.kind + ")").join(" | "), topic.sources.map(s => s.scope + " " + s.url).join(" | "),
    recorded ? "Ja" : "Nej", media ? missingSteps.length ? "Afkodet, delvis dækning" : "Afkodet" : recorded ? "Ikke afprøvet" : "Ingen fil",
    media?.durationSeconds ?? "", media?.stepIds.length ?? 0, media?.questionIds.length ?? 0, media?.pointCount ?? 0, media?.captionCount ?? 0,
    followUp.join(" "),
  ]);
}));
const result = [csv(fields), ...rows].join("\n") + "\n";
const file = "docs/theory-inventory.csv";
if (process.argv.includes("--check")) assert.ok(readFileSync(file, "utf8") === result, "Run npm run report:theory-inventory");
else writeFileSync(file, result);
console.log("Inventory", { subjects: learningSubjects.length, topics: ids.size, questions: questions.size, artReferences: images.size,
  distinctFiles: files.size, audio: learningTopics.filter(t => audio[t.id]).length, goals: goals.length });
