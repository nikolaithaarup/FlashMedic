import type { LearningScenario, LearningTopic, Source } from "./types";

const checked = "2026-12-15";
const S = {
  abcde: { id: "scenario-rcuk-abcde", title: "Resuscitation Council UK · ABCDE: gentagen vurdering og målingernes grænser", url: "https://www.resus.org.uk/library/abcde-approach", scope: "clinical", checked },
  oxygen: { id: "scenario-os-gases", title: "OpenStax · Transport of Gases, 22.5", url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/22-5-transport-of-gases", scope: "physiology", checked },
  pressure: { id: "scenario-os-pressure", title: "OpenStax · Blood Flow, Blood Pressure, and Resistance, 20.2", url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/20-2-blood-flow-blood-pressure-and-resistance", scope: "physiology", checked },
  compensation: { id: "scenario-os-compensation", title: "OpenStax · Homeostatic Regulation of the Vascular System, 20.4", url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/20-4-homeostatic-regulation-of-the-vascular-system", scope: "physiology", checked },
  shock: { id: "scenario-lh-shock", title: "Lægehåndbogen · Shock: organperfusion og kliniske fund", url: "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/akut-og-foerstehjaelp/tilstande-og-sygdomme/hjerte-kar/shock/", scope: "clinical", checked },
  glucose: { id: "scenario-lh-glucose", title: "Lægehåndbogen · Hypoglykæmi ved diabetes mellitus, opdateret august 2026", url: "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/endokrinologi/tilstande-og-sygdomme/diabetes-mellitus/hypoglykaemi-ved-diabetes-mellitus/", scope: "clinical", checked },
  opioid: { id: "scenario-who-opioid", title: "WHO · Opioid overdose: bevidsthed og respiration", url: "https://www.who.int/news-room/fact-sheets/detail/opioid-overdose", scope: "clinical", checked },
} satisfies Record<string, Source>;

export const ventilationScenario: LearningScenario = {
  id: "assessment-case-ventilation", title: "Sløv med høj saturation", decisions: 2, startNodeId: "first-look",
  nodes: [
    { id: "first-look", kind: "decision", stage: 1,
      observation: "En voksen er sløv og reagerer kort på tiltale. Der gives allerede ilt. Du tæller seks små åndedrag på et minut.",
      readings: [{ label: "RF", value: "6", unit: "/min" }, { label: "SpO₂", value: "98", unit: "% · med ilt" }, { label: "Puls", value: "76", unit: "/min" }],
      prompt: "Hvad styrer din første vurdering?", choices: [
        { id: "breathing", label: "Luftvej, åndedræt og kontakt", feedback: "De små, sjældne åndedrag er bekymrende. SpO₂ viser ikke, hvor meget CO₂ patienten udskiller.", nextNodeId: "breathing-findings" },
        { id: "saturation", label: "SpO₂ som tegn på tilstrækkelig vejrtrækning", feedback: "Ilt kan holde SpO₂ oppe trods utilstrækkelig ventilation. Den sløve patient og åndedragene vejer tungere end dette ene tal.", nextNodeId: "oxygen-limit" },
      ] },
    { id: "breathing-findings", kind: "decision", stage: 2,
      observation: "Brystkassen bevæger sig kun lidt. En pårørende fortæller om et muligt opioidindtag; tidspunkt og mængde er ukendte.",
      prompt: "Hvad betyder den nye oplysning?", choices: [
        { id: "support", label: "Mulig forklaring; luftvej og ventilation haster", feedback: "Opioider kan hæmme respirationen. Vurdér og understøt de truede funktioner inden for din kompetence, og tilkald relevant hjælp.", nextNodeId: "summary" },
        { id: "identify", label: "Præparat og mængde skal afklares først", feedback: "Eksponeringshistorien er nyttig, men må indhentes parallelt. Den allerede observerede respirationspåvirkning kræver handling.", nextNodeId: "summary" },
      ] },
    { id: "oxygen-limit", kind: "decision", stage: 2,
      observation: "Du undersøger nu A og B: luftskiftet er beskedent, og patienten bliver ved med at falde hen. Saturationen er stadig 98 %.",
      prompt: "Hvilken konklusion er holdbar?", choices: [
        { id: "co2-unknown", label: "CO₂ kan være forhøjet trods høj SpO₂", feedback: "Saturation og ventilation beskriver forskellige funktioner. En høj værdi udelukker hverken CO₂-ophobning eller truet luftvej.", nextNodeId: "summary" },
        { id: "sleep-only", label: "Den høje saturation taler for almindelig søvn", feedback: "Kontakt og åndedrag passer ikke med en tryg konklusion om søvn. Fortsæt akut vurdering og relevant støtte af vitale funktioner.", nextNodeId: "summary" },
      ] },
    { id: "summary", kind: "summary", observation: "Du har sammenholdt monitoren med patientens faktiske vejrtrækning.",
      points: ["Langsomme, små åndedrag og nedsat kontakt er centrale fund, selv med høj SpO₂.", "En mulig forgiftning forklarer ikke automatisk alle fund. Følg respons og andre mulige årsager."] },
  ],
};

export const perfusionScenario: LearningScenario = {
  id: "assessment-case-perfusion", title: "Blodtrykket ser bevaret ud", decisions: 2, startNodeId: "first-look",
  nodes: [
    { id: "first-look", kind: "decision", stage: 1,
      observation: "Efter en kollision er en voksen vågen, bleg og klam. Patienten klager over mavesmerter. Der er ingen stor synlig blødning.",
      readings: [{ label: "Puls", value: "124", unit: "/min" }, { label: "Blodtryk", value: "118/78", unit: "mmHg" }, { label: "RF", value: "26", unit: "/min" }],
      prompt: "Hvordan bruger du blodtrykket?", choices: [
        { id: "whole", label: "Sammenhold det med hud, puls og hændelse", feedback: "Sympatisk kompensation kan støtte trykket, mens kredsløbet er belastet. De øvrige fund giver grund til bekymring for skjult blødning.", nextNodeId: "perfusion-findings" },
        { id: "pressure-only", label: "Lad det bevarede tryk nedtone bekymringen", feedback: "Tryk er ikke en direkte måling af organernes blodflow. Et enkelt bevaret blodtryk kan ikke frikende kredsløbet efter dette traume.", nextNodeId: "repeat-pressure" },
      ] },
    { id: "perfusion-findings", kind: "decision", stage: 2,
      observation: "Hænderne er kølige. Patienten bliver mere urolig og har svært ved at holde fokus under spørgsmålene.",
      prompt: "Hvad er den mest nyttige overlevering?", choices: [
        { id: "trend", label: "Mulig truet perfusion med ændret kontakt", feedback: "Beskriv fundene og udviklingen sammen med mekanismen. Mistanken begrunder hurtig eskalation; fundene beviser ikke alene, hvor en skade sidder.", nextNodeId: "summary" },
        { id: "anxiety", label: "Uro efter uheld med normalt blodtryk", feedback: "Angst kan give uro, men ændret kontakt kan også afspejle utilstrækkelig cerebral perfusion. Overlever hele mønstret og den nye ændring.", nextNodeId: "summary" },
      ] },
    { id: "repeat-pressure", kind: "decision", stage: 2,
      observation: "En ny blodtryksmåling ligner den første. Patienten er fortsat bleg og klam, og pulsen er stadig hurtig.",
      prompt: "Hvad har gentagelsen afklaret?", choices: [
        { id: "still-concern", label: "Trykket er genmålt; perfusionen skal stadig vurderes", feedback: "Gentagelse styrker beskrivelsen af trykket. Den ophæver ikke tegn på kredsløbspåvirkning eller muligheden for indre blødning.", nextNodeId: "summary" },
        { id: "excluded", label: "To ens målinger udelukker alvorlig blødning", feedback: "To ens tal kan ikke give en sikkerhed, som målingen ikke rummer. Se efter klinisk udvikling og følg hele patienten.", nextNodeId: "summary" },
      ] },
    { id: "summary", kind: "summary", observation: "Bevaret blodtryk er ét fund i en patient med flere bekymrende tegn.",
      points: ["Kompensation kan maskere et tidligt fald i tryk. Se samtidig på hud, kontakt, puls og respiration.", "Mistanke og usikkerhed skal følge med overleveringen; en skjult blødning er endnu ikke påvist."] },
  ],
};

export const behaviourScenario: LearningScenario = {
  id: "assessment-case-behaviour", title: "Pludselig ændret adfærd", decisions: 2, startNodeId: "first-look",
  nodes: [
    { id: "first-look", kind: "decision", stage: 1,
      observation: "Meldingen beskriver en urolig voksen. Personen sveder, svarer usammenhængende og virker anderledes end normalt ifølge en ven.",
      prompt: "Hvilken tilgang åbner vurderingen?", choices: [
        { id: "somatic", label: "Søg rolig kontakt og undersøg akutte årsager", feedback: "Ny adfærdsændring kan skyldes akut somatisk sygdom. Kontakt, sikkerhed og systematisk vurdering skal gå sammen.", nextNodeId: "glucose-found" },
        { id: "label", label: "Tag meldingen om adfærd som forklaring", feedback: "Meldingen beskriver et problem, men fastslår ikke årsagen. Sved og pludselig ændring gør en bredere vurdering nødvendig.", nextNodeId: "history-clue" },
      ] },
    { id: "glucose-found", kind: "decision", stage: 2,
      observation: "Ved den systematiske vurdering måles lav glukose. Vennen fortæller, at patienten bruger insulin og ikke har spist frokost.",
      readings: [{ label: "Glukose", value: "2,3", unit: "mmol/l" }, { label: "Puls", value: "112", unit: "/min" }],
      prompt: "Hvordan passer fundene sammen?", choices: [
        { id: "energy", label: "Glukosemangel kan påvirke hjernefunktionen", feedback: "Fundet kan forklare adfærden og kræver relevant håndtering. Følg både glukose, kontakt og øvrige fund efter indsatsen.", nextNodeId: "summary" },
        { id: "incidental", label: "Adfærden må vurderes uafhængigt af glukosen", feedback: "Hjernen er afhængig af energiforsyning. Lav glukose kan give ændret adfærd, kramper eller bevidsthedspåvirkning.", nextNodeId: "summary" },
      ] },
    { id: "history-clue", kind: "decision", stage: 2,
      observation: "Vennen nævner insulin og et sprunget måltid. Patienten kan fortsat ikke give en sammenhængende forklaring.",
      prompt: "Hvad bør oplysningen føre til?", choices: [
        { id: "measure", label: "Undersøg glukose som del af den akutte vurdering", feedback: "Insulin og manglende mad øger mistanken om hypoglykæmi. Måling kan støtte vurderingen, mens ABCDE fortsat styrer prioriteringen.", nextNodeId: "summary" },
        { id: "certain", label: "Fastslå hypoglykæmi alene ud fra historien", feedback: "Historien er et spor. Vurdér funktionerne, mål glukose, og hold andre forklaringer åbne; insulinbrug er ikke i sig selv en diagnose.", nextNodeId: "summary" },
      ] },
    { id: "summary", kind: "summary", observation: "Du har undersøgt, hvad der kan ligge bag den ændrede adfærd.",
      points: ["En adfærdsbeskrivelse må ikke lukke undersøgelsen for reversible somatiske årsager.", "Sammenhold historie, målinger og respons. Manglende bedring kræver fornyet vurdering af årsagen."] },
  ],
};

export const assessmentScenariosTopic: LearningTopic = {
  id: "assessment-clinical-reasoning", title: "Når første indtryk vildleder",
  objective: "Sammenhold observationer, målinger og sygehistorie, og opdag forklaringer, der afslutter vurderingen for tidligt.",
  minutes: 9, level: "Elev", legacyLessonIds: ["clinical-abcde", "clinical-monitoring"], prerequisites: ["assessment-abcde", "assessment-monitoring"],
  steps: [
    { id: "assessment-reasoning-functions", title: "Hvad fortæller fundet om funktionen?",
      body: ["Cellerne behøver ilt og energi. Lungerne skal udskifte luft, kredsløbet skal levere blod, og hjernen skal have brændstof. En måling belyser kun en del af denne kæde."],
      diagram: { kind: "comparison", title: "Tre vigtige skel", items: [
        { label: "Mætning og ventilation", detail: "SpO₂ beskriver iltmætning, ikke CO₂-udskillelse." },
        { label: "Blodtryk og blodflow", detail: "Tryk påvirkes af både pumpning og karmodstand." },
        { label: "Adfærd og årsag", detail: "Ny uro kan være et tegn på svigtende hjernefunktion." },
      ] }, sourceIds: [S.oxygen.id, S.pressure.id, S.glucose.id, S.abcde.id] },
    { id: "assessment-reasoning-pressure-flow", title: "Samme tryk, forskelligt flow",
      body: ["Blod drives af en trykforskel og møder modstand i karrene. Stiger modstanden, kan samme trykforskel optræde ved mindre flow."],
      model: { kind: "pressureFlow", task: "Halvér flowet og fordobl modstanden. Hvad sker der med trykforskellen?" }, sourceIds: [S.pressure.id, S.compensation.id] },
    { id: "assessment-reasoning-ventilation", title: "Case: sløv med SpO₂ 98 %",
      body: ["Vælg dit fokus. De næste observationer afhænger af dit valg."], scenario: ventilationScenario, sourceIds: [S.abcde.id, S.oxygen.id, S.opioid.id] },
    { id: "assessment-reasoning-perfusion", title: "Case: bevaret blodtryk efter traume",
      body: ["Vurdér, hvad tallene forklarer, og hvad du stadig mangler at afklare."], scenario: perfusionScenario, sourceIds: [S.pressure.id, S.compensation.id, S.shock.id] },
    { id: "assessment-reasoning-behaviour", title: "Case: pludselig ændret adfærd",
      body: ["Lad nye fund udfordre den forklaring, du begyndte med."], scenario: behaviourScenario, sourceIds: [S.abcde.id, S.glucose.id] },
    { id: "assessment-reasoning-handover", title: "Gør usikkerheden brugbar",
      body: ["Sig, hvad du observerer, hvad du mistænker, og hvad der har ændret sig. ‘Mulig skjult blødning med tiltagende uro’ er en anden oplysning end ‘påvist indre blødning’.", "Efter en indsats følger du responsen. Et uventet forløb er grund til at revurdere forklaringen sammen med teamet."],
      diagram: { kind: "sequence", title: "Fra fund til fælles plan", items: [
        { label: "Beskriv", detail: "Aktuelle fund og ændringer over tid." },
        { label: "Fortolk", detail: "Mulig mekanisme og væsentlig usikkerhed." },
        { label: "Følg op", detail: "Respons og behov for ny vurdering." },
      ] }, sourceIds: [S.abcde.id, S.shock.id] },
    { id: "assessment-reasoning-check", title: "Find den for tidlige konklusion", body: [], sourceIds: [S.abcde.id, S.pressure.id, S.glucose.id],
      check: { id: "theory-reasoning-premature", kind: "multi", prompt: "Hvilke to udsagn afslutter vurderingen for tidligt?",
        options: [{ id: "spo2", text: "SpO₂ er 98 %, så ventilationen er tilstrækkelig" }, { id: "trend", text: "Blodtryk og klinisk udvikling skal ses sammen" }, { id: "behaviour", text: "Patienten er urolig, så årsagen er psykiatrisk" }], correct: ["spo2", "behaviour"],
        explanation: "Hverken saturation eller adfærd fastslår hele mekanismen. Nye fund skal kunne ændre din foreløbige forklaring.", concept: "Undgå for tidlig diagnostisk afslutning", revisitStepId: "assessment-reasoning-functions", sourceIds: [S.abcde.id, S.glucose.id] } },
  ],
  assessment: [
    { id: "theory-reasoning-functions", kind: "match", prompt: "Forbind hvert fund med den vigtigste begrænsning.",
      left: [{ id: "spo2", text: "Høj SpO₂ under ilt" }, { id: "pressure", text: "Bevaret blodtryk" }, { id: "behaviour", text: "Pludselig uro" }],
      right: [{ id: "cause", text: "Fastslår ikke årsagen" }, { id: "ventilation", text: "Måler ikke CO₂-udskillelse" }, { id: "flow", text: "Måler ikke direkte organflow" }],
      correct: { spo2: "ventilation", pressure: "flow", behaviour: "cause" }, explanation: "Målingernes betydning afhænger af, hvilken funktion du forsøger at vurdere. Kliniske observationer og historie giver den nødvendige sammenhæng.",
      concept: "Måling og fysiologisk funktion", revisitStepId: "assessment-reasoning-functions", sourceIds: [S.abcde.id, S.pressure.id, S.glucose.id] },
    { id: "theory-reasoning-pressure", kind: "choice", prompt: "En bleg, klam traumepatient har hurtig puls og bevaret blodtryk. Hvad kan forklare kombinationen?",
      options: [{ id: "compensation", text: "Kompensation kan støtte blodtrykket trods kredsløbsbelastning" }, { id: "no-bleeding", text: "Blødning er udelukket, når trykket er bevaret" }, { id: "location", text: "Kombinationen viser præcis, hvilket organ der bløder" }], correct: "compensation",
      explanation: "Øget puls og ændret karmodstand kan støtte trykket. Fundene kræver en samlet vurdering og lokaliserer ikke alene en mulig blødning.", concept: "Tryk under kompensation", revisitStepId: "assessment-reasoning-perfusion", sourceIds: [S.pressure.id, S.compensation.id, S.shock.id] },
    { id: "theory-reasoning-observation", kind: "classify", prompt: "Adskil det observerede fra den foreløbige forklaring.",
      items: [{ id: "rate", text: "Seks åndedrag talt på ét minut" }, { id: "opioid", text: "Mulig opioidpåvirkning" }, { id: "sweat", text: "Svedig hud ved kontakten" }],
      categories: [{ id: "finding", text: "Observation" }, { id: "interpretation", text: "Fortolkning" }], correct: { rate: "finding", opioid: "interpretation", sweat: "finding" },
      explanation: "Fortolkninger forbinder fund med mulige årsager. De skal fremgå som mistanker, indtil vurderingen giver tilstrækkelig sikkerhed.", concept: "Fund er ikke det samme som diagnose", revisitStepId: "assessment-reasoning-handover", sourceIds: [S.abcde.id, S.opioid.id] },
    { id: "theory-reasoning-oral", kind: "oral", prompt: "En kollega beskriver en patient som ‘bare urolig’. Forklar, hvordan du vil åbne vurderingen uden at overse sikkerhed eller somatisk sygdom.",
      points: ["Skab rolig kontakt og en sikker ramme, samtidig med at vitale funktioner vurderes.", "Afklar om adfærden er ny, og søg relevante reversible årsager, herunder hypoglykæmi.", "Sammenhold fund, historie og respons; revurdér en forklaring, der ikke passer til udviklingen."],
      explanation: "En beskrivelse af adfærd kan starte samtalen, men kan ikke erstatte vurderingen af årsagen.", concept: "Åben somatisk vurdering ved ændret adfærd", revisitStepId: "assessment-reasoning-behaviour", sourceIds: [S.abcde.id, S.glucose.id] },
  ],
  sources: Object.values(S),
  review: { status: "independent-review-required", notes: ["Fiktive patienter og forfattervalgte værdier; ingen virkelige patientdata eller beregnet respons på behandling. Valgene ændrer, hvilke observationer og forklaringer der vises, og giver ikke en klinisk score.", "Kildekontrol og automatiske tests er ikke uafhængig klinisk godkendelse. Regionale indsatser, delegation og praktiske færdigheder er ikke specificeret."] },
};
