import type { GuidedLesson, GuidedStep } from "../guidedModules/types";
import type { DrugCalcTopic } from "./drugCalcContent";
import { syringeSpec, type SyringeSpec } from "./syringeGeometry";

// Original, fictional labels and equipment. All values are fixed teaching examples.
export type DrugGraphic =
  | { kind: "tray"; labels: { code: string; name: string; strength: string }[] }
  | { kind: "label"; name: string; strength: string; detail: string }
  | { kind: "readings"; title: string; rows: [string, string][] }
  | { kind: "syringe"; spec: SyringeSpec; volume: number }
  | { kind: "mixture"; stock: number; added: number }
  | { kind: "calculation"; goal: string; units: string; math: string; check: string };

const curriculum = {
  title: "U/NORD · Farmakologi 2, s. 33 og Præhospitalt virke 5, s. 43–44",
  url: "https://unord.dk/files/media/document/LUP%20Ambulancebehandler%20af%2001.08.2024%20vers%201.0.pdf",
};
const calculation = {
  title: "Gloucestershire Hospitals NHS · IV Drug Calculation",
  url: "https://www.gloshospitals.nhs.uk/media/documents/IV_Drug_Calculation_Test_practice_papers.pdf",
};
const prefixes = {
  title: "BIPM · SI-præfikser, herunder milli og mikro",
  url: "https://www.bipm.org/en/measurement-units/si-prefixes",
};
const safety = {
  title: "Styrelsen for Patientsikkerhed · Forveksling af styrker og enheder ved opioider",
  url: "https://stps.dk/sundhedsfaglig/viola-viden-og-laering/risikoomraader/risikosituationslaegemidler/opioider",
};
const drops = {
  title: "East London NHS · Drug calculations, bilag 2 om dråbefaktor",
  url: "https://elft.nhs.uk/sites/default/files/Administration%20of%20Intravenous%20Medication%20Policy%203.0.pdf#page=31",
};
const dilution = {
  title: "University of Massachusetts Amherst · Making Dilutions",
  url: "https://wahoo.cns.umass.edu/sites/default/files/2019-06/Dilutions.pdf",
};
const oxygen = {
  title: "WHO · Foundations of medical oxygen systems, tabel 2.2",
  url: "https://www.who.int/publications/i/item/WHO-2019-nCoV-Clinical-Oxygen-2023.1",
};

const train = (topic: DrugCalcTopic, label: string): GuidedLesson["practice"] =>
  ({ mode: "drug", topics: [topic], label });
const label = (name: string, strength: string, detail: string): DrugGraphic =>
  ({ kind: "label", name, strength, detail });

// The same four questions recur across very different calculations.
function example(id: string, title: string, problem: string, goal: string, units: string, math: string, check: string): GuidedStep {
  return {
    id, title, body: [problem], example: true,
    drug: { kind: "calculation", goal, units, math, check },
  };
}

export const drugLessons: GuidedLesson[] = [
  {
    id: "drug-units", title: "Enheder og decimalkomma",
    objective: "Omregn mellem milligram og mikrogram, og tjek, hvor kommaet skal stå.",
    practice: train("conversion", "Træn enheder"), sources: [curriculum, prefixes, calculation, safety],
    steps: [
      {
        id: "units-start", title: "Hvilken enhed skal du ende med?",
        body: [
          "Læs spørgsmålet først. Fra mg til mikrogram ganger du med 1000. Den anden vej deler du med 1000. Mængden er den samme.",
          "Skriv et nul foran kommaet, som i 0,5 mg. I øvelserne kan du bruge både komma og punktum.",
        ],
        drug: { kind: "readings", title: "Samme mængde i to enheder", rows: [
          ["1 gram (g)", "1000 mg"], ["1 milligram (mg)", "1000 µg"], ["1 liter (L)", "1000 mL"],
        ] },
      },
      example("units-example", "Fra mg til µg", "En fiktiv ordination lyder på 0,125 mg. Hvor mange mikrogram er det?",
        "Find mængden i µg.", "1 mg svarer til 1000 µg.",
        "0,125 × 1000 = 125 µg", "125 µg er en ottendedel af 1 mg. Det passer med 0,125 mg."),
      {
        id: "units-check", title: "Gå den anden vej", body: [],
        check: {
          kind: "numeric", prompt: "På en øvelsesetiket står der 350 µg. Hvor mange milligram er det?",
          answer: 0.35, unit: "mg", units: ["µg", "mg", "g"], decimals: 2,
          explanation: "350 µg er under 1000 µg, så svaret skal være under 1 mg. Divider 350 med 1000, så får du 0,35 mg.",
        },
      },
    ],
  },
  {
    id: "drug-strength", title: "Styrken på etiketten",
    objective: "Find styrken pr. mL, når etiketten viser det samlede indhold.",
    practice: train("strength", "Træn styrke"), sources: [curriculum, calculation, safety],
    steps: [
      {
        id: "strength-start", title: "Hele glasset eller én mL?",
        body: [
          "Her står der 24 mg i 6 mL. Det er indholdet i hele glasset.",
          "Styrken fortæller, hvor meget stof der er i én mL. Forestil dig, at du fordeler de 24 mg ligeligt på seks portioner.",
        ],
        drug: label("Stof A", "24 mg i 6 mL", "Samlet indhold i ét hætteglas"),
      },
      example("strength-example", "Fordel mængden", "Hvad er styrken, når 6 mL indeholder 24 mg?",
        "Find styrken i mg/mL.", "Mængden er i mg, og volumen er i mL.",
        "24 mg ÷ 6 mL = 4 mg/mL", "6 mL × 4 mg/mL giver de 24 mg på etiketten."),
      {
        id: "strength-check", title: "Læs et nyt hætteglas", body: [],
        drug: label("Stof B", "45 mg i 3 mL", "Samlet indhold i ét hætteglas"),
        check: {
          kind: "numeric", prompt: "Hvad er styrken i milligram pr. mL?",
          answer: 15, unit: "mg/mL", units: ["mg", "mL", "mg/mL"], decimals: 0,
          explanation: "45 mg fordelt på 3 mL giver 15 mg/mL. Hvis hver mL indeholdt 45 mg, ville der være 135 mg i glasset.",
        },
      },
    ],
  },
  {
    id: "drug-percentage", title: "Procent på posen",
    objective: "Omsæt en procentangivelse for masse pr. volumen til mg/mL og gram i hele posen.",
    practice: train("percentage", "Træn procent"), sources: [curriculum, calculation],
    steps: [
      {
        id: "percentage-start", title: "Hvad dækker procenten over?",
        body: [
          "Se efter, hvordan procenten er angivet. Her står der masse/volumen. Det betyder gram pr. 100 mL færdig opløsning.",
          "I denne pose er der 0,5 g i hver 100 mL. En dobbelt så stor pose med samme styrke ville indeholde dobbelt så mange gram.",
        ],
        drug: label("Øvelsesvæske A", "0,5 %", "Masse/volumen · 200 mL"),
      },
      example("percentage-example", "Hvor mange mg i én mL?", "Posen er mærket 0,5 % masse/volumen.",
        "Find styrken i mg/mL.", "0,5 g i 100 mL svarer til 500 mg i 100 mL.",
        "500 mg ÷ 100 mL = 5 mg/mL", "I 200 mL er der 1000 mg, altså 1 g. Det er to gange 0,5 g."),
      {
        id: "percentage-check", title: "Hele posen", body: [],
        drug: label("Øvelsesvæske B", "2 %", "Masse/volumen · 250 mL"),
        check: {
          kind: "numeric", prompt: "Hvor mange gram er der i hele posen?",
          answer: 5, unit: "g", units: ["g", "mg/mL", "mg"], decimals: 0,
          explanation: "Der er 2 g i hver 100 mL. Posen rummer 2,5 gange så meget, så den indeholder 2,5 × 2 g = 5 g.",
        },
      },
    ],
  },
  {
    id: "drug-dose", title: "Dosis, styrke og volumen",
    objective: "Beregn en vægtbaseret dosis i mg, før du finder volumen i mL.",
    practice: train("dose", "Træn vægtbaseret dosis"), sources: [curriculum, calculation, safety],
    steps: [
      {
        id: "dose-start", title: "Hvad står hvor?",
        body: [
          "Ordinationen siger, hvor meget stof der skal bruges. Står der mg pr. kg, skal du først gange med vægten.",
          "Etiketten angiver styrken. Del dosis med styrken for at finde volumen i mL.",
        ],
        drug: { kind: "readings", title: "Fiktiv ordination · Stof A", rows: [
          ["Dosis pr. kg", "0,2 mg/kg"], ["Vægt", "60 kg"], ["Styrke på etiketten", "4 mg/mL"],
        ] },
      },
      example("dose-example", "Fra vægt til volumen", "I øvelsen er dosis 0,2 mg/kg, vægten 60 kg og styrken 4 mg/mL.",
        "Find volumen i mL.", "0,2 mg/kg × 60 kg = 12 mg i alt.",
        "12 mg ÷ (4 mg/mL) = 3 mL", "3 mL indeholder 12 mg. Fordelt på 60 kg giver det 0,2 mg/kg."),
      {
        id: "dose-setup", title: "Sæt regnestykket op", body: [],
        check: {
          id: "dose-order", kind: "order", prompt: "Du kender vægten, dosis pr. kg og styrken. Hvordan finder og tjekker du volumen?",
          options: [
            { id: "volume", text: "Divider den samlede dosis med styrken" },
            { id: "verify", text: "Gang volumen tilbage med styrken" },
            { id: "amount", text: "Gang dosis pr. kg med vægten" },
          ],
          correct: ["amount", "volume", "verify"],
          explanation: "Beregn først antal mg og derefter antal mL. Når du ganger volumen med styrken, skal du få den samme dosis i mg, som du startede med.",
        },
      },
      {
        id: "dose-check", title: "Stop ved dosis", body: [],
        check: {
          kind: "numeric", prompt: "I en ny øvelse er vægten 75 kg, dosis 0,2 mg/kg og styrken 5 mg/mL. Hvor mange mg er den samlede dosis?",
          answer: 15, unit: "mg", units: ["mL", "mg", "mg/kg"], decimals: 0,
          explanation: "0,2 mg/kg × 75 kg giver 15 mg. Du skal først bruge styrken, hvis spørgsmålet også handler om mL.",
        },
      },
    ],
  },
  {
    id: "drug-syringe", title: "Træk op i sprøjten",
    objective: "Indstil stemplet på det beregnede volumen ved at aflæse skalaen.",
    practice: train("volume", "Træn sprøjter og volumen"), sources: [curriculum, calculation, safety],
    steps: [
      {
        id: "syringe-start", title: "Tæl mellemrummene",
        body: [
          "På denne øvelsessprøjte er der fem lige store mellemrum fra 1 til 1,5 mL. Hvert trin er altså 0,1 mL.",
          "Aflæs kanten af stemplet nærmest spidsen. Her står den to trin efter 1 mL. Andre sprøjter kan have en anden skala.",
        ],
        drug: { kind: "syringe", spec: syringeSpec(2), volume: 1.2 },
      },
      example("syringe-example", "Fra mg til en streg på skalaen", "Øvelsesdosis er 4,8 mg. Etiketten viser 4 mg/mL.",
        "Find volumen i sprøjten.", "Både dosis og styrke er angivet med mg.",
        "4,8 mg ÷ (4 mg/mL) = 1,2 mL", "1 mL indeholder 4 mg. De sidste 0,2 mL giver de resterende 0,8 mg."),
      {
        id: "syringe-check", title: "Indstil stemplet", body: [],
        check: {
          kind: "syringe", prompt: "Træk 7 mg af øvelsesstoffet op. Styrken er 5 mg/mL. Hvert trin er 0,1 mL.",
          answer: 1.4, spec: syringeSpec(2),
          explanation: "7 mg ÷ (5 mg/mL) giver 1,4 mL. Det er én lille streg før 1,5 mL. Gang med 5 mg/mL for at tjekke dosis.",
        },
      },
      {
        id: "syringe-scale", title: "Samme dosis, ny skala", body: [],
        check: {
          kind: "syringe", prompt: "Dosis er stadig 7 mg. Nu er styrken 2,5 mg/mL, og hvert trin er 0,2 mL. Indstil sprøjten.",
          answer: 2.8, spec: syringeSpec(5),
          explanation: "Styrken er halveret, så du skal bruge dobbelt så mange mL. 7 mg ÷ (2,5 mg/mL) giver 2,8 mL, én lille streg før 3 mL.",
        },
      },
    ],
  },
  {
    id: "drug-dilution", title: "Fortynding",
    objective: "Skeln mellem tilsat væske og slutvolumen, når du beregner den nye styrke.",
    practice: train("dilution", "Træn fortynding"), sources: [curriculum, calculation, dilution],
    steps: [
      {
        id: "dilution-start", title: "Fortynd til eller tilsæt?",
        body: [
          "Du har 2 mL og skal fortynde til 10 mL i alt. Så er der plads til 8 mL mere. Hvis du tilsatte 10 mL, ville du ende på 12 mL.",
          "Her lægger vi volumenerne sammen. Du tilsætter væske uden øvelsesstof, så antallet af mg er det samme.",
        ],
        drug: { kind: "mixture", stock: 2, added: 8 },
      },
      example("dilution-example", "Samme mængde i mere væske", "2 mL med en styrke på 5 mg/mL fortyndes til i alt 10 mL.",
        "Find slutstyrken i mg/mL.", "2 mL × 5 mg/mL = 10 mg i alt.",
        "10 mg ÷ 10 mL = 1 mg/mL", "Volumen er blevet fem gange så stort. Styrken er faldet til en femtedel."),
      {
        id: "dilution-check", title: "Regn med hele blandingen", body: [],
        check: {
          kind: "numeric", prompt: "Du har 3 mL med en styrke på 8 mg/mL og tilsætter 9 mL uden øvelsesstof. Hvad bliver slutstyrken i mg/mL?",
          answer: 2, unit: "mg/mL", units: ["mg", "mg/mL", "mL"], decimals: 0,
          explanation: "De 3 mL indeholder 24 mg. Nu er der 3 + 9 = 12 mL i alt. 24 mg ÷ 12 mL giver 2 mg/mL.",
        },
      },
    ],
  },
  {
    id: "drug-infusion", title: "Infusionshastighed",
    objective: "Beregn mL pr. time, når varigheden er givet i minutter.",
    practice: train("infusion", "Træn infusion"), sources: [curriculum, calculation],
    steps: [
      {
        id: "infusion-start", title: "Hvor meget på en hel time?",
        body: [
          "Se på enheden på pumpen. Viser den mL/time, skal du dele volumen med tiden i timer.",
          "Du kan også regne i mL pr. minut og gange med 60. Behold alle decimaler, indtil du har regnet færdig.",
        ],
        drug: { kind: "readings", title: "Fra minutter til timer", rows: [
          ["15 minutter", "0,25 timer"], ["30 minutter", "0,5 timer"], ["45 minutter", "0,75 timer"],
        ] },
      },
      example("infusion-example", "En infusion på 45 minutter", "Øvelsespumpen skal levere 150 mL på 45 minutter med konstant hastighed.",
        "Find hastigheden i mL/time.", "45 minutter ÷ 60 = 0,75 timer.",
        "150 mL ÷ 0,75 timer = 200 mL/time", "På tre kvarter løber tre fjerdedele af 200 mL ind. Det giver 150 mL."),
      {
        id: "infusion-check", title: "Afrund til sidst", body: [],
        check: {
          kind: "numeric", prompt: "220 mL skal løbe ind over 90 minutter. Hvad er hastigheden i mL/time?",
          answer: 220 / 1.5, unit: "mL/time", units: ["mL/min", "mL/time", "mg/time"], decimals: 1,
          explanation: "90 minutter er 1,5 timer. 220 ÷ 1,5 giver 146,666… Det næste ciffer er 6, så du runder op til 146,7 mL/time i denne øvelse.",
        },
      },
    ],
  },
  {
    id: "drug-time", title: "Hvor lang tid er der tilbage?",
    objective: "Beregn resttiden ud fra det resterende volumen og den aktuelle hastighed.",
    practice: train("time", "Træn tid og hastighed"), sources: [curriculum, calculation],
    steps: [
      {
        id: "time-start", title: "Se på det, der er tilbage",
        body: [
          "Posen indeholdt 500 mL fra start. Der er allerede løbet 125 mL ind. Det efterlader 375 mL.",
          "Del de resterende mL med hastigheden i mL/time. Så får du timer. Gang med 60, hvis der spørges efter minutter.",
        ],
        drug: { kind: "readings", title: "Øvelsespumpe", rows: [
          ["Fra start", "500 mL"], ["Løbet ind", "125 mL"], ["Aktuel hastighed", "250 mL/time"],
        ] },
      },
      example("time-example", "En halv time er 30 minutter", "Der er 375 mL tilbage. Hastigheden holdes på 250 mL/time.",
        "Find resttiden i minutter.", "375 mL ÷ (250 mL/time) = 1,5 timer.",
        "1,5 × 60 = 90 minutter", "På én time løber 250 mL ind. De sidste 125 mL tager en halv time."),
      {
        id: "time-check", title: "Hastigheden ændres", body: [],
        check: {
          kind: "numeric", prompt: "Af 300 mL er 150 mL løbet ind. Hastigheden er nu 200 mL/time og forbliver konstant. Hvor mange minutter er der tilbage?",
          answer: 45, unit: "min", units: ["timer", "mL", "min"], decimals: 0,
          explanation: "Der er 150 mL tilbage. 150 ÷ 200 giver 0,75 timer. Det er tre kvarter, altså 45 minutter.",
        },
      },
    ],
  },
  {
    id: "drug-drops", title: "Dråber pr. minut",
    objective: "Brug dråbefaktoren på sættet til at omregne mL til dråber pr. minut.",
    practice: train("drops", "Træn dråber"), sources: [curriculum, calculation, drops],
    steps: [
      {
        id: "drops-start", title: "Læs på sættet",
        body: [
          "På dette sæt svarer 15 dråber til 1 mL. Dråbefaktoren kan variere, så brug det tal, der står på sættet i opgaven.",
          "Gang mL med dråber pr. mL. Del så det samlede antal dråber med tiden i minutter.",
        ],
        drug: label("Infusionssæt A", "15 dr/mL", "Dråbefaktor · dråber pr. mL"),
      },
      example("drops-example", "Fra mL til dråber", "I øvelsen løber 120 mL ind på én time. Sættet giver 15 dråber pr. mL.",
        "Find antallet af dråber pr. minut.", "Én time er 60 minutter. 120 mL × 15 dr/mL = 1800 dråber.",
        "1800 dråber ÷ 60 min = 30 dr/min", "30 dråber er 2 mL. På 60 minutter bliver det 120 mL."),
      {
        id: "drops-check", title: "Et andet sæt", body: [],
        drug: label("Infusionssæt B", "20 dr/mL", "Dråbefaktor · dråber pr. mL"),
        check: {
          kind: "numeric", prompt: "100 mL skal løbe ind på 30 minutter. Hvor mange dråber pr. minut svarer det til?",
          answer: 2000 / 30, unit: "dr/min", units: ["dr/min", "mL/min", "dr/mL"], decimals: 0,
          explanation: "100 × 20 giver 2000 dråber. 2000 ÷ 30 giver 66,66… dr/min. I denne øvelse runder vi til nærmeste hele dråbe, altså 67 dr/min.",
        },
      },
    ],
  },
  {
    id: "drug-oxygen", title: "Iltflaskens varighed",
    objective: "Anslå, hvor længe en iltflaske rækker ved et givet flow og en angivet reserve.",
    practice: train("oxygen", "Træn iltbeholdning"), sources: [curriculum, oxygen],
    steps: [
      {
        id: "oxygen-start", title: "Træk reserven fra først",
        body: [
          "Træk opgavens reserve fra trykket i bar. Gang med flaskens volumen i liter. Så har du et skøn over, hvor mange liter ilt der kan bruges. Del med flowet for at få tiden.",
          "Flow og reserve gælder kun i øvelsen. Skønnet kan ikke stå alene ved planlægning af en transport. Følg lokale instrukser for udstyret.",
        ],
        drug: { kind: "readings", title: "Øvelsesflaske", rows: [
          ["Flaskevolumen", "2 L"], ["Tryk", "170 bar"], ["Reserve", "50 bar"], ["Konstant flow", "8 L/min"],
        ] },
      },
      example("oxygen-example", "Hvor mange minutter?", "En 2 L flaske viser 170 bar. Reserven er 50 bar, og flowet er 8 L/min.",
        "Find tiden frem til reserven.", "170 − 50 = 120 bar. Det svarer her til cirka 2 × 120 = 240 L ilt.",
        "240 L ÷ (8 L/min) = 30 min", "På en halv time bruges 8 × 30 = 240 L. Dobbelt flow ville halvere tiden."),
      {
        id: "oxygen-check", title: "Regn på en større flaske", body: [],
        check: {
          kind: "numeric", prompt: "En iltflaske på 5 L viser 140 bar. I øvelsen er reserven 40 bar og flowet konstant på 10 L/min. Hvor mange minutter rækker ilten cirka?",
          answer: 50, unit: "min", units: ["L", "min", "bar"], decimals: 0,
          explanation: "Efter fradrag af reserven er der 100 bar at regne med. 5 × 100 giver cirka 500 L. Det svarer til 50 minutter ved 10 L/min.",
        },
      },
    ],
  },
  {
    id: "drug-mixed", title: "Fra vægt til pumpe",
    objective: "Kombinér vægt, enhedsskift og tid i én beregning, og regn baglæns som kontrol.",
    practice: train("multiStep", "Træn flere trin"), sources: [curriculum, calculation, safety],
    steps: [
      {
        id: "mixed-start", title: "Tag én enhed ad gangen",
        body: [
          "Den fiktive ordination er i mikrogram pr. kg, men etiketten viser mg/mL. Find først dosis i mikrogram. Omregn så styrken til mikrogram pr. mL.",
          "Nu kan du finde volumen. Til sidst bruger du tiden til at finde hastigheden.",
        ],
        drug: { kind: "readings", title: "Fiktiv ordination · Stof C", rows: [
          ["Dosis", "4 µg/kg"], ["Vægt", "60 kg"], ["Styrke", "0,12 mg/mL"], ["Tid", "30 min"],
        ] },
      },
      example("mixed-example", "Saml trinene", "Vægten er 60 kg, dosis 4 µg/kg og styrken 0,12 mg/mL. Tiden er 30 minutter.",
        "Find hastigheden i mL/time.", "4 µg/kg × 60 kg = 240 µg. Styrken er 120 µg/mL.",
        "240 µg ÷ (120 µg/mL) = 2 mL. 2 mL ÷ 0,5 timer = 4 mL/time.",
        "På en halv time løber 2 mL ind. Det giver 240 µg i alt, altså 4 µg/kg."),
      {
        id: "mixed-check", title: "Prøv hele beregningen", body: [],
        drug: { kind: "readings", title: "Fiktiv ordination · Stof D", rows: [
          ["Dosis", "3 µg/kg"], ["Vægt", "75 kg"], ["Styrke", "0,15 mg/mL"], ["Tid", "45 min"],
        ] },
        check: {
          kind: "numeric", prompt: "Hvilken hastighed i mL/time svarer ordinationen til?",
          answer: 2, unit: "mL/time", units: ["mL", "mg/time", "mL/time"], decimals: 0,
          explanation: "3 × 75 giver 225 µg. Ved 150 µg/mL er det 1,5 mL. Det skal fordeles over 0,75 timer, så hastigheden er 2 mL/time.",
        },
      },
    ],
  },
  {
    id: "drug-errors", title: "Find regnefejlen",
    objective: "Find det første forkerte trin, og efterprøv resultatet med en ny beregning.",
    practice: train("errorCheck", "Træn regnefejl"), sources: [curriculum, calculation, safety],
    steps: [
      {
        id: "errors-start", title: "Lav et overslag først",
        body: [
          "En kollega har regnet 0,6 mg om til 60 µg. Kan det passe?",
          "Et halvt milligram er 500 µg. Derfor må 0,6 mg være lidt mere end 500 µg. Allerede her kan du se, at noget er galt.",
        ],
        drug: { kind: "readings", title: "Kollegaens regnestykke med fejl", rows: [
          ["Udgangspunkt", "0,6 mg"], ["Omregning", "0,6 × 100"], ["Foreslået svar", "60 µg"],
        ] },
      },
      example("errors-example", "Ret fejlen ved kilden", "Kollegaen gangede med 100. Der går 1000 mikrogram på ét milligram.",
        "Find den rigtige mængde i µg.", "1 mg = 1000 µg.",
        "0,6 × 1000 = 600 µg", "600 µg passer med overslaget. Det første bud på 60 µg var ti gange for lille."),
      {
        id: "errors-check", title: "Hvor gik det galt?", body: [],
        check: {
          id: "errors-audit", kind: "choice", prompt: "En øvelsesdosis på 12 mg skal fordeles over 30 minutter. Styrken er 4 mg/mL. Vælg den første forkerte linje.",
          options: [
            { id: "volume", text: "12 mg ÷ (4 mg/mL) = 3 mL" },
            { id: "time", text: "30 minutter = 0,3 timer" },
            { id: "rate", text: "3 mL ÷ 0,3 timer = 10 mL/time" },
          ],
          correct: "time",
          explanation: "30 minutter er 30 ÷ 60 = 0,5 timer. Den sidste linje bruger derfor et forkert tidsrum. 3 mL på en halv time svarer til 6 mL/time.",
        },
      },
      {
        id: "errors-verify", title: "Tjek et nyt svar", body: [],
        check: {
          kind: "numeric", prompt: "En kollega foreslår 8 mL til 8 mg af et øvelsesstof med styrken 2 mg/mL. Hvor mange mL svarer faktisk til 8 mg?",
          answer: 4, unit: "mL", units: ["mL", "mg/mL", "mg"], decimals: 0,
          explanation: "8 mg ÷ (2 mg/mL) giver 4 mL. Gang tilbage. 4 mL indeholder 8 mg, mens kollegaens 8 mL ville indeholde 16 mg.",
        },
      },
    ],
  },
  {
    id: "drug-parkland", title: "Modificeret Parkland",
    objective: "Beregn et væskeestimat for en voksen i øvelsen, og tag højde for tiden siden skaden og den væske, der allerede er givet.",
    practice: train("infusion", "Træn modificeret Parkland"),
    sources: [
      { title: "Rigshospitalet · ITA 4131 om faktoren 3, s. 5", url: "https://vip.regionh.dk/VIP/Redaktoer/1301X6.nsf/vLookupUpload/ATTACH-RHAP-CX6CD9/%24FILE/Brands%C3%A5rsvip%20sygeplejeinstruks%20161023.pdf#page=5" },
      { title: "Rigshospitalet · Brandsår og areal, s. 2", url: "https://vip.regionh.dk/VIP/Redaktoer/RH.nsf/vLookupUpload/ATTACH-RHAP-D52ECV/%24FILE/Bilag%207%20Brands%C3%A5r.pdf#page=2" },
      { title: "NSW Agency for Clinical Innovation · Modified Parkland Formula", url: "https://aci.health.nsw.gov.au/__data/assets/pdf_file/0004/162634/ACI-Transfer-and-retrieval-of-burn-patients.pdf#page=15" },
    ],
    steps: [
      {
        id: "parkland-model", title: "Brug procenttallet direkte",
        body: [
          "I den modificerede Parkland-formel her ganger du 3 mL med vægten i kg og den forbrændte andel af kropsoverfladen i procent. Ved 25 % bruger du 25. Arealet er oplyst og omfatter kun 2. og 3. grad.",
          "Det giver et skøn for det første døgn. Vi bruger det til regnetræning med fiktive voksne. Følg lokale instrukser i praksis.",
        ],
        drug: { kind: "readings", title: "Øvelsescase", rows: [
          ["Vægt", "80 kg"], ["Forbrændt areal", "25 %"], ["Første døgn", "3 × 80 × 25 = 6000 mL"],
        ] },
      },
      {
        id: "parkland-clock", title: "Uret starter ved skaden",
        body: [
          "I modellen fordeles halvdelen over de første 8 timer efter skaden og resten over de næste 16 timer.",
          "Skaden skete kl. 10. Klokken er nu 12. Der er derfor 6 timer tilbage af den første periode.",
        ],
        drug: { kind: "readings", title: "6000 mL det første døgn", rows: [
          ["Kl. 10–18", "3000 mL"], ["Kl. 18–10 næste dag", "3000 mL"],
        ] },
      },
      example("parkland-example", "Hvad mangler der?", "I de første to timer er der allerede givet 600 mL af de 3000 mL.",
        "Find gennemsnittet i mL/time for resten af den første periode.",
        "3000 − 600 = 2400 mL. Der er 8 − 2 = 6 timer tilbage.",
        "2400 mL ÷ 6 timer = 400 mL/time",
        "600 mL + 6 × 400 mL giver 3000 mL. Det er halvdelen af døgnets 6000 mL."),
      {
        id: "parkland-check", title: "En ny øvelsescase", body: [],
        drug: { kind: "readings", title: "Fiktiv voksen", rows: [
          ["Vægt", "60 kg"], ["Forbrændt areal", "30 %"], ["Tid siden skaden", "3 timer"], ["Allerede givet", "500 mL"],
        ] },
        check: {
          kind: "numeric", prompt: "Hvad bliver den gennemsnitlige hastighed i mL/time frem til 8 timer efter skaden?",
          answer: 440, unit: "mL/time", units: ["mL", "mL/time", "mL/min"], decimals: 0,
          explanation: "3 × 60 × 30 giver 5400 mL. Af de første 2700 mL mangler 2200 mL. Der er 5 timer tilbage, så gennemsnittet bliver 2200 ÷ 5 = 440 mL/time.",
        },
      },
    ],
  },
];
