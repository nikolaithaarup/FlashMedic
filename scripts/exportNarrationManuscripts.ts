import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { manuscripts, pendingTheory, registered, modules, ekg, type Cue } from "./manuscripts/catalogue";

// Keep scripts outside Metro, public media, and the audio pipeline. Refuse an
// existing output directory so stale takes can never enter a new package.
const root = process.argv[2] ?? "artifacts/manuskripter";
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
  "- " + ekg.length + " EKG-gennemgange ligger separat som reserve, da deres lydoversigt hentes eksternt. Gennemgangene forklarer svarene og må kun spilles ved aktivt tilvalg.",
  "", "Materialet er til faglig og sproglig gennemgang før indtaling. Eksemplerne giver ingen ret til behandling. Følg lokale instrukser i praksis.",
];
const categories: Record<string, string> = { pharmacology: "Farmakologi", vgas: "VGAS og CRP", regning: "Lægemiddelregning", ekg: "EKG · separate gennemgange" };
const packageLessons = manuscripts.map(lesson => {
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
    write(path, cue.parts.map(p => p.text).join("\n\n"));
    return { ...cue, path };
  };
  const steps = lesson.steps.map(render);
  if (lesson.assessment.length) doc.push("", "## Selvstændige opgaveklip", "", "> Afspilles kun ved den tilhørende opgave.");
  const assessment = lesson.assessment.map(render);
  write(base + ".md", doc.join("\n"));
  return { ...lesson, steps, assessment };
});
for (const category of new Set(manuscripts.map(m => m.category))) {
  index.push("", "## " + (categories[category] ?? category), "");
  for (const lesson of manuscripts.filter(m => m.category === category))
    index.push("- [" + lesson.title + "](" + category + "/" + lesson.id + ".md)");
}
write("Laes-mig.md", index.join("\n"));
write("manifest.json", JSON.stringify({ version: 1, language: "da-DK", excludedRegisteredTheory: [...registered], lessons: packageLessons }, null, 2));
console.log("Exported", packageLessons.length, "Danish scripts to", root);
