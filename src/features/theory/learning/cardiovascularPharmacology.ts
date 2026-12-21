import { calciumBlockerScenario } from "./calciumBlockerScenario";
import type { LearningTopic, Source } from "./types";

function source(key: string, title: string, url: string, scope: Source["scope"] = "clinical"): Source {
  return { id: "pharm-cv-" + key, title, url, scope, checked: "2026-12-21" };
}

const S = {
  cat: source("cat", "NCBI Bookshelf · Katekolaminer og signalveje", "https://www.ncbi.nlm.nih.gov/sites/books/NBK507716/", "physiology"),
  force: source("force", "CV Physiology · Inotropi og belastning", "https://cvphysiology.com/cardiac-function/cf010", "physiology"),
  phen: source("phen", "DLI Medicin · Phenylephrin", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/dli-medicin/?id=5886"),
  adr: source("adr", "NCBI Bookshelf · Adrenerge lægemidler", "https://www.ncbi.nlm.nih.gov/sites/books/NBK534230/"),
  salb: source("salb", "DLI Medicin · Salbutamol", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/dli-medicin/?id=6176"),
  mira: source("mira", "DLI Medicin · Mirabegron", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/dli-medicin/?id=7002"),
  camp: source("camp", "CV Physiology · Signalveje i glat karmuskulatur", "https://cvphysiology.com/blood-pressure/bp011b", "physiology"),
  heart: source("heart", "CV Physiology · Adrenerge og kolinerge receptorer i hjertet", "https://cvphysiology.com/blood-pressure/bp010", "physiology"),
  five: source("five", "F. Schneider · Inotropes, s. 1–5", "https://anaesthetics.ukzn.ac.za/wp-content/uploads/2024/09/Inotropes-Ref-2018-1.pdf", "physiology"),
  relax: source("relax", "CV Physiology · Ventriklernes afslapning og calcium", "https://cvphysiology.com/heart-disease/hd002e", "physiology"),
  coupling: source("coupling", "CV Physiology · Calcium ved kontraktion og afslapning", "https://cvphysiology.com/cardiac-function/cf022", "physiology"),
  beta: source("beta", "Schümann · Betareceptorer og hjertets excitabilitet", "https://pubmed.ncbi.nlm.nih.gov/6301837/", "physiology"),
  ehra: source("ehra", "EHRA · Antiarytmika, især afsnit 3.6.3 og 3.6.12–3.6.14", "https://academic.oup.com/europace/article/27/8/euaf076/8100306"),
  bp: source("bp", "NCBI Bookshelf · Blodtrykssænkende lægemidler", "https://www.ncbi.nlm.nih.gov/sites/books/NBK554579/"),
  selectivity: source("selectivity", "bpacnz · Betablokkernes selektivitet, tabel 1", "https://bpac.org.nz/2024/beta-blockers.aspx"),
  met: source("met", "DLI Medicin · Metoprolol", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/dli-medicin/?id=6309"),
  pro: source("pro", "DLI Medicin · Propranolol", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/dli-medicin/?id=6172"),
  gluc: source("gluc", "Lægehåndbogen · Hypoglykæmi, akut behandling", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/akut-og-foerstehjaelp/tilstande-og-sygdomme/endokrinologi/hypoglykaemi-akut-behandling/"),
  raas: source("raas", "NCBI Bookshelf · Renin-angiotensin-systemet", "https://www.ncbi.nlm.nih.gov/sites/books/NBK470410/", "physiology"),
  enal: source("enal", "DLI Medicin · Enalapril", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/dli-medicin/?id=5286"),
  cand: source("cand", "DLI Medicin · Candesartan", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/dli-medicin/?id=5766"),
  safe: source("safe", "Medsafe · Angioødem ved behandling med ACE-hæmmere", "https://www.medsafe.govt.nz/profs/PUArticles/June2023/Reminder-ACE-inhibitor-induced-angioedema-can-be-fatal.html"),
  airway: source("airway", "AAEM · Luftvejsvurdering ved muligt ACE-udløst angioødem", "https://apps.aaem.org/UserFiles/file/111920FAngiofrPost.pdf"),
  amlo: source("amlo", "DLI Medicin · Amlodipin", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/dli-medicin/?id=5084"),
  ver: source("ver", "DLI Medicin · Verapamil", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/dli-medicin/?id=6305"),
  dil: source("dil", "DLI Medicin · Diltiazem", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/dli-medicin/?id=6335"),
  svt: source("svt", "Lægehåndbogen · Supraventrikulær takykardi og AV-blok", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/hjerte-kar/tilstande-og-sygdomme/arytmier/supraventrikulaer-takykardi/"),
  abc: source("abc", "Resuscitation Council UK · ABCDE og revurdering", "https://www.resus.org.uk/library/abcde-approach"),
  brady: source("brady", "Resuscitation Council UK · Bradyarytmi hos voksne, 2025", "https://www.resus.org.uk/sites/default/files/2025-10/Adult%20bradyarrhythmia%202025.pdf"),
};

const adrenergic: LearningTopic = {
  id: "pharm-adrenergic", title: "Alfa- og betareceptorer",
  objective: "Forklar, hvordan adrenalin kan få blodkar til at trække sig sammen og samtidig udvide bronkierne.",
  minutes: 8, level: "Elev", legacyLessonIds: ["clinical-drug-receptors"], prerequisites: ["pharm-receptors"],
  steps: [
    {
      id: "pharm-adr-signal", title: "Ét signal, flere svar",
      body: ["Ved stress frigiver binyremarven adrenalin til blodet. Mange sympatiske nerveender frigiver noradrenalin tæt på målcellen.",
        "Begge stoffer binder til adrenerge receptorer i cellemembranen. Receptoren sender signalet videre ind i cellen via et G-protein. Svaret afhænger af både receptortypen og cellen."],
      illustration: { id: "endocrine-adrenal", focus: ["medulla", "sympathetic-fibres"], caption: "Find binyremarven og de nervefibre, der aktiverer den." },
      terms: [
        { term: "Agonist", definition: "Et stof, der binder til og aktiverer en receptor." },
        { term: "Antagonist", definition: "Et stof, der blokerer en agonists virkning ved receptoren." },
        { term: "G-protein", definition: "Et protein på indersiden af cellemembranen, der fører signalet fra receptoren videre." },
      ],
      sourceIds: [S.cat.id, S.heart.id],
    },
    {
      id: "pharm-adr-alpha", title: "Alfa-1 i karvæggen",
      body: ["Når noradrenalin aktiverer α₁-receptorer i den glatte muskulatur i små arterier, frigives calcium fra lagre i muskelcellerne. Musklerne trækker sig sammen, og karrene bliver smallere.",
        "Det øger modstanden mod blodets strømning. Blodtrykket kan derfor stige, selv om pulsen ikke stiger."],
      diagram: { kind: "sequence", title: "Følg virkningen af en α₁-agonist", items: [
        { label: "Phenylephrin", detail: "Aktiverer α₁ i karvæggen" },
        { label: "Mere frit calcium i cellen", detail: "Den glatte muskulatur trækker sig sammen" },
        { label: "Vasokonstriktion", detail: "Karret snævrer ind, og modstanden stiger" },
      ] },
      terms: [
        { term: "Alfa-1 (α₁)", definition: "Aktivering får glat muskulatur i bl.a. små arterier til at trække sig sammen." },
      ],
      sourceIds: [S.cat.id, S.adr.id, S.phen.id, S.camp.id],
    },
    {
      id: "pharm-adr-feedback", title: "Alfa-2 på nerveenden",
      body: ["Noget af det frigivne noradrenalin binder til α₂-receptorer på selve nerveenden. Det dæmper den videre frigivelse af noradrenalin. Sådan kan nerven begrænse sit eget signal.",
        "Der findes også α₂-receptorer i hjernen. Når clonidin aktiverer dem, kan den sympatiske aktivitet falde."],
      illustration: { id: "neuro-neuron", focus: ["terminals"], caption: "På den afsendende side af synapsen kaldes receptoren præsynaptisk." },
      terms: [
        { term: "Alfa-2 (α₂)", definition: "På sympatiske nerveender kan aktivering dæmpe frigivelsen af noradrenalin." },
      ],
      sourceIds: [S.cat.id, S.adr.id, S.bp.id],
    },
    {
      id: "pharm-adr-beta", title: "Beta-1 og beta-2 i kroppen",
      body: ["Aktivering af β₁ og β₂ kan øge mængden af signalstoffet cAMP i cellen. I hjertet kan det øge slagkraften. I glat muskulatur i bronkierne fremmer det afslapning.",
        "Skift mellem organerne. Hvor kan β₁ sætte gang i reguleringen af blodtrykket via renin?"],
      diagram: { mechanism: "adrenergic-sites", kind: "comparison", title: "Tre steder, hvor beta virker", items: [
        { label: "β₁ i hjertet", detail: "Øger frekvens og kontraktionskraft" },
        { label: "β₁ i nyrerne", detail: "Øger frigivelsen af renin" },
        { label: "β₂ i bronkierne", detail: "Afslapper den glatte muskulatur og øger luftpassagen" },
      ] },
      terms: [
        { term: "Beta-1 (β₁)", definition: "Aktivering kan øge hjertets frekvens og kraft samt nyrernes frigivelse af renin." },
        { term: "Beta-2 (β₂)", definition: "Aktivering kan afslappe glat muskulatur i bronkier og visse blodkar." },
        { term: "cAMP", definition: "Cyklisk AMP er et signalstof inde i cellen. Effekten afhænger af celletypen." },
      ],
      sourceIds: [S.cat.id, S.bp.id, S.heart.id, S.raas.id, S.salb.id, S.camp.id],
    },
    {
      id: "pharm-adr-selective", title: "Hvor virker salbutamol?",
      body: ["Salbutamol er en agonist, der især aktiverer β₂. Når musklerne omkring bronkierne slapper af, får luften mere plads. Rysten på hænderne kan være en bivirkning.",
        "β₂ findes også i kar, som forsyner skeletmusklerne. Her kan aktivering udvide karrene. Adrenalin kan derfor påvirke forskellige kar i hver sin retning."],
      illustration: { id: "resp-alveoli", focus: ["bronchiole"], caption: "Følg den lille luftvej frem til alveolerne. Det er musklerne omkring luftvejen, der slapper af." },
      sourceIds: [S.salb.id, S.cat.id, S.camp.id],
    },
    {
      id: "pharm-adr-bladder", title: "Beta-3 i blæren",
      body: ["Du kan også møde en betaagonist på en medicinliste for en patient med overaktiv blære. Mirabegron aktiverer β₃-receptorer, så blæremusklen kan slappe af, mens blæren fyldes.",
        "β₃ findes også i fedtvæv, hvor aktivering kan fremme nedbrydningen af fedt."],
      illustration: { id: "renal-bladder", focus: ["detrusor"], caption: "Detrusor er den glatte muskel i blærevæggen." },
      terms: [
        { term: "Beta-3 (β₃)", definition: "Aktivering kan afslappe blæremusklen under fyldning." },
      ],
      sourceIds: [S.mira.id, S.cat.id],
    },
    {
      id: "pharm-adr-check", title: "Hvor ender signalet?", body: [], sourceIds: [S.cat.id, S.adr.id, S.mira.id],
      check: {
        id: "theory-pharm-adr-locations", kind: "match", prompt: "Par hver receptor med virkningen af at aktivere den på det angivne sted.",
        left: [{ id: "a1", text: "α₁ i karvæggen" }, { id: "a2", text: "α₂ på nerveenden" }, { id: "b3", text: "β₃ i blæren" }],
        right: [{ id: "relax", text: "Blæremusklen slapper af" }, { id: "narrow", text: "Karret snævrer ind" }, { id: "less", text: "Mindre noradrenalin frigives" }],
        correct: { a1: "narrow", a2: "less", b3: "relax" },
        explanation: "α₁ får musklen i karvæggen til at trække sig sammen. Præsynaptisk α₂ dæmper frigivelsen fra nerven. β₃ hjælper blæren med at rumme mere urin.",
        concept: "Receptorens placering", revisitStepId: "pharm-adr-feedback", sourceIds: [S.cat.id, S.mira.id],
      },
    },
  ],
  assessment: [
    {
      id: "theory-pharm-adr-renin", kind: "choice", prompt: "Et stof stimulerer β₁-receptorer i nyren. Hvad forventer du som direkte svar?",
      options: [{ id: "aldosterone", text: "Nyren frigiver aldosteron" }, { id: "renin", text: "Nyren frigiver mere renin" }, { id: "less", text: "Nyren frigiver mindre renin" }],
      correct: "renin", explanation: "β₁-stimulation øger reninfrigivelsen. Først senere i kæden kan angiotensin II stimulere binyrebarken til at frigive aldosteron.",
      concept: "β₁ uden for hjertet", revisitStepId: "pharm-adr-beta", sourceIds: [S.raas.id],
    },
    {
      id: "theory-pharm-adr-airway", kind: "anatomy", prompt: "Hvor på figuren kan salbutamol afslappe glat muskulatur og dermed lette luftpassagen?",
      illustration: "resp-alveoli", regions: ["alveoli", "bronchiole", "capillary-bed"], correct: "bronchiole",
      explanation: "β₂-stimulation i den lille luftvejs væg kan øge dens diameter. De andre markeringer viser alveoler og kapillærer.",
      concept: "Bronkodilatation", revisitStepId: "pharm-adr-selective", sourceIds: [S.salb.id, S.cat.id],
    },
    {
      id: "theory-pharm-adr-feedback", kind: "order", prompt: "Sæt trinene i rækkefølge fra første frigivelse til negativ feedback.",
      options: [{ id: "limit", text: "Nerven dæmper den videre frigivelse" }, { id: "release", text: "Nerven frigiver noradrenalin" }, { id: "bind", text: "Noradrenalin aktiverer præsynaptisk α₂" }],
      correct: ["release", "bind", "limit"], explanation: "En del af signalstoffet virker tilbage på den nerveende, der lige har frigivet det.",
      concept: "Præsynaptisk hæmning", revisitStepId: "pharm-adr-feedback", sourceIds: [S.cat.id],
    },
    {
      id: "theory-pharm-adr-oral", kind: "oral", prompt: "Din makker undrer sig over, at adrenalin både kan øge karmodstanden og gøre det lettere at få luft. Forklar hvordan.",
      points: ["Adrenalin aktiverer flere receptortyper.", "α₁ kan få glat muskulatur i karvæggen til at trække sig sammen.", "β₂ kan få glat muskulatur i bronkierne til at slappe af."],
      explanation: "Samme stof kan give forskellige svar. Receptoren og vævet bestemmer, hvad der sker lokalt.",
      concept: "Adrenalin i kar og bronkier", revisitStepId: "pharm-adr-selective", sourceIds: [S.cat.id, S.adr.id],
    },
  ],
  sources: [S.cat, S.adr, S.phen, S.salb, S.mira, S.camp, S.bp, S.heart, S.raas],
  review: { status: "independent-review-required", notes: ["Kontrollér lokaliseringer, præsynaptisk feedback og vævsafhængige effekter. Organerne er udvalgte eksempler."] },
};

const cardiacEffects: LearningTopic = {
  id: "pharm-cardiac-effects", title: "Fem virkninger på hjertet",
  objective: "Skeln mellem kronotropi, dromotropi, batmotropi, inotropi og lusitropi, når et lægemiddel påvirker hjertet.",
  minutes: 9, level: "Elev", legacyLessonIds: ["clinical-drug-receptors"], prerequisites: [adrenergic.id],
  steps: [
    {
      id: "pharm-tropic-nodes", title: "Frekvens eller ledning?",
      body: ["Kronotropi beskriver hjertets frekvens. Når sinusknuden danner flere impulser pr. minut, er virkningen positivt kronotrop.",
        "Dromotropi beskriver ledningshastigheden. Adenosin kan kortvarigt bremse overledningen i AV-knuden. Det er negativ dromotropi. β₁-stimulation kan omvendt øge ledningshastigheden."],
      diagram: { mechanism: "cardiac-sites", kind: "comparison", title: "To forskellige elektriske funktioner", items: [
        { label: "Kronotropi", detail: "Hvor ofte starter en ny impuls i sinusknuden?" },
        { label: "Dromotropi", detail: "Hvor hurtigt ledes impulsen videre?" },
      ] },
      terms: [
        { term: "Kronotropi", definition: "Hjertefrekvens. Positiv betyder hurtigere, negativ betyder langsommere." },
        { term: "Dromotropi", definition: "Ledningshastighed. Positiv betyder hurtigere overledning, negativ betyder langsommere." },
      ],
      sourceIds: [S.five.id, S.heart.id, S.ehra.id],
    },
    {
      id: "pharm-tropic-check", title: "Følg impulsen", body: [], sourceIds: [S.five.id, S.ehra.id],
      check: {
        id: "theory-pharm-tropic-av", kind: "anatomy", prompt: "Hvor kan adenosin kortvarigt blokere overledningen?",
        illustration: "heart-conduction", regions: ["sa", "av", "purkinje"], correct: "av",
        explanation: "Adenosin kan bremse AV-overledningen kortvarigt. Det er negativ dromotropi.",
        concept: "Overledning gennem AV-knuden", revisitStepId: "pharm-tropic-nodes", sourceIds: [S.five.id, S.ehra.id],
      },
    },
    {
      id: "pharm-tropic-excitability", title: "Batmotropi er elektrisk følsomhed",
      body: ["Hvor kraftig en påvirkning skal der til, før en hjertemuskelcelle danner et aktionspotentiale? Batmotropi beskriver ændringer i denne følsomhed, også kaldet excitabilitet. Automati er cellens evne til selv at danne impulser.",
        "Ved positiv batmotropi kan en svagere påvirkning være nok, fx ved betastimulation. Lidocain blokerer natriumkanaler og kan sænke excitabiliteten, især i iskæmisk ventrikelvæv. Det er negativ batmotropi."],
      diagram: { kind: "comparison", title: "Samme celle under forskellige forhold", items: [
        { label: "Positiv batmotropi", detail: "Lettere at udløse et elektrisk svar" },
        { label: "Negativ batmotropi", detail: "Sværere at udløse et elektrisk svar" },
      ] },
      terms: [
        { term: "Batmotropi", definition: "Elektrisk følsomhed. Positiv betyder lettere at aktivere, negativ betyder sværere." },
      ],
      sourceIds: [S.five.id, S.beta.id, S.ehra.id],
    },
    {
      id: "pharm-tropic-force", title: "Inotropi er kontraktionskraft",
      body: ["Forestil dig to slag med samme fyldning af ventriklen og samme modstand mod at pumpe blodet ud. Hvis musklen nu kan trække sig kraftigere sammen, er virkningen positivt inotrop.",
        "Adrenalin og dobutamin kan øge kraften via β₁. Metoprolol kan dæmpe den. Puls og blodtryk alene fortæller dig ikke, hvor kraftigt musklen trækker sig sammen."],
      illustration: { id: "heart-internal", focus: ["lv", "aortic"], caption: "Venstre ventrikel pumper blod ud gennem aortaklappen." },
      terms: [
        { term: "Inotropi", definition: "Kontraktionskraft ved samme belastning. Positiv betyder større kraft, negativ betyder mindre." },
      ],
      sourceIds: [S.five.id, S.heart.id, S.met.id, S.force.id],
    },
    {
      id: "pharm-tropic-relax", title: "Lusitropi er afslapningshastighed",
      body: ["Efter sammentrækningen pumpes noget af det frie calcium tilbage i hjertemuskelcellens lagre. Når mængden af frit calcium falder, kan musklen slappe af.",
        "Ved β₁-stimulation bliver mere calcium tilgængeligt under sammentrækningen. Det øger kraften. Bagefter pumpes calcium hurtigere tilbage i lagrene, så musklen slapper hurtigere af. Det er positiv lusitropi. Det fortæller ikke, hvor længe diastolen varer."],
      diagram: { kind: "comparison", title: "To dele af samme hjerteslag", items: [
        { label: "Positiv inotropi", detail: "Kraftigere sammentrækning" },
        { label: "Positiv lusitropi", detail: "Hurtigere afslapning" },
      ] },
      terms: [
        { term: "Lusitropi", definition: "Hastigheden af musklens afslapning. Positiv betyder hurtigere afslapning, negativ betyder langsommere." },
      ],
      sourceIds: [S.relax.id, S.heart.id, S.coupling.id, S.five.id],
    },
    {
      id: "pharm-tropic-digoxin", title: "Kan hjertet slå kraftigere og langsommere?",
      body: ["Ja. Digoxin kan øge kontraktionskraften og samtidig hæmme overledningen i AV-knuden via øget vaguspåvirkning.",
        "Ved atrieflimren kan færre impulser derfor nå ventriklerne. Ventrikelfrekvensen kan falde, selv om kontraktionskraften stiger."],
      diagram: { kind: "comparison", title: "Digoxin har flere virkninger", items: [
        { label: "Hjertemuskel", detail: "Mere kraft ved samme belastning. Positiv inotropi." },
        { label: "AV-knude", detail: "Langsommere overledning. Negativ dromotropi." },
      ], caption: "Positiv og negativ angiver retningen af en ændring. Om ændringen gavner patienten, afhænger af situationen." },
      sourceIds: [S.ehra.id, S.five.id, S.force.id],
    },
  ],
  assessment: [
    {
      id: "theory-pharm-tropic-electric", kind: "match", prompt: "Hvilken elektrisk egenskab ændrer sig i hvert eksempel?",
      left: [{ id: "pace", text: "Flere sinusimpulser pr. minut" }, { id: "threshold", text: "En svagere påvirkning er nok" }, { id: "delay", text: "Længere tid gennem AV-knuden" }],
      right: [{ id: "dromo", text: "Dromotropi" }, { id: "chrono", text: "Kronotropi" }, { id: "bathmo", text: "Batmotropi" }],
      correct: { pace: "chrono", threshold: "bathmo", delay: "dromo" },
      explanation: "Skeln mellem hvor ofte impulser dannes, hvor let cellen aktiveres, og hvor hurtigt signalet ledes.",
      concept: "Frekvens, excitabilitet og ledning", revisitStepId: "pharm-tropic-excitability", sourceIds: [S.five.id, S.beta.id],
    },
    {
      id: "theory-pharm-tropic-relax", kind: "choice", prompt: "Pulsen falder, så diastolen varer længere. Hvad kan du slutte om lusitropien ud fra det alene?",
      options: [{ id: "faster", text: "Musklen slapper hurtigere af" }, { id: "slower", text: "Musklen slapper langsommere af" }, { id: "unknown", text: "Afslapningshastigheden er ukendt" }],
      correct: "unknown", explanation: "Mere tid mellem slagene fortæller ikke, hvor hurtigt selve musklen slapper af.",
      concept: "Tid til fyldning og lusitropi", revisitStepId: "pharm-tropic-relax", sourceIds: [S.relax.id, S.five.id],
    },
    {
      id: "theory-pharm-tropic-pair", kind: "multi", prompt: "Hvilke to virkninger kan digoxin have samtidig?",
      options: [{ id: "force", text: "Positiv inotropi" }, { id: "fast", text: "Positiv dromotropi" }, { id: "slow", text: "Negativ dromotropi" }, { id: "weak", text: "Negativ inotropi" }],
      correct: ["force", "slow"], explanation: "Kraften kan stige, samtidig med at AV-knuden leder impulser langsommere.",
      concept: "Digoxin i muskel og AV-knude", revisitStepId: "pharm-tropic-digoxin", sourceIds: [S.ehra.id, S.force.id],
    },
    {
      id: "theory-pharm-tropic-oral", kind: "oral", prompt: "Forklar, hvordan β₁-stimulation kan give et kraftigere slag og en hurtigere afslapning. Brug begge fagudtryk.",
      points: ["Mere tilgængeligt calcium giver en kraftigere kontraktion ved samme belastning. Det er positiv inotropi.", "Calcium pumpes hurtigere tilbage i cellens lagre.", "Hurtigere afslapning er positiv lusitropi."],
      explanation: "De to virkninger gælder hver sin del af slaget. Hurtigere afslapning betyder ikke nødvendigvis længere diastole.",
      concept: "Inotropi og lusitropi", revisitStepId: "pharm-tropic-relax", sourceIds: [S.heart.id, S.relax.id, S.coupling.id],
    },
  ],
  sources: [S.five, S.force, S.heart, S.beta, S.ehra, S.met, S.relax, S.coupling],
  review: { status: "independent-review-required", notes: ["Kontrollér batmotropi over for automati, lusitropi over for fyldningstid og de blandede effekter af digoxin."] },
};

const betaBlockers: LearningTopic = {
  id: "pharm-beta-blockers", title: "Betablokkere i hjerte og luftveje",
  objective: "Brug forskellen på metoprolol, propranolol og carvedilol til at vurdere puls, vejrtrækning og mulige bivirkninger.",
  minutes: 7, level: "Elev", legacyLessonIds: ["clinical-drug-receptors", "clinical-drug-safety"], prerequisites: [cardiacEffects.id],
  steps: [
    {
      id: "pharm-bb-heart", title: "Når hjertet reagerer mindre på adrenalin",
      body: ["Metoprolol bruges bl.a. ved forhøjet blodtryk og til at sænke ventrikelfrekvensen ved atrieflimren. Det er en antagonist, der dæmper virkningen af adrenalin og noradrenalin på især β₁.",
        "Sinusknuden kan sætte tempoet ned, AV-knuden kan lede langsommere, og musklen kan trække sig mindre kraftigt sammen."],
      diagram: { mechanism: "metoprolol", kind: "comparison", title: "Tre virkninger af β₁-blokade", items: [
        { label: "Negativ kronotropi", detail: "Lavere frekvens" },
        { label: "Negativ dromotropi", detail: "Langsommere AV-overledning" },
        { label: "Negativ inotropi", detail: "Mindre kontraktionskraft" },
      ] },
      sourceIds: [S.met.id, S.bp.id, S.ehra.id, S.heart.id],
    },
    {
      id: "pharm-bb-selectivity", title: "Hvilke receptorer blokeres?",
      body: ["Metoprolol og bisoprolol er kardioselektive. De påvirker især β₁, også i nyrerne, hvor reninfrigivelsen kan falde. Ved højere doser kan virkningen på β₂ blive mere udtalt.",
        "Propranolol blokerer både β₁ og β₂. Carvedilol blokerer desuden α₁ og kan derfor også udvide blodkarrene."],
      diagram: { kind: "comparison", title: "Læs de tre navne på medicinlisten", items: [
        { label: "Metoprolol", detail: "Især β₁" },
        { label: "Propranolol", detail: "β₁ og β₂" },
        { label: "Carvedilol", detail: "β₁, β₂ og α₁" },
      ] },
      terms: [
        { term: "Kardioselektiv", definition: "Blokerer især β₁. Ved højere doser kan virkningen på β₂ tiltage." },
        { term: "Nonselektiv betablokker", definition: "Blokerer både β₁ og β₂. Propranolol er et eksempel." },
      ],
      sourceIds: [S.bp.id, S.met.id, S.pro.id, S.raas.id, S.selectivity.id],
    },
    {
      id: "pharm-bb-bronchi", title: "To stoffer ved samme receptor",
      body: ["En patient med astma har propranolol på medicinlisten. Astma er en kontraindikation for propranolol, fordi stoffet også blokerer de β₂-receptorer, som salbutamol aktiverer for at udvide bronkierne.",
        "Det øger risikoen for bronkospasme og kan svække effekten af salbutamol. Følg luftpassagen, talefunktionen og arbejdet med at trække vejret. Afklar, om patienten har taget propranolol, og giv oplysningen videre."],
      illustration: { id: "resp-lungs", focus: ["main-bronchi"], caption: "I bronkierne kan β₂-blokade modvirke den ønskede afslapning af muskulaturen." },
      sourceIds: [S.pro.id, S.met.id, S.salb.id, S.abc.id],
    },
    {
      id: "pharm-bb-glucose", title: "Hvorfor er pulsen kun 72?",
      body: ["En patient får insulin og metoprolol. Han er svedende og forvirret, men pulsen er 72. Ved lavt blodsukker kan stressresponsen få pulsen til at stige. En betablokker kan dæmpe den stigning.",
        "Mål blodsukkeret som led i ABCDE. En normal pulsfrekvens udelukker hverken hypoglykæmi eller alvorlig sygdom."],
      diagram: { kind: "comparison", title: "Hvad ved du om patienten?", items: [
        { label: "Observation", detail: "Ændret bevidsthed og sveden" },
        { label: "Måling", detail: "Blodsukkeret er stadig ukendt" },
      ] },
      sourceIds: [S.met.id, S.gluc.id, S.abc.id],
    },
    {
      id: "pharm-bb-check", title: "Hvad betyder selektiv?", body: [], sourceIds: [S.selectivity.id, S.met.id],
      check: {
        id: "theory-pharm-bb-dose", kind: "choice", prompt: "En patient med astma får metoprolol. Hvad betyder det, at stoffet er β₁-selektivt?",
        options: [{ id: "only", text: "Det virker udelukkende i hjertet" }, { id: "prefer", text: "Det blokerer især β₁, men kan også påvirke β₂" }, { id: "opens", text: "Det blokerer β₁ og stimulerer β₂" }],
        correct: "prefer", explanation: "Selektiviteten er relativ og aftager ved højere doser. β₁ findes desuden flere steder end i hjertet.",
        concept: "Relativ selektivitet", revisitStepId: "pharm-bb-selectivity", sourceIds: [S.met.id, S.selectivity.id],
      },
    },
  ],
  assessment: [
    {
      id: "theory-pharm-bb-match", kind: "match", prompt: "Hvilken receptorprofil passer bedst til hvert lægemiddel?",
      left: [{ id: "car", text: "Carvedilol" }, { id: "bis", text: "Bisoprolol" }, { id: "pro", text: "Propranolol" }],
      right: [{ id: "one", text: "Især β₁" }, { id: "both", text: "β₁ og β₂" }, { id: "alpha", text: "β₁, β₂ og α₁" }],
      correct: { car: "alpha", bis: "one", pro: "both" },
      explanation: "Bisoprolol er relativt β₁-selektivt. Propranolol og carvedilol er nonselektive. Carvedilol blokerer også α₁.",
      concept: "Betablokkernes forskellige mål", revisitStepId: "pharm-bb-selectivity", sourceIds: [S.selectivity.id, S.pro.id],
    },
    {
      id: "theory-pharm-bb-glucose", kind: "choice", prompt: "En patient på insulin og metoprolol bliver konfus. A, B og C er vurderet. Pulsen er 78. Hvad gør du nu under D?",
      options: [{ id: "measure", text: "Måler blodsukkeret med det samme" }, { id: "wait", text: "Afventer pulsændring før blodsukkermåling" }, { id: "assume", text: "Tilskriver symptomerne metoprolol alene" }],
      correct: "measure", explanation: "Metoprolol kan sløre pulsreaktionen ved hypoglykæmi. Undersøg den mulige årsag og fortsæt den samlede vurdering.",
      concept: "Maskeret pulsreaktion", revisitStepId: "pharm-bb-glucose", sourceIds: [S.met.id, S.gluc.id, S.abc.id],
    },
    {
      id: "theory-pharm-bb-targets", kind: "multi", prompt: "Hvilke to ændringer kan skyldes blokade af β₁?",
      options: [{ id: "renin", text: "Mindre renin fra nyren" }, { id: "av", text: "Hurtigere AV-overledning" }, { id: "bronchi", text: "Direkte blokade af β₂ i bronkierne" }, { id: "rate", text: "Lavere sinusfrekvens" }],
      correct: ["renin", "rate"], explanation: "β₁-blokade kan dæmpe både reninfrigivelse og sinusfrekvens. Påvirkning af β₂ afhænger af præparat og dosis.",
      concept: "Hjerte og nyre ved β₁-blokade", revisitStepId: "pharm-bb-selectivity", sourceIds: [S.bp.id, S.met.id, S.raas.id],
    },
    {
      id: "theory-pharm-bb-oral", kind: "oral", prompt: "En patient med astma oplever mindre effekt af salbutamol end vanligt. Hvorfor er det relevant at spørge til propranolol?",
      points: ["Salbutamol aktiverer β₂ i bronkierne.", "Propranolol kan blokere β₂ og svække bronkodilatationen.", "Vurdér fortsat luftpassage og respirationsarbejde uanset årsagen."],
      explanation: "Astma er en kontraindikation for propranolol. Afklar det faktiske indtag. Medicinlisten alene afgør hverken årsag eller sværhedsgrad.",
      concept: "Modsat virkning på β₂", revisitStepId: "pharm-bb-bronchi", sourceIds: [S.pro.id, S.salb.id, S.met.id, S.abc.id],
    },
  ],
  sources: [S.bp, S.met, S.pro, S.selectivity, S.raas, S.salb, S.ehra, S.heart, S.gluc, S.abc],
  review: { status: "independent-review-required", notes: ["Kontrollér dosisafhængig selektivitet, bronkospasme og dæmpede tegn på hypoglykæmi."] },
};

const aceArb: LearningTopic = {
  id: "pharm-ace-arb", title: "ACE-hæmmere og angiotensin II-receptorblokkere",
  objective: "Vis, hvor enalapril og candesartan virker i RAAS, og genkend tegn på angioødem.",
  minutes: 8, level: "Elev", legacyLessonIds: ["clinical-drug-receptors", "clinical-drug-safety"], prerequisites: [adrenergic.id],
  steps: [
    {
      id: "pharm-raas-chain", title: "Når blodtrykket falder i nyren",
      body: ["Ved lavt tryk i nyrens tilførende kar kan nyren frigive renin. Det samme kan ske ved β₁-stimulation. Renin sætter gang i renin-angiotensin-aldosteron-systemet, forkortet RAAS."],
      diagram: { kind: "sequence", title: "Fra nyre til blodkar", items: [
        { label: "Renin", detail: "Spalter angiotensinogen til angiotensin I" },
        { label: "ACE", detail: "Omdanner angiotensin I til angiotensin II" },
        { label: "Angiotensin II", detail: "Aktiverer bl.a. AT₁, så kar trækker sig sammen" },
      ] },
      terms: [
        { term: "RAAS", definition: "Renin-angiotensin-aldosteron-systemet regulerer bl.a. blodtryk og saltbalance." },
        { term: "ACE", definition: "Angiotensinkonverterende enzym. Det danner angiotensin II ud fra angiotensin I og nedbryder også bradykinin." },
      ],
      sourceIds: [S.raas.id, S.bp.id],
    },
    {
      id: "pharm-raas-salt", title: "Hvorfor holder kroppen på salt?",
      body: ["Angiotensin II stimulerer også binyrebarken til at frigive aldosteron. Det får nyrerne til at holde på mere natrium og udskille mere kalium. Vand følger med natrium og bidrager til at bevare blodvolumen."],
      illustration: { id: "endocrine-adrenal", focus: ["glomerulosa", "medulla"], caption: "Aldosteron dannes yderst i barken. Adrenalin kommer fra marven længere inde." },
      sourceIds: [S.raas.id, S.cat.id],
    },
    {
      id: "pharm-raas-targets", title: "Hæm enzymet eller blokér receptoren",
      body: ["Enalapril og ramipril hæmmer enzymet ACE. Så dannes der mindre angiotensin II.",
        "Candesartan og losartan er angiotensin II-receptorblokkere (ARB). De blokerer AT₁, mens angiotensin II stadig kan dannes. II er en del af hormonets navn. Tallet 1 angiver receptortypen."],
      diagram: { mechanism: "raas", kind: "comparison", title: "To veje til mindre AT₁-aktivering", items: [
        { label: "ACE-hæmmere", detail: "Enalapril og ramipril hæmmer omdannelsen fra I til II." },
        { label: "ARB", detail: "Candesartan og losartan blokerer AT₁. AT₂ er en anden receptor." },
      ] },
      terms: [
        { term: "ARB", definition: "Angiotensin II-receptorblokker. Candesartan og losartan blokerer AT₁-receptoren." },
        { term: "AT₁", definition: "Type 1-receptoren for angiotensin II. Den medvirker til karkontraktion og frigivelse af aldosteron." },
      ],
      sourceIds: [S.bp.id, S.enal.id, S.cand.id, S.raas.id],
    },
    {
      id: "pharm-raas-effects", title: "Hvad sker der med blodtryk og kalium?",
      body: ["Når angiotensin II har mindre virkning ved AT₁, trækker karrene sig mindre sammen, og der kan frigives mindre aldosteron. Begge grupper kan sænke blodtrykket.",
        "Nyrerne kan også udskille mindre kalium. Risikoen for hyperkaliæmi er særlig vigtig ved nedsat nyrefunktion. Det kræver en måling at kende patientens kaliumværdi."],
      illustration: { id: "renal-nephron", focus: ["distal", "collecting-duct"], caption: "Aldosteron påvirker transporten af natrium og kalium i den sidste del af nefronet og i samlerøret." },
      sourceIds: [S.bp.id, S.enal.id, S.cand.id, S.raas.id],
    },
    {
      id: "pharm-raas-airway", title: "Tør hoste eller hævet tunge?",
      body: ["ACE nedbryder også bradykinin. Når ACE hæmmes, kan bradykinin ophobes og bidrage til tør hoste. Hoste er mindre almindelig ved ARB.",
        "ACE-hæmmere kan i sjældne tilfælde give angioødem, selv efter flere års behandling og uden nældefeber. Ved mistanke om angioødem kan hævet tunge eller ændret stemme være tegn på en truet luftvej. Vurdér straks luftvejen, og tilkald akut hjælp."],
      diagram: { kind: "comparison", title: "Hvad fortæller patienten?", items: [
        { label: "“Jeg hoster tørt”", detail: "Spørg til præparat og forløb. Overvej også andre årsager." },
        { label: "“Min tunge hæver”", detail: "Prioritér A. Hævelsen kan true luftvejen." },
      ] },
      sourceIds: [S.raas.id, S.safe.id, S.airway.id, S.abc.id, S.enal.id],
    },
    {
      id: "pharm-raas-check", title: "Hvad betyder II og 1?", body: [], sourceIds: [S.bp.id, S.cand.id],
      check: {
        id: "theory-pharm-raas-site", kind: "choice", prompt: "Hvilket mål blokerer candesartan direkte?",
        options: [{ id: "at2", text: "AT₂-receptoren" }, { id: "ace", text: "Enzymet ACE" }, { id: "at1", text: "AT₁-receptoren" }],
        correct: "at1", explanation: "Angiotensin II er hormonet. Candesartan blokerer hormonets virkning ved type 1-receptoren, AT₁.",
        concept: "Angiotensin II og AT₁", revisitStepId: "pharm-raas-targets", sourceIds: [S.bp.id, S.cand.id],
      },
    },
  ],
  assessment: [
    {
      id: "theory-pharm-raas-order", kind: "order", prompt: "Følg RAAS fra nyren til binyrebarken.",
      options: [{ id: "ace", text: "ACE danner angiotensin II" }, { id: "ald", text: "Binyrebarken frigiver mere aldosteron" }, { id: "renin", text: "Nyren frigiver renin" }, { id: "one", text: "Renin spalter angiotensinogen til angiotensin I" }],
      correct: ["renin", "one", "ace", "ald"], explanation: "Renin danner det første mellemprodukt. ACE danner angiotensin II, som stimulerer binyrebarken.",
      concept: "Rækkefølgen i RAAS", revisitStepId: "pharm-raas-chain", sourceIds: [S.raas.id],
    },
    {
      id: "theory-pharm-raas-class", kind: "classify", prompt: "Sortér præparaterne efter, hvad de hæmmer eller blokerer i kroppen.",
      items: [{ id: "los", text: "Losartan" }, { id: "ram", text: "Ramipril" }, { id: "ena", text: "Enalapril" }, { id: "can", text: "Candesartan" }],
      categories: [{ id: "ace", text: "ACE" }, { id: "at1", text: "AT₁" }],
      correct: { los: "at1", ram: "ace", ena: "ace", can: "at1" },
      explanation: "Navne på -pril peger her på ACE-hæmmere. Navne på -sartan peger på AT₁-blokkere.",
      concept: "Enzym eller receptor", revisitStepId: "pharm-raas-targets", sourceIds: [S.bp.id, S.enal.id, S.cand.id],
    },
    {
      id: "theory-pharm-raas-urgent", kind: "choice", prompt: "En patient har taget enalapril i fire år. Tungen hæver nu, og stemmen ændrer sig. Der er intet udslæt. Hvad prioriterer du?",
      options: [{ id: "airway", text: "Vurdér luftvejen straks og tilkald akut hjælp" }, { id: "history", text: "Afklar først tidspunktet for sidste tablet" }, { id: "rash", text: "Afvent nældefeber før akut vurdering" }],
      correct: "airway", explanation: "Angioødem kan opstå sent og uden udslæt. En hævet tunge kan i sig selv true luftvejen. Enalapril er en mulig årsag. Overvej også anafylaksi.",
      concept: "Angioødem og truet luftvej", revisitStepId: "pharm-raas-airway", sourceIds: [S.safe.id, S.airway.id, S.abc.id, S.enal.id],
    },
    {
      id: "theory-pharm-raas-oral", kind: "oral", prompt: "Hvorfor kan kalium i blodet stige ved både enalapril og candesartan?",
      points: ["Begge dæmper angiotensin II’s virkning ved AT₁.", "Det kan sænke frigivelsen af aldosteron.", "Nyrerne kan derfor udskille mindre kalium."],
      explanation: "Det er en mulig bivirkning. Medicinlisten afslører ikke den aktuelle kaliumværdi.",
      concept: "Aldosteron og kalium", revisitStepId: "pharm-raas-effects", sourceIds: [S.raas.id, S.bp.id, S.enal.id, S.cand.id],
    },
  ],
  sources: [S.raas, S.cat, S.bp, S.enal, S.cand, S.safe, S.airway, S.abc],
  review: { status: "independent-review-required", notes: ["Kontrollér skellet mellem angiotensin II og AT₁, kaliumforklaringen og prioriteringen ved mulig luftvejstruende hævelse."] },
};

const calciumBlockers: LearningTopic = {
  id: "pharm-calcium-blockers", title: "Calciumkanalblokkere i kar og hjerte",
  objective: "Skeln mellem amlodipin, verapamil og diltiazem, og vurder en patient med langsom puls efter et medicinskift.",
  minutes: 9, level: "Elev", legacyLessonIds: ["clinical-drug-receptors", "clinical-drug-safety"], prerequisites: [betaBlockers.id],
  steps: [
    {
      id: "pharm-ccb-channel", title: "Hvad gør en calciumkanal?",
      body: ["Når spændingen over cellemembranen ændres, kan calciumkanaler af L-typen åbne. Calcium strømmer ind i cellen. I glatte muskelceller i karvæggen fremmer det sammentrækning.",
        "Calciumkanalblokkere kaldes også calciumantagonister. De begrænser strømmen gennem kanalen. I AV-knuden kan især verapamil og diltiazem bremse den elektriske overledning."],
      diagram: { kind: "comparison", title: "Mindre calcium strømmer ind", items: [
        { label: "I karvæggen", detail: "Musklen slapper af, og karret udvider sig." },
        { label: "I AV-knuden", detail: "Verapamil og diltiazem kan bremse overledningen." },
      ] },
      terms: [
        { term: "Calciumantagonist", definition: "Et andet ord for en calciumkanalblokker. Præparaterne her hæmmer calciumstrømmen gennem L-type-kanaler." },
      ],
      sourceIds: [S.bp.id, S.ehra.id],
    },
    {
      id: "pharm-ccb-vascular", title: "Amlodipin virker især på karrene",
      body: ["Amlodipin og nifedipin er dihydropyridiner. I sædvanlige doser virker de især i de små arterier. Når karrene udvider sig, falder den perifere modstand, og blodtrykket kan falde.",
        "Ankelødemer er en kendt bivirkning ved amlodipin. Udtalt hæmning af AV-overledningen er derimod atypisk ved almindelig brug."],
      illustration: { id: "communication-blood-pressure", focus: ["stethoscope"], caption: "Sammenhold blodtrykket med patientens symptomer. En lav måling har flere mulige forklaringer." },
      terms: [
        { term: "Dihydropyridiner", definition: "Amlodipin og nifedipin virker især på karrene ved sædvanlige doser." },
      ],
      sourceIds: [S.bp.id, S.amlo.id, S.abc.id],
    },
    {
      id: "pharm-ccb-nodal", title: "Verapamil og diltiazem påvirker også hjertet",
      body: ["Verapamil og diltiazem hører til gruppen af non-dihydropyridiner. Begge kan sænke sinusfrekvensen og hæmme overledningen i AV-knuden.",
        "De kan også dæmpe hjertets kontraktionskraft, især verapamil. Sammenlign de tre virkninger i figuren."],
      diagram: { mechanism: "calcium-sites", kind: "comparison", title: "Hvor virker calciumantagonisten især?", items: [
        { label: "Amlodipin", detail: "Udvider især små arterier ved sædvanlige doser" },
        { label: "Verapamil og diltiazem", detail: "Udvider kar og kan også dæmpe frekvens, AV-overledning og kontraktionskraft" },
      ] },
      terms: [
        { term: "Non-dihydropyridiner", definition: "Verapamil og diltiazem påvirker også sinusknuden, AV-knuden og hjertets kontraktionskraft." },
      ],
      sourceIds: [S.bp.id, S.ver.id, S.dil.id, S.ehra.id],
    },
    {
      id: "pharm-ccb-interaction", title: "To veje til en langsom puls",
      body: ["Metoprolol blokerer især β₁. Verapamil blokerer calciumkanaler. Begge kan sænke sinusfrekvensen og bremse AV-overledningen.",
        "Sammen kan de øge risikoen for bradykardi, AV-blok og hypotension. Spørg til ændringer og faktisk indtag. Følg rytmen på EKG, og vurdér patientens perfusion løbende."],
      illustration: { id: "heart-conduction", focus: ["sa", "av"], caption: "Langsom impulsdannelse og langsom overledning er to forskellige fund. Pulstallet alene skelner ikke mellem dem." },
      sourceIds: [S.met.id, S.ver.id, S.svt.id, S.brady.id, S.abc.id],
    },
    {
      id: "pharm-ccb-check", title: "Hvilket præparat er det?", body: [], sourceIds: [S.bp.id, S.ehra.id],
      check: {
        id: "theory-pharm-ccb-sort", kind: "classify", prompt: "Sortér efter den typiske virkning ved sædvanlige doser.",
        items: [{ id: "ver", text: "Verapamil" }, { id: "aml", text: "Amlodipin" }, { id: "dil", text: "Diltiazem" }],
        categories: [{ id: "vessel", text: "Især kar" }, { id: "node", text: "Også AV-knuden" }],
        correct: { ver: "node", aml: "vessel", dil: "node" },
        explanation: "Verapamil og diltiazem kan hæmme AV-overledningen. Amlodipin virker især på karrenes glatte muskulatur.",
        concept: "Calciumantagonisternes to grupper", revisitStepId: "pharm-ccb-nodal", sourceIds: [S.bp.id, S.ehra.id],
      },
    },
    {
      id: "pharm-ccb-case", title: "Svimmelhed og langsom puls", body: [], scenario: calciumBlockerScenario,
      sourceIds: [S.met.id, S.ver.id, S.svt.id, S.bp.id, S.brady.id, S.abc.id],
    },
  ],
  assessment: [
    {
      id: "theory-pharm-ccb-pair", kind: "choice", prompt: "I hvilket par kan begge stoffer direkte hæmme AV-overledningen ved sædvanlige doser?",
      options: [{ id: "ace", text: "Enalapril og amlodipin" }, { id: "node", text: "Metoprolol og verapamil" }, { id: "arb", text: "Candesartan og metoprolol" }],
      correct: "node", explanation: "Både metoprolol og verapamil kan bremse AV-overledningen. Alle tre kombinationer kan sænke blodtrykket.",
      concept: "Additiv virkning i AV-knuden", revisitStepId: "pharm-ccb-interaction", sourceIds: [S.met.id, S.ver.id, S.svt.id, S.bp.id],
    },
    {
      id: "theory-pharm-ccb-sequence", kind: "order", prompt: "Følg amlodipins virkning i en lille arterie, fra kanal til karmodstand.",
      options: [{ id: "wider", text: "Karret bliver bredere" }, { id: "calcium", text: "Mindre calcium strømmer ind" }, { id: "resistance", text: "Modstanden falder" }, { id: "relax", text: "Glat muskulatur slapper af" }],
      correct: ["calcium", "relax", "wider", "resistance"],
      explanation: "Mindre calciumindstrømning dæmper sammentrækningen. Karrets større diameter giver mindre modstand.",
      concept: "Calcium og karmodstand", revisitStepId: "pharm-ccb-channel", sourceIds: [S.bp.id, S.amlo.id],
    },
    {
      id: "theory-pharm-ccb-observe", kind: "multi", prompt: "En patient på diltiazem har puls 42 og er svimmel. Hvilke to oplysninger hjælper dig mest med at vurdere rytme og perfusion nu?",
      options: [{ id: "ecg", text: "EKG med fokus på P-takker og QRS" }, { id: "brand", text: "Tabletternes handelsnavn" }, { id: "trend", text: "Udvikling i bevidsthed og blodtryk" }, { id: "ankle", text: "Tidligere tendens til ankelødemer" }],
      correct: ["ecg", "trend"], explanation: "EKG viser rytmen. Følg samtidig tegn på nedsat perfusion. Medicinen kan bidrage, men årsagen er stadig åben.",
      concept: "Rytme og perfusion", revisitStepId: "pharm-ccb-case", sourceIds: [S.dil.id, S.ehra.id, S.brady.id, S.abc.id],
    },
    {
      id: "theory-pharm-ccb-oral", kind: "oral", prompt: "En kollega siger, at alle calciumantagonister sænker pulsen lige meget. Sammenlign amlodipin med enten verapamil eller diltiazem. Inddrag kar, sinusknude og AV-knude.",
      points: ["Amlodipin virker især på små arterier ved sædvanlige doser.", "Det andet præparat kan også sænke sinusfrekvensen.", "Det kan desuden hæmme AV-overledningen."],
      explanation: "Spørg efter det konkrete præparat. Gruppen alene fortæller for lidt om påvirkningen af hjertet.",
      concept: "Karvirkning og hjertevirkning", revisitStepId: "pharm-ccb-nodal", sourceIds: [S.bp.id, S.ver.id, S.dil.id, S.ehra.id],
    },
  ],
  sources: [S.bp, S.ehra, S.met, S.ver, S.dil, S.amlo, S.svt, S.brady, S.abc],
  review: { status: "independent-review-required", notes: ["Kontrollér gruppeforskelle ved terapeutiske doser og forløbet med samtidig betablokade. Scenariet fastslår hverken forgiftning eller AV-blok."] },
};

export const cardiovascularPharmacologyTopics: readonly LearningTopic[] = [
  adrenergic, cardiacEffects, betaBlockers, aceArb, calciumBlockers,
];
