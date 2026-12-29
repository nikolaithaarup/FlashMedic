import type { Mechanism } from "./mechanismModels";
import type { LearningTopic, Source } from "./types";
import type { Scene } from "./visuals/types";

function source(key: string, title: string, url: string, scope: Source["scope"] = "clinical"): Source {
  return { id: "pharm-resp-" + key, title, url, scope, checked: "2026-12-21" };
}

const S = {
  inhalers: { ...source("inhalers", "Regionernes inhalationsoversigt · Oktober 2026, præparater og lægemiddelgrupper", "https://www.sundhed.dk/content/cms/50/148850_inhalationsoversigt.pdf#page=2"), checked: "2026-12-28" },
  tiotropium: { ...source("tiotropium", "DLI Medicin · Tiotropium som vedligeholdelse ved KOL", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/dli-medicin/?id=5693"), checked: "2026-12-28" },
  allergy: source("allergy", "Lægehåndbogen · Anafylaksi", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/akut-og-foerstehjaelp/tilstande-og-sygdomme/hjerte-kar/anafylaksi/"),
  anaphylaxis: source("anaphylaxis", "Resuscitation Council UK · Anafylaksi, afsnit 3–6", "https://www.resus.org.uk/sites/default/files/2021-05/Emergency%20Treatment%20of%20Anaphylaxis%20May%202021_0.pdf"),
  voice: source("voice", "NIDCD · Stemmelæber og hæshed", "https://www.nidcd.nih.gov/health/hoarseness"),
  effects: source("effects", "Ring m.fl. · Adrenalin ved anafylaksi, tabel 2", "https://pmc.ncbi.nlm.nih.gov/articles/PMC6131363/"),
  heart: source("heart", "OpenStax · Hjertefrekvens og kontraktionskraft, 19.4", "https://openstax.org/books/anatomy-and-physiology-2e/pages/19-4-cardiac-physiology", "physiology"),
  cpr: source("cpr", "Resuscitation Council UK · Adrenalin ved hjertestop og anafylaksi", "https://www.resus.org.uk/professional-library/faqs/faqs-anaphylaxis"),
  als: source("als", "Resuscitation Council UK · Avanceret genoplivning af voksne, 2025", "https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/adult-advanced-life-support-guidelines"),
  drg: source("drg", "Dansk Råd for Genoplivning · Avanceret genoplivning af voksne, 2025", "https://genoplivning.dk/wp-content/uploads/2025/10/2-ALS-Algorithm_A_DA_V1.0-1.pdf"),
  salbutamol: source("salbutamol", "DLI Medicin · Salbutamol", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/dli-medicin/?id=6176"),
  relief: source("relief", "NHS · Hvor hurtigt virker inhaleret salbutamol?", "https://www.nhs.uk/medicines/salbutamol-inhaler/common-questions-about-salbutamol-inhalers/"),
  inhaled: source("inhaled", "Budesonid · Inhalationssteroider og receptorer ved astma", "https://pmc.ncbi.nlm.nih.gov/articles/PMC6825643/"),
  maintenance: source("maintenance", "Dansk Lungemedicinsk Selskab · Behandling af mild til moderat astma", "https://lungemedicin.dk/astma-monitorering-og-behandling-af-mild-til-moderat-astma/"),
  formoterol: source("formoterol", "DLI Medicin · Budesonid og formoterol i kombination", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/dli-medicin/?id=5763"),
  salmeterol: source("salmeterol", "Produktresumé · Salmeterol, afsnit 4.4", "https://www.medicines.org.uk/emc/product/848/smpc"),
  ipratropium: source("ipratropium", "NCBI Bookshelf · Ipratropium", "https://www.ncbi.nlm.nih.gov/books/NBK544261/"),
  copd: source("copd", "Dansk Lungemedicinsk Selskab · KOL i akut forværring", "https://lungemedicin.dk/kol-exacerbation-og-niv/"),
  attack: source("attack", "Dansk Lungemedicinsk Selskab · Akut astma", "https://lungemedicin.dk/astma-akut/"),
  signs: source("signs", "Lægehåndbogen · Akut astma hos unge og voksne", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/lunger/tilstande-og-sygdomme/obstruktive-lungesygdomme/astma-akut-hos-unge-og-voksne/"),
  product: source("product", "DLI Medicin · Methylprednisolon til injektion", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/dli-medicin/?id=6144"),
  action: source("action", "NCBI Bookshelf · Methylprednisolon, virkning og bivirkninger", "https://www.ncbi.nlm.nih.gov/books/NBK544340/"),
  glucose: source("glucose", "Endotext · Glukokortikoider og glukoseomsætning", "https://www.ncbi.nlm.nih.gov/sites/books/NBK279156/"),
  time: source("time", "Cochrane · Tidlig systemisk steroidbehandling ved akut astma", "https://pmc.ncbi.nlm.nih.gov/articles/PMC7025797/"),
};

// Ring coordinates refer to the unmodified source images. The rings identify
// anatomy, never an unseen receptor, a measured drug effect or an injection site.
export const airwayModels = {
  "adrenaline-abc": {
    title: "Tre virkninger af adrenalin",
    task: "Skift mellem de tre steder.",
    note: "Markeringerne viser normal anatomi. Hævelse og bronkospasme er ikke tegnet ind.",
    frames: [
      {
        label: "Strube", takeaway: "Via α₁ kan adrenalin mindske hævelsen omkring luftvejen.",
        description: "Strubehovedet forrest i halsen.",
        visual: { kind: "art", id: "resp-airways", caption: "Hævelse her kan give hæshed.", focus: { x: 47, y: 80, radius: 8, label: "Strubehoved" } },
      },
      {
        label: "Bronkier", takeaway: "Via β₂ slapper musklerne i luftvejen af.",
        description: "Den lille luftvej før alveolerne.",
        visual: { kind: "art", id: "resp-alveoli", caption: "Luften får mere plads.", focus: { x: 22, y: 31, radius: 9, label: "Bronkiole" } },
      },
      {
        label: "Hjerte", takeaway: "Via β₁ kan adrenalin få sinusknuden til at danne impulser oftere og hjertemusklen til at trække sig kraftigere sammen.",
        description: "Sinusknuden i højre forkammer.",
        visual: { kind: "art", id: "heart-conduction", caption: "Her reguleres hjertefrekvensen.", focus: { x: 19, y: 46, radius: 6, label: "Sinusknude" } },
      },
    ],
  },
  "inhaled-combination": {
    title: "To stoffer i samme inhalator",
    task: "Find de to mål i bronkievæggen.",
    note: "Tegningen viser en normal bronkie og en bronkie ved astma. Den viser ingen måling af behandlingseffekten.",
    frames: [
      {
        label: "Formoterol", takeaway: "Formoterol aktiverer β₂ og kan hurtigt udvide bronkierne.",
        description: "Et muskelbånd omkring den forsnævrede bronkie til højre.",
        visual: { kind: "art", id: "pharm-asthma", caption: "Musklen kan slappe af.", focus: { x: 85, y: 14, radius: 6, label: "Glat muskulatur" } },
      },
      {
        label: "Budesonid", takeaway: "Budesonid dæmper inflammationen i luftvejene over tid.",
        description: "Den fortykkede væg i den forsnævrede bronkie til højre.",
        visual: { kind: "art", id: "pharm-asthma", caption: "Hævelsen kan aftage.", focus: { x: 86, y: 47, radius: 6, label: "Bronkievæg" } },
      },
    ],
  },
  "steroid-cell": {
    title: "Følg methylprednisolon",
    task: "Følg stoffet fra membran til kerne.",
    note: "Markeringerne viser, hvor i cellen de enkelte trin foregår. Stoffet og receptoren er ikke tegnet ind.",
    frames: [
      {
        label: "Indgang", takeaway: "Methylprednisolon kan passere cellemembranen.",
        description: "Den dobbelte række gule hoveder langs cellens højre kant.",
        visual: { kind: "art", id: "body-cell", caption: "Cellens ydre grænse.", focus: { x: 83, y: 54, radius: 6, label: "Membran" } },
      },
      {
        label: "Binding", takeaway: "Inde i cellen binder stoffet til en glukokortikoidreceptor.",
        description: "Det gule område mellem membranen og cellekernen.",
        visual: { kind: "art", id: "body-cell", caption: "Her kan stoffet binde.", focus: { x: 61, y: 35, radius: 7, label: "Cytoplasma" } },
      },
      {
        label: "Virkning", takeaway: "I kernen kan komplekset ændre, hvilke gener cellen aflæser.",
        description: "Den store mørkerosa cellekerne med grønne DNA-tråde.",
        visual: { kind: "art", id: "body-cell", caption: "Her findes cellens DNA.", focus: { x: 41, y: 43, radius: 12, label: "Cellekerne" } },
      },
    ],
  },
} as const satisfies Record<string, Mechanism>;

const adrenaline: LearningTopic = {
  id: "pharm-adrenaline", title: "Adrenalin ved anafylaksi og hjertestop",
  objective: "Forklar, hvorfor adrenalin gives på forskellige måder ved anafylaksi og hjertestop hos voksne.",
  minutes: 7, level: "Elev", legacyLessonIds: ["clinical-anaphylaxis", "clinical-drug-receptors"], prerequisites: ["pharm-adrenergic"],
  steps: [
    {
      id: "pharm-epi-sting", title: "Hæs efter et hvepsestik",
      body: ["En voksen bliver hæs og svimmel få minutter efter et hvepsestik. Blodtrykket falder, men du ser intet udslæt.",
        "Mistænk anafylaksi, selv uden hudforandringer. Tilkald hjælp og vurdér luftvej, vejrtrækning og kredsløb. Patienten skal straks have adrenalin i en muskel efter lokal instruks."],
      illustration: { id: "resp-airways", focus: ["larynx"], caption: "Når vævet omkring strubehovedet hæver, kan stemmen ændre sig." },
      sourceIds: [S.allergy.id, S.anaphylaxis.id],
    },
    {
      id: "pharm-epi-sites", title: "Hvorfor netop adrenalin?",
      body: ["Adrenalin trækker blodkar sammen via α₁. Det kan modvirke blodtryksfald og hævelse. Samtidig kan β₂ lette vejrtrækningen og β₁ øge hjertets arbejde."],
      diagram: { kind: "comparison", mechanism: "adrenaline-abc", title: "Adrenalin ved anafylaksi", items: [
        { label: "α₁", detail: "Karrene trækker sig sammen" },
        { label: "β₂", detail: "Bronkierne udvider sig" },
        { label: "β₁", detail: "Hjertets frekvens og kraft kan stige" },
      ] },
      sourceIds: [S.anaphylaxis.id, S.effects.id, S.heart.id],
    },
    {
      id: "pharm-epi-route", title: "Når patienten har kredsløb",
      body: ["Ved anafylaksi med bevaret kredsløb er førstevalget adrenalin i musklen midt på lårets forreste yderside. Vent ikke på en veneadgang. Adrenalin direkte i en vene kan her give farlige rytmeforstyrrelser og kræver specialistbehandling.",
        "Salbutamol kan supplere ved fortsat bronkospasme. Det behandler hverken blodtryksfaldet eller hævelsen i den øvre luftvej."],
      terms: [
        { term: "Intramuskulært", definition: "Lægemidlet gives i en muskel og optages derfra i blodbanen." },
        { term: "Bronkospasme", definition: "Musklerne omkring bronkierne trækker sig sammen og begrænser luftpassagen." },
      ],
      sourceIds: [S.allergy.id, S.anaphylaxis.id],
    },
    {
      id: "pharm-epi-review", title: "Pulsen stiger. Hvad med stemmen?",
      body: ["Efter adrenalin stiger pulsen. Det kan skyldes både medicinen og den fortsatte reaktion.",
        "Lyt til stemmen og vejrtrækningen igen. Følg blodtryk, puls, iltmætning og bevidsthed. Ved fortsat truet luftvej, vejrtrækning eller kredsløb kan det være nødvendigt at gentage adrenalin i musklen efter lokal instruks. Selv ved bedring skal patienten på sygehus."],
      illustration: { id: "transport-monitor", focus: ["cuff", "electrodes"], caption: "Følg blodtryk og hjerterytme sammen med de kliniske fund. Skærmen viser demotal." },
      sourceIds: [S.anaphylaxis.id, S.allergy.id, S.effects.id],
    },
    {
      id: "pharm-epi-arrest", title: "Hvis patienten får hjertestop",
      body: ["Start straks hjerte-lunge-redning. Medicin må ikke forsinke kompressioner eller defibrillering. Følg hjertestopalgoritmen. Tidspunktet for adrenalin afhænger af hjerterytmen.",
        "Optagelse fra en muskel er nu upålidelig. Ved avanceret genoplivning af voksne forsøger man først at få en veneadgang. Lykkes det ikke hurtigt, kan man bruge en intraossøs adgang. Adrenalin kan øge det tryk, der driver blod gennem kranspulsårerne under kompressionerne."],
      terms: [
        { term: "Intravenøst", definition: "Lægemidlet gives direkte i en vene." },
        { term: "Intraossøst", definition: "Lægemidlet gives via en adgang til knoglemarvens kar." },
      ],
      sourceIds: [S.cpr.id, S.als.id, S.drg.id, S.anaphylaxis.id],
    },
    {
      id: "pharm-epi-check", title: "Hvad kommer først?", body: [], sourceIds: [S.anaphylaxis.id, S.allergy.id],
      check: {
        id: "theory-pharm-epi-first", kind: "choice", prompt: "En vågen voksen med anafylaksi har lavt blodtryk. Hvilket lægemiddel har førsteprioritet?",
        options: [{ id: "sal", text: "Inhaleret salbutamol" }, { id: "im", text: "Intramuskulært adrenalin" }, { id: "steroid", text: "Intravenøst methylprednisolon" }],
        correct: "im", explanation: "Adrenalin kan hurtigt modvirke både karudvidelse, hævelse og bronkospasme. Andre lægemidler må ikke forsinke det.",
        concept: "Førstevalg ved anafylaksi", revisitStepId: "pharm-epi-route", sourceIds: [S.anaphylaxis.id, S.allergy.id],
      },
    },
  ],
  assessment: [
    {
      id: "theory-pharm-epi-receptors", kind: "match", prompt: "Par hver receptor med en virkning af adrenalin.",
      left: [{ id: "alpha", text: "α₁" }, { id: "heart", text: "β₁" }, { id: "air", text: "β₂" }],
      right: [{ id: "relax", text: "Bronkierne udvides" }, { id: "narrow", text: "Blodkar trækker sig sammen" }, { id: "rate", text: "Hjertet slår hurtigere" }],
      correct: { alpha: "narrow", heart: "rate", air: "relax" },
      explanation: "Karsammentrækning via α₁ støtter blodtrykket. β₁ stimulerer hjertet, og β₂ afslapper bronkiemusklerne.",
      concept: "Adrenalins virkninger", revisitStepId: "pharm-epi-sites", sourceIds: [S.effects.id],
    },
    {
      id: "theory-pharm-epi-voice", kind: "anatomy", prompt: "Patienten er stadig hæs. Hvor sidder stemmelæberne?",
      illustration: "resp-airways", regions: ["tongue", "nasal-cavity", "larynx"], correct: "larynx",
      explanation: "Stemmelæberne sidder i strubehovedet. Hæshed efter en allergisk reaktion kan skyldes hævelse, som truer luftvejen.",
      concept: "Hæshed ved anafylaksi", revisitStepId: "pharm-epi-sting", sourceIds: [S.voice.id, S.allergy.id, S.anaphylaxis.id],
    },
    {
      id: "theory-pharm-epi-reassess", kind: "multi", prompt: "Pulsen er steget efter adrenalin. Hvilke to fund tyder på fortsat fare?",
      options: [{ id: "voice", text: "Tiltagende hæshed" }, { id: "speech", text: "Igen ubesværet tale" }, { id: "pressure", text: "Fortsat fald i blodtrykket" }, { id: "skin", text: "Aftagende kløe" }],
      correct: ["voice", "pressure"], explanation: "Hæshed og faldende tryk kan betyde, at luftvej og kredsløb stadig er truet. Pulsændringen alene viser ikke, om behandlingen virker.",
      concept: "Respons efter adrenalin", revisitStepId: "pharm-epi-review", sourceIds: [S.anaphylaxis.id],
    },
    {
      id: "theory-pharm-epi-oral", kind: "oral", prompt: "En voksen med anafylaksi får hjertestop. Forklar din makker, hvad der skifter, og hvorfor.",
      points: ["Start straks genoplivning efter hjertestopalgoritmen.", "Optagelse af adrenalin fra en muskel er nu upålidelig.", "Ved avanceret genoplivning forsøges først veneadgang. Hvis det ikke lykkes hurtigt, kan intraossøs adgang bruges."],
      explanation: "Tidspunktet for adrenalin afhænger af rytmen. Adrenalin kan øge perfusionstrykket i kranspulsårerne. Medicin må ikke forsinke kompressioner eller defibrillering.",
      concept: "Skift ved hjertestop", revisitStepId: "pharm-epi-arrest", sourceIds: [S.cpr.id, S.als.id, S.drg.id, S.anaphylaxis.id],
    },
  ],
  sources: [S.allergy, S.anaphylaxis, S.voice, S.effects, S.heart, S.cpr, S.als, S.drg],
  review: { status: "independent-review-required", notes: ["Kontrollér skellet mellem anafylaksi med bevaret kredsløb og hjertestop hos voksne. Ingen doser eller lokal delegation."] },
};

const inhalers: LearningTopic = {
  id: "pharm-inhalers", title: "SABA, LABA og ipratropium",
  objective: "Brug navnene på inhalatoren til at skelne mellem virkningens start, varighed og formål.",
  minutes: 7, level: "Elev", legacyLessonIds: ["clinical-asthma-copd", "clinical-drug-receptors"], prerequisites: ["pharm-airway-inflammation"],
  steps: [
    {
      id: "pharm-inhaler-duration", title: "Hvad har patienten taget?",
      body: ["En patient med astma har taget flere pust inden ankomsten. Spørg, hvilken inhalator patienten brugte, hvor mange pust, hvornår og med hvilken effekt.",
        "Salbutamol er en korttidsvirkende beta-2-agonist, også kaldet SABA. Formoterol og salmeterol er langtidsvirkende beta-2-agonister, forkortet LABA. Kort og lang beskriver, hvor længe virkningen holder."],
      terms: [
        { term: "SABA", definition: "Korttidsvirkende beta-2-agonist, for eksempel salbutamol." },
        { term: "LABA", definition: "Langtidsvirkende beta-2-agonist, for eksempel formoterol eller salmeterol." },
      ],
      sourceIds: [S.salbutamol.id, S.maintenance.id, S.salmeterol.id, S.attack.id],
    },
    {
      id: "pharm-inhaler-onset", title: "Lang virkning kan starte hurtigt",
      body: ["Både salbutamol og formoterol kan hurtigt afslappe musklerne i bronkierne. Formoterol virker i længere tid. Salmeterol bruges til vedligeholdelse og egner sig ikke til at lindre et akut anfald.",
        "Ved astma skal LABA altid kombineres med inhalationssteroid. Unge og voksne, der kun bruger SABA mod deres astma, har øget risiko for nye anfald. Spørg også til den forebyggende behandling."],
      illustration: { id: "resp-alveoli", focus: ["bronchiole"], caption: "Find den lille luftvej, hvor musklerne i væggen kan slappe af." },
      sourceIds: [S.maintenance.id, S.formoterol.id, S.salmeterol.id, S.salbutamol.id, S.relief.id, S.signs.id],
    },
    {
      id: "pharm-inhaler-combination", title: "Både fast og ved behov?",
      body: ["En patient med astma bruger budesonid og formoterol i samme inhalator. Visse kombinationer og styrker kan være ordineret både fast og ved behov. Spørg til patientens behandlingsplan."],
      diagram: { kind: "comparison", mechanism: "inhaled-combination", title: "Budesonid og formoterol", items: [
        { label: "Formoterol", detail: "En LABA, der virker hurtigt på den glatte muskulatur" },
        { label: "Budesonid", detail: "Et inhalationssteroid, der dæmper inflammation" },
      ] },
      terms: [{ term: "ICS", definition: "Inhalationssteroid. Et glukokortikoid, der aktiverer glukokortikoidreceptorer og dæmper inflammation i luftvejene." }],
      sourceIds: [S.maintenance.id, S.formoterol.id, S.inhaled.id],
    },
    {
      id: "pharm-inhaler-ipratropium", title: "Ipratropium og acetylkolin",
      body: ["Ipratropium er en korttidsvirkende muskarinantagonist, også kaldet SAMA. Det dæmper signalet fra acetylkolin, som får musklerne i bronkierne til at trække sig sammen. Tiotropium virker længere og bruges til vedligeholdelse ved KOL.",
        "Ved et svært astmaanfald eller akut forværring af KOL kan du møde både salbutamol og ipratropium. Ventoline indeholder salbutamol og Atrovent indeholder ipratropium. Combivent til forstøver indeholder begge stoffer."],
      terms: [
        { term: "SAMA", definition: "Korttidsvirkende muskarinantagonist. Ipratropium er et eksempel." },
        { term: "LAMA", definition: "Langtidsvirkende muskarinantagonist. Et eksempel er tiotropium i Spiriva." },
      ],
      sourceIds: [S.ipratropium.id, S.copd.id, S.attack.id, S.inhalers.id, S.tiotropium.id],
    },
    {
      id: "pharm-inhaler-response", title: "Flere pust og hurtig puls",
      body: ["En patient ryster på hænderne efter gentagne inhalationer med salbutamol. Pulsen er hurtig. Begge dele kan være bivirkninger.",
        "Hurtig puls kan også skyldes et svært anfald. Kan patienten tale i længere sætninger? Er vejrtrækningen lettere? Følg også respirationsfrekvens, iltmætning og bevidsthed."],
      illustration: { id: "clinical-pulseox", focus: ["pulse", "saturation"], caption: "Aflæs puls og iltmætning hver for sig. Tallene er et eksempel." },
      sourceIds: [S.salbutamol.id, S.attack.id, S.signs.id],
    },
    {
      id: "pharm-inhaler-check", title: "Sortér efter lægemiddelgruppe", body: [], sourceIds: [S.attack.id, S.maintenance.id, S.ipratropium.id, S.salmeterol.id],
      check: {
        id: "theory-pharm-inhaler-groups", kind: "classify", prompt: "Placér hvert stof i den rigtige gruppe.",
        items: [{ id: "sal", text: "Salbutamol" }, { id: "form", text: "Formoterol" }, { id: "ipra", text: "Ipratropium" }, { id: "salm", text: "Salmeterol" }],
        categories: [{ id: "saba", text: "SABA" }, { id: "laba", text: "LABA" }, { id: "sama", text: "SAMA" }],
        correct: { sal: "saba", form: "laba", ipra: "sama", salm: "laba" },
        explanation: "Formoterol og salmeterol virker længe. Salbutamol og ipratropium virker kortere, men på forskellige receptorer.",
        concept: "Grupper af bronkodilatatorer", revisitStepId: "pharm-inhaler-duration", sourceIds: [S.maintenance.id, S.attack.id, S.ipratropium.id, S.salmeterol.id],
      },
    },
  ],
  assessment: [
    {
      id: "theory-pharm-inhaler-plan", kind: "choice", prompt: "En voksen med astma bruger budesonid og formoterol efter behov. Hvad kan forklare planen?",
      options: [{ id: "short", text: "Formoterol er en SABA" }, { id: "steroid", text: "Budesonid åbner straks bronkierne" }, { id: "rapid", text: "Formoterol er en LABA med hurtig virkning" }],
      correct: "rapid", explanation: "Visse kombinationer kan bruges ved behov efter ordination. Det gælder ikke automatisk andre LABA eller andre styrker.",
      concept: "Virkningens start og varighed", revisitStepId: "pharm-inhaler-combination", sourceIds: [S.maintenance.id, S.formoterol.id, S.salmeterol.id],
    },
    {
      id: "theory-pharm-inhaler-pair", kind: "match", prompt: "Par stoffet med virkningen.",
      left: [{ id: "bude", text: "Budesonid" }, { id: "sal", text: "Salbutamol" }, { id: "ipra", text: "Ipratropium" }],
      right: [{ id: "mus", text: "Blokerer muskarinreceptorer" }, { id: "infl", text: "Aktiverer glukokortikoidreceptorer" }, { id: "beta", text: "Aktiverer β₂" }],
      correct: { bude: "infl", sal: "beta", ipra: "mus" }, explanation: "Salbutamol og ipratropium kan begge få musklerne i bronkierne til at slappe af. Budesonid dæmper inflammation.",
      concept: "Mål for inhaleret medicin", revisitStepId: "pharm-inhaler-ipratropium", sourceIds: [S.ipratropium.id, S.salbutamol.id, S.formoterol.id, S.inhaled.id],
    },
    {
      id: "theory-pharm-inhaler-observe", kind: "multi", prompt: "Hvilke to fund efter salbutamol taler bedst for, at vejrtrækningen er blevet lettere?",
      options: [{ id: "tremor", text: "Mere rysten på hænderne" }, { id: "speech", text: "Hele sætninger frem for enkelte ord" }, { id: "pulse", text: "Hurtigere puls" }, { id: "work", text: "Roligere vejrtrækning med god luftbevægelse" }],
      correct: ["work", "speech"], explanation: "Tale og vejrtrækningsarbejde kan vise klinisk bedring. Rysten og takykardi kan være bivirkninger, selv om bronkierne stadig er snævre.",
      concept: "Symptomlindring og bivirkninger", revisitStepId: "pharm-inhaler-response", sourceIds: [S.salbutamol.id, S.signs.id, S.attack.id],
    },
    {
      id: "theory-pharm-inhaler-oral", kind: "oral", prompt: "En patient med KOL spørger, hvad Combivent indeholder, og hvorfor der er to stoffer i én beholder. Svar med almindelige ord.",
      points: ["Combivent indeholder salbutamol og ipratropium. Begge kan give luften mere plads i bronkierne.", "Salbutamol aktiverer et signal, der får musklerne til at slappe af.", "Ipratropium dæmper et nervesignal, der får dem til at trække sig sammen."],
      explanation: "To forskellige signaler påvirker de samme muskler. Spørg også patienten, om det er blevet lettere at få luft.",
      concept: "Kombination af SABA og SAMA", revisitStepId: "pharm-inhaler-ipratropium", sourceIds: [S.salbutamol.id, S.ipratropium.id, S.copd.id, S.inhalers.id],
    },
  ],
  sources: [S.inhalers, S.tiotropium, S.salbutamol, S.relief, S.inhaled, S.maintenance, S.formoterol, S.salmeterol, S.ipratropium, S.copd, S.attack, S.signs],
  review: { status: "independent-review-required", notes: ["Kontrollér handelsnavne, skellet mellem hurtig effekt og lang virkningsvarighed samt afgrænsningen af behovsbehandling med inhalationssteroid og formoterol ved astma."] },
};

const steroid: LearningTopic = {
  id: "pharm-methylprednisolone", title: "Solu-Medrol (methylprednisolon)",
  objective: "Forklar, hvorfor man kan starte steroidbehandling tidligt ved svær astma, selv om effekten kommer senere.",
  minutes: 7, level: "Elev", legacyLessonIds: ["clinical-asthma-copd", "clinical-drug-safety"], prerequisites: ["pharm-inhalers"],
  steps: [
    {
      id: "pharm-steroid-name", title: "Hvad er Solu-Medrol?",
      body: ["Solu-Medrol er et handelsnavn. Det aktive stof er methylprednisolon, et glukokortikoid, som dæmper inflammation.",
        "Ved svær akut astma kan systemisk steroid indgå tidligt i behandlingen efter lokal instruks. Det når ud i kroppen via blodet. Inhalationssteroid virker især lokalt i luftvejene."],
      terms: [
        { term: "Glukokortikoid", definition: "Et binyrebarkhormon eller et lægemiddel med tilsvarende virkning, blandt andet på inflammation og blodsukker." },
        { term: "Systemisk behandling", definition: "Lægemidlet fordeles med blodet og kan påvirke flere organer." },
      ],
      sourceIds: [S.product.id, S.attack.id, S.maintenance.id, S.action.id],
    },
    {
      id: "pharm-steroid-cell", title: "Fra cellemembran til cellekerne",
      body: ["Methylprednisolon binder til en receptor inde i cellen. Sammen kan de påvirke, hvilke gener cellen aflæser. Cellen kan så danne færre signalstoffer, der fremmer inflammation."],
      diagram: { kind: "sequence", mechanism: "steroid-cell", title: "En vej til mindre inflammation", items: [
        { label: "Cellemembran", detail: "Stoffet passerer ind i cellen" },
        { label: "Cytoplasma", detail: "Stoffet binder til sin receptor" },
        { label: "Cellekerne", detail: "Stof og receptor påvirker aflæsningen af gener" },
      ] },
      terms: [{ term: "Receptorkompleks", definition: "Her er det receptoren og det stof, der har bundet sig til den." }],
      sourceIds: [S.action.id, S.glucose.id],
    },
    {
      id: "pharm-steroid-time", title: "Hvorfor starte tidligt?",
      body: ["En patient har inhaleret salbutamol og fået methylprednisolon i en vene. Efter få minutter kan patienten igen tale i sætninger.",
        "Den hurtige bedring passer bedst med salbutamol. Steroidets kliniske effekt ved astma udvikler sig typisk over timer, selv når medicinen gives direkte i blodet. Derfor starter man steroidbehandlingen tidligt uden at forsinke den bronkieudvidende behandling."],
      diagram: { kind: "comparison", title: "To forskellige tidsforløb", items: [
        { label: "Salbutamol", detail: "Afslapper musklerne i bronkierne på få minutter" },
        { label: "Methylprednisolon", detail: "Dæmper inflammationen over længere tid" },
      ] },
      sourceIds: [S.attack.id, S.time.id, S.signs.id, S.action.id, S.salbutamol.id, S.relief.id],
    },
    {
      id: "pharm-steroid-worse", title: "Når lungelydene bliver svagere",
      body: ["En anden patient piber mindre efter behandling, men bliver døsig. Du hører næsten ingen luftbevægelse over lungerne.",
        "Der kan passere så lidt luft, at pibelydene forsvinder. Revurdér straks luftvej, ventilation og kredsløb. Tilkald hjælp og følg akut instruks uden at vente på steroidets effekt."],
      terms: [{ term: "Tyst thorax", definition: "Ved svær astma kan luftstrømmen blive så lille, at respirationslydene næsten forsvinder. Det er et alvorligt faresignal." }],
      sourceIds: [S.attack.id, S.signs.id, S.time.id],
    },
    {
      id: "pharm-steroid-glucose", title: "Husk blodsukkeret ved overlevering",
      body: ["Spørg, om patienten allerede er i behandling med binyrebarkhormon, for eksempel prednisolontabletter. Systemiske glukokortikoider kan øge leverens dannelse af glukose og gøre vævene mindre følsomme for insulin.",
        "Blodsukkeret kan derfor stige. Fortæl ved overleveringen, hvad patienten har fået, hvornår, og hvilke blodsukkerværdier I eventuelt har målt."],
      illustration: { id: "gi-liver", focus: ["liver"], caption: "Leveren kan danne glukose og frigive glukosen til blodet." },
      sourceIds: [S.action.id, S.glucose.id, S.attack.id],
    },
    {
      id: "pharm-steroid-check", title: "Følg virkningen i cellen", body: [], sourceIds: [S.action.id],
      check: {
        id: "theory-pharm-steroid-chain", kind: "order", prompt: "Sæt trinene i rækkefølge fra stoffet uden for cellen.",
        options: [{ id: "gene", text: "Aflæsningen af gener ændres" }, { id: "enter", text: "Stoffet passerer membranen" }, { id: "bind", text: "Stoffet binder til receptoren i cellen" }],
        correct: ["enter", "bind", "gene"], explanation: "Methylprednisolon passerer cellemembranen. Når det har bundet sig til receptoren, kan komplekset påvirke genernes aktivitet i kernen.",
        concept: "Glukokortikoidets vej", revisitStepId: "pharm-steroid-cell", sourceIds: [S.action.id],
      },
    },
  ],
  assessment: [
    {
      id: "theory-pharm-steroid-name", kind: "choice", prompt: "Hvilket aktivt stof indeholder Solu-Medrol?",
      options: [{ id: "pred", text: "Prednisolon" }, { id: "bude", text: "Budesonid" }, { id: "methyl", text: "Methylprednisolon" }],
      correct: "methyl", explanation: "Solu-Medrol indeholder methylprednisolon. Prednisolon og budesonid er andre glukokortikoider.",
      concept: "Handelsnavn og aktivt stof", revisitStepId: "pharm-steroid-name", sourceIds: [S.product.id, S.attack.id, S.maintenance.id],
    },
    {
      id: "theory-pharm-steroid-danger", kind: "choice", prompt: "Pibelydene forsvinder, men patienten bliver døsig efter behandling. Hvad vejer tungest?",
      options: [{ id: "quiet", text: "Mindre piben viser, at luften passerer frit" }, { id: "air", text: "Luftskiftet kan være kritisk lavt" }, { id: "wait", text: "Steroidet skal have tid før næste vurdering" }],
      correct: "air", explanation: "Når en døsig patient bliver næsten lydløs, kan ventilationen være truet. Revurdér straks og tilkald hjælp.",
      concept: "Tyst thorax og udtrætning", revisitStepId: "pharm-steroid-worse", sourceIds: [S.signs.id, S.attack.id],
    },
    {
      id: "theory-pharm-steroid-glucose", kind: "multi", prompt: "Hvad kan få blodsukkeret til at stige under steroidbehandling? Vælg to.",
      options: [{ id: "resist", text: "Nedsat følsomhed for insulin" }, { id: "less", text: "Mindre glukosedannelse i leveren" }, { id: "more", text: "Øget glukosedannelse i leveren" }, { id: "sensitive", text: "Øget følsomhed for insulin" }],
      correct: ["more", "resist"], explanation: "Leveren kan danne mere glukose, samtidig med at insulin virker dårligere i vævene. Begge dele kan øge blodsukkeret.",
      concept: "Glukokortikoid og blodsukker", revisitStepId: "pharm-steroid-glucose", sourceIds: [S.glucose.id, S.action.id],
    },
    {
      id: "theory-pharm-steroid-oral", kind: "oral", prompt: "Patienten spørger, hvorfor både salbutamol og Solu-Medrol er relevante ved et svært astmaanfald. Forklar forskellen.",
      points: ["Salbutamol kan hurtigt afslappe musklerne omkring bronkierne.", "Methylprednisolon dæmper inflammation, og det tager længere tid.", "Vi følger vejrtrækningen tæt og reagerer straks på forværring."],
      explanation: "Tidlig behandling kan være vigtig, selv om den kliniske effekt først viser sig senere. Ved fortsat åndenød skal patienten vurderes igen.",
      concept: "To behandlingsmål ved svær astma", revisitStepId: "pharm-steroid-time", sourceIds: [S.time.id, S.signs.id, S.attack.id, S.salbutamol.id],
    },
  ],
  sources: [S.product, S.action, S.glucose, S.time, S.attack, S.signs, S.maintenance, S.salbutamol, S.relief],
  review: { status: "independent-review-required", notes: ["Kontrollér systemisk steroid ved svær astma, tidsforløb og blodsukkerpåvirkning. Eksemplerne angiver hverken en dosis eller en behandlingskompetence."] },
};

export const airwayTopics: LearningTopic[] = [adrenaline, inhalers, steroid];

// Supplementary pins use the same normalized 360 × 180 space as other scenes.
export const airwayClinical: Record<string, Scene> = {
  "pharm-epi-route": { art: "@equipment-syringe", title: "Kontrollér stof, styrke og administrationsvej. Figuren angiver ingen dosis.", pins: [["Sprøjte", 165, 75]] },
  "pharm-epi-arrest": { art: "@clinical-1005", title: "Medicin må ikke forsinke brystkompressionerne", pins: [["Brystkompressioner", 154, 138]] },
  "pharm-epi-check": { art: "@clinical-cuff", title: "Patienten har lavt blodtryk" },
  "pharm-inhaler-duration": { art: "@clinical-1056", title: "Et eksempel på en inhalator. Se efter de aktive stoffer på etiketten.", pins: [["Mundstykke", 49, 12], ["Beholder", 258, 160]] },
  "pharm-inhaler-ipratropium": { art: "@clinical-1055", title: "En bronkie i tværsnit", pins: [["Glat muskulatur", 39, 84], ["Luftpassage", 176, 84]] },
  "pharm-inhaler-check": { art: "@clinical-1056", title: "Medicin til inhalation" },
  "pharm-steroid-name": { art: "@pharm-asthma", title: "Ved astma kan væggen i bronkien hæve", pins: [["Hævet bronkievæg", 310, 85], ["Normal bronkie", 218, 141]] },
  "pharm-steroid-time": { art: "@clinical-1055", title: "Samme bronkie, forskellige mål", pins: [["Muskel", 39, 84], ["Slimhinde", 254, 97]] },
  "pharm-steroid-worse": { art: "@clinical-stethoscope", title: "Lyt efter luftskifte på begge sider", pins: [["Stetoskop", 45, 114]] },
  "pharm-steroid-check": { art: "@context-cell", title: "Et udsnit af en celle" },
};

export const airwayAssessment: Record<string, Scene> = {
  "theory-pharm-epi-receptors": { art: "@clinical-2661", title: "En receptor i en cellemembran" },
  "theory-pharm-epi-reassess": { art: "@clinical-cuff", title: "Ny måling efter adrenalin" },
  "theory-pharm-epi-oral": { art: "@clinical-1005", title: "Genoplivning af en voksen" },
  "theory-pharm-inhaler-plan": { art: "@clinical-1056", title: "Et eksempel på en inhalator" },
  "theory-pharm-inhaler-pair": { art: "@clinical-1055", title: "En bronkie i tværsnit" },
  "theory-pharm-inhaler-observe": { art: "@clinical-stethoscope", title: "Ny vurdering af vejrtrækningen" },
  "theory-pharm-inhaler-oral": { art: "@resp-lungs", title: "Fra de øvre luftveje til lungerne" },
  "theory-pharm-steroid-name": { art: "@equipment-syringe", title: "Medicin til injektion" },
  "theory-pharm-steroid-danger": { art: "@clinical-stethoscope", title: "Efter behandling for astma" },
  "theory-pharm-steroid-glucose": { art: "@gi-liver", title: "Lever og galdeveje" },
  "theory-pharm-steroid-oral": { art: "@clinical-1055", title: "Tværsnit af en bronkie ved astma" },
};
