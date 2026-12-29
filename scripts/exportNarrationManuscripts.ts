import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { characters, clipText, queueReport, recordingQueue, segmentId } from "./manuscripts/queue";
import { pendingTheory, registered, modules, ekg, type Cue } from "./manuscripts/catalogue";

// Keep scripts outside Metro, public media, and the audio pipeline. Refuse an
// existing output directory so stale takes can never enter a new package.
const queueOnly = process.argv.includes("--queue");
const selected = queueOnly ? recordingQueue : [...recordingQueue, ...ekg];
const root = process.argv.slice(2).find(arg => arg !== "--queue") ?? "artifacts/manuskripter";
mkdirSync(join(root, ".."), { recursive: true });
mkdirSync(root);
const write = (name: string, value: string) => writeFileSync(join(root, name), value.trim() + "\n", { flag: "wx" });
const index = [
  "# FlashMedic · Danske indtalingsmanuskripter", "",
  "Hver lektion har en læseudgave med billedskift og stop. I undermappen med samme navn ligger ren taletekst, ét klip per trin eller opgave.",
  "Brug kun tekstfilerne til indtaling. Hold en kort pause inden første ord. Lad eleven svare og gå videre manuelt efter hver opgave. Optag prøveoplæg separat.",
  "Filen manifest.json forbinder klip, trin, markeringer og stop. Tider skal måles på de færdige optagelser.",
  "", "## Dækning", "",
  "- " + registered.size + " eksisterende teorilektioner er registreret til lyd i appen. De er udeladt fra denne optagelsesliste.",
  "- " + pendingTheory.length + " nye teorilektioner og " + modules.length + " lektioner i VGAS og CRP samt lægemiddelregning er med.",
  queueOnly ? "- EKG er udeladt af optagelseskøen." : "- " + ekg.length + " EKG-gennemgange ligger separat som reserve, da deres lydoversigt hentes eksternt. Gennemgangene forklarer svarene og må kun spilles ved aktivt tilvalg.",
  "", "Materialet er til faglig og sproglig gennemgang før indtaling. Eksemplerne giver ingen ret til behandling. Følg lokale instrukser i praksis.",
];
const categories: Record<string, string> = { pharmacology: "Farmakologi", vgas: "VGAS og CRP", regning: "Lægemiddelregning", ekg: "EKG · separate gennemgange" };
const packageLessons = selected.map(lesson => {
  const base = lesson.category + "/" + lesson.id;
  mkdirSync(join(root, base), { recursive: true });
  const doc = ["# " + lesson.title, "", "FlashMedic · " + (categories[lesson.category] ?? lesson.category)];
  let count = 0;
  const render = (cue: Cue) => {
    const take = String(++count).padStart(2, "0");
    const path = base + "/" + take + "-" + cue.stepId + ".txt";
    doc.push("", "## " + take + " · " + cue.title, "", "> " + cue.stepId + (cue.visual ? " · " + cue.visual : ""));
    for (const part of cue.parts) {
      if (part.regions.length) doc.push("", "> Markér " + part.regions.join(" · "));
      doc.push("", part.text);
    }
    if (cue.stop) doc.push("", cue.stop === "scenario" ? "> Stop. Eleven styrer resten af casen." : "> Stop. Afvent elevens svar og manuelle skift.");
    write(path, clipText(cue));
    const id = segmentId(lesson, cue);
    return { ...cue, path, segmentId: id, characters: characters(cue),
      parts: cue.parts.map((part, i) => ({ ...part, id: id + "/" + ((part.sourcePartIndex ?? i) + 1) })) };
  };
  const steps = lesson.steps.map(render);
  if (lesson.assessment.length) doc.push("", "## Selvstændige opgaveklip", "", "> Afspilles kun ved den tilhørende opgave.");
  const assessment = lesson.assessment.map(render);
  write(base + ".md", doc.join("\n"));
  return { ...lesson, steps, assessment };
});
for (const category of new Set(selected.map(m => m.category))) {
  index.push("", "## " + (categories[category] ?? category), "");
  for (const lesson of selected.filter(m => m.category === category))
    index.push("- [" + lesson.title + "](" + category + "/" + lesson.id + ".md)");
}
write("Laes-mig.md", index.join("\n"));
write("Indtalingskoe.md", queueReport());
write("manifest.json", JSON.stringify({ version: 1, language: "da-DK", excludedRegisteredTheory: [...registered], lessons: packageLessons }, null, 2));
console.log("Exported", packageLessons.length, "Danish scripts to", root);
