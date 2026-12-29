import { readFileSync, writeFileSync } from "node:fs";
import { courses, courseLessons, lessons } from "../src/features/theory/lessons";
import { curriculumCoverage, curriculumSource } from "../src/features/theory/curriculum";
import { learningSubjects, learningTopics } from "../src/features/theory/learning/catalogue";
import { questions } from "../src/features/questionBank/questions";

const levelCount = (level: string) => lessons.filter(item => (item.level ?? "Elev") === level).length;
const linkedIds = new Set(lessons.flatMap(item => [...item.questionIds]));
const sourceUrls = new Set(lessons.flatMap(item => item.sources.map(source => source.url)));
const report = [
  "# FlashMedic · curriculumdækning", "",
  "LUP-kilden kontrolleret " + curriculumSource.checked + ". Grundlag: " + curriculumSource.title + ", " + curriculumSource.version + ". Rapporten genereres fra det aktuelle indhold; kildens kontroldato er ikke rapportens opdateringsdato. Sidetal er PDF-sidetal i brugerens undervisningsplan.", "",
  "## Status og betydning", "",
  "Denne oversigt dokumenterer tematisk indhold i appen. Den er ikke en godkendelse af, at alle LUP-fagmål er opfyldt, eller at eleven har opnået en praktisk kompetence. Kilder er fagligt kontrolleret under udviklingen; uafhængig klinisk og didaktisk gennemgang udestår.", "",
  "- [x] " + courses.length + " fagområder med " + lessons.length + " lektioner: " + levelCount("Elev") + " Elev, " + levelCount("Behandler") + " Behandler og " + levelCount("Paramediciner") + " Paramediciner.",
  "- [x] Læringsmål, korte afsnit, præhospital sammenhæng, mundtlig genkaldelse og målrettede spørgsmål i hver lektion.",
  "- [x] " + linkedIds.size + " forskellige QBank-spørgsmål knyttet til lektionerne; banken indeholder i alt " + questions.length + " spørgsmål.",
  "- [x] " + sourceUrls.size + " forskellige kildelinks med synlig afgrænsning mellem almen faglig viden og danske/lokale regler.",
  "- [x] " + new Set(lessons.flatMap(item => item.model ? [item.model] : [])).size + " interaktive modeller og " + lessons.filter(item => item.hotspot).length + " skematiske lokalisationsøvelser (anatomi, mikrobiologi og EKG) genbruger fælles komponenter.",
  "- [x] Eksisterende spørgsmål/ID'er, scoredannelse og læsestatusnøgler bevares. Læsestatus er lokal pr. ejer og adskilt fra kompetence- og quizresultater.",
  "- [ ] Uafhængig klinisk/didaktisk gennemgang og navngiven godkendelse af hver indholdsfamilie.",
  "- [ ] Særskilt juridisk gennemgang af lovstoffet og lokal kontrol af instrukser, kompetencefordeling, visitation og lægemiddelvalg.",
  "- [ ] Praktiske færdigheder, kørekort, certifikater og uddannelsens prøver gennemføres og vurderes uden for FlashMedic.", "",
  "## Guidede forløb i denne version", "",
  `${learningSubjects.length} fag, ${learningTopics.length} emner og ${learningTopics.reduce((sum, topic) => sum + topic.steps.length, 0)} læringstrin indgår i dette katalog. Faglig teori er udgivet. Nye tilføjelser afventer godkendelse i det beskyttede preview.`, "",
  "Se [gennemgangen af de enkelte U/NORD-mål](LUP_OBJECTIVES.md) for hovedforløb, GF2, merit og de opgaver, der fortsat kræver undervisning eller praktisk træning.", "",
  "De nye Elev-emner omfatter blandt andet meningitis, hæmatologi, binyrekrise, respirationssvigt, nyresygdom og farmakologi. Eleven kan øve prioritering af flere patienter og sammenholde monitorværdier med ændringer hos patienten. [Fremgang i guidede forløb](THEORY_PROGRESS_SYNC.md) har sin egen synkronisering i det beskyttede preview. Adgang til serveren kræver særskilt udrulning af regler.", "",
  "Den præcise emnedækning, spørgsmål, kilder og resterende integrationshuller findes i [THEORY_COURSE_COVERAGE.md](THEORY_COURSE_COVERAGE.md). Tallene nedenfor beskriver det bevarede lektionsbibliotek, ikke en ny færdighedsgodkendelse.", "",
  "## Fagområder i teoribiblioteket", "",
  "| Fag | LUP-sider | Elev / Behandler / Paramediciner | Lektioner og øvelser |",
  "| --- | --- | --- | --- |",
  ...courses.map(course => {
    const items = courseLessons(course.id);
    const levels = ["Elev", "Behandler", "Paramediciner"].map(level => items.filter(item => (item.level ?? "Elev") === level).length).join(" / ");
    const activities = [items.length + " lektioner", new Set(items.flatMap(item => [...item.questionIds])).size + " spørgsmål", items.some(item => item.model) ? "model" : "", items.some(item => item.hotspot) ? "visuel øvelse" : ""].filter(Boolean).join(" · ");
    return "| " + course.title + " | " + course.pages.join(", ") + " | " + levels + " | " + activities + " |";
  }), "",
  "## Gennemgang af LUP-fagene", "",
  "Følgende hovedområder er gennemgået i rækkefølge. Status er *teoretisk støtte findes*; afgrænsningen angiver, hvad tabellen ikke kan dokumentere som færdigt.", "",
  "| LUP-område | Sider | Teoretisk støtte i FlashMedic | Afgrænsning / videre arbejde |",
  "| --- | --- | --- | --- |",
  ...curriculumCoverage.map(area => "| " + area.title + " | " + area.pages.join(", ") + " | " + area.courses.map(id => courses.find(course => course.id === id)?.title ?? "MANGLER: " + id).join("; ") + " | " + area.boundary + " |"), "",
  "## Kilder og faglig reviewlog", "",
  "- [Kredsløb, respiration og modeller](theory-sources-core.md)",
  "- [Grundprincipper og organsystemer](theory-sources-foundations.md)",
  "- [Akut vurdering, sygdomme og farmakologi](theory-sources-clinical.md)",
  "- [Patientgrupper og professionelt arbejde](theory-sources-professional.md)", "",
  "Hver lektion har egne kilder, niveau og eventuelle reviewpunkter. Ingen kildekontrol er registreret som uafhængig klinisk godkendelse. Ved senere review bør reviewer, dato, berørte lektions-ID'er og ændrede beslutninger registreres i de tilsvarende kildenotater.", "",
  "## Vedligeholdelse", "",
  "Indhold og relationer valideres af `scripts/validateTheory.ts`. Opdatér denne oversigt med `npx tsx scripts/reportTheoryCoverage.ts`; `--check` kontrollerer, at dokumentet stadig svarer til indholdet. Regionalt materiale må ikke tilføjes uden navngiven region, versionsdato og en verificerbar instruks. En færdig læsestatus må aldrig bruges som dokumentation for klinisk kompetence.", "",
].join("\n");
const path = "docs/CURRICULUM_COVERAGE.md";
if (process.argv.includes("--check")) {
  if (readFileSync(path, "utf8") !== report) throw new Error("Curriculum checklist is stale; run scripts/reportTheoryCoverage.ts");
  console.log("Curriculum checklist matches", courses.length, "courses and", curriculumCoverage.length, "LUP areas.");
} else { writeFileSync(path, report); console.log("Updated", path); }
