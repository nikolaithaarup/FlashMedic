import type { Mechanism } from "./mechanismModels";
import type { LearningTopic, Source } from "./types";
import type { Scene } from "./visuals/types";

const source = (key: string, title: string, url: string, scope: Source["scope"] = "clinical"): Source =>
  ({ id: "pharm-fluid-" + key, title, url, scope, checked: "2026-12-28" });

const S = {
  fluid: source("dasaim", "DASAIM · Perioperativ væskebehandling, afsnit om krystalloider. Her bruges kun sammensætning og fysiologi.", "https://dasaim.dk/guides/vejledning-til-perioperativ-vaeskebehandling/", "physiology"),
  ringer: source("ringer", "DLI Medicin · Ringer-acetat, indikation, kontraindikationer og bivirkninger", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/dli-medicin/?id=8677"),
  shock: source("shock", "Lægehåndbogen · Hypovolæmisk shock, blodtab og forsyning af vævene", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/akut-og-foerstehjaelp/tilstande-og-sygdomme/traumatologi/hypovolaemisk-shock/"),
  lung: source("lung", "Patienthåndbogen · Akut lungeødem, åndenød og gasudveksling", "https://www.sundhed.dk/borger/patienthaandbogen/hjerte-og-blodkar/sygdomme/oevrige-tilstande/lungeoedem-akut/"),
  abc: source("abc", "Resuscitation Council UK · ABCDE og revurdering af behandlingseffekt", "https://www.resus.org.uk/library/abcde-approach"),
  calculation: source("rate", "Gloucestershire Hospitals NHS · IV Drug Calculation, volumen, tid og infusionshastighed", "https://www.gloshospitals.nhs.uk/media/documents/IV_Drug_Calculation_Test_practice_papers.pdf", "methodology"),
};

export const infusionTopic: LearningTopic = {
  id: "pharm-crystalloids", title: "Væskebehandling med krystalloider",
  objective: "Skeln mellem isotonisk saltvand og Ringer-acetat. Forklar, hvor væsken bliver af, og reagér på ny åndenød under en infusion.",
  minutes: 7, level: "Behandler", legacyLessonIds: ["clinical-shock-mechanisms", "clinical-drug-safety"],
  prerequisites: ["pharm-safe-administration", "cardiology-shock"],
  steps: [
    {
      id: "pharm-fluid-bag", title: "Hvad er der i posen?",
      body: [
        "To poser kan se ens ud og indeholde forskellige salte. Isotonisk saltvand er natriumchlorid i vand. Ringer-acetat indeholder flere salte i en sammensætning, der minder mere om saltene i blodplasma. Begge er krystalloider.",
        "Væsken er et lægemiddel. Store mængder isotonisk saltvand kan øge blodets indhold af klorid og bidrage til metabolisk acidose. Læs etiketten, og afklar valg, mængde og hastighed efter lokal instruks.",
      ],
      terms: [
        { term: "NaCl", definition: "Natriumchlorid. Kontrollér også koncentrationen på posen." },
        { term: "Balanceret krystalloid", definition: "En væske, hvor sammensætningen af salte ligger tættere på blodplasmaets end i isotonisk saltvand. Ringer-acetat er et eksempel." },
      ],
      sourceIds: [S.fluid.id, S.ringer.id],
    },
    {
      id: "pharm-fluid-distribution", title: "Bliver det hele i blodbanen?",
      body: ["Ved hypovolæmi er der for lidt væske i kredsløbet. En infusion kan øge blodvolumen, men noget af væsken passerer ud mellem cellerne. Se på de små kar i huden."],
      diagram: { kind: "comparison", mechanism: "fluid-spaces", title: "To steder i huden", items: [
        { label: "I blodkarret", detail: "Infusionen øger først mængden af væske i blodbanen." },
        { label: "Mellem cellerne", detail: "En del passerer gennem karvæggen ud i vævet." },
      ] },
      terms: [{ term: "Interstitium", definition: "Rummet mellem cellerne i vævet uden for blodkarrene." }],
      sourceIds: [S.fluid.id, S.shock.id, S.ringer.id],
    },
    {
      id: "pharm-fluid-loss", title: "Hvad mangler der efter et blodtab?",
      body: [
        "En voksen har mistet blod ved en ulykke. Efter en infusion stiger blodtrykket. Er problemet løst?",
        "Med blodet mister patienten også røde blodlegemer, der transporterer ilt. Dem får patienten ikke tilbage med saltvand. Blødningen kan fortsætte, selv om trykket stiger. Prioritér blødningskontrol, og følg hud, kontakt, puls og blodtryk.",
      ],
      sourceIds: [S.shock.id, S.fluid.id, S.abc.id],
    },
    {
      id: "pharm-fluid-check", title: "Bedre blodtryk efter væske", body: [],
      sourceIds: [S.shock.id, S.fluid.id, S.abc.id],
      check: {
        id: "theory-pharm-fluid-response", kind: "choice",
        prompt: "Blodtrykket stiger efter saltvand, men patienten er stadig kold og omtåget. Hvad kan du slutte?",
        options: [
          { id: "stopped", text: "Trykstigningen viser, at blødningen er standset" },
          { id: "ongoing", text: "Der kan stadig være utilstrækkelig blodforsyning til vævene" },
          { id: "capacity", text: "Blodet kan igen bære lige så meget ilt som før skaden" },
        ],
        correct: "ongoing", explanation: "Blodtrykket kan stige, mens blodtabet fortsætter. Saltvand tilfører hverken røde blodlegemer eller hæmoglobin. Revurdér straks patienten.",
        concept: "Blodtryk og blodtab", revisitStepId: "pharm-fluid-loss", sourceIds: [S.shock.id, S.fluid.id, S.abc.id],
      },
    },
    {
      id: "pharm-fluid-reassess", title: "Ny åndenød under en infusion",
      body: [
        "En anden patient får svær åndenød under en infusion. For meget væske kan give lungestase og lungeødem. Væske i alveolerne gør det sværere at ilte blodet. Åndenøden kan også have andre årsager.",
        "Revurdér straks efter ABCDE, tilkald hjælp og afklar den videre behandling efter lokal instruks. Meld, hvilken væske der er løbet ind, hvor meget, over hvor lang tid, og hvordan patienten har ændret sig.",
      ],
      terms: [
        { term: "Hypervolæmi", definition: "For stort blodvolumen. Hypervolæmi er en kontraindikation for Ringer-acetat." },
        { term: "Infusionshastighed", definition: "Ved konstant hastighed finder du volumen i milliliter ved at gange milliliter pr. time med tiden i timer." },
      ],
      sourceIds: [S.ringer.id, S.lung.id, S.abc.id, S.calculation.id],
    },
  ],
  assessment: [
    {
      id: "theory-pharm-fluid-pair", kind: "match", prompt: "Hvad passer bedst sammen?",
      left: [{ id: "saline", text: "Stor mængde isotonisk saltvand" }, { id: "ringer", text: "Ringer-acetat" }, { id: "space", text: "Interstitium" }],
      right: [{ id: "balanced", text: "Balanceret krystalloid" }, { id: "outside", text: "Mellem cellerne" }, { id: "chloride", text: "Risiko for kloridstigning og acidose" }],
      correct: { saline: "chloride", ringer: "balanced", space: "outside" },
      explanation: "Ringer-acetat har en saltsammensætning tættere på plasmaets. Begge væsker fordeler sig også uden for blodbanen.",
      concept: "Salte og væskerum", revisitStepId: "pharm-fluid-bag", sourceIds: [S.fluid.id],
    },
    {
      id: "theory-pharm-fluid-volume", kind: "number", prompt: "En øvelsespumpe leverer 240 mL i timen i 15 minutter. Hvor mange milliliter er løbet ind?",
      unit: "mL", answer: 60, tolerance: 0,
      explanation: "15 minutter er en kvart time. En fjerdedel af 240 mL er 60 mL. Du kan øve flere eksempler i Lægemiddelregning under Infusionshastighed.",
      concept: "Givet volumen ved konstant hastighed", revisitStepId: "pharm-fluid-reassess", sourceIds: [S.calculation.id],
    },
    {
      id: "theory-pharm-fluid-watch", kind: "multi", prompt: "Hvilke to fund under en infusion taler for forværret vejrtrækning?",
      options: [
        { id: "effort", text: "Patienten bruger flere kræfter på at få luft" },
        { id: "bp", text: "Blodtrykket er uændret" },
        { id: "speech", text: "Patienten taler nu i hele sætninger igen" },
        { id: "sat", text: "Iltmætningen falder ved en pålidelig måling med samme ilttilskud" },
      ],
      correct: ["effort", "sat"],
      explanation: "Mere besværet vejrtrækning og faldende iltmætning kræver akut revurdering. Lungeødem er én mulig forklaring.",
      concept: "Respiratorisk forværring", revisitStepId: "pharm-fluid-reassess", sourceIds: [S.lung.id, S.ringer.id, S.abc.id],
    },
    {
      id: "theory-pharm-fluid-oral", kind: "oral", prompt: "Din makker siger, at hele den indgivne væskemængde nu er i blodbanen. Forklar, hvorfor regnestykket ikke holder.",
      points: [
        "Væsken løber først ind i blodbanen.",
        "Noget passerer ud i vævet mellem cellerne. Fordelingen afhænger blandt andet af, om patienten har hypovolæmi.",
        "Meld den faktisk givne mængde, og vurder effekten på kredsløb og vejrtrækning hos patienten.",
      ],
      explanation: "Du kan beregne, hvad pumpen har leveret. Hvor meget der stadig er i blodbanen, kan du ikke aflæse på pumpen.",
      concept: "Fordeling og klinisk respons", revisitStepId: "pharm-fluid-distribution", sourceIds: [S.fluid.id, S.abc.id],
    },
  ],
  sources: Object.values(S),
  review: { status: "independent-review-required", notes: ["For voksne. Kontrollér væskefordeling, observation og kobling til blødning. Ingen regional ordination, transfusionsvejledning eller behandlingsmål. Pumpen bruges kun til en regneøvelse."] },
};

export const fluidModels = {
  "fluid-spaces": {
    title: "Fra blodkar til væv", task: "Find de to steder i huden.",
    note: "Figuren viser anatomien. Væskemængden kan ikke aflæses.",
    frames: [
      {
        label: "Blodkar", takeaway: "Væsken når med blodet ud i de små kar.",
        description: "Den røde og blå karslynge i læderhuden er markeret.",
        visual: { kind: "art", id: "skin-servier", caption: "Blodkar i læderhuden.", focus: { x: 35, y: 32, radius: 6, label: "Karslynge" } },
      },
      {
        label: "Væv", takeaway: "Noget væske passerer ud mellem cellerne. Ved hypovolæmi bliver en større del i blodbanen end ved normalt blodvolumen.",
        description: "Det blå område viser bindevævet omkring karrene.",
        visual: { kind: "art", id: "skin-servier", caption: "Bindevæv uden for karret.", focus: { x: 64, y: 45, radius: 5, label: "Bindevæv" } },
      },
    ],
  },
} as const satisfies Record<string, Mechanism>;

export const fluidClinical: Record<string, Scene> = {
  "pharm-fluid-bag": { art: "@equipment-perfusion-overview", title: "Posens udseende fortæller dig ikke, hvilken væske den indeholder.", pins: [["Infusionspose", 270, 67]] },
  "pharm-fluid-loss": { art: "@blood-smear", title: "Røde blodlegemer indeholder hæmoglobin.", focus: ["rbc"] },
  "pharm-fluid-check": { art: "@clinical-cuff", title: "Ny måling af blodtryk" },
  "pharm-fluid-reassess": { art: "@clinical-1673", title: "Lungeødem kan hæmme gasudvekslingen.", pins: [["Alveole", 224, 36], ["Væske", 143, 163]] },
};

export const fluidAssessment: Record<string, Scene> = {
  "theory-pharm-fluid-pair": { art: "@equipment-bag", title: "En pose til infusion" },
  "theory-pharm-fluid-volume": { art: "@equipment-perfusion-overview", title: "Regneøvelse", readings: [["Hastighed", "240 mL/time"], ["Tid", "15 min"]] },
  "theory-pharm-fluid-watch": { art: "@resp-alveoli", title: "Lungeblærer og små blodkar" },
  "theory-pharm-fluid-oral": { art: "@skin-servier", title: "Hud i tværsnit", focus: ["capillaries", "dermis"] },
};
