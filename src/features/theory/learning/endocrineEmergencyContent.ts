import type { LearningScenario, LearningTopic, Source } from "./types";

const des = "https://endocrinology.dk/nbv/";
const adrenal = "https://www.niddk.nih.gov/health-information/endocrine-diseases/adrenal-insufficiency-addisons-disease/";
const source = (id: string, title: string, url: string): Source => ({ id, title, url, scope: "clinical", checked: "2026-12-15" });
const S = {
  insufficiency: source("endo-crisis-des", "Dansk Endokrinologisk Selskab · Binyrebarkinsufficiens og Addisonkrise", des + "hypofyse-og-binyresygdomme/binyrebarkinsufficiens/"),
  axis: source("endo-crisis-niddk-axis", "NIDDK · Kortisol, aldosteron og årsager til hormonmangel", adrenal + "definition-facts"),
  replacement: source("endo-crisis-niddk-hc", "NIDDK · Erstatning af binyrebarkhormoner", adrenal + "treatment"),
  storm: source("endo-crisis-des-storm", "Dansk Endokrinologisk Selskab · Thyrotoksikose og thyrotoksisk krise", des + "thyroideasygdomme/thyrotoksikose/"),
  myxoedema: source("endo-crisis-des-myx", "Dansk Endokrinologisk Selskab · Hypothyroidisme og myksødemkoma", des + "thyroideasygdomme/hypothyroidisme/"),
  low: source("endo-crisis-endotext", "Endotext · Svær hypothyreose og nedsat respirationsdrive", "https://www.ncbi.nlm.nih.gov/sites/books/NBK279007/"),
  hh: source("endo-crisis-des-hh", "Dansk Endokrinologisk Selskab · DKA og hyperosmolær hyperglykæmi", des + "diabetes-melitus/diabetisk-ketoacidose-og-hyperosmolaer-hyperglykaemi/"),
  diabetes: source("endo-crisis-consensus", "ADA m.fl. · Hyperglykæmiske kriser hos voksne, 2024", "https://pmc.ncbi.nlm.nih.gov/articles/PMC11272983/"),
  abcde: source("endo-crisis-rcuk", "Resuscitation Council UK · ABCDE og revurdering", "https://www.resus.org.uk/library/abcde-approach"),
};

const vomiting: LearningScenario = {
  id: "adrenal-vomiting", title: "Maja kan ikke holde tabletterne i sig", decisions: 2, startNodeId: "arrival",
  nodes: [
    {
      id: "arrival", kind: "decision", stage: 1,
      observation: "Maja, 36 år, har Addisons sygdom. Hun har kastet op hele natten og svarer langsomt. En pårørende leder efter hendes steroidkort.",
      readings: [{ label: "Blodtryk", value: "82/48", unit: "mmHg" }, { label: "Puls", value: "118", unit: "/min" }, { label: "Glukose", value: "5,4", unit: "mmol/l" }],
      prompt: "Hvad prioriterer du?",
      choices: [
        { id: "card", label: "Afklar akutplanen før tilkald af hjælp", feedback: "Blodtrykket og kontakten bekymrer allerede nu. Få hjælp straks. En anden kan lede efter kortet imens.", nextNodeId: "missing-card" },
        { id: "support", label: "Start ABCDE, tilkald hjælp og meld mulig krise", feedback: "Kredsløbet er truet. En normal glukoseværdi udelukker ikke binyrekrise.", nextNodeId: "found-card" },
      ],
    },
    {
      id: "found-card", kind: "decision", stage: 2,
      observation: "Kortet bekræfter binyrebarkinsufficiens. Maja kastede op lige efter sin hydrokortison. Temperaturen er 39,1 °C.",
      prompt: "Hvad føjer du til din melding?",
      choices: [
        { id: "both", label: "Usikkert optag og mulig infektion", feedback: "Infektion kan øge kortisolbehovet og samtidig påvirke kredsløbet. Opkast gør det usikkert, hvor meget Maja har optaget.", nextNodeId: "two-risks" },
        { id: "infection", label: "Infektion alene, da tabletten er taget", feedback: "En indtaget tablet kan være kastet op, før den blev optaget. Meld fortsat mistanken om binyrekrise.", nextNodeId: "absorption" },
      ],
    },
    {
      id: "missing-card", kind: "decision", stage: 2,
      observation: "Kortet er ikke fundet. Familien bekræfter daglig hydrokortison. Maja siger, at hun kastede morgentabletten op.",
      prompt: "Hvilken oplysning har størst betydning nu?",
      choices: [
        { id: "sugar", label: "Glukose på 5,4 taler imod en krise", feedback: "Hypoglykæmi er ikke et krav. Det lave blodtryk, ændret kontakt og muligt svigt af behandlingen kræver akut handling.", nextNodeId: "glucose" },
        { id: "risk", label: "Mulig kortisolmangel trods taget tablet", feedback: "Ja. Reagér på mistanken, også uden kortet. Oplys, hvad familien og Maja har fortalt.", nextNodeId: "history" },
      ],
    },
    { id: "two-risks", kind: "summary", observation: "Der kan være to samtidige problemer.", points: ["Meld både mulig binyrekrise og mistanke om infektion.", "Følg blodtryk og kontakt under den akutte indsats."] },
    { id: "absorption", kind: "summary", observation: "Det er uvist, hvor meget medicin Maja fik i sig.", points: ["Angiv tidspunkterne for tablet og opkast.", "Feber kan både øge kortisolbehovet og pege mod en infektion."] },
    { id: "glucose", kind: "summary", observation: "Glukosemålingen siger intet sikkert om kortisoldækningen.", points: ["Reagér straks på det lave blodtryk og den ændrede kontakt.", "Del mistanken om binyrekrise, også når steroidkortet mangler."] },
    { id: "history", kind: "summary", observation: "Sygehistorien er vigtig, selv når kortet mangler.", points: ["Skeln mellem de oplysninger, I har fået, og egne målinger.", "Få straks relevant hjælp, og revurdér de truede funktioner."] },
  ],
};

export const endocrineEmergencyTopics: readonly LearningTopic[] = [
  {
    id: "endo-adrenal-crisis", title: "Når kortisol ikke slår til",
    objective: "Genkend risiko for binyrekrise, og forklar, hvorfor en tablet kan give falsk tryghed.",
    minutes: 8, level: "Elev", legacyLessonIds: ["endo-thyroid-adrenal"], prerequisites: ["endo-thyroid-adrenal"],
    steps: [
      {
        id: "endo-crisis-demand", title: "Mere kortisol ved sygdom",
        body: ["Kortisol hjælper kroppen med at holde blodtryk og blodsukker oppe. Under akut sygdom stiger behovet.", "Ved binyrebarkinsufficiens kan binyrerne ikke dække behovet. Den primære form kaldes også Addisons sygdom. Ved en binyrekrise kan blodtrykket blive livstruende lavt."],
        illustration: { id: "endocrine-adrenal", focus: ["cortex"], caption: "Find barken, hvor kortisol dannes." },
        sourceIds: [S.axis.id, S.insufficiency.id],
      },
      {
        id: "endo-crisis-axis", title: "Kirtlen eller signalet?",
        body: ["Hypofysen sender hormonet ACTH med blodet til binyrebarken. ACTH stimulerer produktionen af kortisol."],
        diagram: { kind: "comparison", title: "To veje til kortisolmangel", items: [
          { label: "Primær", detail: "Selve barken svigter. Også aldosteron kan mangle." },
          { label: "Sekundær", detail: "Hypofysen sender for lidt ACTH. Aldosteron er oftest bevaret." },
        ] },
        sourceIds: [S.axis.id, S.insufficiency.id, S.replacement.id],
      },
      {
        id: "endo-crisis-steroid", title: "Spørg også om nedtrapning",
        body: ["Langvarig behandling med fx prednisolon kan dæmpe kroppens eget signal til binyrerne. Efter nedtrapning eller ophør kan produktionen af kortisol stadig være lav.", "Spørg derfor også om medicin, som patienten netop er stoppet med."],
        illustration: { id: "neuro-brain-sagittal", focus: ["hypothalamus", "pituitary"], caption: "Hypothalamus og hypofysen styrer sammen signalet til binyrebarken." },
        sourceIds: [S.axis.id, S.insufficiency.id],
      },
      {
        id: "endo-crisis-check", title: "Kan aldosteron være bevaret?", body: [], sourceIds: [S.axis.id, S.replacement.id],
        check: {
          id: "theory-endo-crisis-acth", kind: "choice", prompt: "Efter sygdom i hypofysen producerer en patient for lidt ACTH. Hvad forventer du typisk?",
          options: [{ id: "both", text: "Både kortisol og aldosteron falder kraftigt" }, { id: "low", text: "Kortisol falder, mens aldosteron ofte er bevaret" }, { id: "reverse", text: "Kun aldosteron falder" }],
          correct: "low", explanation: "ACTH stimulerer især kortisolproduktionen. Ved sekundær insufficiens danner binyrerne typisk fortsat nok aldosteron.",
          concept: "Sekundær insufficiens", revisitStepId: "endo-crisis-axis", sourceIds: [S.axis.id, S.replacement.id],
        },
      },
      {
        id: "endo-crisis-replacement", title: "Feber og opkast trækker hver sin vej",
        body: ["Hydrokortison erstatter kortisol. Ved feber kan den vanlige behandling være utilstrækkelig. Gentagne opkastninger gør samtidig optagelsen af tabletter usikker."],
        diagram: { kind: "comparison", title: "Spørg konkret", items: [
          { label: "Behov", detail: "Hvornår begyndte feberen?" },
          { label: "Optagelse", detail: "Hvor længe beholdt du den seneste tablet?" },
        ] },
        sourceIds: [S.insufficiency.id, S.replacement.id],
      },
      {
        id: "endo-crisis-priority", title: "Mistanken haster",
        body: ["Opkast, svaghed, lavt blodtryk eller ændret kontakt kan være tegn på binyrekrise, også kaldet Addisonkrise. Blodsukkeret kan være normalt. Infektion kan være en samtidig årsag til shock.", "Start ABCDE, tilkald hjælp og meld mistanken straks. Akut hydrokortisonbehandling må ikke afvente prøvesvar."],
        clinical: "Følg gældende instruks og kompetence. Inddrag akutplanen uden at forsinke hjælpen.",
        sourceIds: [S.insufficiency.id, S.abcde.id],
      },
      { id: "endo-crisis-case", title: "På badeværelsesgulvet", body: [], scenario: vomiting, sourceIds: [S.insufficiency.id, S.replacement.id, S.abcde.id] },
    ],
    assessment: [
      {
        id: "theory-endo-crisis-history", kind: "multi", prompt: "En patient er sløv og har lavt blodtryk. Hvilke to oplysninger peger særligt mod risiko for kortisolmangel?",
        options: [{ id: "withdrawal", text: "Nyligt ophør efter mange måneders prednisolon" }, { id: "medicine", text: "En enkelt dosis paracetamol mod hovedpine" }, { id: "vomiting", text: "Kendt Addison og gentagen opkast af hydrokortison" }, { id: "glucose", text: "Blodglukose på 5,4 mmol/l" }],
        correct: ["withdrawal", "vomiting"], explanation: "Efter langvarig steroidbehandling kan egenproduktionen være hæmmet. Ved Addison kan opkast svække effekten af erstatningsbehandlingen.",
        concept: "Aktuel og tidligere behandling", revisitStepId: "endo-crisis-steroid", sourceIds: [S.insufficiency.id, S.replacement.id],
      },
      {
        id: "theory-endo-crisis-match", kind: "match", prompt: "Kobl oplysningen til dens direkte betydning ved kendt Addison.",
        left: [{ id: "fever", text: "Febril infektion" }, { id: "tablet", text: "Opkast straks efter tablet" }],
        right: [{ id: "uptake", text: "Usikkert optag" }, { id: "need", text: "Øget kortisolbehov" }],
        correct: { fever: "need", tablet: "uptake" }, explanation: "Behovet kan stige, samtidig med at mindre af den indtagne medicin når ud i blodet.",
        concept: "Behov og optag", revisitStepId: "endo-crisis-replacement", sourceIds: [S.insufficiency.id, S.replacement.id],
      },
      {
        id: "theory-endo-crisis-escalate", kind: "choice", prompt: "Kendt binyrebarkinsufficiens, feber og faldende blodtryk. Hvad bør fremgå af den akutte melding?",
        options: [{ id: "both", text: "Kredsløbspåvirkning, mulig binyrekrise og mulig infektion" }, { id: "only", text: "Infektion som eneste forklaring, fordi patienten har feber" }, { id: "wait", text: "Kun målinger, indtil kortisolsvaret foreligger" }],
        correct: "both", explanation: "En infektion kan udløse binyrekrise. Giv mistanken videre straks, så relevant behandling kan begynde uden at afvente kortisolmåling.",
        concept: "Samtidige sygdomme", revisitStepId: "endo-crisis-priority", sourceIds: [S.insufficiency.id, S.abcde.id],
      },
      {
        id: "theory-endo-crisis-oral", kind: "oral", prompt: "Forklar en kollega, hvorfor en patient med Addison og normalt blodsukker stadig kan være kritisk syg.",
        points: ["Kortisol hjælper med at opretholde blodtrykket.", "Krisen kan vise sig ved kredsløbssvigt uden hypoglykæmi.", "Oplys ændringer i kontakt og blodtryk, og meld mistanken straks."],
        explanation: "Én måling kan ikke vise, om kroppen har kortisol nok til at håndtere sygdommen.",
        concept: "Glukosemålingens begrænsning", revisitStepId: "endo-crisis-priority", sourceIds: [S.axis.id, S.insufficiency.id, S.abcde.id],
      },
    ],
    sources: [S.insufficiency, S.axis, S.replacement, S.abcde],
    review: { status: "independent-review-required", notes: ["Kontrollér hastegrad, glukokortikoidudløst insufficiens og fravær af lokale doserings- eller delegationsregler."] },
  },
  {
    id: "endo-thyroid-emergencies", title: "Akutte stofskiftekriser",
    objective: "Sammenhold puls, temperatur og kontakt med vejrtrækningen ved svært højt eller lavt stofskifte.",
    minutes: 6, level: "Elev", legacyLessonIds: ["endo-thyroid-adrenal"], prerequisites: ["endo-thyroid-adrenal"],
    steps: [
      {
        id: "endo-thyroid-decompensate", title: "Fra hverdagsgener til akut sygdom",
        body: ["En patient har længe haft hjertebanken og svært ved at tåle varme. I dag er pulsen meget hurtig, og patienten er forvirret.", "Skjoldbruskkirtlens hormoner påvirker bl.a. hjerte og varmeproduktion. Ved en stofskiftekrise bliver flere organer påvirket."],
        illustration: { id: "endocrine-thyroid", focus: ["thyroid"], caption: "Kirtlen sidder på halsen. Virkningen mærkes i hele kroppen." },
        sourceIds: [S.storm.id, S.myxoedema.id],
      },
      {
        id: "endo-thyroid-storm", title: "Thyrotoksisk krise",
        body: ["Ved for kraftig virkning af stofskiftehormoner kan anden akut sygdom udløse en livstruende krise. Hjertet kan få svært ved at opretholde kredsløbet."],
        diagram: { kind: "comparison", title: "Et muligt forløb", items: [
          { label: "Før", detail: "Hjertebanken, sved og vægttab." },
          { label: "Nu", detail: "Feber, meget hurtig eller uregelmæssig puls og forvirring." },
        ] },
        sourceIds: [S.storm.id],
      },
      {
        id: "endo-thyroid-cold", title: "Myksødemkoma uden koma?",
        body: ["Ved langvarigt, svært lavt stofskifte kan fx en infektion udløse myksødemkoma. Patienten er ofte sløv, men kan stadig reagere.", "Kroppens signal til at trække vejret kan være svækket. Se efter små åndedrag, lav temperatur og langsom puls."],
        illustration: { id: "resp-alveoli", focus: ["alveoli"], caption: "Ved for lidt luftskifte kan CO₂ ophobes i blodet." },
        sourceIds: [S.low.id, S.myxoedema.id, S.abcde.id],
      },
      {
        id: "endo-thyroid-check", title: "Hvad haster?", body: [], sourceIds: [S.myxoedema.id, S.abcde.id],
        check: {
          id: "theory-endo-thyroid-breath", kind: "choice", prompt: "En kold, sløv patient trækker vejret overfladisk otte gange i minuttet. Hvad prioriterer du?",
          options: [{ id: "history", text: "Få oplyst sidste kontrol af stofskiftet" }, { id: "temp", text: "Bekræft temperaturen med et andet termometer" }, { id: "air", text: "Vurdér straks luftvej og ventilation, og få hjælp" }],
          correct: "air", explanation: "Sløvhed og små, sjældne åndedrag kan betyde truet luftvej og utilstrækkelig ventilation. Det haster uanset årsag.",
          concept: "Truet ventilation", revisitStepId: "endo-thyroid-cold", sourceIds: [S.myxoedema.id, S.abcde.id],
        },
      },
      {
        id: "endo-thyroid-context", title: "To spor i samme melding",
        body: ["Begge kriser er sjældne. Infektion kan ligne en krise og samtidig være udløseren. Reagér straks på truede funktioner, og giv både fund og sygehistorie videre."],
        diagram: { kind: "comparison", title: "Sådan kan det lyde", items: [
          { label: "Observeret", detail: "Han svarer langsomt. Pulsen er 48, og han trækker vejret overfladisk." },
          { label: "Oplyst", detail: "Hans kone fortæller om lavt stofskifte og hoste de seneste dage." },
        ] },
        sourceIds: [S.storm.id, S.low.id, S.myxoedema.id, S.abcde.id],
      },
    ],
    assessment: [
      {
        id: "theory-endo-thyroid-pattern", kind: "match", prompt: "Kobl de typiske kombinationer til den krise, de bedst passer med.",
        left: [{ id: "hot", text: "Feber og hurtig puls" }, { id: "cold", text: "Hypotermi og langsom puls" }],
        right: [{ id: "low", text: "Myksødemkoma" }, { id: "high", text: "Thyrotoksisk krise" }],
        correct: { hot: "high", cold: "low" }, explanation: "Mønstrene kan skærpe mistanken. Hverken temperatur eller puls kan fastslå årsagen.",
        concept: "To mulige mønstre", revisitStepId: "endo-thyroid-storm", sourceIds: [S.storm.id, S.myxoedema.id],
      },
      {
        id: "theory-endo-thyroid-alert", kind: "choice", prompt: "En patient med svært lavt stofskifte er kold og reagerer kort på tiltale. Hvad betyder det, at der er kontakt?",
        options: [{ id: "possible", text: "Myksødemkoma er stadig en mulighed" }, { id: "excluded", text: "Myksødemkoma forudsætter helt ophævet kontakt" }, { id: "safe", text: "Kontakten viser, at ventilationen er tilstrækkelig" }],
        correct: "possible", explanation: "Navnet kan snyde. Sløvhed er almindelig, og ventilationen kan være truet, mens patienten stadig reagerer.",
        concept: "Påvirket bevidsthed uden koma", revisitStepId: "endo-thyroid-cold", sourceIds: [S.myxoedema.id, S.low.id],
      },
      {
        id: "theory-endo-thyroid-observed", kind: "classify", prompt: "Hvad har du selv observeret, og hvad er en mulig forklaring?",
        items: [{ id: "rate", text: "Jeg tæller puls 148" }, { id: "trigger", text: "Infektion har udløst krisen" }, { id: "contact", text: "Hun svarer usammenhængende" }],
        categories: [{ id: "fact", text: "Eget fund" }, { id: "idea", text: "Fortolkning" }],
        correct: { rate: "fact", trigger: "idea", contact: "fact" }, explanation: "En mulig udløser hører med i overleveringen som mistanke. Angiv fundene særskilt.",
        concept: "Fund og årsag", revisitStepId: "endo-thyroid-context", sourceIds: [S.storm.id, S.abcde.id],
      },
      {
        id: "theory-endo-thyroid-oral", kind: "oral", prompt: "En patient med højt stofskifte har hoste, feber, hurtig puls og ny forvirring. Giv en kort melding til din makker.",
        points: ["Fremhæv den ændrede kontakt og kredsløbet.", "Nævn både mulig infektion og thyrotoksisk krise.", "Prioritér straks ABCDE og relevant hjælp."],
        explanation: "En akut infektion kan selv forklare symptomerne og samtidig udløse en stofskiftekrise.",
        concept: "Parallelle forklaringer", revisitStepId: "endo-thyroid-context", sourceIds: [S.storm.id, S.abcde.id],
      },
    ],
    sources: [S.storm, S.myxoedema, S.low, S.abcde],
    review: { status: "independent-review-required", notes: ["Vurdér vokseneksemplerne, især variation i kontakt og respirationspåvirkning. Mønstrene er ikke diagnostiske kriterier."] },
  },
  {
    id: "endo-hyperosmolar", title: "Højt blodsukker og stort væsketab",
    objective: "Forklar, hvordan flere dages tørst og hyppig vandladning kan ende i en akut krise hos en voksen.",
    minutes: 6, level: "Elev", legacyLessonIds: ["endo-glucose", "endo-ketoacidosis"], prerequisites: ["endo-glucose"],
    steps: [
      {
        id: "endo-hh-urine", title: "Hvor bliver vandet af?",
        body: ["Ved meget højt blodsukker kan nyrerne ikke genoptage al den glukose, de filtrerer. Glukosen holder vand tilbage i nyrernes små rør. Mere vand forlader derfor kroppen med urinen."],
        illustration: { id: "renal-nephron", focus: ["glomerulus", "proximal"], caption: "Følg filtratet fra glomerulus til det første rørstykke." },
        terms: [{ term: "Osmotisk diurese", definition: "Opløste stoffer, fx glukose i urinen, øger udskillelsen af vand." }],
        sourceIds: [S.hh.id, S.diabetes.id],
      },
      {
        id: "endo-hh-time", title: "Først meget urin, senere lidt",
        body: ["Ved hyperosmolær hyperglykæmi (HH) er blodet blevet meget koncentreret. Det sker ofte over flere dage, hvor tabet af vand overstiger indtaget."],
        diagram: { kind: "sequence", title: "Annas forløb", items: [
          { label: "Mandag", detail: "Hun er tørstig og tisser ofte." },
          { label: "Onsdag", detail: "Hun er mat og orker knap at hente vand." },
          { label: "Fredag", detail: "Nu er hun forvirret og tisser meget lidt." },
        ], caption: "Et eksempel. Tidsforløbet varierer." },
        sourceIds: [S.hh.id, S.diabetes.id],
      },
      {
        id: "endo-hh-check", title: "Et tegn på bedring?", body: [], sourceIds: [S.hh.id],
        check: {
          id: "theory-endo-hh-diuresis", kind: "choice", prompt: "Efter flere dage med højt blodsukker tisser Anna nu mindre og er forvirret. Hvad kan forklare ændringen?",
          options: [{ id: "dry", text: "Hun kan være svært dehydreret" }, { id: "normal", text: "Blodsukkeret må være normaliseret" }, { id: "filled", text: "Væsketabet er dækket ind" }],
          correct: "dry", explanation: "Efter store tab kan urinproduktionen falde. Ny forvirring er et faresignal.",
          concept: "Udvikling i diurese", revisitStepId: "endo-hh-time", sourceIds: [S.hh.id],
        },
      },
      {
        id: "endo-hh-ketones", title: "Hvorfor kun få ketoner?",
        body: ["Når insulinvirkningen er meget lav, kan leveren danne store mængder sure ketonstoffer. Ved HH er der ofte stadig insulinvirkning nok til at begrænse ketondannelsen, selv om blodsukkeret er meget højt."],
        illustration: { id: "gi-liver", focus: ["liver"], caption: "Leveren kan danne ketonstoffer ud fra fedtsyrer." },
        sourceIds: [S.hh.id, S.diabetes.id],
      },
      {
        id: "endo-hh-overlap", title: "Glukosen siger ikke alt",
        body: ["Spørg om væskeindtag, vandladning, diabetesmedicin og tegn på infektion. Ny sløvhed eller lavt blodtryk kræver akut ABCDE-vurdering og hjælp."],
        diagram: { kind: "comparison", title: "Tilstandene kan overlappe", items: [
          { label: "HH", detail: "Høj koncentration af opløste stoffer og stort væsketab." },
          { label: "Diabetisk ketoacidose (DKA)", detail: "Mange ketonstoffer og forsuring af blodet." },
        ], caption: "En enkelt glukoseværdi skelner ikke mellem dem." },
        sourceIds: [S.hh.id, S.diabetes.id, S.abcde.id],
      },
    ],
    assessment: [
      {
        id: "theory-endo-hh-order", kind: "order", prompt: "Sæt leddene i rækkefølge fra glukosestigning til væskemangel.",
        options: [{ id: "water", text: "Mere vand udskilles med urinen" }, { id: "loss", text: "Tabet overstiger indtaget over tid" }, { id: "glucose", text: "Blodglukosen stiger kraftigt" }, { id: "spill", text: "Glukose bliver i filtratet" }],
        correct: ["glucose", "spill", "water", "loss"], explanation: "Glukose i filtratet holder vand tilbage i nyrernes rør. Kan patienten ikke drikke nok, udvikles væskemangel.",
        concept: "Osmotisk diurese", revisitStepId: "endo-hh-urine", sourceIds: [S.hh.id, S.diabetes.id],
      },
      {
        id: "theory-endo-hh-insulin", kind: "choice", prompt: "Hvordan kan meget højt blodsukker optræde sammen med få ketoner ved HH?",
        options: [{ id: "kidneys", text: "Nyrerne omdanner ketonerne til vand" }, { id: "residual", text: "En rest af insulinvirkningen dæmper ketondannelsen" }, { id: "glucose", text: "Højt blodsukker blokerer i sig selv leverens ketondannelse" }],
        correct: "residual", explanation: "Insulinvirkningen kan begrænse ketondannelsen uden at kunne holde glukosen nede. Få ketoner gør ikke væsketabet mindre alvorligt.",
        concept: "Resterende insulinvirkning", revisitStepId: "endo-hh-ketones", sourceIds: [S.diabetes.id, S.hh.id],
      },
      {
        id: "theory-endo-hh-report", kind: "multi", prompt: "Hvilke to oplysninger beskriver bedst udviklingen i væskebalancen ved mistanke om HH?",
        options: [{ id: "age", text: "Alder ved diabetesdiagnosen" }, { id: "drink", text: "Hvor meget patienten har kunnet drikke" }, { id: "family", text: "Diabetes i familien" }, { id: "urine", text: "Ændringer i urinmængden over flere dage" }],
        correct: ["drink", "urine"], explanation: "Sammenhold tilførslen med tabet. Spørg til hele forløbet, også hvis patienten nu producerer lidt urin.",
        concept: "Væskehistorik", revisitStepId: "endo-hh-time", sourceIds: [S.hh.id, S.diabetes.id],
      },
      {
        id: "theory-endo-hh-oral", kind: "oral", prompt: "En sløv patient har meget højt blodsukker. Forklar, hvorfor målingen alene ikke afgør, om det er HH eller DKA.",
        points: ["Ved HH er udtalt væsketab og koncentreret blod centralt.", "Ved DKA er ketonstoffer og forsuring centralt. Der findes blandingsformer.", "Sløvheden kræver straks vurdering, også for andre årsager."],
        explanation: "Glukosemåleren viser hverken ketoner, syre-base-status eller blodets samlede koncentration af opløste stoffer.",
        concept: "Grænser for glukosemåling", revisitStepId: "endo-hh-overlap", sourceIds: [S.hh.id, S.diabetes.id, S.abcde.id],
      },
    ],
    sources: [S.hh, S.diabetes, S.abcde],
    review: { status: "independent-review-required", notes: ["Kontrollér forenklingen af hyperosmolaritet, blandingsformer og tidsperspektiv. Ingen omregning til en lokal behandlingsgrænse."] },
  },
];
