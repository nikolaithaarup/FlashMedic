import type { LearningTopic, Source } from "./types";

const source = (id: string, title: string, url: string): Source =>
  ({ id, title, url, checked: "2026-12-15", scope: "professional" });

const traditions = source("rituals-sst", "Sundhedsstyrelsen · Palliativ pleje, omsorg og behandling ved demens", "https://www.sst.dk/media/4qupfmgc/demenshaandbog-palliativ-pleje-omsorg-og-behandling-indsatser.pdf?hash=C657709974C3E637E4106D6CADFC0F7C&sc_lang=da");
const care = source("rituals-dmcg", "DMCG-PAL · Eksistentielle og åndelige aspekter i palliativ indsats", "https://www.sundhed.dk/assets-cms/media/bjrplvvu/dmcg-pal_andelig-omsorg_v10_admgodk260223.pdf");
const wishes = source("rituals-dsam", "DSAM · Samtaler og behandlingsniveau", "https://www.dsam.dk/vejledninger/palliation/7-samtaler-og-behandlingsniveau");
const communication = source("rituals-nice", "NICE NG31 · Samtale og individuelle ønsker, afsnit 1.2–1.3", "https://www.nice.org.uk/guidance/ng31/resources/care-of-dying-adults-in-the-last-days-of-life-pdf-1837387324357");

export const ritualsTopic: LearningTopic = {
  id: "ger-rituals", title: "Ønsker og ritualer ved livets afslutning",
  objective: "Spørg åbent til afsked, tro og traditioner, og skeln mellem patientens og familiens ønsker.",
  level: "Elev", minutes: 5, legacyLessonIds: ["palliative-goals"], prerequisites: ["ger-palliation"],
  steps: [
    {
      id: "rituals-assumptions", title: "Hvad ville du selv tage for givet?",
      body: ["Tænk på, hvordan man tager afsked i din egen familie. Måske samles alle om sengen. Måske sidder én person hos den døende. Din egen vane kan farve det, du tilbyder."],
      diagram: { kind: "comparison", title: "Giv plads til patientens svar", items: [
        { label: "En antagelse", detail: "»Du vil vel gerne have hele familien her?«" },
        { label: "Et åbent spørgsmål", detail: "»Hvem vil du gerne have hos dig lige nu?«" },
      ] },
      sourceIds: [care.id, communication.id],
    },
    {
      id: "rituals-forms", title: "Forskellige måder at tage afsked på",
      body: ["Et ritual er en handling med særlig betydning. Selv inden for den samme tro kan to mennesker ønske helt forskellige ting."],
      diagram: { kind: "comparison", title: "Tre patienter fortæller", items: [
        { label: "En salme", detail: "»Vil du hente min søster, så vi kan synge vores salme?«" },
        { label: "Oplæsning", detail: "»Jeg vil gerne høre min søn læse fra Koranen.«" },
        { label: "Stilhed", detail: "»Bare sid her og hold mig i hånden.«" },
      ], caption: "Eksemplerne er opdigtede. Spørg også, om der er noget, personen gerne vil undgå." },
      sourceIds: [traditions.id, care.id],
    },
    {
      id: "rituals-ask", title: "Fra ønske til aftale",
      body: ["Når situationen tillader det, så tal direkte til patienten. Giv tid til svaret. Accepter også et nej til samtalen."],
      diagram: { kind: "sequence", title: "Patienten ønsker en bøn", items: [
        { label: "Spørg", detail: "»Hvordan vil du gerne gøre det?«" },
        { label: "Afklar", detail: "»Er der nogen, du gerne vil have hjælp til at kontakte?«" },
        { label: "Bekræft", detail: "»Du vil helst bede alene. Har jeg forstået dig rigtigt?«" },
      ] },
      sourceIds: [care.id, wishes.id, communication.id],
    },
    {
      id: "rituals-family", title: "Når familien ønsker noget andet",
      body: ["Patienten vil have ro. Datteren vil gerne synge for ham. Anerkend, hvad sangen betyder for hende, og spørg, om hun har brug for et sted, hvor hun selv kan synge."],
      diagram: { kind: "comparison", title: "Gør overleveringen præcis", items: [
        { label: "Patientens egne ord", detail: "»Jeg vil gerne have, at der er stille.«" },
        { label: "Datterens ønske", detail: "Vil gerne synge en sang til afsked" },
        { label: "Uafklaret", detail: "Er der et andet rum, hun kan bruge?" },
      ] },
      sourceIds: [care.id, traditions.id, wishes.id, communication.id],
    },
    {
      id: "rituals-check", title: "Et ønske ændrer sig", body: [], sourceIds: [care.id, communication.id],
      check: {
        id: "theory-rituals-change", kind: "choice", prompt: "Patienten bad om musik. Nu siger hun »sluk, tak«. Hvad gør du?",
        options: [{ id: "usual", text: "Lader hendes yndlingssang spille færdig" }, { id: "stop", text: "Slukker og giver hende ro" }, { id: "relative", text: "Beder familien bekræfte det først" }],
        correct: "stop", explanation: "Hun har ændret sit ønske. Følg det, hun siger nu, og giv ændringen videre, hvis andre skal fortsætte omsorgen.",
        concept: "Aktuelle ønsker", revisitStepId: "rituals-ask", sourceIds: [care.id, communication.id],
      },
    },
  ],
  assessment: [
    {
      id: "theory-rituals-question", kind: "choice", prompt: "En patient siger, at troen betyder meget. Hvordan finder du bedst ud af, hvad hun ønsker lige nu?",
      options: [{ id: "visit", text: "»Hvornår skal vi bede præsten komme?«" }, { id: "habit", text: "»Hvad plejer folk med din tro at gøre?«" }, { id: "person", text: "»Hvad ville være en hjælp for dig lige nu?«" }],
      correct: "person", explanation: "Lad patienten beskrive sit behov. En samtale med en præst, imam eller anden støtteperson kan være relevant, hvis hun ønsker det.",
      concept: "Spørg til den enkelte", revisitStepId: "rituals-assumptions", sourceIds: [care.id, communication.id],
    },
    {
      id: "theory-rituals-speaker", kind: "match", prompt: "Knyt hvert udsagn til det, der skal gives videre.",
      left: [{ id: "patient", text: "»Lad mig bede alene«, siger patienten" }, { id: "son", text: "»Jeg vil blive«, siger sønnen" }, { id: "room", text: "»Kan vi skærme stuen af?«" }],
      right: [{ id: "practical", text: "Praktisk spørgsmål" }, { id: "family", text: "Pårørendes ønske" }, { id: "own", text: "Patientens ønske" }],
      correct: { patient: "own", son: "family", room: "practical" }, explanation: "Sønnens ønske er vigtigt at høre. Spørg, hvordan han kan støttes, mens hans mor får ro til at bede.",
      concept: "Adskil ønsker og aftaler", revisitStepId: "rituals-family", sourceIds: [wishes.id, care.id],
    },
    {
      id: "theory-rituals-quiet", kind: "multi", prompt: "Patienten vil gerne høre en pårørende læse fra Koranen. Hvilke to spørgsmål afklarer bedst hendes ønske?",
      options: [{ id: "who", text: "»Hvem vil du gerne have til at læse?«" }, { id: "custom", text: "»Hvornår skal vi ringe til imamen?«" }, { id: "privacy", text: "»Hvordan kan vi skabe ro til det?«" }, { id: "personal", text: "»Hvad siger din religion, at vi skal gøre?«" }],
      correct: ["who", "privacy"], explanation: "Spørg til den konkrete aftale, og fortæl, hvad der er muligt i situationen. Familiens og patientens egne ord er udgangspunktet.",
      concept: "Skab rammer for et ønsket ritual", revisitStepId: "rituals-forms", sourceIds: [traditions.id, care.id],
    },
    {
      id: "theory-rituals-oral", kind: "oral", prompt: "Din patient vil helst være alene et øjeblik. Partneren er ked af at gå. Hvad vil du sige til dem?",
      points: ["Bekræft patientens ønske om lidt tid alene.", "Anerkend partnerens følelser, og spørg til behovet for støtte.", "Foreslå en konkret mulighed, fx et roligt sted i nærheden, hvis det kan lade sig gøre."],
      explanation: "En kort aftale kan give begge parter tryghed. Giv plads til, at patienten kan ombestemme sig.",
      concept: "Respekt for begge parter", revisitStepId: "rituals-family", sourceIds: [care.id, communication.id, wishes.id],
    },
  ],
  sources: [traditions, care, wishes, communication],
  review: { status: "independent-review-required", notes: ["Præhospitalt virke 4, mål 2. Gennemgå samtalerne med palliativt personale og pårørende. Eksemplerne handler om en voksen, som selv kan udtrykke sine ønsker. De afgør hverken behandling, transport eller håndtering af afdøde."] },
};
