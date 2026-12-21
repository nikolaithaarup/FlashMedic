import type { Mechanism } from "./mechanismModels";
import type { LearningTopic, Source } from "./types";
import type { Scene } from "./visuals/types";

function source(key: string, title: string, url: string, scope: Source["scope"] = "clinical"): Source {
  return { id: "pharm-neuro-" + key, title, url, scope, checked: "2026-12-21" };
}

const S = {
  convulsion: source("seizure", "Lægehåndbogen · Toniske og kloniske kramper", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/neurologi/symptomer-og-tegn/kramper/"),
  status: source("status", "Lægehåndbogen · Status epilepticus før ankomst til sygehus", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/neurologi/tilstande-og-sygdomme/kramper/status-epilepticus/"),
  timing: source("time", "NICE NG217 · Konvulsivt status epilepticus og anfaldsplan", "https://www.nice.org.uk/guidance/ng217/chapter/treating-status-epilepticus-repeated-or-cluster-seizures-and-prolonged-seizures"),
  buccal: source("buccal", "EMA · Buccolam, midazolam som mundhulevæske", "https://www.ema.europa.eu/da/documents/product-information/buccolam-epar-product-information_da.pdf"),
  diazepam: source("diazepam", "NCBI Bookshelf · Diazepam og GABA-A-receptoren", "https://www.ncbi.nlm.nih.gov/sites/books/NBK537022/"),
  midazolam: source("midazolam", "NCBI Bookshelf · Midazolams virkning og bivirkninger", "https://www.ncbi.nlm.nih.gov/sites/books/NBK537321/"),
  breathing: source("breathing", "NCBI Bookshelf · Hjernestammen og vejrtrækningen", "https://www.ncbi.nlm.nih.gov/sites/books/NBK482414/", "physiology"),
  interaction: source("interaction", "MHRA · Benzodiazepiner og opioider kan hæmme vejrtrækningen", "https://www.gov.uk/drug-safety-update/benzodiazepines-and-opioids-reminder-of-risk-of-potentially-fatal-respiratory-depression"),
  abc: source("abc", "Resuscitation Council UK · ABCDE, iltmætning og ventilation", "https://www.resus.org.uk/library/abcde-approach"),
  ondansetron: source("ondansetron", "DLI Medicin · Ondansetron", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/dli-medicin/?id=5872"),
  label: source("label", "FDA · Ondansetron, afsnit 4, 5 og 12.1", "https://www.accessdata.fda.gov/drugsatfda_docs/label/2025/020007s050lbl.pdf"),
  receptors: source("receptors", "DailyMed · Ondansetron og 5-HT₃ i tarm og hjernestamme, afsnit 12.1", "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=5566aebb-d84d-6d6a-e063-6294a90a746f", "physiology"),
  reflex: source("reflex", "NCBI Bookshelf · Area postrema og opkastningsrefleksen", "https://www.ncbi.nlm.nih.gov/sites/books/NBK544249/", "physiology"),
  qt: source("qt", "NCBI Bookshelf · EKG og frekvenskorrektion af QT-intervallet", "https://www.ncbi.nlm.nih.gov/sites/books/NBK549803/", "physiology"),
  apomorphine: source("apomorphine", "DLI Medicin · Apomorphin ved Parkinsons sygdom", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/dli-medicin/?id=5145"),
  acs: source("acs", "Region Midtjylland · Symptomer ved akut koronart syndrom", "https://www.sundhed.dk/sundhedsfaglig/information-til-praksis/midtjylland/almen-praksis/patientbehandling/patientforloeb/henvisning-visitation/vejledninger-retningslinjer/akut-koronart-syndrom/", "regional"),
};

export const neuroModels = {
  "benzodiazepine-response": {
    title: "Fra synapsen til vejrtrækningen",
    task: "Skift mellem nervecellen og hjernestammen.",
    note: "Synapsen er skematisk. De enkelte GABA-A-receptorer er ikke tegnet ind.",
    frames: [
      {
        label: "Synapse", takeaway: "Benzodiazepiner forstærker virkningen af GABA på den modtagende celle.",
        description: "Ringen viser kanten af den nederste celle under synapsespalten.",
        visual: { kind: "art", id: "pharm-synapse", caption: "I en hæmmende synapse kan GABA binde her.",
          focus: { x: 47, y: 75.5, radius: 11, label: "Modtagende celle" } },
      },
      {
        label: "Hjernestamme", takeaway: "Hjernestammen styrer vejrtrækningens grundrytme.",
        description: "Den aflange del af hjernen foran lillehjernen er markeret.",
        visual: { kind: "art", id: "neuro-brain", caption: "Hold øje med både tempo og dybde, når vejrtrækningen kan være hæmmet.",
          focus: { x: 46, y: 83, radius: 9, label: "Hjernestamme" } },
      },
    ],
  },
  "ondansetron-sites": {
    title: "Hvor findes 5-HT₃-receptorerne?",
    task: "Følg signalet fra tarmen til hjernestammen.",
    note: "Ringen viser området. Nerveender og receptorer er for små til at ses.",
    frames: [
      {
        label: "Tyndtarm", takeaway: "Serotonin fra tarmen kan aktivere 5-HT₃ på vagusnervens nerveender.",
        description: "De centrale, rosa tarmslynger inden for tyktarmen er markeret.",
        visual: { kind: "art", id: "gi-digestive", caption: "Vagusnerven kan føre signalet videre til hjernestammen.",
          focus: { x: 48, y: 80, radius: 17, label: "Tyndtarm" } },
      },
      {
        label: "Hjernestamme", takeaway: "Også i hjernestammen findes 5-HT₃-receptorer, blandt andet i area postrema.",
        description: "Den lyserøde hjernestamme er markeret foran lillehjernen.",
        visual: { kind: "art", id: "neuro-brain-sagittal", caption: "Her indgår flere områder i opkastningsrefleksen.",
          focus: { x: 45, y: 74, radius: 9, label: "Hjernestamme" } },
      },
    ],
  },
} as const satisfies Record<string, Mechanism>;

const benzodiazepines: LearningTopic = {
  id: "pharm-benzodiazepines", title: "Midazolam og diazepam ved kramper",
  objective: "Afklar, hvad patienten har fået mod kramper, og genkend utilstrækkelig vejrtrækning efter anfaldet.",
  minutes: 7, level: "Elev", legacyLessonIds: ["clinical-drug-receptors", "clinical-drug-safety"], prerequisites: ["pharm-drug-groups"],
  steps: [
    {
      id: "pharm-bzd-time", title: "Hvornår begyndte kramperne?",
      body: ["En mand har haft tonisk-kloniske kramper i seks minutter. Fem minutters uafbrudte kramper kræver akut behandling som ved konvulsiv status epilepticus. Det gælder også ved gentagne anfald, hvis patienten ikke når tilbage til sin vanlige tilstand imellem.",
        "Vurdér straks luftvej, vejrtrækning og kredsløb. Følg lokal instruks. Mål blodsukkeret, da lavt blodsukker kan udløse kramper."],
      illustration: { id: "resp-airways", focus: ["tongue", "pharynx"], caption: "Vær opmærksom på pladsen i svælget bag tungen, når bevidstheden er påvirket." },
      terms: [{ term: "Tonisk-klonisk anfald", definition: "Et anfald med muskelstivhed efterfulgt af rytmiske ryk." }],
      sourceIds: [S.status.id, S.timing.id, S.abc.id, S.convulsion.id],
    },
    {
      id: "pharm-bzd-route", title: "Hvad har de pårørende givet?",
      body: ["Manden har epilepsi. Hans kone har givet midazolam mellem kinden og gummen efter hans anfaldsplan. Det kaldes bukkal indgift. En anden patient kan have fået diazepam rektalt, altså i endetarmen.",
        "Få afklaret præparat, dosis, tidspunkt og indgiftsvej. Den medicin, der allerede er givet, tæller også med, når I vurderer næste skridt."],
      illustration: { id: "gi-digestive", focus: ["mouth", "rectum"], caption: "Find mundhulen og endetarmen. Indgiftsvejen afhænger af præparatets form og den konkrete plan." },
      terms: [{ term: "Bukkal", definition: "I mundhulen mellem kinden og gummen, hvor medicin kan optages gennem slimhinden." }],
      sourceIds: [S.status.id, S.timing.id, S.buccal.id],
    },
    {
      id: "pharm-bzd-gaba", title: "Fra GABA til vejrtrækning",
      body: ["Midazolam og diazepam er benzodiazepiner. De forstærker det hæmmende signal fra GABA ved GABA-A-receptoren. Det kan standse kramperne.",
        "Patienten kan også blive sløv og trække vejret for lidt. Spørg til opioider, som kan hæmme vejrtrækningen yderligere."],
      diagram: { kind: "comparison", mechanism: "benzodiazepine-response", title: "Fra hæmning til observation", items: [
        { label: "Synapsen", detail: "Et kraftigere svar på GABA kan dæmpe anfaldsaktiviteten." },
        { label: "Hjernestammen", detail: "Her styres den automatiske vejrtrækning. Følg frekvens og dybde." },
      ] },
      terms: [{ term: "GABA", definition: "Et signalstof, som hæmmer aktiviteten i mange nerveceller i hjernen." }],
      sourceIds: [S.diazepam.id, S.midazolam.id, S.interaction.id, S.breathing.id, S.abc.id],
    },
    {
      id: "pharm-bzd-breaths", title: "Kramperne er stoppet",
      body: ["Manden har sikker puls, men tager kun seks overfladiske vejrtrækninger i minuttet. Med ilttilskud er mætningen 97 procent. Den fortæller ikke, hvor godt han kommer af med kuldioxid.",
        "Tilkald hjælp, skab fri luftvej og støt straks ventilationen efter lokal instruks. Revurdér vejrtrækning, kredsløb og bevidsthed. Giv tidsforløbet og ændringerne videre."],
      illustration: { id: "clinical-pulseox", focus: ["saturation"], caption: "Find iltmætningen på displayet. Kan du se dybden af et åndedrag her?" },
      sourceIds: [S.abc.id, S.status.id, S.midazolam.id],
    },
    {
      id: "pharm-bzd-check", title: "Fra medicin til observation", body: [], sourceIds: [S.status.id, S.buccal.id, S.interaction.id],
      check: {
        id: "theory-pharm-bzd-match", kind: "match", prompt: "Par hver oplysning fra de pårørende med dens betydning.",
        left: [{ id: "cheek", text: "Midazolam mellem kind og gumme" }, { id: "rectum", text: "Diazepam i endetarmen" }, { id: "opioid", text: "Har også fået et opioid" }],
        right: [{ id: "resp", text: "Større risiko for hæmmet vejrtrækning" }, { id: "rectal", text: "Rektal indgift" }, { id: "buccal", text: "Bukkal indgift" }],
        correct: { cheek: "buccal", rectum: "rectal", opioid: "resp" },
        explanation: "Bukkal og rektal beskriver indgiftsvejen. Et opioid sammen med midazolam eller diazepam øger risikoen for sløvhed og hæmmet vejrtrækning.",
        concept: "Indgiftsvej og interaktion", revisitStepId: "pharm-bzd-route", sourceIds: [S.status.id, S.buccal.id, S.interaction.id],
      },
    },
  ],
  assessment: [
    {
      id: "theory-pharm-bzd-signal", kind: "choice", prompt: "Hvad har diazepam og midazolam til fælles i en hæmmende synapse?",
      options: [{ id: "release", text: "De øger frigivelsen af GABA fra nerveenden" }, { id: "enhance", text: "De forstærker svaret på GABA ved receptoren" }, { id: "block", text: "De blokerer bindingen af GABA til receptoren" }],
      correct: "enhance", explanation: "Begge binder på et andet sted på GABA-A-receptoren end GABA selv. Det forstærker virkningen af det GABA, som er til stede.",
      concept: "GABA-A og benzodiazepiner", revisitStepId: "pharm-bzd-gaba", sourceIds: [S.midazolam.id, S.diazepam.id],
    },
    {
      id: "theory-pharm-bzd-centre", kind: "anatomy", prompt: "Hvor dannes grundrytmen for den automatiske vejrtrækning?",
      illustration: "neuro-brain", regions: ["cerebrum", "cerebellum", "brainstem"], correct: "brainstem",
      explanation: "I hjernestammen findes de netværk, der danner grundrytmen. Ved sløvende medicin skal du følge både frekvens og dybde.",
      concept: "Vejrtrækningens grundrytme", revisitStepId: "pharm-bzd-gaba", sourceIds: [S.breathing.id, S.abc.id, S.interaction.id],
    },
    {
      id: "theory-pharm-bzd-response", kind: "multi", prompt: "En voksen får ilt efter et anfald. Hvilke to fund giver mistanke om utilstrækkelig ventilation trods en god iltmætning?",
      options: [{ id: "rate", text: "Seks vejrtrækninger i minuttet" }, { id: "pulse", text: "En puls på 85" }, { id: "depth", text: "Brystkassen hæver sig næsten ikke" }, { id: "sat", text: "En iltmætning på 97 procent" }],
      correct: ["rate", "depth"], explanation: "Du ser på brystkassen og tæller vejrtrækningerne. Under iltbehandling kan mætningen være høj trods farligt lav ventilation.",
      concept: "Ventilation under iltbehandling", revisitStepId: "pharm-bzd-breaths", sourceIds: [S.abc.id],
    },
    {
      id: "theory-pharm-bzd-oral", kind: "oral", prompt: "En mand har fået midazolam hjemme og er nu sløv efter anfaldet. Hvad vil du have med i overleveringen?",
      points: ["Anfaldets start, varighed og om kramperne er ophørt.", "Præparat, dosis, tidspunkt og indgiftsvej samt eventuelle opioider.", "Luftvej, vejrtrækning, kredsløb, bevidsthed, blodsukker og respons på jeres indsats."],
      explanation: "Både anfaldet, den givne medicin og udviklingen i patientens tilstand er relevante for den videre behandling.",
      concept: "Tidsforløb og revurdering", revisitStepId: "pharm-bzd-breaths", sourceIds: [S.status.id, S.timing.id, S.buccal.id, S.interaction.id, S.abc.id],
    },
  ],
  sources: [S.status, S.convulsion, S.timing, S.buccal, S.diazepam, S.midazolam, S.breathing, S.interaction, S.abc],
  review: { status: "independent-review-required", notes: ["Kontrollér anfaldsforløbet og den respiratoriske revurdering. Indgiftsvejene er eksempler fra patienters anfaldsplaner."] },
};

const ondansetron: LearningTopic = {
  id: "pharm-ondansetron", title: "Ondansetron mod kvalme",
  objective: "Forklar, hvordan ondansetron kan dæmpe kvalme, og opdag risikofaktorer på medicinlisten og EKG’et.",
  minutes: 7, level: "Elev", legacyLessonIds: ["clinical-drug-receptors", "clinical-drug-safety"], prerequisites: ["pharm-safe-administration"],
  steps: [
    {
      id: "pharm-onda-reflex", title: "Fra tarm til hjernestamme",
      body: ["I tyndtarmen kan serotonin aktivere vagusnervens nerveender. Signalet når hjernestammen og kan udløse opkastning.",
        "Ondansetron blokerer serotoninreceptoren 5-HT₃, som findes begge steder. Det kan dæmpe kvalme og opkastning. Vi ved ikke præcist, hvor stor en rolle hvert sted spiller."],
      diagram: { kind: "sequence", mechanism: "ondansetron-sites", title: "En vej til opkastning", items: [
        { label: "Tyndtarmen", detail: "Serotonin kan aktivere 5-HT₃ på vagusnervens nerveender." },
        { label: "Hjernestammen", detail: "Her indgår flere områder i opkastningsrefleksen." },
      ] },
      terms: [
        { term: "Antiemetikum", definition: "Et lægemiddel mod kvalme og opkastning." },
        { term: "5-HT₃", definition: "En type receptor for serotonin. Ondansetron virker som antagonist ved denne receptor." },
      ],
      sourceIds: [S.label.id, S.receptors.id, S.reflex.id, S.ondansetron.id],
    },
    {
      id: "pharm-onda-qt", title: "Find QT-intervallet",
      body: ["Ondansetron kan forlænge QT-intervallet på EKG’et. Det øger risikoen for en sjælden, farlig rytmeforstyrrelse i hjertekamrene, som kaldes torsades de pointes.",
        "Vælg først QRS og derefter T på kurven. QT går fra starten af QRS-komplekset til slutningen af T-takken. Markeringerne hjælper dig med at finde delene. De er ikke præcise målegrænser."],
      trace: "sinus-components",
      terms: [{ term: "QTc", definition: "QT-intervallet korrigeret for hjertefrekvensen." }],
      sourceIds: [S.qt.id, S.label.id, S.ondansetron.id],
    },
    {
      id: "pharm-onda-risk", title: "Hvornår stiger risikoen?",
      body: ["Spørg til medfødt langt QT-syndrom. Her bør ondansetron undgås. En langsom hjerterytme eller anden medicin, der forlænger QT, kan også øge risikoen for arytmi.",
        "Lavt kalium eller magnesium skal korrigeres før behandling. Afklar risikoen efter lokal instruks. Ved øget risiko er det vigtigt at overvåge hjerterytmen med EKG."],
      illustration: { id: "transport-monitor", focus: ["electrodes", "display"], caption: "Fra elektroder til skærm. Monitoren viser en demonstration, ikke et eksempel på langt QT." },
      terms: [{ term: "Hypokaliæmi", definition: "For lav koncentration af kalium i blodet." }],
      sourceIds: [S.label.id, S.ondansetron.id],
    },
    {
      id: "pharm-onda-interaction", title: "En vigtig oplysning på medicinlisten",
      body: ["En patient med Parkinsons sygdom får apomorphin. Læg mærke til det præcise navn, når du gennemgår medicinlisten.",
        "Ondansetron må ikke gives sammen med apomorphin. Kombinationen har medført kraftige blodtryksfald og bevidsthedstab. Gør opmærksom på interaktionen, så en anden plan kan afklares."],
      sourceIds: [S.apomorphine.id, S.label.id, S.ondansetron.id],
    },
    {
      id: "pharm-onda-check", title: "Hvad betyder den langsomme puls?", body: [], sourceIds: [S.ondansetron.id, S.label.id, S.qt.id],
      check: {
        id: "theory-pharm-onda-pulse", kind: "choice", prompt: "Pulsen er 44. Hvad betyder det, når I overvejer ondansetron mod kvalme?",
        options: [{ id: "proof", text: "Pulsen beviser, at QTc er forlænget" }, { id: "risk", text: "I bør afklare risikoen for arytmi" }, { id: "safe", text: "En langsom puls beskytter mod QT-forlængelse" }],
        correct: "risk", explanation: "En langsom rytme kan øge risikoen. Du har brug for EKG’et for at vurdere QT-intervallet, også når du kender pulsen.",
        concept: "Langsom rytme og QT", revisitStepId: "pharm-onda-risk", sourceIds: [S.ondansetron.id, S.label.id, S.qt.id],
      },
    },
    {
      id: "pharm-onda-reassess", title: "Kvalmen letter, men trykket består",
      body: ["Patientens kvalme er aftaget efter ondansetron. Han har stadig koldsved og trykken for brystet. Revurdér straks patienten, og følg lokal instruks ved mistanke om akut koronart syndrom.",
        "Reagér også på nye brystsmerter. Der er rapporteret iltmangel i hjertemusklen umiddelbart efter ondansetron, især efter indgift i en vene. Giv tidsforløbet videre."],
      sourceIds: [S.acs.id, S.abc.id, S.ondansetron.id, S.label.id],
    },
  ],
  assessment: [
    {
      id: "theory-pharm-onda-target", kind: "choice", prompt: "Hvordan påvirker ondansetron signalet fra serotonin?",
      options: [{ id: "stop", text: "Det stopper dannelsen af serotonin i tarmen" }, { id: "activate", text: "Det aktiverer 5-HT₃-receptorer" }, { id: "block", text: "Det blokerer 5-HT₃-receptorer" }],
      correct: "block", explanation: "Ondansetron er en antagonist ved 5-HT₃. Serotonin kan derfor få sværere ved at aktivere den del af opkastningsrefleksen.",
      concept: "Antagonisme ved 5-HT₃", revisitStepId: "pharm-onda-reflex", sourceIds: [S.label.id, S.receptors.id, S.reflex.id],
    },
    {
      id: "theory-pharm-onda-risks", kind: "multi", prompt: "Hvilke to oplysninger øger bekymringen for QT-forlængelse ved ondansetron?",
      options: [{ id: "k", text: "Påvist hypokaliæmi" }, { id: "motion", text: "Køresyge som barn" }, { id: "qt", text: "Et andet lægemiddel, der forlænger QT" }, { id: "food", text: "Kvalme efter et måltid" }],
      correct: ["k", "qt"], explanation: "Lavt kalium skal være korrigeret inden behandling. Flere lægemidler, der forlænger QT, kan forstærke hinandens effekt på intervallet.",
      concept: "Elektrolytter og anden medicin", revisitStepId: "pharm-onda-risk", sourceIds: [S.label.id, S.ondansetron.id],
    },
    {
      id: "theory-pharm-onda-match", kind: "match", prompt: "Par oplysningerne med deres betydning for vurderingen af ondansetron.",
      left: [{ id: "apo", text: "Brug af apomorphin" }, { id: "qrs", text: "Starten af QRS" }, { id: "t", text: "Slutningen af T-takken" }],
      right: [{ id: "end", text: "QT-intervallet slutter" }, { id: "avoid", text: "Kombinationen er kontraindiceret" }, { id: "begin", text: "QT-intervallet begynder" }],
      correct: { apo: "avoid", qrs: "begin", t: "end" },
      explanation: "QT går fra starten af QRS til afslutningen af T. Samtidig behandling med apomorphin er kontraindiceret uanset QT-intervallets længde.",
      concept: "EKG og kontraindikation", revisitStepId: "pharm-onda-interaction", sourceIds: [S.qt.id, S.label.id, S.ondansetron.id],
    },
    {
      id: "theory-pharm-onda-oral", kind: "oral", prompt: "Efter ondansetron er kvalmen væk. Patienten har stadig trykken for brystet og koldsved. Hvad siger du til din makker?",
      points: ["Kvalmen er lindret, men årsagen er stadig uafklaret.", "Trykken for brystet og koldsved giver mistanke om akut koronart syndrom.", "Revurdér straks patienten og følg lokal instruks for den mistanke."],
      explanation: "Lindring af kvalmen udelukker ikke akut koronart syndrom. Oplys, hvilke symptomer der var til stede før ondansetron, og hvad der har ændret sig siden.",
      concept: "Symptomlindring og fortsat vurdering", revisitStepId: "pharm-onda-reassess", sourceIds: [S.acs.id, S.abc.id, S.ondansetron.id],
    },
  ],
  sources: [S.ondansetron, S.label, S.receptors, S.reflex, S.qt, S.apomorphine, S.acs, S.abc],
  review: { status: "independent-review-required", notes: ["Kontrollér QT-risiko og interaktionen med apomorphin. EKG-kurven viser delene af et normalt slag uden måleskala."] },
};

export const neuroTopics: LearningTopic[] = [benzodiazepines, ondansetron];

export const neuroClinical: Record<string, Scene> = {
  "pharm-bzd-check": { art: "@clinical-pharmacy", title: "Oplysninger om patientens medicin" },
  "pharm-onda-interaction": { art: "@communication-blood-pressure", title: "Blodtrykket kan falde kraftigt ved denne kombination", pins: [["Blodtryksmanchet", 225, 133]] },
  "pharm-onda-reassess": { art: "@body-1011", title: "Kranspulsårerne forsyner hjertemusklen med blod", pins: [["Kranspulsåre", 235, 97], ["Hjertemuskel", 159, 123]] },
  "pharm-onda-check": { art: "data", title: "Patientens puls", readings: [["Puls", "44/min"]] },
};

export const neuroAssessment: Record<string, Scene> = {
  "theory-pharm-bzd-signal": { art: "@neuro-neuron", title: "En nervecelle" },
  "theory-pharm-bzd-response": { art: "@context-monitor", title: "Observation under iltbehandling" },
  "theory-pharm-bzd-oral": { art: "@clinical-bedside", title: "Ved patientens seng" },
  "theory-pharm-onda-target": { art: "@gi-digestive", title: "Fordøjelseskanalen" },
  "theory-pharm-onda-risks": { art: "@heart-internal", title: "Hjertet set i snit" },
  "theory-pharm-onda-match": { art: "@clinical-pharmacy", title: "Gennemgang af patientens medicin" },
  "theory-pharm-onda-oral": { art: "@clinical-bedside", title: "En ny vurdering af patienten" },
};
