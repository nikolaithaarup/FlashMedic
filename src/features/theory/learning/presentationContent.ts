import type { LearningTopic, Source } from "./types";

const preparation: Source = {
  id: "presentation-au", title: "Aarhus Universitet · Forbered oplægget",
  url: "https://studypedia.au.dk/mundtlig/forbered-oplaegget", scope: "methodology", checked: "2026-12-15",
};
const access: Source = {
  id: "presentation-wai", title: "W3C WAI · Tilgængelige præsentationer",
  url: "https://www.w3.org/WAI/teach-advocate/accessible-presentations/", scope: "methodology", checked: "2026-12-15",
};

export const presentationTopic: LearningTopic = {
  id: "research-presentation", title: "Forklar dit resultat på ét minut", level: "Elev", minutes: 5,
  objective: "Tilpas et kort oplæg til dem, der lytter. Vælg et hjælpemiddel, og forklar, hvad figuren viser.",
  legacyLessonIds: ["learning-and-sources"],
  steps: [
    {
      id: "presentation-audience", title: "Hvem lytter?", sourceIds: [preparation.id],
      body: ["I har målt tiden fra ankomst til afgang i syv fiktive ambulanceøvelser. Én tog meget længere tid. Hvad vil tilhørerne gerne vide?"],
      diagram: { kind: "comparison", title: "Samme målinger, to oplæg", items: [
        { label: "Nye elever", detail: "Hvornår startede og stoppede vi uret?" },
        { label: "Øvelseslederne", detail: "Hvilket forløb skal vi se nærmere på?" },
      ] },
    },
    {
      id: "presentation-outline", title: "Giv oplægget en retning", sourceIds: [preparation.id],
      body: ["Øvelseslederne har ét minut. Start med deres spørgsmål. Vis det fund, der hjælper dem videre, og slut med det, I stadig mangler at afklare."],
      diagram: { kind: "sequence", title: "Tre stikord på dit talekort", items: [
        { label: "Spørgsmål", detail: "Hvilken øvelse skiller sig ud?" },
        { label: "Fund", detail: "Seks tog 4–9 minutter. Den sidste tog 24." },
        { label: "Næste skridt", detail: "Lad os gennemgå noterne fra øvelse 7." },
      ] },
    },
    {
      id: "presentation-chart", title: "Vis forskellen", sourceIds: [access.id],
      body: ["Hver søjle viser én øvelse. Afprøv figuren, som om du stod foran holdet."],
      model: { kind: "distribution", task: "Sæt øvelse 7 til 24 minutter. Beskriv forskellen højt for en, der ikke kan se figuren." },
    },
    {
      id: "presentation-aid", title: "Hvad skal stå på skærmen?", sourceIds: [access.id, preparation.id],
      body: ["Vis søjlerne stort med tal og enhed. Giv figuren en kort overskrift. Gem de lange noter til dem, der skal undersøge forløbet bagefter."],
      illustration: { id: "research-interval", caption: "En søjlefigur kan vise forskelle og usikkerhed, men kræver en tydelig overskrift, enheder og forklaring. Figuren er et publiceret grafeksempel, ikke jeres syv øvelser. Giv jeres eget resultat en overskrift: Én af syv øvelser tog over 20 minutter." },
    },
    {
      id: "presentation-check", title: "Du mister billedet", body: [], sourceIds: [access.id],
      check: {
        id: "theory-presentation-screen", kind: "choice",
        prompt: "Skærmen slukker. Tiderne var 4, 5, 6, 7, 8, 9 og 24 minutter. Hvordan får du forskellen frem?",
        options: [
          { id: "average", text: "»Gennemsnittet for de syv øvelser var ni minutter.«" },
          { id: "describe", text: "»Seks øvelser tog fire til ni minutter. Den syvende tog 24.«" },
          { id: "position", text: "»Læg især mærke til søjlen med ramme yderst til højre.«" },
        ],
        correct: "describe", explanation: "Gennemsnittet er rigtigt, men skjuler forskellen. Sig, hvad du sammenligner, og angiv enheden.",
        concept: "Gør figuren forståelig i ord", revisitStepId: "presentation-chart", sourceIds: [access.id],
      },
    },
    {
      id: "presentation-practice", title: "Prøv det på en makker", sourceIds: [preparation.id, access.id],
      body: ["Hold oplægget på ét minut. Spørg din makker, hvilken øvelse I bør undersøge og hvorfor.", "Hvis din makker tror, at holdet arbejdede for langsomt, så prøv igen. Tiderne viser en forskel. I har endnu ikke undersøgt årsagen."],
    },
  ],
  assessment: [
    {
      id: "theory-presentation-aids", kind: "match", prompt: "Hvilket hjælpemiddel passer bedst til hver opgave?",
      left: [{ id: "compare", text: "Se tidsforskellen på afstand" }, { id: "recall", text: "Huske rækkefølgen som taler" }, { id: "inspect", text: "Læse alle observationer bagefter" }],
      right: [{ id: "notes", text: "Uddelte øvelsesnoter" }, { id: "bars", text: "Stort søjlediagram" }, { id: "card", text: "Talekort med stikord" }],
      correct: { compare: "bars", recall: "card", inspect: "notes" },
      explanation: "Figuren viser forskellen. Stikord støtter taleren. Noterne giver plads til detaljer.",
      concept: "Hjælpemidlets opgave", revisitStepId: "presentation-aid", sourceIds: [preparation.id, access.id],
    },
    {
      id: "theory-presentation-outline", kind: "order", prompt: "Brug talekortets rækkefølge til at foreslå en opfølgning.",
      options: [
        { id: "follow", text: "»Vi kan gennemgå noterne fra den sidste øvelse.«" },
        { id: "ask", text: "»Hvilken øvelse skiller sig ud?«" },
        { id: "show", text: "»Kun den sidste tog over 20 minutter.«" },
      ],
      correct: ["ask", "show", "follow"], explanation: "Spørgsmålet leder til fundet. Forslaget viser, hvordan I kan undersøge det.",
      concept: "Disposition", revisitStepId: "presentation-outline", sourceIds: [preparation.id],
    },
    {
      id: "theory-presentation-access", kind: "multi", prompt: "Nye elever kan ikke læse figuren fra bageste række. Hvilke to ændringer hjælper dem?",
      options: [
        { id: "size", text: "Gør tal og enheder større" }, { id: "colour", text: "Erstat tallene med farvekoder alene" },
        { id: "voice", text: "Forklar forskellen i minutter højt" }, { id: "notes", text: "Tilføj hele manuskriptet under figuren" },
      ],
      correct: ["size", "voice"], explanation: "Giv plads til de vigtige tal, og forklar fundet, så alle kan følge med uden at skelne farver eller læse småt.",
      concept: "Læsbarhed og mundtlig forklaring", revisitStepId: "presentation-aid", sourceIds: [access.id],
    },
    {
      id: "theory-presentation-oral", kind: "oral", prompt: "Hold oplægget for nye elever. Forklar målingen, sammenlign tiderne (4, 5, 6, 7, 8, 9 og 24 minutter), og foreslå en opfølgning.",
      points: [
        "Forklar, at I målte fra ankomst til afgang i fiktive øvelser.",
        "Beskriv de seks tider på 4–9 minutter og den sidste på 24 minutter.",
        "Foreslå at undersøge den sidste øvelse, før I forklarer forskellen.",
      ],
      explanation: "Eleverne skal kende målingens start og slutning for at forstå sammenligningen. Prøv oplægget med en makker, og få feedback.",
      concept: "Tilpas oplægget til tilhørerne", revisitStepId: "presentation-audience", sourceIds: [preparation.id, access.id],
    },
  ],
  sources: [preparation, access],
  review: { status: "independent-review-required", notes: ["T1.2 og T5.1. Tiderne er fiktive. Praktisk fremlæggelse med egne hjælpemidler skal observeres af en underviser."] },
};
