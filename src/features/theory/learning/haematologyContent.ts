import type { LearningScenario, LearningTopic, Source } from "./types";

const lh = "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/";
const source = (id: string, title: string, url: string, scope: Source["scope"] = "clinical"): Source =>
  ({ id, title, url, scope, checked: "2026-12-15" });
const anaemia = source("blood-lh-anaemia", "Lægehåndbogen · Anæmi", lh + "blod/symptomer-og-tegn/anaemi/");
const hb = source("blood-lh-hb", "Lægehåndbogen · Hæmoglobin som koncentrationsmål", lh + "undersoegelser-og-proever/klinisk-biokemi/blodproever/haemoglobin/");
const oxygen = source("blood-oxygen-content", "Breathe · Iltmætning, iltindhold og levering", "https://pmc.ncbi.nlm.nih.gov/articles/PMC4666443/", "physiology");
const abcde = source("blood-abcde", "Resuscitation Council UK · ABCDE og revurdering", "https://www.resus.org.uk/library/abcde-approach");
const bleeding = source("blood-lh-bleeding", "Lægehåndbogen · Blødningstendens", lh + "blod/symptomer-og-tegn/bloedningstendens/");
const clotting = source("blood-msd-clotting", "MSD Manual · Blodplader og fibrindannelse", "https://www.msdmanuals.com/home/blood-disorders/blood-clotting-process/how-blood-clots", "physiology");
const platelets = source("blood-lh-platelets", "Lægehåndbogen · Trombocytter", lh + "undersoegelser-og-proever/klinisk-biokemi/blodproever/trombocytter/");
const neutrophils = source("blood-lh-neutrophils", "Lægehåndbogen · Neutrofile leukocytter", lh + "undersoegelser-og-proever/klinisk-biokemi/blodproever/neutrofile-leukocytter/");
const marrow = source("blood-aml-cells", "Patienthåndbogen · Knoglemarvssvigt ved akut myeloid leukæmi", "https://www.sundhed.dk/borger/patienthaandbogen/blod/sygdomme/blodkraeft/akut-myeloid-leukaemi-oversigt/");
const aml = source("blood-lh-aml", "Lægehåndbogen · Akut myeloid leukæmi", lh + "blod/tilstande-og-sygdomme/leukaemier/akut-myeloid-leukaemi/");
const neutropenia = source("blood-lh-neutropenia", "Lægehåndbogen · Neutropeni", lh + "blod/tilstande-og-sygdomme/oevrige-sygdomme/neutropeni/");
const oncology = source("blood-lh-oncology", "Lægehåndbogen · Onkologiske akutsituationer", lh + "kraeft/tilstande-og-sygdomme/onkologi/onkologiske-akutsituationer/");
const sepsis = source("blood-nice-cg151", "NICE CG151 · Mistanke om neutropen sepsis, afsnit 1.3", "https://www.nice.org.uk/guidance/cg151/resources/neutropenic-sepsis-prevention-and-management-in-people-with-cancer-pdf-35109626262469");

const chemotherapyCase: LearningScenario = {
  id: "blood-case-chemotherapy", title: "Utilpas efter kemoterapi", decisions: 2, startNodeId: "arrival",
  nodes: [
    {
      id: "arrival", kind: "decision", stage: 1,
      observation: "En mand i kemoterapi er blevet sløj og forvirret siden i morges. Du finder ingen oplagt infektionskilde.",
      readings: [{ label: "Temperatur", value: "37,4", unit: "°C" }, { label: "RF", value: "26", unit: "/min" }],
      prompt: "Hvad prioriterer du?",
      choices: [
        { id: "urgent", label: "Akut vurdering for mulig sepsis", feedback: "Gentag ABCDE, tilkald hjælp, og meld mistanken. Alvorlig infektion ved neutropeni kan være svær at få øje på.", nextNodeId: "history" },
        { id: "wait", label: "Afvent feber før akut vurdering", feedback: "Det er farligt at vente. Ændret kontakt kræver straks ABCDE og hjælp. Meld mulig sepsis trods temperaturen.", nextNodeId: "focus" },
      ],
    },
    {
      id: "history", kind: "decision", stage: 2,
      observation: "Familien viser et prøvesvar fra før seneste kur. Dengang var antallet af neutrofile normalt.",
      prompt: "Hvad siger den gamle prøve?",
      choices: [
        { id: "normal", label: "Infektionsforsvaret er bevaret", feedback: "Kemoterapi kan have hæmmet knoglemarven siden prøven. Den siger ikke, hvordan immunforsvaret fungerer i dag.", nextNodeId: "timing" },
        { id: "past", label: "Vi mangler det aktuelle tal", feedback: "Netop. Oplys tidspunktet for prøven og kuren. Afvent ikke nye blodprøver før akut vurdering.", nextNodeId: "timing" },
      ],
    },
    {
      id: "focus", kind: "decision", stage: 2,
      observation: "Teamet har tilkaldt hjælp. Patienten har hverken hoste eller svie ved vandladning. Han er stadig forvirret.",
      prompt: "Hvordan melder du det?",
      choices: [
        { id: "unknown", label: "Mulig sepsis, ukendt fokus", feedback: "Giv både fund og usikkerhed videre. Ved svær neutropeni kan de lokale tegn være beskedne.", nextNodeId: "risk" },
        { id: "adverse", label: "Sandsynligvis kun en bivirkning", feedback: "Bivirkninger er mulige, men neutropeni efter kemoterapi kan netop gøre en infektion svær at opdage.", nextNodeId: "risk" },
      ],
    },
    { id: "timing", kind: "summary", observation: "Den tidligere prøve beskriver tiden før kuren.",
      points: ["Knyt prøvesvar og behandling til datoer.", "Brug aktuelle fund til at begrunde behovet for akut hjælp."] },
    { id: "risk", kind: "summary", observation: "Infektionskilden er fortsat ukendt.",
      points: ["Mulig sepsis under kemoterapi kræver akut hospitalsvurdering.", "Meld din mistanke, patientens ændrede kontakt og de målte værdier."] },
  ],
};

export const haematologyTopics: readonly LearningTopic[] = [
  {
    id: "blood-anaemia", title: "Anæmi og akut blodtab",
    objective: "Skeln mellem iltmætning, hæmoglobin og blodvolumen, når en patient er bleg og forpustet.",
    minutes: 7, level: "Elev", legacyLessonIds: ["blood"], prerequisites: ["blood"],
    steps: [
      {
        id: "anaemia-concentration", title: "Hvad mangler der ved anæmi?",
        body: ["Anæmi betyder, at koncentrationen af hæmoglobin (Hb) i blodet er lav. Blodets samlede volumen kan godt være normalt."],
        illustration: { id: "resp-alveolar-wall", focus: ["erythrocyte"], caption: "Find den røde blodcelle. Hæmoglobinet inde i cellen binder ilt." },
        sourceIds: [anaemia.id, hb.id, oxygen.id],
      },
      {
        id: "anaemia-causes", title: "Tre veje til lavt Hb",
        body: ["Ved gentagne blødninger mister kroppen også jern. Det kan gøre det svært at danne nok nyt hæmoglobin."],
        diagram: { kind: "comparison", title: "Mekanismerne kan optræde sammen", items: [
          { label: "Tab", detail: "Fx blødning i tarmen" },
          { label: "Nedsat dannelse", detail: "Jernmangel begrænser dannelsen af Hb" },
          { label: "Hæmolyse", detail: "Røde blodceller nedbrydes for hurtigt" },
        ] },
        sourceIds: [anaemia.id, hb.id],
      },
      {
        id: "anaemia-delivery", title: "Samme SpO₂, mindre ilt",
        body: ["Ved anæmi kan patienten blive forpustet af at gå op ad trapper, selv med SpO₂ på 98 %. Blodet kan bære mindre ilt pr. liter, selv om en høj andel af bindingsstederne er optaget."],
        diagram: { kind: "sequence", title: "Ved samme mætning og minutvolumen", items: [
          { label: "Lavere Hb", detail: "Færre bindingssteder pr. liter" },
          { label: "Lavere iltindhold", detail: "Mindre Hb-bundet ilt pr. liter" },
          { label: "Lavere levering", detail: "Mindre Hb-bundet ilt pr. minut" },
        ] },
        sourceIds: [anaemia.id, oxygen.id],
      },
      {
        id: "anaemia-model", title: "Kan mere flow opveje lavt Hb?",
        body: ["Her ser du kun Hb-bundet ilt i en forenklet model."],
        model: { kind: "oxygenTransport", task: "Sæt Hb på 80 %. Hæv minutvolumen til 125 %. Sammenlign søjlerne." },
        sourceIds: [oxygen.id],
      },
      {
        id: "anaemia-early-loss", title: "Blodet kan mangle før Hb falder",
        body: ["Ved en akut blødning mister patienten både plasma og røde blodceller. Der er mindre blod i kredsløbet, men i starten kan hver liter stadig indeholde omtrent lige meget Hb.",
          "Når væske senere trænger ind fra vævet, fortyndes blodet. Et tidligt Hb inden for normalområdet kan derfor skjule et stort blodtab."],
        clinical: "Spørg til blødning, sort afføring og kraftige menstruationer. Vurdér blandt andet hud, puls, blodtryk og kontakt igen, hvis tilstanden ændrer sig.",
        sourceIds: [anaemia.id, hb.id, abcde.id],
      },
      {
        id: "anaemia-check", title: "En tidlig blodprøve", body: [], sourceIds: [anaemia.id, hb.id],
        check: {
          id: "theory-anaemia-early", kind: "choice", prompt: "En patient har kastet blod op og er nu klam og svimmel. Hb var normalt lige efter blødningen. Hvordan tolker du det?",
          options: [{ id: "loss", text: "Der kan stadig være et stort blodtab" }, { id: "volume", text: "Blodvolumen må være bevaret" }, { id: "stopped", text: "Blødningen må være ophørt" }],
          correct: "loss", explanation: "Hb er en koncentration. Vurdér straks kredsløbet og den mulige blødning uanset det tidlige prøvesvar.",
          concept: "Tidligt Hb ved blødning", revisitStepId: "anaemia-early-loss", sourceIds: [anaemia.id, hb.id, abcde.id],
        },
      },
    ],
    assessment: [
      {
        id: "theory-anaemia-causes", kind: "match", prompt: "Hvilken mekanisme ses i hvert eksempel?",
        left: [{ id: "iron", text: "Mangel på jern" }, { id: "gut", text: "Blødning i tarmen" }, { id: "lysis", text: "Hæmolyse" }],
        right: [{ id: "loss", text: "Blodtab" }, { id: "breakdown", text: "Øget nedbrydning" }, { id: "production", text: "Nedsat Hb-dannelse" }],
        correct: { iron: "production", gut: "loss", lysis: "breakdown" },
        explanation: "En tarmblødning medfører direkte blodtab. Fortsætter tabet, kan jernmangel også hæmme dannelsen af Hb.",
        concept: "Årsager til anæmi", revisitStepId: "anaemia-causes", sourceIds: [anaemia.id],
      },
      {
        id: "theory-anaemia-model", kind: "scale", prompt: "Hb er 80 % af udgangspunktet og minutvolumen 125 %. Iltmætningen er uændret. Hvor stor er leveringen af Hb-bundet ilt i modellen?",
        min: 0, max: 150, step: 5, answer: 100, tolerance: 0, unit: "%",
        explanation: "80 % × 1,25 giver 100 %. Mere flow opvejer her det lavere iltindhold. Modellen forudsiger ikke, om en patient kan øge sit minutvolumen.",
        concept: "Iltindhold og minutvolumen", revisitStepId: "anaemia-model", sourceIds: [oxygen.id],
      },
      {
        id: "theory-anaemia-history", kind: "multi", prompt: "En patient med tiltagende træthed har SpO₂ på 99 %. Hvilke to oplysninger peger på muligt blodtab?",
        options: [{ id: "stool", text: "Sort, tjærelignende afføring" }, { id: "signal", text: "Stabilt signal fra pulsoximeteret" }, { id: "periods", text: "Kraftige menstruationer" }, { id: "iron", text: "Lavt jernindhold i kosten" }],
        correct: ["stool", "periods"], explanation: "Sort afføring kan skyldes blødning. Kraftige menstruationer kan give betydeligt tab. Jernfattig kost kan bidrage til jernmangel uden blødning.",
        concept: "Mulige blødningskilder", revisitStepId: "anaemia-early-loss", sourceIds: [anaemia.id, hb.id],
      },
      {
        id: "theory-anaemia-oral", kind: "oral", prompt: "En patient med kendt anæmi spørger, hvordan hun kan blive forpustet med SpO₂ på 98 %. Forklar det kort.",
        points: ["Mætningen beskriver, hvor stor en andel af bindingsstederne der bærer ilt.", "Ved lavt Hb er der færre bindingssteder pr. liter.", "Åndenød kan også have andre årsager og skal vurderes."],
        explanation: "Sammenhold iltmætningen med symptomer og øvrige fund. SpO₂ måler ikke Hb.",
        concept: "Forklar en høj iltmætning", revisitStepId: "anaemia-delivery", sourceIds: [oxygen.id, anaemia.id, abcde.id],
      },
    ],
    sources: [anaemia, hb, oxygen, abcde],
    review: { status: "independent-review-required", notes: ["Kontrollér skellet mellem anæmi og akut blodtab. Den relative iltmodel udelader opløst ilt og er ikke et behandlingsmål."] },
  },
  {
    id: "blood-haemostasis", title: "Blødningstendens og hæmofili",
    objective: "Knyt blødningsmønstre til blodplader og koagulation, og find de oplysninger, der ændrer din mistanke.",
    minutes: 6, level: "Elev", legacyLessonIds: ["blood"], prerequisites: ["blood"],
    steps: [
      {
        id: "haemostasis-plug", title: "Hvordan lukker et lille karbrud?",
        body: ["Kroppens måde at standse en blødning på kaldes hæmostase. Ved en karskade arbejder blodplader og koagulationsproteiner sammen."],
        diagram: { kind: "comparison", title: "To processer, der overlapper", items: [
          { label: "Blodplader", detail: "Hæfter ved skaden og danner en prop" },
          { label: "Koagulation", detail: "Danner et net af fibrin, der styrker proppen" },
        ] },
        sourceIds: [clotting.id, bleeding.id],
      },
      {
        id: "haemostasis-platelets", title: "Næseblod og nye blå mærker",
        body: ["Trombocytter er blodplader. Er der for få, kaldes det trombocytopeni. Selv ved et normalt antal kan funktionen være nedsat, fx på grund af medicin."],
        diagram: { kind: "comparison", title: "Se på hud og slimhinder", items: [
          { label: "Hud", detail: "Små punktformede blødninger eller blå mærker" },
          { label: "Slimhinder", detail: "Gentagne blødninger fra næse eller tandkød" },
        ], caption: "Mønstret giver et spor. Andre tilstande kan give samme fund." },
        sourceIds: [bleeding.id, marrow.id, platelets.id, clotting.id],
      },
      {
        id: "haemostasis-factor", title: "En blødning kan ligge i et led",
        body: ["Hæmofili A skyldes mangel på virksom faktor VIII og hæmofili B mangel på virksom faktor IX. Begge dele hæmmer koagulationen. En ny hævelse i et led eller en muskel kan skyldes blødning."],
        illustration: { id: "locomotor-joint", focus: ["joint-space"], caption: "Find ledhulen, hvor blod kan samle sig. Figuren viser et normalt led." },
        sourceIds: [bleeding.id, clotting.id],
      },
      {
        id: "haemostasis-history", title: "Hvilke oplysninger mangler du?",
        body: ["En patient med næseblod fortæller, at en tandudtrækning gav langvarig blødning. Spørg til andre blødninger, kendt blødersygdom, familiehistorie og medicin.",
          "Start med aktuelle trusler mod luftvej og kredsløb. Indhent sygehistorien sideløbende, når det er muligt."],
        sourceIds: [bleeding.id, abcde.id],
      },
      {
        id: "haemostasis-check", title: "Hævet knæ uden sår", body: [], sourceIds: [bleeding.id],
        check: {
          id: "theory-haemostasis-knee", kind: "choice", prompt: "En patient med hæmofili har et hævet knæ uden sår. Hvad bør indgå i vurderingen?",
          options: [{ id: "skin", text: "Intakt hud udelukker blødning" }, { id: "platelet", text: "Hæmofili sænker antallet af blodplader" }, { id: "joint", text: "Der kan være blod i leddet" }],
          correct: "joint", explanation: "Blødning i et led kan opstå uden synligt sår ved hæmofili. Hævelsen alene beviser ikke årsagen.",
          concept: "Mistanke om ledblødning", revisitStepId: "haemostasis-factor", sourceIds: [bleeding.id],
        },
      },
    ],
    assessment: [
      {
        id: "theory-haemostasis-classify", kind: "classify", prompt: "Hvilken del af hæmostasen er direkte berørt?",
        items: [{ id: "count", text: "Trombocytopeni" }, { id: "eight", text: "Mangel på faktor VIII" }, { id: "nine", text: "Mangel på faktor IX" }],
        categories: [{ id: "coagulation", text: "Koagulationsfaktorer" }, { id: "platelets", text: "Blodplader" }],
        correct: { count: "platelets", eight: "coagulation", nine: "coagulation" },
        explanation: "Ved trombocytopeni mangler der blodplader. Faktor VIII og IX er proteiner, som indgår i koagulationen.",
        concept: "Blodplade eller koagulationsfaktor", revisitStepId: "haemostasis-factor", sourceIds: [bleeding.id, clotting.id],
      },
      {
        id: "theory-haemostasis-net", kind: "short", prompt: "Hvilket protein danner trådene i nettet, der styrker blodpladeproppen? Skriv ét ord.",
        correct: "fibrin", accepted: ["fibrinet"],
        explanation: "Fibrin danner nettet. Fibrinogen er det opløste protein, som trombin omdanner til fibrin.",
        concept: "Stabilisering af proppen", revisitStepId: "haemostasis-plug", sourceIds: [clotting.id],
      },
      {
        id: "theory-haemostasis-count", kind: "choice", prompt: "En patient med gentagne slimhindeblødninger har normalt trombocyttal. Hvad kan du slutte?",
        options: [{ id: "normal", text: "Blodpladerne fungerer normalt" }, { id: "function", text: "Blodpladernes funktion kan stadig være påvirket" }, { id: "factor", text: "Årsagen er en koagulationsdefekt" }],
        correct: "function", explanation: "Et tal beskriver mængden af blodplader. Funktionen og andre årsager til blødning kræver en særskilt vurdering.",
        concept: "Antal og funktion", revisitStepId: "haemostasis-platelets", sourceIds: [bleeding.id, clotting.id],
      },
      {
        id: "theory-haemostasis-oral", kind: "oral", prompt: "En patient har gentagne næseblødninger og mange blå mærker. Hvad vil du spørge om, når vitale funktioner er vurderet?",
        points: ["Spørg til debut, andre blødninger og tidligere indgreb.", "Afklar medicin og kendt blødersygdom hos patienten eller i familien.", "Beskriv fundene uden at fastslå årsagen."],
        explanation: "Blødning fra flere steder kan tyde på en generel blødningstendens. Sygehistorien hjælper med at skelne mulige årsager.",
        concept: "Blødningsanamnese", revisitStepId: "haemostasis-history", sourceIds: [bleeding.id, abcde.id],
      },
    ],
    sources: [clotting, bleeding, marrow, platelets, abcde],
    review: { status: "independent-review-required", notes: ["Kontrollér blødningsmønstre som kliniske spor. Ingen regional ordination, faktorsubstitution eller beslutning om medicinpause."] },
  },
  {
    id: "blood-marrow", title: "Leukæmi og neutropeni",
    objective: "Forklar, hvorfor knoglemarvssvigt kan føre til både blødning og infektion, og genkend akut sygdom efter kemoterapi.",
    minutes: 8, level: "Elev", legacyLessonIds: ["blood"], prerequisites: ["blood-anaemia", "blood-haemostasis"],
    steps: [
      {
        id: "marrow-production", title: "Blodceller dannes i knoglemarven",
        body: ["I den røde knoglemarv dannes røde og hvide blodceller. Også blodpladerne stammer herfra. De afsnøres fra store celler i marven."],
        illustration: { id: "locomotor-bone", focus: ["spongy", "marrow"], caption: "Se rummene i knoglen. Farven i tegningen fortæller ikke, hvor aktiv bloddannelsen er." },
        sourceIds: [marrow.id, aml.id, platelets.id],
      },
      {
        id: "marrow-failure", title: "Hvad sker der ved akut leukæmi?",
        body: ["Ved akut myeloid leukæmi (AML) deler umodne celler sig ukontrolleret. De fortrænger den normale bloddannelse i knoglemarven."],
        diagram: { kind: "comparison", title: "Tre følger af nedsat produktion", items: [
          { label: "Færre røde blodceller", detail: "Træthed og åndenød" },
          { label: "Færre blodplader", detail: "Blå mærker og blødning fra slimhinder" },
          { label: "Færre neutrofile", detail: "Større risiko for alvorlig infektion" },
        ] },
        sourceIds: [marrow.id, aml.id, neutropenia.id],
      },
      {
        id: "marrow-neutrophils", title: "Hvilke hvide blodceller tæller vi?",
        body: ["Neutrofile granulocytter er hvide blodceller, der blandt andet bekæmper bakterier. Neutropeni betyder, at der er for få af dem i blodet.",
          "Ved AML kan det samlede antal hvide blodceller være højt, fordi der er mange umodne celler. En optælling af de forskellige typer kaldes en differentialtælling."],
        clinical: "Et højt samlet tal garanterer derfor ikke et velfungerende infektionsforsvar.",
        sourceIds: [neutrophils.id, neutropenia.id, aml.id, marrow.id],
      },
      {
        id: "marrow-treatment", title: "Efter kemoterapi kan tegnene være få",
        body: ["Kemoterapi kan hæmme knoglemarven. Ved svær neutropeni kan de lokale tegn på infektion være svage. Feber kan være det eneste tegn."],
        diagram: { kind: "sequence", title: "Når patienten bliver akut dårlig", items: [
          { label: "Overvej sepsis", detail: "Reagér også uden målt feber" },
          { label: "Søg akut hjælp", detail: "Vurdér ABCDE og meld mistanken med det samme" },
          { label: "Giv forløbet videre", detail: "Oplys seneste kur, ændringer og aktuelle fund" },
        ], caption: "Ved mistanke om neutropen sepsis kræves straks hospitalsvurdering efter lokal instruks." },
        sourceIds: [sepsis.id, neutropenia.id, oncology.id, abcde.id],
      },
      {
        id: "marrow-check", title: "Hvad fortæller leukocyttallet?", body: [], sourceIds: [aml.id, neutropenia.id],
        check: {
          id: "theory-marrow-cell-count", kind: "choice", prompt: "En patient med AML har mange hvide blodceller. Hvilken oplysning har du brug for, hvis du vil afklare neutropeni?",
          options: [{ id: "platelets", text: "Antallet af blodplader" }, { id: "neutrophils", text: "Det aktuelle antal neutrofile pr. liter" }, { id: "hb", text: "Hæmoglobinkoncentrationen" }],
          correct: "neutrophils", explanation: "Det samlede leukocyttal kan også omfatte umodne celler. Neutropeni afgøres ud fra det absolutte antal neutrofile pr. liter.",
          concept: "Leukocytter og neutrofile", revisitStepId: "marrow-neutrophils", sourceIds: [neutropenia.id, aml.id],
        },
      },
      { id: "marrow-chemotherapy", title: "Ny forvirring efter kemoterapi", body: [], scenario: chemotherapyCase, sourceIds: [neutropenia.id, oncology.id, sepsis.id, abcde.id] },
    ],
    assessment: [
      {
        id: "theory-marrow-functions", kind: "match", prompt: "Hvilken funktion påvirkes mest direkte, når der er mangel på hver type?",
        left: [{ id: "neutrophils", text: "Neutrofile" }, { id: "platelets", text: "Blodplader" }, { id: "red", text: "Røde blodceller" }],
        right: [{ id: "oxygen", text: "Ilttransport" }, { id: "defence", text: "Bakterieforsvar" }, { id: "plug", text: "Blodpladeprop" }],
        correct: { neutrophils: "defence", platelets: "plug", red: "oxygen" },
        explanation: "Flere funktioner kan svigte samtidig, når den normale bloddannelse i knoglemarven bliver hæmmet.",
        concept: "Følger af knoglemarvssvigt", revisitStepId: "marrow-failure", sourceIds: [marrow.id, aml.id, neutrophils.id, neutropenia.id, clotting.id, oxygen.id],
      },
      {
        id: "theory-marrow-signs", kind: "multi", prompt: "En patient i kemoterapi får feber. Hvilke to forhold gør, at du skal tænke på alvorlig infektion?",
        options: [{ id: "suppression", text: "Kuren kan hæmme bloddannelsen" }, { id: "focus", text: "Fravær af hoste beviser sepsis" }, { id: "subtle", text: "Lokale tegn kan mangle ved svær neutropeni" }, { id: "confirmed", text: "Feber bekræfter neutropeni" }],
        correct: ["suppression", "subtle"], explanation: "Overvej straks neutropen sepsis. Feberen kan stå alene. En blodprøve skal vise, om patienten har neutropeni.",
        concept: "Infektion med få tegn", revisitStepId: "marrow-treatment", sourceIds: [neutropenia.id, oncology.id, sepsis.id],
      },
      {
        id: "theory-marrow-priority", kind: "choice", prompt: "En patient i kemoterapi er blevet sløv og har kendt svær neutropeni. Temperaturen er 37,2 °C. Hvad vejer tungest?",
        options: [{ id: "temperature", text: "Temperaturen taler for at vente" }, { id: "current", text: "Den nye sløvhed kræver akut vurdering" }, { id: "lab", text: "En ny blodprøve skal foreligge først" }],
        correct: "current", explanation: "Søg akut hjælp og vurdér straks ABCDE. Mistanke om neutropen sepsis kræver akut hospitalsvurdering, også uden feber.",
        concept: "Ny sygdom under kemoterapi", revisitStepId: "marrow-chemotherapy", sourceIds: [sepsis.id, abcde.id],
      },
      {
        id: "theory-marrow-oral", kind: "oral", prompt: "En pårørende spørger, hvorfor en patient med AML både får blå mærker og infektioner. Forklar det uden forkortelser.",
        points: ["Umodne celler fortrænger normal bloddannelse.", "For få blodplader gør det sværere at standse små blødninger.", "For få fungerende forsvarsceller gør infektioner sværere at bekæmpe."],
        explanation: "Symptomerne kan have en fælles årsag i knoglemarven, selv om de ser meget forskellige ud.",
        concept: "Forklar knoglemarvssvigt", revisitStepId: "marrow-failure", sourceIds: [marrow.id, aml.id, neutropenia.id, clotting.id],
      },
    ],
    sources: [marrow, aml, platelets, neutrophils, neutropenia, oncology, sepsis, abcde, clotting, oxygen],
    review: { status: "independent-review-required", notes: ["AML er ét eksempel på marvsvigt. Gennemgå akut forværring under kemoterapi med hæmatolog og præhospital kliniker. Ingen universel temperaturgrænse eller lokal antibiotikainstruks."] },
  },
];
