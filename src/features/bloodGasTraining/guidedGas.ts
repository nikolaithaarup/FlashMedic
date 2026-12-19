import type { GuidedLesson } from "../guidedModules/types";
import { acidBaseMethodSteps, venousLimitations } from "./bloodGasTheoryContent";

// The original method is now the backbone of the lessons. Keep its order in
// one place, without showing the numbering twice in the player.
const method = acidBaseMethodSteps.map(step => step.label.replace(/^\d+\. /, ""));
const interpret = (...related: string[]) => ({ mode: "values", label: "Tolk en blodgas", related } as const);
const predict = (...related: string[]) => ({ mode: "patterns", label: "Forudsig værdier", related } as const);

const bloodTests = "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/undersoegelser-og-proever/klinisk-biokemi/blodproever/";
const sources = {
  ranges: {
    title: "AACB 2026 · eksempler på venøse referenceintervaller hos voksne, afsnit 2.5",
    url: "https://aacb.asn.au/common/Uploaded%20files/aacb/guidelines%20and%20position%20statements/guidelines/AACB-endorsed%20Harmonisation%20Guidelines/202604%20GD01%20Harmonised%20Arterial%20and%20Venous%20Blood%20Gas%20RIs.pdf#page=6",
  },
  sample: { title: "Venøst og arterielt blod hos voksne · systematisk gennemgang, 2024", url: "https://pubmed.ncbi.nlm.nih.gov/38856155/" },
  status: { title: "Lægehåndbogen · syre-base-status og kompensation", url: bloodTests + "syrebase-status/" },
  patterns: {
    title: "Lægehåndbogen · syre-base-forstyrrelser",
    url: "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/akut-og-foerstehjaelp/symptomer-og-tegn/akutte-tilstande/syre-baseforstyrrelser/",
  },
  lactate: {
    title: "Great Ormond Street Hospital · muskelarbejde, perfusion og laktat",
    url: "https://www.gosh.nhs.uk/wards-and-departments/departments/laboratory-medicine/laboratory-database/lactate-or-pyruvate-disorders-lactate/",
  },
  potassium: { title: "Lægehåndbogen · kalium og hæmolyse", url: bloodTests + "kalium/" },
  sodium: { title: "Lægehåndbogen · natrium", url: bloodTests + "natrium/" },
  glucose: { title: "North West London Pathology · glukose, ikke fastende", url: "https://www.nwlpathology.nhs.uk/test/glucose-blood/" },
  inflammation: { title: "Lægehåndbogen · C-reaktivt protein", url: bloodTests + "c-reaktivt-protein-crp/" },
  ketones: {
    title: "Lægehåndbogen · diabetisk ketoacidose",
    url: "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/endokrinologi/tilstande-og-sygdomme/diabetes-mellitus/diabetisk-ketoacidose/",
  },
};
const basics = [sources.ranges, sources.sample, sources.status, sources.patterns];

const measurements = {
  ph: ["pH", "", "7,30–7,43"],
  pco2: ["pCO₂", "kPa", "5,1–7,7"],
  hco3: ["HCO₃⁻", "mmol/L", "22–30"],
  be: ["BE", "mmol/L", "−2 til +4,5"],
  lactate: ["Laktat", "mmol/L", "0,4–2,0"],
  sodium: ["Na⁺", "mmol/L", "137–145"],
  potassium: ["K⁺", "mmol/L", "3,5–4,4"],
  glucose: ["Glukose", "mmol/L", "3,0–7,8"],
  crp: ["CRP", "mg/L", "< 5"],
} as const;
type Analyte = keyof typeof measurements;
function row(id: Analyte, value: string) {
  const [label, unit, range] = measurements[id];
  return { id, label, value, unit, range };
}

export type GasChart = {
  sample: string;
  rows: ReturnType<typeof row>[];
  focus?: Analyte[];
  /** A partially read slip shows the labels but withholds later results. */
  reveal?: number;
};

function venous(code: string, ph: string, co2: string, bicarbonate: string, be: string): GasChart {
  return {
    sample: code + " · Perifert veneblod",
    rows: [row("ph", ph), row("pco2", co2), row("hco3", bicarbonate), row("be", be)],
  };
}
const caseA = venous("A", "7,22", "4,0", "12", "−16");
const caseB = venous("B", "7,24", "8,2", "26", "−1");
const diabetes: GasChart = { sample: "A · Venøst plasma, ikke fastende", rows: [row("glucose", "24")] };
const electrolytes: GasChart = {
  sample: "G · Venøst plasma, ikke fastende",
  rows: [row("sodium", "130"), row("potassium", "5,9"), row("glucose", "5,0")],
};
function crp(code: string, value: string): GasChart {
  return { sample: code + " · Venøst plasma · Separat CRP", rows: [row("crp", value)] };
}

export const gasLessons: GuidedLesson[] = [
  {
    id: "gas-sample", title: "Hvilken prøve ser du på?",
    objective: "Skeln mellem det, du kan aflæse på en venøs blodgas, og det, du mangler at få svar på.",
    sources: basics, practice: interpret("trainer-normal-ish"),
    steps: [
      {
        id: "gas-slip", title: "Læs prøvearten først",
        body: [
          "Der står perifert veneblod. Prøven er taget fra en vene. Vi kalder den en VGAS.",
          "Du ser først referenceintervallerne. De afhænger af prøvetype, apparat og laboratorium. Svarene kommer frem trin for trin.",
        ],
        gas: { ...caseA, reveal: 0 },
      },
      {
        id: "gas-first-value", title: "Find dit udgangspunkt", body: [],
        gas: { ...caseA, reveal: 0 },
        check: {
          kind: "printout", prompt: "Tryk på den række, der viser, hvor surt eller basisk blodet er.",
          correct: "ph", explanation: "pH er 7,22. Det ligger under prøvens referenceinterval. Du kender nu retningen, men mangler stadig forklaringen.",
        },
      },
      {
        id: "gas-observation", title: "Skil tal fra tolkning", example: true,
        body: [
          "Jeg ser en venøs pH på 7,22. Det er min observation. Jeg kalder det acidæmi, fordi pH ligger lavt.",
          "Jeg kan endnu ikke sige, om årsagen især ligger i vejrtrækningen eller i stofskiftet.",
        ],
        gas: { ...caseA, focus: ["ph"], reveal: 1 },
      },
      {
        id: "gas-limit", title: "Hvor langt rækker svaret?",
        body: ["En kollega spørger, om patienten får ilt nok."],
        check: {
          id: "gas-oxygenation", kind: "choice", prompt: "Hvad kan du svare ud fra en VGAS alene?",
          options: [
            { id: "venous", text: "Venøs pO₂ viser den arterielle iltning." },
            { id: "limited", text: "Vi mangler andre oplysninger om iltningen." },
            { id: "ph", text: "Lav pH viser, at patienten mangler ilt." },
          ],
          correct: "limited",
          explanation: venousLimitations[3] + " Se også på patienten og på SpO₂. Venøs pCO₂ giver heller ikke en præcis arteriel værdi.",
        },
      },
    ],
  },
  {
    id: "gas-method", title: "Syre-base-metoden",
    objective: "Læs de fire centrale værdier i samme rækkefølge hver gang.",
    sources: basics, practice: interpret("trainer-metabolic-acidosis", "trainer-respiratory-acidosis"),
    steps: [
      {
        id: "gas-ph", title: method[0],
        body: [
          "pH har ingen enhed. Under intervallet taler vi om acidæmi, over intervallet om alkalæmi.",
          "Her er pH lav. Selv hvis pH lå i intervallet, ville vi læse videre. To forstyrrelser kan trække i hver sin retning.",
        ],
        gas: { ...caseA, focus: ["ph"], reveal: 1 },
      },
      {
        id: "gas-co2", title: method[1],
        body: [
          "pCO₂ er kuldioxidens partialtryk. Her står det i kPa. Når lungerne udskiller mere CO₂, falder pCO₂, og det trækker pH opad.",
          "Her er pCO₂ lav. Det forklarer altså ikke, hvorfor pH er lav.",
        ],
        gas: { ...caseA, focus: ["pco2"], reveal: 2 },
      },
      {
        id: "gas-base", title: method[2], example: true,
        body: [
          "Bikarbonat (HCO₃⁻) hjælper med at binde syre. BE står for base excess. Her viser standard-BE, om der er overskud eller underskud af base.",
          "Bikarbonat er lavt, og BE ligger langt under nul. Det passer med et metabolisk bidrag til den lave pH.",
        ],
        gas: { ...caseA, focus: ["hco3", "be"] },
      },
      {
        id: "gas-second-value", title: "En ny prøve", body: [],
        gas: caseB,
        check: {
          kind: "printout", prompt: "Du har set, at pH er lav. Tryk på den næste værdi i metoden.",
          correct: "pco2", explanation: "pCO₂ er 8,2 kPa. Det er højt og trækker pH ned. Læs derefter HCO₃⁻ og BE for at se, om de også bidrager.",
        },
      },
      {
        id: "gas-sequence", title: "Prøv uden udskriften", body: [],
        check: {
          id: "gas-order", kind: "order", prompt: "Du har tjekket prøvearten. Hvad gør du nu?",
          options: [
            { id: "base", text: method[2] }, { id: "response", text: method[3] },
            { id: "ph", text: "Vurdér pH" }, { id: "co2", text: method[1] },
          ],
          correct: ["ph", "co2", "base", "response"],
          explanation: "Find først retningen. Sammenlign dernæst det respiratoriske og det metaboliske bidrag. Til sidst ser du, om kroppen forsøger at modvirke ændringen.",
        },
      },
    ],
  },
  {
    id: "gas-patterns", title: "Fire grundmønstre",
    objective: "Afgør, hvilken ændring der bedst forklarer en lav eller høj pH.",
    sources: basics, practice: predict("pattern-primary-metabolic-acidosis", "pattern-respiratory-acidosis", "pattern-respiratory-alkalosis"),
    steps: [
      {
        id: "gas-metabolic-acidosis", title: "Lav pH og lavt bikarbonat", example: true,
        body: [
          "Acidæmi beskriver en lav pH. Acidose er en proces, som trækker pH ned.",
          "I prøve A trækker det lave bikarbonat pH ned, mens den lave pCO₂ trækker op. Det passer bedst med metabolisk acidose.",
        ], gas: { ...caseA, focus: ["ph", "hco3", "be"] },
      },
      {
        id: "gas-respiratory-acidosis", title: "Lav pH og høj pCO₂",
        body: [
          "I prøve B ligger HCO₃⁻ og BE i intervallet. Her er det den høje pCO₂, der passer med den lave pH.",
          "Det peger mod respiratorisk acidose. Hvordan trækker patienten vejret, og er bevidstheden ændret?",
        ], gas: { ...caseB, focus: ["ph", "pco2"] },
      },
      {
        id: "gas-respiratory-alkalosis", title: "Høj pH og lav pCO₂",
        body: [
          "En alkalose trækker pH op. I prøve C passer den lave pCO₂ med den høje pH. BE ligger i intervallet.",
          "Det ligner respiratorisk alkalose. Blodgassen fortæller ikke, hvorfor patienten udskiller så meget CO₂.",
        ], gas: { ...venous("C", "7,50", "3,8", "22", "−1"), focus: ["ph", "pco2"] },
      },
      {
        id: "gas-metabolic-alkalosis", title: "Høj pH og højt bikarbonat",
        body: [
          "I prøve D er både HCO₃⁻ og BE høje. Det passer med metabolisk alkalose.",
          "Stil det samme spørgsmål ved alle fire prøver. Hvilken ændring trækker pH i den retning, du ser?",
        ], gas: { ...venous("D", "7,48", "6,8", "38", "+14"), focus: ["ph", "hco3", "be"] },
      },
      {
        id: "gas-predict", title: "Forudsig værdierne",
        body: ["Forestil dig en akut respiratorisk acidose uden metabolisk bidrag eller nævneværdig kompensation."],
        check: {
          id: "gas-directions", kind: "classify", prompt: "Hvor forventer du, at værdierne ligger i dette enkle eksempel?",
          items: [{ id: "ph", text: "pH" }, { id: "pco2", text: "pCO₂" }, { id: "be", text: "BE" }],
          categories: [{ id: "low", text: "Lav" }, { id: "reference", text: "I normalområdet" }, { id: "high", text: "Høj" }],
          correct: { ph: "low", pco2: "high", be: "reference" },
          explanation: "Ved ophobning af CO₂ stiger pCO₂, og pH falder. I dette eksempel er BE stadig i referenceintervallet. Varighed og andre processer kan ændre billedet.",
        },
      },
    ],
  },
  {
    id: "gas-compensation", title: "Kompensation eller blandet billede?",
    objective: "Skeln mellem en ændring, der modvirker faldet i pH, og en ændring, der forstærker det.",
    sources: basics, practice: predict("pattern-metabolic-acidosis-compensation", "pattern-mixed-uncertain"),
    steps: [
      {
        id: "gas-response", title: method[3], example: true,
        body: [
          "Ved metabolisk acidose kan øget ventilation sænke pCO₂. Det trækker pH tilbage mod intervallet. Det kaldes respiratorisk kompensation.",
          "I prøve A passer retningen. Den venøse prøve alene viser ikke, om kompensationen er tilstrækkelig.",
        ], gas: { ...caseA, focus: ["pco2"] },
      },
      {
        id: "gas-kidneys", title: "Nyrerne reagerer langsommere",
        body: [
          "Hvis pCO₂ er høj gennem længere tid, kan nyrerne holde på mere bikarbonat. Det trækker pH op igen.",
          "I prøve B er pCO₂ høj, mens HCO₃⁻ stadig ligger i intervallet. Spørg til forløbet og tidligere prøver, før du siger noget om varigheden.",
        ], gas: { ...caseB, focus: ["pco2", "hco3"] },
      },
      {
        id: "gas-mixed", title: "Hvad trækker pH ned?", body: [],
        gas: venous("E", "7,13", "8,1", "20", "−9"),
        check: {
          id: "gas-both", kind: "choice", prompt: "Hvad passer bedst med prøve E?",
          options: [
            { id: "resp", text: "Respiratorisk acidose med kompensation fra nyrerne" },
            { id: "met", text: "Metabolisk acidose med øget udskillelse af CO₂" },
            { id: "both", text: "Mulig blandet acidose" },
          ],
          correct: "both",
          explanation: "Høj pCO₂ og lavt HCO₃⁻ trækker begge pH ned. Overvej både et respiratorisk og et metabolisk bidrag. Sammenhold med ventilation, kredsløb og prøvekvalitet.",
        },
      },
    ],
  },
  {
    id: "gas-context", title: "Laktat, elektrolytter og glukose",
    objective: "Brug sygehistorien og prøvekvaliteten til at vurdere afvigende tal.",
    sources: [sources.ranges, sources.lactate, sources.potassium, sources.sodium, sources.glucose],
    practice: interpret("trainer-hypoperfusion-lactate", "trainer-hyponatraemia", "trainer-renal-electrolyte"),
    steps: [
      {
        id: "gas-lactate", title: method[4], example: true,
        body: [
          "En løber er blevet utilpas lige efter et hårdt løb. pH er i intervallet, men laktat er forhøjet.",
          "Både kraftigt muskelarbejde og nedsat blodforsyning til vævet kan hæve laktat. Hvordan er kredsløbet nu, og hvordan har løberen det efter hvile?",
        ], gas: { sample: "F · Perifert veneblod", rows: [row("ph", "7,37"), row("lactate", "4,2")], focus: ["lactate"] },
      },
      {
        id: "gas-electrolytes", title: "Natrium og kalium",
        body: [
          "Her får du to elektrolytter i et særskilt plasmasvar. Na⁺ er lavt. Spørg til væskebalance, symptomer og tidligere værdier.",
          "K⁺ er højt. Det kan påvirke hjertets rytme. Sammenhold med EKG, kendt nyresygdom og kvaliteten af prøven.",
        ], gas: { ...electrolytes, focus: ["sodium", "potassium"] },
      },
      {
        id: "gas-glucose", title: "Find blodsukkeret", body: [],
        gas: electrolytes,
        check: {
          kind: "printout", prompt: "Patienten er konfus. Tryk på den række, der viser blodsukkeret.",
          correct: "glucose",
          explanation: "Glukose er 5,0 mmol/L, inden for intervallet her. En enkelt værdi forklarer ikke den ændrede bevidsthed. Se også på natrium og på udviklingen i patientens tilstand.",
        },
      },
      {
        id: "gas-error", title: "Tjek prøvens kvalitet",
        body: ["Laboratoriet melder hæmolyse i prøve G. Nogle af de røde blodlegemer er gået i stykker. K⁺ var 5,9 mmol/L."],
        check: {
          id: "gas-haemolysis", kind: "choice", prompt: "Hvad betyder det for tolkningen?",
          options: [
            { id: "possible", text: "Kalium kan være falsk forhøjet." },
            { id: "certain", text: "Det høje kalium skyldes med sikkerhed hæmolyse." },
            { id: "lower", text: "Hæmolyse gør kalium falsk lavt." },
          ], correct: "possible",
          explanation: "Kalium kan sive ud af cellerne. Tag stadig fundet alvorligt. Prøvefejl og en reel forhøjelse kan godt optræde samtidig.",
        },
      },
    ],
  },
  {
    id: "gas-crp", title: "CRP og tid siden symptomstart",
    objective: "Forklar, hvad en særskilt CRP-måling kan bidrage med på forskellige tidspunkter.",
    sources: [sources.inflammation], practice: predict("pattern-inflammation-crp", "pattern-crp-with-unremarkable-vgas"),
    steps: [
      {
        id: "gas-inflammation", title: "Et selvstændigt prøvesvar",
        body: [
          "CRP står for C-reaktivt protein. Leveren danner mere af det ved inflammation, for eksempel ved infektion eller vævsskade.",
          "Her er svaret fra en separat analyse i plasma. Læg mærke til enheden mg/L. CRP indgår ikke i vurderingen af syre-base-balancen.",
        ], gas: crp("H", "68"),
      },
      {
        id: "gas-late", title: "Tre døgn med feber", example: true,
        body: [
          "En patient har hostet og haft feber i tre døgn. CRP er 68 mg/L. Det ligger over laboratoriets grænse og støtter mistanken om inflammation.",
          "Jeg kan ikke afgøre ud fra CRP, om årsagen er bakterier. Jeg vil også høre om åndenød og se på vitalparametrene.",
        ], gas: crp("H", "68"),
      },
      {
        id: "gas-early", title: "To timer med symptomer",
        body: ["En anden patient har haft kulderystelser i to timer og virker nu sløv."], gas: crp("I", "3"),
        check: {
          id: "gas-timing", kind: "choice", prompt: "Hvad kan du sige om en CRP på 3 mg/L her?",
          options: [
            { id: "virus", text: "Det peger sikkert på virus." },
            { id: "exclude", text: "Alvorlig infektion er udelukket." },
            { id: "timing", text: "Det kan være for tidligt at se en stigning." },
          ], correct: "timing",
          explanation: "CRP stiger typisk først efter flere timer. Det tidlige svar udelukker ikke infektion. Sløvhed og ændringer i vitalparametre er stadig vigtige fund.",
        },
      },
    ],
  },
  {
    id: "gas-cases", title: "Fra prøvesvar til overlevering",
    objective: "Giv en kort overlevering med dine observationer, en sandsynlig forklaring og det, der stadig er usikkert.",
    sources: [...basics, sources.glucose, sources.ketones, sources.inflammation], practice: interpret("trainer-hyperglycaemic-acidosis", "trainer-inflammation-crp", "trainer-metabolic-acidosis-compensating"),
    steps: [
      {
        id: "gas-handover", title: method[5], example: true,
        body: [
          "Patienten i A er tørstig og trækker vejret dybt. Sådan kan du begynde en overlevering.",
          "“Venøs pH er 7,22. Bikarbonat og BE er lave. Det ligner metabolisk acidose. Den lave pCO₂ kan passe med kompensation. Vi kender endnu ikke årsagen.”",
        ], gas: caseA,
      },
      {
        id: "gas-ketones", title: "Nu kommer glukosesvaret",
        body: ["Patient A har type 1-diabetes. Du har fundet et mønster med metabolisk acidose."], gas: diabetes,
        check: {
          id: "gas-missing-ketones", kind: "choice", prompt: "Hvad vil du føje til overleveringen?",
          options: [
            { id: "exclude", text: "Den lave pCO₂ udelukker ketoacidose." },
            { id: "possible", text: "Ketoacidose er mulig. Vi mangler en ketonmåling." },
            { id: "certain", text: "Blodsukkeret bekræfter ketoacidose." },
          ], correct: "possible",
          explanation: "Høj glukose og metabolisk acidose passer med mistanken. Der mangler oplysninger om ketoner, før du kan bekræfte den.",
        },
      },
      {
        id: "gas-new-case", title: "En sløv patient med feber",
        body: ["Patient J har haft feber i to døgn og trækker vejret langsomt og overfladisk."],
        gas: venous("J", "7,21", "9,3", "28", "0"),
        check: {
          id: "gas-fit", kind: "choice", prompt: "Hvilket mønster passer bedst?",
          options: [
            { id: "resp", text: "Overvejende respiratorisk acidose" },
            { id: "met", text: "Overvejende metabolisk acidose" },
            { id: "alk", text: "Respiratorisk alkalose" },
          ], correct: "resp",
          explanation: "Lav pH og høj pCO₂ passer med utilstrækkelig ventilation. HCO₃⁻ og BE ligger i intervallet. Prøven viser ikke årsagen til den langsomme vejrtrækning.",
        },
      },
      {
        id: "gas-uncertainty", title: method[6],
        body: ["Patient J har lav venøs pH og høj pCO₂. Nu får du også et CRP-svar."], gas: crp("J", "82"),
        check: {
          id: "gas-open-questions", kind: "multi", prompt: "Hvilke spørgsmål står stadig åbne?",
          options: [
            { id: "cause", text: "Skyldes feberen en bakteriel infektion?" },
            { id: "value", text: "Ligger CRP over det viste interval?" },
            { id: "oxygen", text: "Hvordan er den arterielle iltning?" },
          ], correct: ["cause", "oxygen"],
          explanation: "CRP er forhøjet. Vi ved stadig ikke, hvad der udløser inflammationen, eller hvordan den arterielle iltning er. Skeln mellem fund og mulige forklaringer i din overlevering.",
        },
      },
    ],
  },
];
