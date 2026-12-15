import type { LearningScenario, LearningTopic } from "./types";

export const cyclists: LearningScenario = {
  id: "triage-case-cyclists", title: "To cyklister er styrtet", decisions: 3, startNodeId: "arrival",
  nodes: [
    {
      id: "arrival", kind: "decision", stage: 1,
      observation: "Stedet er sikret. I ser ingen kraftig ydre blødning. Liv har smerter i armen og taler frit. Bo gisper og svarer med ét ord ad gangen.",
      prompt: "Hvem har det mest akutte behov lige nu?",
      choices: [
        { id: "liv", label: "Liv med armsmerter", feedback: "Armen kræver vurdering. Bos korte svar og gispende vejrtrækning tyder på en mere akut trussel.", nextNodeId: "redirect" },
        { id: "bo", label: "Bo med åndenød", feedback: "Bo har svært ved at få luft nok til at tale. Han har brug for akut hjælp. Sørg også for, at nogen følger Liv.", nextNodeId: "update" },
      ],
    },
    {
      id: "redirect", kind: "decision", stage: 2,
      observation: "Din makker påpeger Bos vejrtrækning og overtager straks hjælpen til ham. Liv bliver nu bleg og svarer usammenhængende.",
      prompt: "Hvad betyder det for din opgave?",
      choices: [
        { id: "arm", label: "Gør undersøgelsen af armen færdig", feedback: "Et nyt bevidsthedsfald kan være tidskritisk. Den lokale skade må vente på en ny akut vurdering.", nextNodeId: "gap" },
        { id: "recheck", label: "Revurdér Liv akut og meld ændringen", feedback: "Ny konfusion ændrer prioriteten. Din makker er optaget hos Bo, så meld det øgede behov for hjælp.", nextNodeId: "support" },
      ],
    },
    {
      id: "update", kind: "decision", stage: 2,
      observation: "Et andet hold overtager den akutte hjælp til Bo. Liv sad før og talte frit. Nu er hun bleg og forvirret.",
      prompt: "Hvordan bruger du den nye oplysning?",
      choices: [
        { id: "recheck", label: "Revurdér Liv akut og meld ændringen", feedback: "Liv kan være blevet kritisk syg siden første kontakt. Sammenlign med før og fortæl holdet, hvad der er nyt.", nextNodeId: "support" },
        { id: "wait", label: "Afvent status på Bo, før du ser til Liv", feedback: "Bo har et hold hos sig. Liv har nye tegn på mulig alvorlig påvirkning og kræver en akut vurdering nu.", nextNodeId: "gap" },
      ],
    },
    {
      id: "support", kind: "decision", stage: 3,
      observation: "Liv er fortsat konfus, kold og klam. Du har bedt om hjælp. Den sundhedsfaglige ledelse spørger til behovet.",
      readings: [{ label: "Puls", value: "126", unit: "/min" }, { label: "BT", value: "118/76", unit: "mmHg" }],
      prompt: "Hvilken melding hjælper mest?",
      choices: [
        { id: "status", label: "Armskade, systolisk tryk 118", feedback: "Trykket kan stadig være bevaret ved kredsløbssvigt. Ændringen i kontakt, huden og pulsen mangler.", nextNodeId: "partial" },
        { id: "need", label: "Ny konfusion, klam hud, puls 126. Akut behov for hjælp", feedback: "Meldingen viser udvikling og behov uden at låse årsagen. Supplér med sted og øvrige fund.", nextNodeId: "handover" },
      ],
    },
    {
      id: "gap", kind: "decision", stage: 3,
      observation: "Liv reagerer fortsat trægt. En kollega har meldt behov for mere hjælp. Ingen har bekræftet, hvem der vurderer hende.",
      prompt: "Hvad skal sikres med det samme?",
      choices: [
        { id: "own", label: "Tag Liv nu, og bekræft fordelingen", feedback: "Gør ansvaret tydeligt, mens du starter den akutte vurdering. En anmodning om hjælp kan ikke stå alene.", nextNodeId: "handover" },
        { id: "assume", label: "Regn med, at det tilkaldte hold tager Liv", feedback: "Tilkald er ingen overdragelse. Liv risikerer at vente uden opsyn, indtil nogen tager opgaven.", nextNodeId: "partial" },
      ],
    },
    {
      id: "handover", kind: "summary", observation: "Begge patienters behov skal følges, også når opgaverne skifter hænder.",
      points: ["Bo havde først tydelige vejrtrækningsproblemer.", "Liv ændrede sig. Meld de nye fund og få ansvaret bekræftet."],
    },
    {
      id: "partial", kind: "summary", observation: "Der mangler stadig en klar aftale om Livs akutte behov.",
      points: ["Fortæl, at Liv er blevet konfus. Hun talte frit før.", "Sørg for akut vurdering nu, og få bekræftet, hvem der bliver hos hende."],
    },
  ],
};

const abc = "triage-practice-abcde", refil = "triage-practice-refil";
const sourceIds = [abc, refil];
const checked = "2026-12-15";

export const triagePractice: LearningTopic = {
  id: "preparedness-triage-practice", title: "Triage med flere patienter",
  objective: "Vælg, hvem der kræver hjælp først. Ændr din prioritering ved nye fund, og giv opgaven tydeligt videre.",
  minutes: 6, level: "Elev", legacyLessonIds: ["triage-and-radio"], prerequisites: ["operations-triage"],
  steps: [
    {
      id: "triage-practice-compare", title: "Hvad kan ikke vente?", sourceIds,
      body: ["To voksne er kommet til skade. Adgangen er sikker. Se efter umiddelbare trusler mod livet hos begge, og bed tidligt om hjælp.", "Her øver du at begrunde dit valg. Brug det aftalte triagesystem i praksis."],
      diagram: { kind: "comparison", title: "To forskellige behov", items: [
        { label: "Kan tale frit", detail: "En smertefuld skade skal vurderes." },
        { label: "Gisper efter luft", detail: "Vejrtrækningen kræver akut hjælp." },
      ] },
    },
    {
      id: "triage-practice-change", title: "Sammenlign med første kontakt", sourceIds,
      body: ["En patient, der selv gik hen til jer, bliver stille. Spørg igen. Er svarene blevet langsomme eller uklare?", "Ny konfusion kan være tegn på svigtende iltforsyning til hjernen. Blodtrykket kan stadig være bevaret."],
      diagram: { kind: "sequence", title: "Giv ændringen videre", items: [
        { label: "Før", detail: "Gik selv og talte frit" }, { label: "Nu", detail: "Kold, klam og konfus" }, { label: "Behov", detail: "Akut revurdering og hjælp" },
      ] },
    },
    { id: "triage-practice-ride", title: cyclists.title, sourceIds, body: [], scenario: cyclists },
    {
      id: "triage-practice-check", title: "Hvilke meldinger haster?", sourceIds, body: [],
      check: {
        id: "theory-triage-practice-update", kind: "multi", prompt: "Tre patienter venter på ny vurdering. Hvilke to ændringer skal meldes straks?",
        options: [{ id: "voice", text: "En vågen patient er nu svær at vække" }, { id: "address", text: "En patient retter sin hjemmeadresse" }, { id: "breath", text: "En patient kan nu kun sige enkelte ord på grund af åndenød" }],
        correct: ["voice", "breath"], concept: "Ny påvirkning af vitale funktioner", revisitStepId: "triage-practice-change", sourceIds,
        explanation: "Både faldende bevidsthed og svært besværet vejrtrækning kræver akut reaktion. En administrativ rettelse kan vente.",
      },
    },
  ],
  assessment: [
    {
      id: "theory-triage-practice-fall", kind: "choice", prompt: "Efter et fald er én voksen kold, klam og konfus. En anden er vågen med en øm ankel og taler frit. Ingen har stor ydre blødning. Hvem haster mest?",
      options: [{ id: "cold", text: "Den kolde, klamme patient" }, { id: "ankle", text: "Patienten med ankelsmerter" }, { id: "equal", text: "De må vente på hver sin blodtryksmåling" }], correct: "cold",
      explanation: "Konfusion og klam hud giver mistanke om alvorlig påvirkning. Reagér nu, og sørg også for vurdering af den anden patient.",
      concept: "Prioritet ud fra aktuelle fund", revisitStepId: "triage-practice-compare", sourceIds,
    },
    {
      id: "theory-triage-practice-sort", kind: "classify", prompt: "Hvilke ændringer hos de ventende patienter kræver akut revurdering?",
      categories: [{ id: "urgent", text: "Akut" }, { id: "routine", text: "Kan vente" }],
      items: [{ id: "name", text: "Et navn er stavet forkert" }, { id: "skin", text: "Ny grålig hud og sløvhed" }, { id: "air", text: "Ny støjende indånding hos en vågen patient med åndenød" }],
      correct: { name: "routine", skin: "urgent", air: "urgent" }, explanation: "Nye tegn på truet luftvej, påvirket kredsløb eller bevidsthed har forrang for rettelser i registreringen.",
      concept: "Tegn på forværring", revisitStepId: "triage-practice-change", sourceIds,
    },
    {
      id: "theory-triage-practice-report", kind: "match", prompt: "Par hver del af meldingen med dens funktion.",
      left: [{ id: "prior", text: "Gik selv før" }, { id: "finding", text: "Nu konfus" }, { id: "request", text: "Behov for hjælp her nu" }],
      right: [{ id: "current", text: "Aktuelt fund" }, { id: "resources", text: "Anmodning" }, { id: "baseline", text: "Udgangspunkt" }],
      correct: { prior: "baseline", finding: "current", request: "resources" }, explanation: "Sammenligningen viser, hvad der har ændret sig. Sig også, hvilken hjælp der mangler.",
      concept: "Meld udvikling og behov", revisitStepId: "triage-practice-change", sourceIds,
    },
    {
      id: "theory-triage-practice-oral", kind: "oral", prompt: "Bo får hjælp. Liv er blevet konfus. Giv en kort melding til det hold, som skal overtage Liv.",
      points: ["Angiv patient og placering.", "Sammenlign den nye konfusion med hendes tidligere frie tale.", "Bed om akut hjælp, og afklar hvem der overtager."],
      explanation: "Modtageren skal kunne finde Liv, forstå ændringen og tage ansvar for opgaven.", concept: "Overdragelse ved forværring", revisitStepId: "triage-practice-ride", sourceIds,
    },
  ],
  sources: [
    { id: refil, title: "Beredskabsstyrelsen · Retningslinjer for indsatsledelse, 2023", url: "https://www.brs.dk/globalassets/brs---beredskabsstyrelsen/dokumenter/indsats---retningslinjer-o.l/2023/-retningslinjer-for-indsatsledelse-.pdf", scope: "national", checked },
    { id: abc, title: "Resuscitation Council UK · The ABCDE Approach", url: "https://www.resus.org.uk/library/abcde-approach", scope: "clinical", checked },
  ],
  review: { status: "independent-review-required", notes: ["Fiktive voksne. Øvelsen træner begrundelser og ændringer i behov. Lokal triage, visitation og praktiske færdigheder skal vurderes særskilt."] },
};
