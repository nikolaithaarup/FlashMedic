import type { LearningScenario, LearningTopic, Source } from "./types";

const source = (id: string, title: string, url: string, scope: Source["scope"] = "clinical"): Source =>
  ({ id, title, url, scope, checked: "2026-12-15" });
const definition = source("meningitis-cdc", "CDC · Hjernehinder og årsager til meningitis", "https://www.cdc.gov/meningitis/about/index.html");
const acute = source("meningitis-lh", "Lægehåndbogen · Meningitis", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/infektioner/tilstande-og-sygdomme/bakteriesygdomme/meningitis/");
const meningococcus = source("meningitis-ssi", "Statens Serum Institut · Meningokoksygdom", "https://www.ssi.dk/sygdomme-beredskab-og-forskning/sygdomsleksikon/m/meningokoksygdom", "national");
const signs = source("meningitis-ng240", "NICE NG240 · Mistanke og akut overflytning, 1.1–1.2", "https://www.nice.org.uk/guidance/ng240/resources/meningitis-bacterial-and-meningococcal-disease-recognition-diagnosis-and-management-pdf-66143949881029");
const abcde = source("meningitis-abcde", "Resuscitation Council UK · ABCDE og revurdering", "https://www.resus.org.uk/library/abcde-approach");
const sepsis = source("meningitis-who-sepsis", "WHO · Sepsis og organpåvirkning", "https://www.who.int/news-room/fact-sheets/detail/sepsis");

const headacheCase: LearningScenario = {
  id: "infection-case-headache", title: "En usædvanlig hovedpine", decisions: 2, startNodeId: "arrival",
  nodes: [
    {
      id: "arrival", kind: "decision", stage: 1,
      observation: "En 19-årig har feber og kraftig hovedpine. På en time er hun blevet forvirret. Du ser intet udslæt.",
      readings: [{ label: "Temperatur", value: "39,2", unit: "°C" }, { label: "Puls", value: "118", unit: "/min" }],
      prompt: "Hvad prioriterer du?",
      choices: [
        { id: "observe", label: "Afvent et mere typisk hudfund", feedback: "Det er farligt at vente på udslæt. Vurdér straks ABCDE, tilkald hjælp, og sørg for akut indlæggelse efter lokal instruks.", nextNodeId: "recheck" },
        { id: "urgent", label: "ABCDE, hjælp og akut indlæggelse", feedback: "Ny forvirring er et faresignal. Meld mistanke om meningitis med det samme. Følg lokal instruks.", nextNodeId: "handover" },
      ],
    },
    {
      id: "handover", kind: "decision", stage: 2,
      observation: "Under revurderingen ser du nye små hudblødninger, der breder sig. Hænderne er kolde.",
      prompt: "Hvad tilføjer du til meldingen?",
      choices: [
        { id: "risk", label: "Nye fund og mistanke om sepsis", feedback: "Beskriv både hud, kredsløb og tidsforløb. Meningokoksygdom med sepsis skal nu mistænkes.", nextNodeId: "skin-summary" },
        { id: "proof", label: "Meningokokker er nu påvist", feedback: "Fundene styrker mistanken. De bestemmer hverken bakterien eller graden af kredsløbspåvirkning alene.", nextNodeId: "skin-summary" },
      ],
    },
    {
      id: "recheck", kind: "decision", stage: 2,
      observation: "Teamet har iværksat akut hjælp. Der er stadig intet udslæt. Patienten er nu svær at vække.",
      prompt: "Hvad ændrer din vurdering mest?",
      choices: [
        { id: "clear", label: "Huden ser fortsat normal ud", feedback: "Huden kan stadig se normal ud ved alvorlig sygdom. Tag straks hånd om den faldende bevidsthed.", nextNodeId: "contact-summary" },
        { id: "drowsy", label: "Kontakten bliver dårligere", feedback: "Gentag straks ABCDE fra luftvejen, støt truede funktioner inden for din kompetence, og meld forværringen.", nextNodeId: "contact-summary" },
      ],
    },
    { id: "skin-summary", kind: "summary", observation: "Der kom nye hudblødninger under forløbet.",
      points: ["Mistanken var akut allerede før hudfundene.", "Meld udviklingen og muligheden for både meningitis og sepsis."] },
    { id: "contact-summary", kind: "summary", observation: "Bevidstheden faldt uden synligt udslæt.",
      points: ["Faldende bevidsthed kan true luftvejen.", "Fortæl, hvornår patienten sidst var i normal kontakt, og hvordan hun reagerer nu."] },
  ],
};

export const meningitisTopic: LearningTopic = {
  id: "infection-meningitis", title: "Meningitis og meningokoksygdom",
  objective: "Genkend faresignaler med og uden udslæt, og meld mistanke om meningitis eller sepsis.",
  minutes: 8, level: "Elev", legacyLessonIds: ["clinical-sepsis"], prerequisites: ["infection-sepsis"],
  steps: [
    {
      id: "meningitis-lining", title: "Hvor sidder betændelsen?",
      body: ["Hjernehinderne omslutter hjernen og fortsætter omkring rygmarven. Betændelse i hinderne kaldes meningitis. Både virus og bakterier kan være årsagen."],
      illustration: { id: "neuro-brain-sagittal", focus: ["cerebrum", "spinal-cord"], caption: "Find hjernen og overgangen til rygmarven. Selve hinderne er udeladt." },
      sourceIds: [definition.id, acute.id],
    },
    {
      id: "meningitis-overlap", title: "Én bakterie, to sygdomsbilleder",
      body: ["Meningokokker er bakterier, der kan overføres med dråber fra næse og svælg. Ved invasiv sygdom kan patienten få meningitis, sepsis eller begge dele i løbet af få timer."],
      diagram: { kind: "comparison", title: "Hvad er påvirket?", items: [
        { label: "Meningitis", detail: "Betændelse i hinderne omkring centralnervesystemet" },
        { label: "Sepsis", detail: "Livstruende organpåvirkning som følge af kroppens reaktion på infektion" },
      ] },
      sourceIds: [meningococcus.id, sepsis.id, signs.id],
    },
    {
      id: "meningitis-alarm", title: "Når kontakten ændrer sig",
      body: ["Feber, hovedpine, nakkestivhed og ny forvirring eller sløvhed giver tilsammen stærk mistanke om bakteriel meningitis. Reagér også på et alvorligt forløb, hvor et eller flere tegn mangler."],
      diagram: { kind: "comparison", title: "Spørg, hvad der er nyt", items: [
        { label: "Spædbarn", detail: "Sutter dårligere, virker sløvt eller er svært at trøste" },
        { label: "Ældre", detail: "Er pludselig forvirret, måske uden feber" },
      ], caption: "Tegnene kan have flere årsager. Sammenhold dem med patientens vanlige tilstand." },
      sourceIds: [acute.id, signs.id],
    },
    {
      id: "meningitis-skin", title: "Petekkier er små hudblødninger",
      body: ["Petekkier blegner ikke ved tryk. Breder de sig hurtigt hos en akut syg patient, skal du mistænke meningokoksygdom. Hudblødninger kan være svære at se på mørk hud.",
        "Se efter forandringer på hele kroppen og i øjnenes bindehinder. En patient kan have meningokoksygdom uden synligt udslæt."],
      clinical: "Ved mistanke om meningitis eller meningokoksygdom skal patienten indlægges akut. Tilkald hjælp, gentag ABCDE, og følg lokal instruks om smittebeskyttelse og behandling.",
      sourceIds: [acute.id, signs.id, meningococcus.id, abcde.id],
    },
    {
      id: "meningitis-infant", title: "Fire måneder og svær at vække", body: [], sourceIds: [signs.id, acute.id],
      check: {
        id: "theory-meningitis-infant", kind: "choice", prompt: "Et spædbarn med feber er svært at vække og spiser næsten intet. Hvad betyder det, at du ikke ser nakkestivhed?",
        options: [{ id: "unlikely", text: "Meningitis er nu usandsynlig" }, { id: "urgent", text: "Barnet kræver fortsat akut vurdering" }, { id: "skin", text: "Kun hudfund kan afklare det" }], correct: "urgent",
        explanation: "Nakkestivhed kan mangle hos spædbørn. Svækket kontakt kræver straks ABCDE og akut hjælp. Mistanke om meningitis kræver akut indlæggelse.",
        concept: "Spædbarnets faresignaler", revisitStepId: "meningitis-alarm", sourceIds: [signs.id, acute.id, abcde.id],
      },
    },
    { id: "meningitis-headache", title: "Hovedpine og feber", body: [], scenario: headacheCase, sourceIds: [acute.id, signs.id, meningococcus.id, abcde.id, sepsis.id] },
  ],
  assessment: [
    {
      id: "theory-meningitis-match", kind: "match", prompt: "Forbind de tre begreber med deres betydning.",
      left: [{ id: "meningitis", text: "Meningitis" }, { id: "meningococcus", text: "Meningokok" }, { id: "petechia", text: "Petekkie" }],
      right: [{ id: "spot", text: "Lille hudblødning" }, { id: "inflammation", text: "Hindebetændelse" }, { id: "bacterium", text: "En bakterie" }],
      correct: { meningitis: "inflammation", meningococcus: "bacterium", petechia: "spot" },
      explanation: "Meningokokker er én mulig årsag til meningitis. Petekkier er et fund, som kan ses ved flere sygdomme.",
      concept: "Sygdom, årsag og fund", revisitStepId: "meningitis-overlap", sourceIds: [acute.id, meningococcus.id, signs.id],
    },
    {
      id: "theory-meningitis-skin", kind: "multi", prompt: "Hvilke to udsagn gælder ved mistanke om meningokoksygdom?",
      options: [{ id: "early", text: "Uden udslæt kan man afvente" }, { id: "spread", text: "Hurtig spredning af petekkier er et faresignal" }, { id: "visible", text: "Petekkier kan være svære at se på mørk hud" }, { id: "proof", text: "Petekkier beviser årsagen" }],
      correct: ["spread", "visible"], explanation: "Se efter hudblødninger, men vent aldrig på dem. Meningokoksygdom kan udvikle sig hurtigt uden udslæt.",
      concept: "Hudfund og deres begrænsning", revisitStepId: "meningitis-skin", sourceIds: [signs.id, meningococcus.id],
    },
    {
      id: "theory-meningitis-sepsis", kind: "choice", prompt: "En febril patient har hurtigt tiltagende hudblødninger og faldende blodtryk. Nakken bevæges frit. Hvad overvejer du?",
      options: [{ id: "neck", text: "Frit bevægelig nakke taler imod sepsis" }, { id: "both", text: "Meningokoksepsis kræver samtidig meningitis" }, { id: "sepsis", text: "Mulig meningokoksepsis uden meningitis" }],
      correct: "sepsis", explanation: "Meningokokker kan give sepsis uden tegn på meningitis. Reagér akut på kredsløbspåvirkningen, og meld mistanken.",
      concept: "Sepsis uden nakkestivhed", revisitStepId: "meningitis-overlap", sourceIds: [meningococcus.id, signs.id, abcde.id],
    },
    {
      id: "theory-meningitis-oral", kind: "oral", prompt: "En 72-årig med hovedpine og feber er nu svær at vække. Ingen synlige hudblødninger. Giv en kort akut melding.",
      points: ["Beskriv tidsforløbet og den faldende bevidsthed.", "Meld mistanke om meningitis trods manglende udslæt.", "Bed om akut hjælp, og oplys aktuelle ABCDE-fund, så snart de foreligger."],
      explanation: "Forværringen kræver straks revurdering fra A og akut indlæggelse. Angiv, hvilke oplysninger der endnu mangler.",
      concept: "Akut melding ved forværring", revisitStepId: "meningitis-headache", sourceIds: [acute.id, signs.id, abcde.id],
    },
  ],
  sources: [definition, acute, meningococcus, signs, abcde, sepsis],
  review: { status: "independent-review-required", notes: ["Gennemgå aldersforskelle, synlighed af petekkier og præhospital eskalation med kliniker. Regional behandling, ledsagelse og håndtering af eksponering følger gældende instrukser."] },
};
