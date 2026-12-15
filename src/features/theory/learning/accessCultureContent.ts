import type { LearningTopic, Source } from "./types";

const checked = "2026-12-15";
const sst = "https://www.sst.dk/";
const sources = {
  access: { id: "access-sst-health", title: "Sundhedsstyrelsen · Sundhedskompetence i sundhedsvæsenet", url: sst + "vidensbase/ulighed-i-sundhed-og-sygdom/sundhedskompetence-i-sundhedsvaesenet", scope: "national", checked },
  equity: { id: "access-sst-equity", title: "Sundhedsstyrelsen · Social ulighed i mødet med sundhedsvæsenet", url: sst + "udgivelser/2022/Social-ulighed-i-moedet-med-sundhedsvaesenet", scope: "national", checked },
  norms: { id: "access-lex-norms", title: "Lex · Socialisering", url: "https://lex.dk/socialisering", scope: "professional", checked },
  care: { id: "access-sst-care", title: "Sundhedsstyrelsen · Anbefalinger for den palliative indsats, afsnit 4.4", url: sst + "udgivelser/2017/anbefalinger-for-den-palliative-indsats", scope: "national", checked },
} satisfies Record<string, Source>;
const { access, equity, norms, care } = sources;

export const accessCulture: LearningTopic = {
  id: "com-access-culture", title: "Hvem kan bruge den samme plan?", minutes: 6, level: "Elev",
  objective: "Sammenlign to patienters adgang til hjælp. Undersøg, hvordan dine egne og familiens vaner påvirker samtalen.",
  legacyLessonIds: ["patient-dialogue", "development-and-context"], prerequisites: ["com-dialogue"],
  steps: [
    {
      id: "com-access-plan", title: "To patienter, én besked", sourceIds: [access.id, equity.id, care.id],
      body: ["Lise og Bo får lindrende behandling hjemme. Begge har fået besked på at ringe til deres palliative team, hvis smerterne tager til.",
        "Nummeret står kun i et digitalt brev. Hvad forklarer forskellen i ventetid?"],
      diagram: { kind: "comparison", title: "Da smerterne tog til", items: [
        { label: "Lise", detail: "Hendes nabo hjalp hende med at gemme nummeret. Hun ringer straks." },
        { label: "Bo", detail: "Han kan ikke åbne brevet. Han venter på sin datter." },
      ] },
    },
    {
      id: "com-access-conditions", title: "Hvorfor måtte Bo vente?", sourceIds: [access.id, equity.id],
      body: ["Digital kontakt sparer nogle patienter tid. Når et nummer kun findes bag et login, afhænger adgangen også af udstyr, digitale færdigheder og hjælp fra andre.",
        "Det rejser et etisk spørgsmål. Er det rimeligt, at en patients mulighed for at få lindring afhænger af, hvornår datteren har fri?"],
      diagram: { kind: "sequence", title: "Sådan opstod forsinkelsen", items: [
        { label: "Organisering", detail: "Kun én vej til nummeret" },
        { label: "Hverdagsliv", detail: "Ingen hjælp til login nu" },
        { label: "Konsekvens", detail: "Senere kontakt til teamet" },
      ] },
    },
    {
      id: "com-access-beliefs", title: "Hvem skal svare?", sourceIds: [norms.id, equity.id, care.id],
      body: ["Da datteren kommer, svarer hun på dine spørgsmål til Bo. Du tænker, at hun bestemmer for meget.",
        "Socialisering er den måde, vi lærer normer på i fx familien og på arbejdet. Både en families vaner og ambulancens fagkultur kan præge forventningerne til en god samtale."],
      diagram: { kind: "comparison", title: "To forestillinger om at hjælpe", items: [
        { label: "Datteren", detail: "»Hos os tager vi over, når nogen har ondt.«" },
        { label: "Behandleren", detail: "»Jeg plejer at lade patienten svare selv.«" },
      ], caption: "Hvilket perspektiv mangler stadig?" },
    },
    {
      id: "com-access-check", title: "Lad Bo komme til orde", body: [], sourceIds: [care.id, equity.id],
      check: {
        id: "theory-access-participation", kind: "choice", prompt: "Bo kan deltage i samtalen. Hvad siger du for at finde ud af, hvilken rolle han ønsker, at datteren har?",
        options: [
          { id: "exclude", text: "»Bo, vi taler lige alene først, så du selv kan svare.«" },
          { id: "ask", text: "»Bo, hvordan vil du gerne have din datter med i samtalen?«" },
          { id: "assign", text: "»Bo, din datter fortæller, og så kan du rette hende.«" },
        ], correct: "ask",
        explanation: "Bo kan ønske støtte til noget og selv ville svare på andet. Afklar hans ønsker, før du fordeler rollerne.",
        concept: "Patientens ønske om støtte", revisitStepId: "com-access-beliefs", sourceIds: [care.id, equity.id],
      },
    },
    {
      id: "com-access-goals", title: "»Jeg vil gerne spise med de andre«", sourceIds: [care.id, equity.id],
      body: ["Bo vil selv beskrive smerterne. Han vil gerne have datterens hjælp til aftalerne. Hun er bekymret for, om hun skal være til rådighed hele døgnet.",
        "For Bo betyder lindring især at kunne sidde med ved aftensmaden. Spørg til både hans mål og den hjælp, datteren faktisk kan give."],
      diagram: { kind: "comparison", title: "To spørgsmål ved køkkenbordet", items: [
        { label: "Til Bo", detail: "»Hvad håber du at kunne igen?«" },
        { label: "Til datteren", detail: "»Hvad har du selv brug for hjælp til?«" },
      ] },
    },
    {
      id: "com-access-followup", title: "Kan planen bruges i morgen?", sourceIds: [access.id, equity.id, care.id],
      body: ["Når den akutte situation er håndteret, så afklar kontaktvejen med patienten og det ansvarlige team. Bo vil gerne have nummeret på papir ved telefonen.",
        "Bed Bo vise, hvordan han vil finde nummeret næste gang. Giv teamet besked om hindringen, så løsningen også virker, når datteren er på arbejde."],
      diagram: { kind: "sequence", title: "Gør aftalen konkret", items: [
        { label: "Find", detail: "Bekræft den aftalte kontakt" },
        { label: "Tilpas", detail: "Vælg en form, Bo kan bruge" },
        { label: "Afprøv", detail: "Kan Bo finde nummeret alene?" },
      ] },
    },
  ],
  assessment: [
    {
      id: "theory-access-observations", kind: "classify", prompt: "Hvad ved du om Bo, og hvad er en antagelse?",
      items: [{ id: "login", text: "Bo kunne ikke åbne brevet" }, { id: "burden", text: "Bo ville ikke være til besvær" }, { id: "help", text: "Bo ønsker hjælp til aftalerne" }],
      categories: [{ id: "known", text: "Oplyst" }, { id: "assumed", text: "Antaget" }],
      correct: { login: "known", burden: "assumed", help: "known" },
      explanation: "Bo har beskrevet et praktisk problem og sit ønske om støtte. Hans grund til at vente kan du spørge nærmere ind til.",
      concept: "Oplysninger og antagelser", revisitStepId: "com-access-goals", sourceIds: [care.id, equity.id],
    },
    {
      id: "theory-access-perspectives", kind: "match", prompt: "Hvilken del af forløbet belyser hvert udsagn bedst?",
      left: [{ id: "letter", text: "Nummeret står kun i brevet" }, { id: "habit", text: "»Hos os tager vi over«" }, { id: "meal", text: "»Jeg vil spise med de andre«" }],
      right: [{ id: "goal", text: "Patientens mål" }, { id: "design", text: "Tilbuddets organisering" }, { id: "norm", text: "Familiens norm" }],
      correct: { letter: "design", habit: "norm", meal: "goal" },
      explanation: "Organiseringen påvirker adgangen. Familiens norm kan forklare datterens tilbud om hjælp. Bo fortæller selv, hvad lindring betyder for ham.",
      concept: "Organisering, kultur og personlige mål", revisitStepId: "com-access-beliefs", sourceIds: [access.id, norms.id, care.id],
    },
    {
      id: "theory-access-options", kind: "multi", prompt: "Vælg to tiltag, der gør Bo mindre afhængig af datterens arbejdstider.",
      options: [
        { id: "repeat", text: "Gensend brevet på samme måde" }, { id: "paper", text: "Skriv det bekræftede nummer på papir med Bo" },
        { id: "verify", text: "Afprøv med Bo, om han selv kan finde og bruge nummeret" }, { id: "delegate", text: "Bed datteren stå for al kontakt" },
      ], correct: ["paper", "verify"],
      explanation: "Papiret giver Bo en vej uden om login. Afprøvningen kan afsløre, om der er andre hindringer, I også skal løse.",
      concept: "En brugbar vej til hjælp", revisitStepId: "com-access-followup", sourceIds: [access.id, equity.id],
    },
    {
      id: "theory-access-reflect", kind: "oral", prompt: "En makker siger, at Bo burde klare det selv. Hvordan kan jeres egne normer påvirke den hjælp, Bo får? Sammenlign med Lise.",
      points: [
        "Nævn en norm, du selv har lært, og hvordan den kan påvirke din vurdering.",
        "Forklar, hvordan digital kontakt og støtte fra andre gav Lise og Bo forskellige muligheder.",
        "Beskriv Bos eget mål, og foreslå en ændring, der respekterer både ham og datteren.",
      ],
      explanation: "Prøv også at argumentere fra datterens perspektiv. Hvilket svar fra Bo ville få dig til at ændre din første vurdering?",
      concept: "Egen fagkultur og patientens perspektiv", revisitStepId: "com-access-beliefs", sourceIds: [norms.id, access.id, equity.id, care.id],
    },
  ],
  sources: Object.values(sources),
  review: { status: "independent-review-required", notes: ["To fiktive forløb om adgang, socialisering og patientens perspektiv. Ingen generel kontaktvej eller visitationsregel. Samtale og refleksion kræver feedback fra en underviser."] },
};
