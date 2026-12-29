import { painTopics } from "./painMedicines";
import { neuroTopics } from "./neuroMedicines";
import { airwayTopics } from "./airwayMedicines";
import { vascularTopics } from "./vascularMedicines";
import { infusionTopic } from "./infusionFluids";
import { metabolicTopics } from "./metabolicMedicines";
import { cardiovascularPharmacologyTopics } from "./cardiovascularPharmacology";
import type { LearningSubject, Source } from "./types";
import { clinicalPharmacologyTopics } from "./pharmacologyClinicalContent";
import { pharmacologyBreadthTopics } from "./pharmacologyBreadthContent";

const checked = "2026-12-14";
const source = (id: string, title: string, url: string, scope: Source["scope"] = "physiology"): Source => ({ id, title, url, scope, checked });
const depthSource = (id: string, title: string, url: string, scope: Source["scope"] = "physiology"): Source => ({ id, title, url, scope, checked: "2026-12-15" });
const P = {
  kinetics: source("pharm-os-kinetics", "OpenStax · Farmakokinetik og farmakodynamik, 2.2", "https://openstax.org/books/pharmacology/pages/2-2-pharmacokinetics-and-pharmacodynamics"),
  parameters: source("pharm-merck-parameters", "Merck Manual · Farmakokinetiske parametre", "https://www.merckmanuals.com/professional/clinical-pharmacology/pharmacokinetics/overview-of-pharmacokinetics"),
  distribution: source("pharm-ncbi-distribution", "NCBI Bookshelf · Drug Distribution", "https://www.ncbi.nlm.nih.gov/books/NBK567736/"),
  halfLife: source("pharm-ncbi-half-life", "NCBI Bookshelf · Elimination Half-Life of Drugs", "https://www.ncbi.nlm.nih.gov/books/NBK554498/"),
  receptors: source("pharm-merck-receptors", "Merck Manual · Drug–Receptor Interactions", "https://www.merckmanuals.com/professional/clinical-pharmacology/pharmacodynamics/drug-receptor-interactions"),
  dynamics: source("pharm-merck-dynamics", "MSD Manual · Farmakodynamik", "https://www.msdmanuals.com/professional/clinical-pharmacology/pharmacodynamics/overview-of-pharmacodynamics"),
  autonomic: source("pharm-os-autonomic", "OpenStax · Autonom regulering, 15.1", "https://openstax.org/books/anatomy-and-physiology-2e/pages/15-1-divisions-of-the-autonomic-nervous-system"),
  administration: source("pharm-stps-administration", "Styrelsen for Patientsikkerhed · Administration af medicin", "https://stps.dk/sundhedsfaglig/ansvar-og-retningslinjer/sundhedsfaglig-vejledning/haandtering-af-medicin/administration-af-medicin", "national"),
  orders: source("pharm-stps-orders", "Styrelsen for Patientsikkerhed · Ordination og journalføring", "https://stps.dk/sundhedsfaglig/ansvar-og-retningslinjer/sundhedsfaglig-vejledning/haandtering-af-medicin/ordination-af-medicin-og-journalfoering", "national"),
  calculation: source("pharm-os-calculation", "OpenStax · Lægemiddelberegning, 2.4", "https://openstax.org/books/pharmacology/pages/2-4-dosage-calculations"),
  opioid: source("pharm-ema-naloxone", "EMA · Nyxoid, produktinformation: opioidvirkning og antagonist", "https://www.ema.europa.eu/en/documents/product-information/nyxoid-epar-product-information_en.pdf", "clinical"),
  midazolam: source("pharm-ema-midazolam", "EMA · Buccolam: midazolam og GABA", "https://www.ema.europa.eu/en/medicines/human/EPAR/buccolam", "clinical"),
  sedatives: source("pharm-fda-sedatives", "FDA · Benzodiazepiner sammen med opioider og andre CNS-depressiva", "https://www.fda.gov/drugs/drug-safety-and-availability/fda-requiring-boxed-warning-updated-improve-safe-use-benzodiazepine-drug-class", "clinical"),
  beta2: source("pharm-dailymed-beta2", "DailyMed · Ventolin HFA, produktinformation: virkning og bivirkninger", "https://dailymed.nlm.nih.gov/dailymed/fda/fdaDrugXsl.cfm?setid=d92c5d6b-ff10-4087-36a2-1cfc464cb967&type=display", "clinical"),
  nitrate: source("pharm-dailymed-nitrate", "DailyMed · Nitrostat, produktinformation: vasodilatation og interaktioner", "https://dailymed.nlm.nih.gov/dailymed/fda/fdaDrugXsl.cfm?setid=5265648f-3062-48a2-a4e3-fea1207807a8&type=display", "clinical"),
  platelets: source("pharm-os-platelets", "OpenStax · Trombocythæmmere, 20.3", "https://openstax.org/books/pharmacology/pages/20-3-antiplatelets", "clinical"),
  coagulation: source("pharm-os-coagulation", "OpenStax · Koagulation og lægemiddelmål, 20.1", "https://openstax.org/books/pharmacology/pages/20-1-introduction-to-clotting-and-coagulation"),
  thrombolysis: source("pharm-os-thrombolysis", "OpenStax · Trombolyse og fibrinnedbrydning, 20.4", "https://openstax.org/books/pharmacology/pages/20-4-thrombolytics", "clinical"),
  formulations: source("pharm-medicindk-formulations", "Medicin.dk · Håndtering af tabletter og kapsler", "https://pro.medicin.dk/Specielleemner/Emner/318794", "clinical"),
  nsaid: source("pharm-os-nsaid", "OpenStax · Inflammation og antiinflammatoriske lægemidler, 6.4", "https://openstax.org/books/pharmacology/pages/6-4-introduction-to-the-inflammatory-response-and-anti-inflammatory-drugs", "clinical"),
  glucagon: source("pharm-ema-glucagon", "EMA · Baqsimi, risikostyringsplan: glukagon og leverens glykogen", "https://www.ema.europa.eu/en/documents/rmp/baqsimi-epar-risk-management-plan_en.pdf", "clinical"),
  paracetamol: source("pharm-lh-paracetamol", "Lægehåndbogen · Paracetamolforgiftning", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/akut-og-foerstehjaelp/tilstande-og-sygdomme/forgiftninger/paracetamolforgiftning/", "clinical"),
  cardiacElectrical: depthSource("pharm-depth-os-electrical", "OpenStax · Hjertemuskel og elektrisk aktivitet, 19.2", "https://openstax.org/books/anatomy-and-physiology-2e/pages/19-2-cardiac-muscle-and-electrical-activity"),
  cardiacPhysiology: depthSource("pharm-depth-os-cardiac", "OpenStax · Autonom regulering og minutvolumen, 19.4", "https://openstax.org/books/anatomy-and-physiology-2e/pages/19-4-cardiac-physiology"),
  metoprolol: { id: "pharm-mechanism-metoprolol", title: "Produktresumé · Metoprolol, afsnit 5.1", url: "https://www.medicines.org.uk/emc/product/5200/smpc", scope: "clinical", checked: "2026-12-16" } as Source,
  atropine: depthSource("pharm-depth-atropine", "DailyMed · Atropins muskarine antagonisme", "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=80a31286-a741-4440-b200-290c08925d06", "clinical"),
  adenosine: depthSource("pharm-depth-adenosine", "DailyMed · Adenosin: AV-overledning og interaktioner", "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=1809fc7e-f5d8-18d8-e063-6394a90a7713", "clinical"),
  amiodarone: depthSource("pharm-depth-amiodarone", "DailyMed · Amiodarons flere elektrofysiologiske virkninger", "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=9772ab48-2ef1-4b9f-9a27-794f3e7e5c7a", "clinical"),
  haemostasis: depthSource("pharm-depth-os-haemostasis", "OpenStax · Hæmostase og fibrinolyse, 18.5", "https://openstax.org/books/anatomy-and-physiology-2e/pages/18-5-hemostasis"),
  tranexamic: depthSource("pharm-depth-tranexamic", "DailyMed · Tranexamsyre: fibrinbinding og renal udskillelse", "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=ee5aeb09-40fb-40f9-b655-97c50652a05e", "clinical"),
  sensation: depthSource("pharm-depth-os-sensation", "OpenStax · Sansefunktion og nociceptorer, 14.1", "https://openstax.org/books/anatomy-and-physiology-2e/pages/14-1-sensory-perception"),
  painDefinition: depthSource("pharm-depth-iasp-pain", "IASP · Smerte og nociception er forskellige fænomener", "https://www.iasp-pain.org/resources/terminology/?ItemNumber=1698-Pain", "clinical"),
  ketamine: depthSource("pharm-depth-ketamine", "DailyMed · Ketamin: NMDA, dissociation og respiratoriske risici", "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=f8b01c77-620d-4734-a771-b8524b65bcca", "clinical"),
  fentanyl: depthSource("pharm-depth-fentanyl", "FDA · Fentanyl: analgesi, sedation og respirationsdepression", "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/019101s074lbl.pdf", "clinical"),
};
const sources = (...keys: (keyof typeof P)[]) => keys.map(key => P[key]);

export const pharmacologySubject: LearningSubject = {
  id: "pharmacology", title: "Farmakologi",
  description: "Følg lægemidlet gennem kroppen, forstå dets mål, og forbind virkning med sikker observation.",
  area: "Undersøgelse og behandling", illustration: "gi-liver",
  curriculum: { subject: "Farmakologi 1–4", pages: [29, 33, 37, 40, 41], note: "Elev lærer grundprincipperne. Behandler arbejder med væskebehandling og Paramediciner med clearance. Emnerne supplerer lægemiddelregning og giver ingen behandlingsbeføjelse." },
  topics: [
    {
      id: "pharm-drug-journey", title: "Lægemidlets vej gennem kroppen",
      objective: "Skeln mellem optagelse, fordeling, omdannelse og udskillelse, og forklar betydningen af administrationsvejen.",
      minutes: 7, level: "Elev", legacyLessonIds: ["clinical-drug-journey"],
      steps: [
        {
          id: "pharm-journey-absorption", title: "Først skal stoffet nå frem",
          body: ["Efter en tablet er opløst, skal lægemidlet passere fra tarmen til blodet. Det kaldes absorption. Slimhinde, formulering og blodgennemstrømning påvirker optagelsen.", "Intravenøs administration går direkte til blodbanen og springer dette optagelsestrin over. Det betyder ikke, at alle intravenøse lægemidler har fuld klinisk effekt med det samme."],
          illustration: { id: "gi-digestive", focus: ["stomach", "small-intestine"], caption: "Mavesæk og tyndtarm er dele af vejen efter en tablet. Figuren viser ikke lægemidlets hastighed." },
          sourceIds: [P.kinetics.id],
        },
        {
          id: "pharm-journey-first-pass", title: "En del omdannes før det store kredsløb",
          body: ["Blod fra tarmen passerer leveren, før det når det systemiske kredsløb. Omdannelse i tarmvæg og lever kan derfor mindske den del af en oral dosis, der når frem uændret.", "Biotilgængelighed beskriver denne andel. Det er ikke et mål for, hvor godt patienten mærker virkningen."],
          diagram: { mechanism: "first-pass", kind: "sequence", title: "Førstepassage efter oral optagelse", items: [{ label: "Tarmvæg", detail: "Passage og mulig omdannelse" }, { label: "Portåre → lever", detail: "Yderligere omdannelse kan ske" }, { label: "Systemisk kredsløb", detail: "Den uændrede andel når frem" }], caption: "Biotilgængeligheden angiver den andel, der når sidste led uændret." },
          sourceIds: [P.kinetics.id, P.parameters.id],
          terms: [{ term: "Biotilgængelighed", definition: "Den andel af en indgivet dosis, der når det systemiske kredsløb uændret." }],
        },
        {
          id: "pharm-journey-distribution", title: "Fra plasma til væv",
          body: ["Lægemidlet fordeles mellem blod og væv. Blodflow, passage over membraner samt binding til proteiner og væv påvirker fordelingen.", "Koncentrationen i plasma er derfor ikke hele kroppens lager. Den frie, ubundne del kan passere til væv og binde til sine mål."],
          illustration: { id: "body-membrane", focus: ["bilayer"], caption: "Membranen er en barriere mellem rum. Proteinbinding og transportproteiner er ikke vist." },
          sourceIds: [P.distribution.id],
        },
        {
          id: "pharm-journey-elimination", title: "Omdannelse og udskillelse er forskellige",
          body: ["Metabolisme ændrer stoffets kemiske struktur, ofte i leveren. Metabolitter kan være inaktive, aktive eller skadelige; omdannelse betyder ikke altid, at al virkning stopper.", "Ekskretion fjerner stof fra kroppen, blandt andet gennem nyrerne. Nedsat organfunktion kan ændre forløbet, afhængigt af præparatet."],
          illustration: { id: "renal-nephron", focus: ["glomerulus", "proximal"], caption: "Filtration og tubulær transport bidrager til renal udskillelse. Ikke alle lægemidler udskilles ens." },
          sourceIds: [P.kinetics.id, P.distribution.id],
        },
        {
          id: "pharm-journey-routes", title: "Administrationsvej ændrer forløbet",
          body: ["Et inhaleret lægemiddel kan virke i luftvejene, mens noget optages systemisk. En injektion i muskel eller underhud skal stadig optages til kredsløbet.", "Dårlig vævsperfusion kan gøre optagelsen mindre forudsigelig. Dosis og vej kan ikke byttes frit, blot fordi det aktive stof er det samme."],
          illustration: { id: "resp-lungs", focus: ["main-bronchi"], caption: "Inhalation kan bringe et lægemiddel tæt på luftvejens mål. Teknik og præparat har betydning." },
          sourceIds: [P.kinetics.id, P.administration.id],
        },
        {
          id: "pharm-journey-check", title: "Hvilken proces beskrives?", body: [], sourceIds: [P.kinetics.id, P.distribution.id],
          check: {
            id: "theory-pharm-adme-match", kind: "match", prompt: "Par hver proces med dens betydning.",
            left: [{ id: "absorption", text: "Absorption" }, { id: "distribution", text: "Distribution" }, { id: "metabolism", text: "Metabolisme" }, { id: "excretion", text: "Ekskretion" }],
            right: [{ id: "change", text: "Kemisk omdannelse" }, { id: "remove", text: "Stoffet forlader kroppen" }, { id: "enter", text: "Optagelse til blodbanen" }, { id: "spread", text: "Fordeling mellem blod og væv" }],
            correct: { absorption: "enter", distribution: "spread", metabolism: "change", excretion: "remove" },
            explanation: "Processerne kan foregå samtidig. ADME er fire begreber, ikke fire adskilte faser, som alle skal afsluttes én ad gangen.",
            concept: "ADME-processernes betydning", revisitStepId: "pharm-journey-elimination", sourceIds: [P.kinetics.id, P.distribution.id],
          },
        },
      ],
      assessment: [
        {
          id: "theory-pharm-iv-absorption", kind: "choice", prompt: "Hvilket udsagn om intravenøs administration er korrekt?",
          options: [{ id: "direct", text: "Stoffet kommer direkte i blodet, men skal stadig nå sit virkningssted" }, { id: "liver", text: "Hele dosis fjernes i leverens førstepassage" }, { id: "instant", text: "Alle præparater giver maksimal effekt med det samme" }], correct: "direct",
          explanation: "IV-administration springer absorptionen over. Fordeling til virkningsstedet og selve virkningsmekanismen kan stadig tage tid; maksimal effekt er ikke garanteret straks.",
          concept: "Administration og virkningsstart", revisitStepId: "pharm-journey-absorption", sourceIds: [P.kinetics.id, P.parameters.id],
        },
        {
          id: "theory-pharm-first-pass-order", kind: "order", prompt: "Følg en typisk oral dosis, efter at den er opløst. Sæt de viste led i rækkefølge.",
          options: [{ id: "systemic", text: "Systemisk kredsløb" }, { id: "intestinal", text: "Passage gennem tarmvæggen" }, { id: "liver", text: "Lever via portåreblod" }], correct: ["intestinal", "liver", "systemic"],
          explanation: "Blodet fra tarmen passerer leveren før det store kredsløb. Både tarmvæg og lever kan bidrage til førstepassagemetabolisme.",
          concept: "Førstepassagens vej", revisitStepId: "pharm-journey-first-pass", sourceIds: [P.kinetics.id],
        },
        {
          id: "theory-pharm-metabolite-multi", kind: "multi", prompt: "Hvilke to udsagn er korrekte?",
          options: [{ id: "active", text: "En metabolit kan stadig være aktiv" }, { id: "kidney", text: "Nyrerne kan udskille lægemiddel eller metabolitter" }, { id: "same", text: "Metabolisme og ekskretion betyder det samme" }, { id: "always", text: "Alle lægemidler udskilles uændret gennem nyrerne" }], correct: ["active", "kidney"],
          explanation: "Omdannelse ændrer stoffet; udskillelse fjerner det. Forskellige lægemidler har forskellige metabolitter og eliminationsveje.",
          concept: "Omdannelse versus fjernelse", revisitStepId: "pharm-journey-elimination", sourceIds: [P.kinetics.id, P.distribution.id],
        },
        {
          id: "theory-pharm-route-oral", kind: "oral", prompt: "En kollega foreslår at give samme antal milligram via en anden administrationsvej. Forklar, hvorfor præparatets anvisning og ordinationen skal kontrolleres først.",
          points: ["Optagelse og biotilgængelighed kan ændres med administrationsvejen.", "Virkningens start og omfang kan derfor ændres, selv ved samme antal milligram.", "Præparat, formulering, ordination og gældende instruks skal passe til den valgte vej."],
          explanation: "Et fælles aktivt stof gør ikke formuleringer og administrationsveje indbyrdes udskiftelige.",
          concept: "Vej, formulering og sikkerhed", revisitStepId: "pharm-journey-routes", sourceIds: [P.kinetics.id, P.administration.id],
        },
      ],
      sources: sources("kinetics", "parameters", "distribution", "administration"),
      review: { status: "independent-review-required", notes: ["Gennemgå ADME, formuleringernes betydning og forklaringen om fri fraktion. Ingen omregning mellem konkrete præparater eller administrationsveje gives."] },
    },
    {
      id: "pharm-receptors", title: "Receptorer, virkning og bivirkning",
      objective: "Forklar agonisme og antagonisme, og forbind lægemidlets mål med både ønsket og uønsket respons.",
      minutes: 7, level: "Elev", legacyLessonIds: ["clinical-drug-receptors"], prerequisites: ["pharm-drug-journey"],
      steps: [
        {
          id: "pharm-receptor-signals", title: "Celler reagerer på signaler",
          body: ["En receptor er et protein, som kan binde bestemte signalstoffer og påvirke cellens aktivitet. Lægemidler kan ændre denne signalering.", "Andre lægemidler virker på enzymer, ionkanaler eller andre mål. Farmakodynamik handler om sammenhængen mellem koncentration ved målet og den biologiske virkning."],
          illustration: { id: "neuro-neuron", focus: ["terminals", "dendrites"], caption: "Nerveceller kommunikerer med signalstoffer. Receptorerne er mikroskopiske og ikke opløst i tegningen." },
          sourceIds: [P.dynamics.id, P.receptors.id],
        },
        {
          id: "pharm-receptor-agonist", title: "Binding er ikke det samme som aktivering",
          body: ["En agonist binder til og aktiverer en receptor. En antagonist kan binde uden denne aktivering og hæmme agonistens virkning.", "Naloxon er et eksempel på en opioidantagonist. Det modvirker opioidvirkning; det er ikke en generel modgift mod alle årsager til bevidsthedspåvirkning."],
          diagram: { mechanism: "agonism", kind: "comparison", title: "Samme mål, forskellig handling", items: [{ label: "Agonist", detail: "Binder og aktiverer receptoren" }, { label: "Antagonist", detail: "Hæmmer agonistens virkning uden denne aktivering" }], caption: "Forenklet receptorprincip; lægemidler kan også have andre mål." },
          sourceIds: [P.receptors.id, P.opioid.id],
        },
        {
          id: "pharm-receptor-adrenergic", title: "Samme signal kan give forskellige svar",
          body: ["Alfa-1-aktivering kan trække kar sammen. Beta-1-aktivering kan øge hjertets frekvens og kontraktionskraft, mens beta-2-aktivering kan afslappe bronkiernes glatte muskulatur.", "Receptortypen og vævet bestemmer svaret. En agonist betyder derfor ikke blot, at alt i kroppen arbejder hurtigere."],
          illustration: { id: "heart-conduction", focus: ["sa"], caption: "Hjertets rytme påvirkes af autonom signalering. Receptorerne er ikke vist." },
          sourceIds: [P.autonomic.id],
        },
        {
          id: "pharm-receptor-potency", title: "Potens og maksimal effekt er to mål",
          body: ["Et mere potent stof kræver lavere koncentration for en bestemt effekt under samme betingelser. Det behøver ikke give større maksimal effekt.", "En partiel agonist giver lavere maksimal respons end en fuld agonist i samme system. Milligram alene sammenligner derfor ikke forskellige lægemidlers virkning."],
          diagram: { kind: "comparison", title: "To forskellige spørgsmål", items: [{ label: "Potens", detail: "Hvor meget kræves til en bestemt effekt?" }, { label: "Maksimal effekt", detail: "Hvor stort et respons kan nås?" }], caption: "Ingen af målene angiver alene lægemidlets sikkerhed." },
          sourceIds: [P.receptors.id, P.dynamics.id],
          terms: [{ term: "Potens", definition: "Hvor lav en koncentration eller dosis der kræves for en bestemt effekt i en given sammenligning." }],
        },
        {
          id: "pharm-receptor-adverse", title: "Følg mere end den ønskede effekt",
          body: ["Den samme mekanisme kan give både nytte og uønskede virkninger. Et beta-2-stimulerende middel kan lette bronkospasme og samtidig give tremor eller hjertebanken.", "Vurder derfor både det behandlede symptom og patientens samlede tilstand. Ny uro eller hurtig puls skal beskrives og undersøges, ikke automatisk tilskrives medicinen."],
          illustration: { id: "resp-alveoli", focus: ["bronchiole"], caption: "Luftvejen er ét mål. Klinisk observation skal også omfatte virkninger uden for lungerne." },
          sourceIds: [P.beta2.id, P.administration.id],
        },
        {
          id: "pharm-receptor-check", title: "Kobl receptor og respons", body: [], sourceIds: [P.autonomic.id],
          check: {
            id: "theory-pharm-adrenergic-match", kind: "match", prompt: "Par receptortypen med en typisk virkning ved aktivering.",
            left: [{ id: "alpha1", text: "Alfa-1" }, { id: "beta1", text: "Beta-1" }, { id: "beta2", text: "Beta-2" }],
            right: [{ id: "bronchi", text: "Afslapning af bronkiernes glatte muskel" }, { id: "vessels", text: "Karkontraktion" }, { id: "heart", text: "Øget hjertefrekvens og kontraktionskraft" }],
            correct: { alpha1: "vessels", beta1: "heart", beta2: "bronchi" },
            explanation: "Dette er typiske receptorvirkninger. En patients samlede respons afhænger også af præparat, koncentration, øvrige receptorer og sygdomstilstand.",
            concept: "Adrenerge receptorer", revisitStepId: "pharm-receptor-adrenergic", sourceIds: [P.autonomic.id],
          },
        },
      ],
      assessment: [
        {
          id: "theory-pharm-agonist-classify", kind: "classify", prompt: "Placér hvert udsagn ved det relevante begreb.",
          items: [{ id: "activate", text: "Binder og aktiverer en receptor" }, { id: "block", text: "Hæmmer en agonists virkning ved receptoren" }, { id: "absorb", text: "Passage fra tarm til blod" }],
          categories: [{ id: "kinetic", text: "Farmakokinetik" }, { id: "agonist", text: "Agonisme" }, { id: "antagonist", text: "Antagonisme" }],
          correct: { activate: "agonist", block: "antagonist", absorb: "kinetic" },
          explanation: "Receptoraktivering og blokering beskriver virkning. Optagelse beskriver lægemidlets bevægelse gennem kroppen.",
          concept: "Farmakodynamik versus kinetik", revisitStepId: "pharm-receptor-agonist", sourceIds: [P.receptors.id, P.kinetics.id],
        },
        {
          id: "theory-pharm-potency", kind: "choice", prompt: "Stof A giver samme effekt som stof B ved lavere koncentration. Begge kan nå samme maksimale effekt. Hvad kan du slutte?",
          options: [{ id: "potent", text: "A er mere potent i denne sammenligning" }, { id: "maximum", text: "A har nødvendigvis større maksimal effekt" }, { id: "safe", text: "A er nødvendigvis mere sikkert" }], correct: "potent",
          explanation: "Potens vedrører koncentrationen for en given effekt. Hverken større maksimal effekt eller bedre sikkerhed følger automatisk af højere potens.",
          concept: "Potens og maksimal effekt", revisitStepId: "pharm-receptor-potency", sourceIds: [P.receptors.id, P.dynamics.id],
        },
        {
          id: "theory-pharm-response-multi", kind: "multi", prompt: "Efter en bronkodilatator får patienten lettere ved at tale, men også hjertebanken. Hvilke to vurderinger er relevante?",
          options: [{ id: "breathing", text: "Revurdér luftpassage og respirationsarbejde" }, { id: "whole", text: "Vurdér puls, kredsløb og den øvrige tilstand" }, { id: "ignore", text: "Ignorér hjertebanken, da luftvejene er blevet bedre" }, { id: "proof", text: "Brug hjertebanken som bevis på tilstrækkelig bronkodilatation" }], correct: ["breathing", "whole"],
          explanation: "Ønsket effekt og mulige bivirkninger skal følges samtidig. Hjertebanken beviser hverken bedring eller en bestemt årsag.",
          concept: "Virkning og bivirkning observeres sammen", revisitStepId: "pharm-receptor-adverse", sourceIds: [P.beta2.id, P.administration.id],
        },
        {
          id: "theory-pharm-antagonist-oral", kind: "oral", prompt: "Forklar en ny elev, hvorfor naloxon kan forbedre ventilation ved opioidpåvirkning, men ikke er en universel opvågningsmedicin.",
          points: ["Opioider kan hæmme respirationsreguleringen gennem opioidreceptorer.", "Naloxon modvirker opioidvirkningen ved receptorerne.", "Andre årsager, samtidige stoffer og behov for respirationsstøtte skal stadig vurderes."],
          explanation: "Et specifikt mål giver en specifik modvirkning. Den kliniske vurdering stopper ikke ved navnet på antidoten.",
          concept: "Antagonistens mål og begrænsning", revisitStepId: "pharm-receptor-agonist", sourceIds: [P.opioid.id],
        },
      ],
      sources: sources("kinetics", "receptors", "dynamics", "autonomic", "opioid", "beta2", "administration"),
      review: { status: "independent-review-required", notes: ["Kontrollér receptoreksempler, partiel agonisme og skellet mellem potens, effekt og sikkerhed. Ingen administrationsret eller doser udledes af receptorviden."] },
    },
    ...cardiovascularPharmacologyTopics,
    {
      id: "pharm-half-life", title: "Halveringstid og gentagne doser",
      objective: "Læs en faldende koncentrationskurve og forklar, hvorfor halveringstid ikke er det samme som sikker observationstid.",
      minutes: 6, level: "Elev", legacyLessonIds: ["clinical-drug-journey"], prerequisites: ["pharm-drug-journey"],
      steps: [
        {
          id: "pharm-half-definition", title: "En andel forsvinder ad gangen",
          body: ["Ved førsteordenselimination fjernes en fast andel pr. tidsrum. Halveringstiden er tiden, til koncentrationen er faldet til halvdelen i den beskrevne eliminationsfase.", "Efter to halveringstider er en fjerdedel tilbage; efter tre en ottendedel. Den samme mængde forsvinder altså ikke hver gang."],
          illustration: { id: "renal-kidney", focus: ["renal-artery", "renal-vein"], caption: "Elimination kan blandt andet ske via nyrerne. Kurven afhænger af det konkrete lægemiddel." },
          sourceIds: [P.halfLife.id, P.parameters.id],
        },
        {
          id: "pharm-half-model", title: "Undersøg kurvens fald",
          body: ["Ændr tiden og derefter halveringstiden. Udgangspunktet er 100 %, uden nyt indtag."],
          model: { kind: "halfLife", task: "Vælg 2 timers halveringstid og 4 timer forløbet. Fordobl så halveringstiden. Hvor meget er nu tilbage?" },
          sourceIds: [P.halfLife.id, P.parameters.id],
        },
        {
          id: "pharm-half-accumulation", title: "En ny dosis kommer oven i resten",
          body: ["Ved gentagne doser kommer nyt lægemiddel oven i det, der er tilbage. Koncentrationen kan stige over de første doser.", "Ved konstant dosering og stabil, lineær elimination nærmer tilførsel og fjernelse sig balance. Koncentrationen kan stadig svinge mellem doserne."],
          diagram: { mechanism: "accumulation", kind: "sequence", title: "Gentagen tilførsel", items: [{ label: "Rest fra før", detail: "Ikke alt er fjernet" }, { label: "Nyt indtag", detail: "Mere stof kommer til" }, { label: "Samlet mængde", detail: "Afhænger af tilførsel og fjernelse" }], caption: "Diagrammet fastsætter ingen dosis eller doseringsinterval." },
          sourceIds: [P.halfLife.id, P.parameters.id],
        },
        {
          id: "pharm-half-organ-function", title: "Patienten kan ændre tidsforløbet",
          body: ["Nyre- eller leverpåvirkning kan mindske eliminationen af bestemte stoffer eller metabolitter. Gentagne doser kan da ophobes mere end forventet.", "Hvilket organ der betyder mest, afhænger af præparatet. Et kendt halveringstidstal fra en rask person er ikke automatisk patientens eget tal."],
          illustration: { id: "gi-liver", focus: ["liver"], caption: "Lever og nyrer har forskellige roller. Ikke alle lægemidler påvirkes ens af organsvigt." },
          sourceIds: [P.distribution.id, P.parameters.id],
        },
        {
          id: "pharm-half-effect", title: "Koncentration er ikke hele virkningen",
          body: ["Virkningen kan ændres, når stoffet fordeles mellem væv, når aktive metabolitter dannes, eller når receptorer reagerer anderledes. Halveringstid og klinisk virkningsvarighed er derfor forskellige begreber.", "Modellen kan ikke afgøre, hvornår en forgiftet patient er sikker, eller hvornår næste behandling skal gives."],
          sourceIds: [P.dynamics.id, P.halfLife.id, P.opioid.id],
        },
        {
          id: "pharm-half-check", title: "Vælg den resterende andel", body: [], sourceIds: [P.halfLife.id],
          check: {
            id: "theory-pharm-half-scale", kind: "scale", prompt: "En enkel model starter på 100 %. Der kommer intet nyt stof til. Hvor mange procent er tilbage efter to halveringstider?", min: 0, max: 100, step: 5, answer: 25, tolerance: 0, unit: "%",
            explanation: "100 % bliver til 50 % og derefter 25 %. Den anden halvering gælder det, der er tilbage, ikke den oprindelige mængde.",
            concept: "Gentagen halvering", revisitStepId: "pharm-half-model", sourceIds: [P.halfLife.id],
          },
        },
      ],
      assessment: [
        {
          id: "theory-pharm-half-number", kind: "number", prompt: "I en førsteordensmodel er halveringstiden 2 timer. Udgangspunktet er 100 %, og intet nyt stof tilføres. Hvor mange procent er tilbage efter 6 timer?", answer: 12.5, tolerance: 0, unit: "%",
          explanation: "6 timer er tre halveringstider: 100 → 50 → 25 → 12,5 %. Beregningen gælder kun de angivne modelbetingelser.",
          concept: "Tid omregnet til halveringer", revisitStepId: "pharm-half-model", sourceIds: [P.halfLife.id],
        },
        {
          id: "theory-pharm-half-amount", kind: "choice", prompt: "En model indeholder først 80 enheder, derefter 40 og senere 20 med én halveringstid mellem målingerne. Hvad er konstant?",
          options: [{ id: "fraction", text: "Den andel, der fjernes i hvert tidsrum" }, { id: "amount", text: "Antallet af enheder, der fjernes i hvert tidsrum" }, { id: "concentration", text: "Koncentrationen i hele forløbet" }], correct: "fraction",
          explanation: "Der fjernes først 40 og derefter 20 enheder. Begge er halvdelen af udgangspunktet for det pågældende tidsrum.",
          concept: "Andel versus absolut mængde", revisitStepId: "pharm-half-definition", sourceIds: [P.halfLife.id],
        },
        {
          id: "theory-pharm-half-accumulation", kind: "multi", prompt: "Samme mængde gives pr. dosis. Hvilke to ændringer kan øge ophobningen, når de øvrige forhold holdes faste?",
          options: [{ id: "renal", text: "Nedsat renal elimination af et nyreudskilt stof" }, { id: "interval", text: "Kortere tid mellem doserne" }, { id: "faster", text: "Hurtigere elimination af stoffet" }, { id: "longer", text: "Længere tid mellem doserne" }], correct: ["renal", "interval"],
          explanation: "Langsommere fjernelse eller kortere tid til næste dosis kan efterlade mere stof. Hurtigere elimination eller længere intervaller virker i modsat retning under disse forudsætninger.",
          concept: "Tilførsel i forhold til fjernelse", revisitStepId: "pharm-half-accumulation", sourceIds: [P.parameters.id, P.halfLife.id],
        },
        {
          id: "theory-pharm-half-oral", kind: "oral", prompt: "En patient virker upåvirket efter flere halveringstider. Hvorfor kan du ikke bruge modellen alene til at afslutte observationen efter en forgiftning?",
          points: ["Det faktiske indtag, optagelse og patientens elimination kan være usikre.", "Aktive metabolitter, blandingsforgiftning og ændret kinetik kan forlænge eller ændre påvirkningen.", "Klinisk tilstand og toksikologisk vurdering efter gældende procedure afgør videre forløb."],
          explanation: "Den teoretiske kurve er en forklaringsmodel, ikke en udskrivningsregel.",
          concept: "Modellens kliniske grænse", revisitStepId: "pharm-half-effect", sourceIds: [P.halfLife.id, P.dynamics.id, P.opioid.id],
        },
      ],
      sources: sources("halfLife", "parameters", "distribution", "dynamics", "opioid"),
      review: { status: "independent-review-required", notes: ["Kontrollér akser, førsteordensforudsætninger og gentagen dosering. Kurven må ikke bruges til dosisberegning, observationstid eller toksikologisk risikovurdering."] },
    },
    {
      id: "pharm-safe-administration", title: "Administration, interaktioner og opfølgning",
      objective: "Forbind enheder, ordination, administrationsvej og patientobservation i en sikker arbejdsgang.",
      minutes: 7, level: "Elev", legacyLessonIds: ["clinical-drug-safety"], prerequisites: ["pharm-drug-journey", "pharm-receptors"],
      steps: [
        {
          id: "pharm-safety-order", title: "Det rigtige svar begynder før regningen",
          body: ["Kontrollér patient, indikation, præparat, form, styrke, dosis og administrationsvej mod ordinationen og gældende instruks. Allergier og relevante patientforhold indgår i vurderingen.", "En uklar eller modstridende oplysning skal afklares før administration. En matematisk korrekt beregning gør ikke en uklar ordination sikker."],
          sourceIds: [P.administration.id, P.orders.id],
        },
        {
          id: "pharm-safety-units", title: "Dosis, koncentration og volumen",
          body: ["Dosis er mængden af aktivt stof. Koncentration er mængde pr. volumen. Når enhederne passer, er volumen = dosis / koncentration.", "Ét milligram er 1.000 mikrogram. Kontrollér enhederne før regningen; enhedsfejl kan være større end regnefejlen."],
          diagram: { mechanism: "concentration", kind: "comparison", title: "Regneeksempel uden patient eller præparat", items: [{ label: "Dosis", detail: "6 mg" }, { label: "Koncentration", detail: "3 mg/ml" }, { label: "Volumen", detail: "6 ÷ 3 = 2 ml" }], caption: "Et korrekt regnestykke giver ingen behandlingsordination." },
          sourceIds: [P.calculation.id],
        },
        {
          id: "pharm-safety-route", title: "Samme stof kan have forskellige former",
          body: ["Formuleringen er en del af behandlingen. Inhalation, tabletter, slimhindepræparater og injektioner er beregnet til bestemte anvendelser.", "En depotform frigiver stoffet over tid. Den må ikke ændres eller knuses uden præparatspecifik afklaring; navnet på det aktive stof er ikke nok."],
          illustration: { id: "resp-airways", focus: ["oral-cavity", "pharynx"], caption: "Slimhinde, synkevej og luftvej er forskellige. Placeringen er en del af administrationsvejen." },
          sourceIds: [P.kinetics.id, P.administration.id, P.formulations.id],
        },
        {
          id: "pharm-safety-interactions", title: "Kombinationen kan ændre risikoen",
          body: ["En interaktion kan ændre lægemidlets koncentration eller forstærke en biologisk virkning. Opioider og benzodiazepiner kan eksempelvis forstærke respirationshæmning.", "Spørg også til håndkøbsmedicin, alkohol og nyligt indtag. En gammel medicinliste beskriver ikke nødvendigvis, hvad patienten faktisk har taget."],
          illustration: { id: "neuro-brain-sagittal", focus: ["brainstem"], caption: "Flere stoffer kan påvirke den samme livsvigtige funktion gennem forskellige mål." },
          sourceIds: [P.sedatives.id, P.administration.id],
        },
        {
          id: "pharm-safety-follow-up", title: "En administration er ikke afslutningen",
          body: ["Registrér det faktisk givne præparat, dosis, vej og tidspunkt, og følg ønsket effekt og mulige bivirkninger. Overlever respons og afvigelser, ikke kun at medicinen er givet.", "Hvis patienten kaster medicin op, eller effekten udebliver, skal situationen afklares. En ekstra dosis er ikke automatisk den rigtige løsning."],
          sourceIds: [P.administration.id, P.orders.id],
        },
        {
          id: "pharm-safety-check", title: "Find fejlen før administration", body: [], sourceIds: [P.administration.id, P.calculation.id],
          check: {
            id: "theory-pharm-unclear-strength", kind: "choice", prompt: "Regnestykket passer, men styrken på ampullen er en anden end den i ordinationen. Hvad er den sikre næste handling?",
            options: [{ id: "clarify", text: "Stop op og afklar præparat, styrke og ordination" }, { id: "same-volume", text: "Giv samme volumen, fordi divisionen var rigtig" }, { id: "half", text: "Halvér volumen uden yderligere kontrol" }], correct: "clarify",
            explanation: "Beregningen er kun gyldig for de rigtige inddata. Hverken samme volumen eller en gættet korrektion løser uoverensstemmelsen.",
            concept: "Afklaring før handling", revisitStepId: "pharm-safety-order", sourceIds: [P.administration.id, P.calculation.id],
          },
        },
      ],
      assessment: [
        {
          id: "theory-pharm-volume-number", kind: "number", prompt: "Ren regneøvelse: Du skal finde volumen svarende til 9 mg i en opløsning på 3 mg/ml. Hvad er volumen? Eksemplet ordinerer ingen behandling.", answer: 3, tolerance: 0, unit: "ml",
          explanation: "9 mg / 3 mg/ml = 3 ml. Enhederne viser, at svaret er volumen. Et korrekt tal erstatter ikke kontrol af patient, ordination og præparat.",
          concept: "Mængde divideret med koncentration", revisitStepId: "pharm-safety-units", sourceIds: [P.calculation.id],
        },
        {
          id: "theory-pharm-safety-classify", kind: "classify", prompt: "Placér eksemplerne ved den fejl eller risiko, de beskriver.",
          items: [{ id: "thousand", text: "Mikrogram læses som milligram" }, { id: "combo", text: "To sederende midler forstærker respirationshæmning" }, { id: "wrong-person", text: "En korrekt dosis gives til en anden patient" }],
          categories: [{ id: "identity", text: "Identitetsfejl" }, { id: "unit", text: "Enhedsfejl" }, { id: "interaction", text: "Interaktion" }],
          correct: { thousand: "unit", combo: "interaction", "wrong-person": "identity" },
          explanation: "Fejl kan opstå på forskellige trin. Regnefærdighed forebygger ikke alene identitetsfejl eller risikable kombinationer.",
          concept: "Forskellige medicinrisici", revisitStepId: "pharm-safety-order", sourceIds: [P.administration.id, P.calculation.id, P.sedatives.id],
        },
        {
          id: "theory-pharm-document-response", kind: "multi", prompt: "Hvilke to oplysninger gør en overlevering om givet medicin mest brugbar?",
          options: [{ id: "actual", text: "Faktisk præparat, dosis, vej og tidspunkt" }, { id: "response", text: "Observeret effekt, bivirkninger og udvikling" }, { id: "planned", text: "Kun det, man havde planlagt at give" }, { id: "fine", text: "Kun at medicinen gik fint" }], correct: ["actual", "response"],
          explanation: "Modtageren skal kunne forstå både den udførte behandling og patientens respons. Planer eller upræcise vurderinger beskriver ikke det samme.",
          concept: "Faktisk handling og klinisk opfølgning", revisitStepId: "pharm-safety-follow-up", sourceIds: [P.administration.id, P.orders.id],
        },
        {
          id: "theory-pharm-safety-oral", kind: "oral", prompt: "En patient er mere sløv efter smertestillende og har også taget sovemedicin. Beskriv, hvordan lægemiddelviden og systematisk vurdering skal bruges sammen.",
          points: ["Vurdér først luftvej, ventilation, kredsløb og kontakt; reagér på kritiske fund.", "Afklar de konkrete præparater, tidspunkt, mængde og andre mulige årsager.", "Overvej forstærket CNS-/respirationshæmning, og følg observation, hjælp og behandling efter gældende instruks."],
          explanation: "En mulig interaktion forklarer en risiko, men erstatter ikke vurderingen af patienten eller andre årsager.",
          concept: "Interaktion set hos patienten", revisitStepId: "pharm-safety-interactions", sourceIds: [P.sedatives.id, P.administration.id],
        },
      ],
      sources: sources("administration", "orders", "calculation", "kinetics", "sedatives", "formulations"),
      review: { status: "independent-review-required", notes: ["Medicinhåndtering skal gennemgås mod dansk ansvar og lokale instrukser. Alle regnestykker er stoffrie undervisningseksempler; praktisk medicingivning kræver oplæring og kompetence."] },
    },
    {
      id: "pharm-drug-groups", title: "Lægemiddelgrupper: mål og observation",
      objective: "Kobl centrale lægemiddelgrupper til deres mekanisme og de funktioner, der skal observeres.",
      minutes: 9, level: "Elev", legacyLessonIds: ["clinical-drug-receptors", "clinical-drug-safety"], prerequisites: ["pharm-receptors", "pharm-safe-administration"],
      steps: [
        {
          id: "pharm-groups-analgesia", title: "Smertelindring har flere mekanismer",
          body: ["Opioider påvirker smertebearbejdning via opioidreceptorer og kan samtidig hæmme respirationen. NSAID hæmmer prostaglandindannelse og kan blandt andet øge risiko for blødning og nyrepåvirkning.", "Paracetamol er ikke et opioid og har andre risici, især leverskade ved overdosering. Samme mål om smertelindring betyder ikke samme observation eller sikkerhedsprofil."],
          illustration: { id: "neuro-brain", focus: ["cerebrum", "brainstem"], caption: "Smertens oplevelse og respirationsregulering involverer forskellige netværk. Figuren viser ikke et enkelt smertecenter." },
          sourceIds: [P.opioid.id, P.nsaid.id, P.paracetamol.id],
        },
        {
          id: "pharm-groups-bronchi", title: "Bronkodilatation åbner luftvejen",
          body: ["Beta-2-agonister som salbutamol afslapper bronkiernes glatte muskulatur. Bedring vurderes på luftpassage, tale, respirationsarbejde og øvrige fund.", "Hjertebanken og tremor kan ledsage virkningen. En inhalation er ikke dokumentation for, at luftvejsproblemet er løst; revurder patienten."],
          illustration: { id: "resp-alveoli", focus: ["bronchiole"], caption: "Bronkodilatation virker på luftvejens muskulatur; den fjerner ikke alle årsager til åndenød." },
          sourceIds: [P.beta2.id, P.administration.id],
        },
        {
          id: "pharm-groups-adrenergic", title: "Adrenerge midler rammer flere organer",
          body: ["Adrenalin påvirker flere alfa- og beta-receptorer. Karkontraktion, øget hjertearbejde og bronkodilatation kan derfor optræde sammen.", "Indikation, administrationsvej og patienttilstand afgør, hvordan stoffet anvendes. Receptorviden forklarer virkningerne, men angiver hverken en dosis eller en selvstændig behandlingsret."],
          illustration: { id: "heart-internal", focus: ["lv", "aorta"], caption: "Hjertets pumpe og karrenes modstand påvirkes samtidig. Figuren viser normal anatomi." },
          sourceIds: [P.autonomic.id, P.administration.id],
        },
        {
          id: "pharm-groups-nitrate", title: "Vasodilatation kan også sænke trykket",
          body: ["Nitrater afslapper karenes glatte muskulatur. Udvidede vener kan mindske venøst tilbageløb og hjertets fyldningstryk.", "Blodtryksfald og svimmelhed er mulige følger. Samtidig brug af nitroglycerin og en PDE-5-hæmmer som sildenafil er kontraindiceret på grund af risiko for alvorligt blodtryksfald. Afklar seneste indtag."],
          illustration: { id: "heart-internal", focus: ["ra", "lv"], caption: "Ændret venøst tilbageløb påvirker hjertets fyldning. Anatomien alene forudsiger ikke blodtrykket." },
          sourceIds: [P.nitrate.id],
        },
        {
          id: "pharm-groups-clotting", title: "Trombocytter og koagulation er to mål",
          body: ["Trombocythæmmere mindsker blodpladernes aktivering eller sammenklumpning. Acetylsalicylsyre hæmmer dannelsen af tromboxan i trombocytterne.", "Antikoagulantia påvirker koagulationssystemet. Begge grupper kan øge blødningsrisikoen; de er ikke det samme som trombolyse, der sigter mod at nedbryde fibrin i en trombe."],
          diagram: { mechanism: "clotting", kind: "comparison", title: "Tre mål i trombedannelse og nedbrydning", items: [{ label: "Trombocythæmning", detail: "Blodpladers aktivering og sammenklumpning" }, { label: "Antikoagulation", detail: "Koagulationssystemet" }, { label: "Trombolyse", detail: "Fibrin i en dannet trombe" }] },
          sourceIds: [P.platelets.id, P.coagulation.id, P.thrombolysis.id],
        },
        {
          id: "pharm-groups-benzodiazepine", title: "Hæmmende signaler kan dæmpe kramper",
          body: ["Benzodiazepiner som midazolam forstærker GABA-medieret hæmning i nervesystemet. Det kan standse krampeaktivitet og samtidig give sedation.", "Luftvej og respiration skal følges. Samtidige opioider eller andre sløvende stoffer kan forstærke respirationshæmningen."],
          illustration: { id: "neuro-neuron", focus: ["soma", "dendrites"], caption: "GABA påvirker signaleringen mellem nerveceller. Receptorbindingen er ikke vist." },
          sourceIds: [P.midazolam.id, P.sedatives.id],
        },
        {
          id: "pharm-groups-glucose", title: "Tilførsel og frigivelse af glukose",
          body: ["Glukose tilfører selve energisubstratet. Glukagon er et hormon, der blandt andet får leveren til at frigive glukose fra glykogen.", "Glukagons effekt afhænger derfor af tilgængelige leverlagre. Det er to forskellige mekanismer; valg af behandling kræver vurdering af patient, administrationsmulighed og gældende instruks."],
          illustration: { id: "gi-liver", focus: ["liver"], caption: "Leveren rummer glykogen, som glukagon kan mobilisere. Lagerets størrelse kan ikke ses på figuren." },
          sourceIds: [P.glucagon.id, P.administration.id],
        },
        {
          id: "pharm-groups-check", title: "Fra lægemiddelgruppe til mål", body: [], sourceIds: [P.beta2.id, P.midazolam.id, P.platelets.id, P.glucagon.id],
          check: {
            id: "theory-pharm-group-match", kind: "match", prompt: "Par lægemidlet med dets mekanisme.",
            left: [{ id: "salbutamol", text: "Salbutamol" }, { id: "midazolam", text: "Midazolam" }, { id: "aspirin", text: "Acetylsalicylsyre" }, { id: "glucagon", text: "Glukagon" }],
            right: [{ id: "gaba", text: "Forstærker GABA-medieret hæmning" }, { id: "glycogen", text: "Mobiliserer leverens glykogen" }, { id: "beta2", text: "Aktiverer beta-2-receptorer" }, { id: "platelet", text: "Hæmmer tromboxandannelse i blodplader" }],
            correct: { salbutamol: "beta2", midazolam: "gaba", aspirin: "platelet", glucagon: "glycogen" },
            explanation: "Mekanismen hjælper med at forstå både formålet og mulige begrænsninger. Den angiver ikke i sig selv, om præparatet er korrekt til en bestemt patient.",
            concept: "Lægemidlernes biologiske mål", revisitStepId: "pharm-groups-benzodiazepine", sourceIds: [P.beta2.id, P.midazolam.id, P.platelets.id, P.glucagon.id],
          },
        },
      ],
      assessment: [
        {
          id: "theory-pharm-nitrate-interaction", kind: "choice", prompt: "Hvorfor er nyligt indtag af en PDE-5-hæmmer relevant, når et nitrat overvejes?",
          options: [{ id: "hypotension", text: "Kombinationen kan forstærke blodtryksfald" }, { id: "absorption", text: "Den forhindrer altid optagelse af nitrat" }, { id: "clot", text: "Interaktionsrisikoen afhænger kun af nitratets administrationsvej" }], correct: "hypotension",
          explanation: "Virkningerne kan tilsammen give alvorlig hypotension. Det er en konkret interaktionsrisiko, som skal afklares; der fastsættes intet tidsinterval eller behandlingsvalg her.",
          concept: "Nitrater og interaktion", revisitStepId: "pharm-groups-nitrate", sourceIds: [P.nitrate.id],
        },
        {
          id: "theory-pharm-clotting-classify", kind: "classify", prompt: "Placér mekanismerne ved den relevante gruppe.",
          items: [{ id: "platelet", text: "Hæmning af trombocytaktivering" }, { id: "coagulation", text: "Hæmning af koagulationssystemet" }, { id: "fibrin", text: "Nedbrydning af fibrin i en trombe" }],
          categories: [{ id: "anticoagulant", text: "Antikoagulantia" }, { id: "thrombolytic", text: "Trombolyse" }, { id: "antiplatelet", text: "Trombocythæmmere" }],
          correct: { platelet: "antiplatelet", coagulation: "anticoagulant", fibrin: "thrombolytic" },
          explanation: "Grupperne påvirker forskellige dele af trombedannelse og nedbrydning. Fælles ord som blodfortyndende må ikke skjule denne forskel.",
          concept: "Tre antitrombotiske principper", revisitStepId: "pharm-groups-clotting", sourceIds: [P.platelets.id, P.coagulation.id, P.thrombolysis.id],
        },
        {
          id: "theory-pharm-sedation-monitoring", kind: "multi", prompt: "Hvilke to nye fund efter et sederende middel kræver hurtig vurdering af luftvej eller ventilation?",
          options: [{ id: "airway", text: "Snorkende respiration og svækket kontakt" }, { id: "ventilation", text: "Faldende respirationsfrekvens med små åndedrag" }, { id: "speaking", text: "Rolig patient, der taler sammenhængende med uændret respiration" }, { id: "pain", text: "Mindre smerte med uændret kontakt og frie luftveje" }], correct: ["airway", "ventilation"],
          explanation: "Snorkelyd kan skyldes øvre luftvejsobstruktion. Færre og mindre åndedrag kan mindske ventilationen. Smertelindring med uændrede vitale funktioner er en anden observation, men alle patienter skal fortsat følges.",
          concept: "Observation af sederende virkning", revisitStepId: "pharm-groups-benzodiazepine", sourceIds: [P.sedatives.id, P.midazolam.id],
        },
        {
          id: "theory-pharm-groups-oral", kind: "oral", prompt: "Forklar forskellen mellem at give glukose og at bruge glukagon ved lav blodglukose. Hold mekanisme og konkret behandlingsinstruks adskilt.",
          points: ["Glukose tilfører substratet direkte.", "Glukagon får blandt andet leveren til at mobilisere glykogen; effekten kræver tilgængelige lagre.", "Patientvurdering, administrationsvej, kompetence og instruks afgør anvendelsen."],
          explanation: "Midlerne kan have samme overordnede mål, men bruger forskellige veje til det.",
          concept: "Tilførsel versus mobilisering", revisitStepId: "pharm-groups-glucose", sourceIds: [P.glucagon.id, P.administration.id],
        },
      ],
      sources: sources("opioid", "nsaid", "paracetamol", "beta2", "administration", "autonomic", "nitrate", "platelets", "coagulation", "thrombolysis", "midazolam", "sedatives", "glucagon"),
      review: { status: "independent-review-required", notes: ["Oversigt over mekanismer, ikke en udtømmende præhospital lægemiddelliste. Præparatvalg, doser, kontraindikationer og lokale beføjelser kræver særskilt opdateret instruks. Internationale produktkilder bruges ikke som dansk behandlingsordination."] },
    },
    {
      id: "pharm-clearance", title: "Fordybelse: clearance og fordelingsvolumen",
      objective: "Skeln mellem de to farmakokinetiske størrelser og forklar deres sammenhæng med halveringstid under tydelige forudsætninger.",
      minutes: 7, level: "Paramediciner", legacyLessonIds: ["clinical-clearance"], prerequisites: ["pharm-drug-journey", "pharm-half-life"],
      steps: [
        {
          id: "pharm-clearance-definition", title: "Clearance er et beregnet volumen pr. tid",
          body: ["Clearance angiver det plasmavolumen, der beregningsmæssigt renses for lægemiddel pr. tidsenhed. Plasmaet fjernes ikke fysisk fra kroppen.", "Eliminationshastigheden er derimod stofmængde pr. tid. Ved lineær kinetik er den lig clearance gange plasmakoncentration."],
          illustration: { id: "renal-kidney", focus: ["renal-artery", "renal-vein"], caption: "Blodet passerer et organ, der kan fjerne stof. Clearance er ikke det samme som organets samlede blodflow." },
          sourceIds: [P.parameters.id, P.distribution.id],
        },
        {
          id: "pharm-clearance-volume", title: "Fordelingsvolumen er et forhold",
          body: ["Fordelingsvolumen, Vd, er mængden af lægemiddel i kroppen divideret med plasmakoncentrationen. Enheden er volumen, men størrelsen er ikke et anatomisk rum.", "Omfattende vævsbinding kan give et stort beregnet Vd, fordi meget stof findes uden for plasma. Det kan overstige kroppens faktiske væskevolumen."],
          illustration: { id: "body-cell", focus: ["membrane", "cytoplasm"], caption: "Fordeling til væv påvirker forholdet mellem kropsmængde og plasmakoncentration. Figuren måler ikke et fordelingsvolumen." },
          sourceIds: [P.parameters.id, P.distribution.id],
        },
        {
          id: "pharm-clearance-relation", title: "To størrelser bestemmer modellens halveringstid",
          body: ["I en enkel model med førsteordenselimination gælder t½ = 0,693 × Vd / clearance. Lavere clearance forlænger halveringstiden, hvis Vd er uændret.", "Et større Vd kan også forlænge halveringstiden, hvis clearance holdes fast. Det er en modelrelation, ikke en individuel dosisregel."],
          diagram: { mechanism: "clearance", kind: "sequence", title: "Én ændring i den lineære model", items: [{ label: "Clearance halveres", detail: "Langsommere fjernelse ved samme koncentration" }, { label: "Vd er uændret", detail: "Fordelingen holdes fast" }, { label: "t½ fordobles", detail: "Dobbelt tid til halvdelen er tilbage" }] },
          sourceIds: [P.parameters.id, P.halfLife.id],
        },
        {
          id: "pharm-clearance-liver", title: "Organfunktion kan påvirke flere led",
          body: ["Ved alvorlig sygdom kan perfusion, proteinbinding og vævsfordeling ændres samtidig med leverens eller nyrernes funktion.", "Et fald i plasmakoncentration kan skyldes fordeling eller elimination. Man kan derfor ikke altid læse én klinisk halveringstid direkte af to vilkårlige koncentrationsmålinger."],
          illustration: { id: "gi-liver", focus: ["liver"], caption: "Hepatisk omsætning afhænger af stof og patient. Flere organer og rum kan påvirke kurven." },
          sourceIds: [P.distribution.id, P.parameters.id],
        },
        {
          id: "pharm-clearance-limits", title: "Forgiftning kan bryde forudsætningerne",
          body: ["Ved mætning af eliminationsveje er en fast halveringstid ikke nødvendigvis dækkende. Langsom optagelse, aktive metabolitter og flere vævsrum kan også ændre forløbet.", "Brug formlen til at forklare en afgrænset sammenhæng. Konkrete dosisændringer og forgiftningsvurderinger kræver præparatspecifik viden og relevant klinisk rådgivning."],
          sourceIds: [P.halfLife.id, P.parameters.id, P.distribution.id],
        },
        {
          id: "pharm-clearance-check", title: "Hvad sker der, hvis clearance halveres?", body: [], sourceIds: [P.parameters.id],
          check: {
            id: "theory-pharm-clearance-halved", kind: "choice", prompt: "I den lineære model er Vd uændret, mens clearance halveres. Hvad sker der med halveringstiden?",
            options: [{ id: "doubles", text: "Den fordobles" }, { id: "halves", text: "Den halveres" }, { id: "unchanged", text: "Den er uændret" }], correct: "doubles",
            explanation: "Clearance står i nævneren: t½ = 0,693 × Vd / Cl. Halveres nævneren ved uændret Vd, fordobles resultatet.",
            concept: "Clearance og halveringstid", revisitStepId: "pharm-clearance-relation", sourceIds: [P.parameters.id],
          },
        },
      ],
      assessment: [
        {
          id: "theory-pharm-clearance-units", kind: "match", prompt: "Par hver størrelse med dens enhed i disse eksempler.",
          left: [{ id: "clearance", text: "Clearance" }, { id: "volume", text: "Fordelingsvolumen" }, { id: "rate", text: "Eliminationshastighed" }],
          right: [{ id: "mg-hour", text: "mg/time" }, { id: "litres", text: "liter" }, { id: "litres-hour", text: "liter/time" }],
          correct: { clearance: "litres-hour", volume: "litres", rate: "mg-hour" },
          explanation: "Clearance er volumen pr. tid; eliminationshastighed er stofmængde pr. tid. Vd er et beregnet volumen uden tidsled.",
          concept: "Enheder afspejler definitioner", revisitStepId: "pharm-clearance-definition", sourceIds: [P.parameters.id],
        },
        {
          id: "theory-pharm-vd-number", kind: "number", prompt: "Et rent modeleksempel rummer 120 mg stof i kroppen og en plasmakoncentration på 4 mg/l. Beregn Vd som mængde / koncentration.", answer: 30, tolerance: 0, unit: "l",
          explanation: "120 mg / 4 mg/l = 30 l. Tallet beskriver forholdet mellem mængde og plasmakoncentration, ikke et målt væskerum.",
          concept: "Beregnet fordelingsvolumen", revisitStepId: "pharm-clearance-volume", sourceIds: [P.parameters.id, P.distribution.id],
        },
        {
          id: "theory-pharm-vd-meaning", kind: "choice", prompt: "Et stof har et meget stort beregnet Vd. Hvilken forklaring kan passe?",
          options: [{ id: "tissue", text: "En stor del er fordelt eller bundet uden for plasma" }, { id: "blood", text: "Patientens blodvolumen er nødvendigvis lige så stort" }, { id: "removed", text: "Stoffet er nødvendigvis allerede udskilt" }], correct: "tissue",
          explanation: "Vd bliver stort, når kropsmængden er stor i forhold til plasmakoncentrationen. Det er hverken et blodvolumen eller dokumentation for udskillelse.",
          concept: "Vd er ikke anatomisk volumen", revisitStepId: "pharm-clearance-volume", sourceIds: [P.distribution.id, P.parameters.id],
        },
        {
          id: "theory-pharm-clearance-oral", kind: "oral", prompt: "En patients nyrefunktion forværres under behandling. Forklar, hvorfor det kan ændre lægemiddelforløbet, og hvorfor en halveringstidsformel ikke er tilstrækkelig til at vælge en ny dosis.",
          points: ["Betydningen afhænger af, om stoffet eller aktive metabolitter udskilles renalt.", "Nedsat clearance kan forlænge halveringstid og øge ophobning under modellens forudsætninger.", "Fordeling, øvrige sygdomsændringer og præparatspecifik information skal indgå; ændring kræver relevant ordination/instruks."],
          explanation: "En korrekt mekanismeforklaring er grundlaget for at opdage risiko, ikke en selvstændig ordination.",
          concept: "Fra parameter til patient med forbehold", revisitStepId: "pharm-clearance-limits", sourceIds: [P.distribution.id, P.parameters.id, P.administration.id],
        },
      ],
      sources: sources("parameters", "distribution", "halfLife", "administration"),
      review: { status: "independent-review-required", notes: ["Bevarer Paramediciner-niveauet for den eksisterende clearance-lektion. Gennemgå modelantagelser, enheder og forholdet mellem fordeling, elimination og klinisk virkning."] },
    },
    {
      id: "pharm-cardiac-targets", title: "Hjertemedicin: bremsen, knuden og kanalerne",
      objective: "Forbind metoprolol, atropin, adenosin og amiodaron med deres mål, og skeln mellem elektrisk respons og patientens perfusion.",
      minutes: 8, level: "Elev", legacyLessonIds: ["clinical-drug-receptors", "clinical-drug-safety"], prerequisites: ["pharm-receptors"],
      steps: [
        {
          id: "pharm-cardiac-normal", title: "Impulsen dannes, ledes og afsluttes",
          body: ["Sinusknudens celler kan selv danne impulser. AV-knuden forsinker normalt overledningen til ventriklerne, og ionstrømme ændrer spændingen over hjertemuskelcellernes membran.", "Lægemidler kan påvirke impulsdannelse, overledning og tiden, før cellerne igen kan aktiveres. Det er forskellige mål, selv om alle kan ændre rytmen."],
          illustration: { id: "heart-conduction", focus: ["sa", "av", "purkinje"], caption: "Ledningssystemet viser, hvor en virkning kan opstå; figuren viser ikke en behandlingsalgoritme." },
          sourceIds: [P.cardiacElectrical.id],
        },
        {
          id: "pharm-cardiac-atropine", title: "En antagonist kan øge frekvensen",
          body: ["Vagusnerven frigiver acetylkolin, som via muskarine receptorer dæmper sinusknuden og AV-overledningen. Atropin hæmmer denne receptorvirkning.", "Når en hæmmende påvirkning mindskes, kan frekvensen stige. Atropin er derfor en antagonist, selv om responsen kan være et hurtigere hjerte; det reparerer ikke beskadiget ledningsvæv."],
          diagram: { mechanism: "atropine", kind: "sequence", title: "Atropin mindsker den vagale bremse", items: [{ label: "Acetylkolin", detail: "Vagal hæmning via muskarine receptorer" }, { label: "Atropin", detail: "Modvirker receptorens aktivering" }, { label: "Mindre hæmning", detail: "Frekvens og overledning kan øges" }], caption: "Responsen afhænger af årsagen til den langsomme rytme." },
          sourceIds: [P.cardiacPhysiology.id, P.atropine.id],
        },
        {
          id: "pharm-cardiac-metoprolol", title: "Betablokade begrænser den sympatiske påvirkning",
          body: ["Metoprolol blokerer især β₁-receptorer. Hjertets respons på katekolaminer som adrenalin og noradrenalin dæmpes, så frekvens og kontraktionskraft kan aftage.", "En patient på betablokker kan derfor have en mindre udtalt pulsøgning ved fx væsketab. En normal puls udelukker ikke kredsløbspåvirkning."],
          diagram: { mechanism: "metoprolol", kind: "comparison", title: "Adrenerg stimulation og betablokade", items: [{ label: "β₁-stimulation", detail: "Øger frekvens og kontraktionskraft" }, { label: "Metoprolol", detail: "Dæmper stimulationen" }] },
          sourceIds: [P.metoprolol.id, P.cardiacPhysiology.id],
        },
        {
          id: "pharm-cardiac-adenosine", title: "Adenosin påvirker især AV-overledningen",
          body: ["Adenosin kan kortvarigt bremse overledningen i AV-knuden. Hvis en elektrisk kreds er afhængig af denne knude, kan afbrydelsen bryde kredsen.", "Det gør ikke adenosin til et middel mod enhver hurtig rytme. Koffein og theophyllin kan modvirke effekten; medicin- og eksponeringshistorien kan derfor forklare et uventet respons."],
          diagram: { kind: "sequence", title: "Et afgrænset elektrisk mål", items: [{ label: "Adenosin", detail: "Aktiverer adenosinreceptorer" }, { label: "AV-knuden", detail: "Overledningen bremses kortvarigt" }, { label: "Rytmens mekanisme", detail: "Afgør betydningen af denne påvirkning" }], caption: "Diagrammet vælger hverken lægemiddel, dosis eller patient." },
          sourceIds: [P.adenosine.id],
        },
        {
          id: "pharm-cardiac-amiodarone", title: "Amiodaron har flere mål",
          body: ["Amiodaron påvirker natrium-, kalium- og calciumkanaler samt adrenerg signalering. Det kan ændre overledning og refraktærtid: perioden, hvor vævet ikke kan aktiveres normalt igen.", "Virkningerne varierer med administrationsvej og behandlingstid. Den tidlige intravenøse virkning kan ikke beskrives som en ren forlængelse af ventriklernes repolarisering."],
          diagram: { kind: "comparison", title: "Flere samtidige påvirkninger", items: [{ label: "Natriumkanaler", detail: "Bidrager til ændret impulsledning" }, { label: "Kaliumkanaler", detail: "Bidrager til ændret repolarisering" }, { label: "Calciumkanaler", detail: "Kan påvirke knudevævets overledning" }, { label: "Adrenerg virkning", detail: "Modvirker sympatisk påvirkning" }], caption: "Forenklet oversigt; vægtningen er ikke ens ved akut og længerevarende behandling." },
          sourceIds: [P.amiodarone.id, P.cardiacElectrical.id],
        },
        {
          id: "pharm-cardiac-patient", title: "En ændret rytme skal vurderes i patienten",
          body: ["En mere regelmæssig rytme viser ikke alene, at vævene får nok blod. Minutvolumen afhænger både af frekvens og slagvolumen, og et EKG registrerer elektrisk aktivitet.", "Sammenhold rytmen med puls, blodtryk, kontakt og øvrige perfusionstegn. Hjertemedicin kan også give bradykardi eller hypotension; ændringer kræver genvurdering efter gældende instruks."],
          illustration: { id: "heart-internal", focus: ["lv", "aorta"], caption: "Elektrisk aktivering skal føre til effektiv uddrivning af blod for at understøtte kredsløbet." },
          sourceIds: [P.cardiacPhysiology.id, P.cardiacElectrical.id, P.amiodarone.id, P.administration.id],
        },
        {
          id: "pharm-cardiac-check", title: "Hvilket mål påvirkes?", body: [], sourceIds: [P.atropine.id, P.adenosine.id, P.amiodarone.id],
          check: {
            id: "theory-pharm-cardiac-target-match", kind: "match", prompt: "Par lægemidlet med den mest præcise beskrivelse her.",
            left: [{ id: "atropine", text: "Atropin" }, { id: "adenosine", text: "Adenosin" }, { id: "amiodarone", text: "Amiodaron" }],
            right: [{ id: "channels", text: "Flere ionkanaler og adrenerg signalering" }, { id: "muscarinic", text: "Blokerer muskarine receptorer" }, { id: "av", text: "Kortvarig bremsning i AV-knuden" }],
            correct: { atropine: "muscarinic", adenosine: "av", amiodarone: "channels" },
            explanation: "De tre lægemidler ændrer hjertets elektriske funktion via forskellige mål. En fælles virkning på pulsen gør dem ikke indbyrdes udskiftelige.",
            concept: "Hjertemedicinens forskellige mål", revisitStepId: "pharm-cardiac-amiodarone", sourceIds: [P.atropine.id, P.adenosine.id, P.amiodarone.id],
          },
        },
      ],
      assessment: [
        {
          id: "theory-pharm-cardiac-av-anatomy", kind: "anatomy", prompt: "Markér den knude, hvor adenosin især kan bremse overledningen kortvarigt.",
          illustration: "heart-conduction", regions: ["sa", "av", "his", "purkinje"], correct: "av",
          explanation: "AV-knuden ligger mellem atriernes og ventriklernes elektriske aktivering. Adenosins virkning her forklarer, hvorfor rytmens mekanisme er afgørende.",
          concept: "Lægemiddelmål i ledningssystemet", revisitStepId: "pharm-cardiac-adenosine", sourceIds: [P.adenosine.id, P.cardiacElectrical.id],
        },
        {
          id: "theory-pharm-cardiac-response", kind: "multi", prompt: "Rytmen ændres efter ordineret hjertemedicin. Hvilke to oplysninger er nødvendige for at forstå responsen?",
          options: [{ id: "perfusion", text: "Patientens puls, blodtryk og kontakt" }, { id: "other-drugs", text: "Andre lægemidler med mulig interaktion" }, { id: "rate-alone", text: "Kun om pulstallet er blevet lavere" }, { id: "same-group", text: "At alle rytmemidler rammer samme mål" }], correct: ["perfusion", "other-drugs"],
          explanation: "Responsen har både en elektrisk og en klinisk side. Samtidige stoffer kan påvirke effekten; et lavere pulstal dokumenterer ikke i sig selv bedre perfusion.",
          concept: "Effekt kræver patientvurdering og kontekst", revisitStepId: "pharm-cardiac-patient", sourceIds: [P.cardiacPhysiology.id, P.adenosine.id, P.administration.id],
        },
        {
          id: "theory-pharm-cardiac-adenosine-limit", kind: "choice", prompt: "En elev siger: »Når adenosin bremser AV-knuden, kan det normalisere enhver hurtig rytme.« Hvilken forklaring retter fejlen?",
          options: [{ id: "mechanism", text: "En rytmes vedligeholdelse behøver ikke afhænge af AV-knuden" }, { id: "strength", text: "Alle hurtige rytmer skyldes for stor kontraktionskraft" }, { id: "atropine", text: "Adenosin virker ved at blokere samme receptor som atropin" }], correct: "mechanism",
          explanation: "Påvirkning af ét ledningssted behandler ikke automatisk alle elektriske mekanismer. Adenosin og atropin virker desuden på forskellige receptorer.",
          concept: "Et afgrænset mål giver en afgrænset virkning", revisitStepId: "pharm-cardiac-adenosine", sourceIds: [P.adenosine.id, P.atropine.id],
        },
        {
          id: "theory-pharm-cardiac-atropine-oral", kind: "oral", prompt: "Forklar, hvordan atropin kan være en antagonist og samtidig øge hjertefrekvensen. Hvad kan du ikke konkludere ud fra en stigende puls?",
          points: ["Acetylkolin via muskarine receptorer bidrager til den vagale hæmning.", "Atropin modvirker denne hæmning, så frekvensen kan stige.", "Pulsstigning beviser hverken repareret ledningsvæv eller tilstrækkelig perfusion; patienten genvurderes."],
          explanation: "Agonist og antagonist beskriver handlingen ved receptoren. De betyder ikke generelt henholdsvis hurtigere og langsommere organfunktion.",
          concept: "At hæmme en bremse", revisitStepId: "pharm-cardiac-atropine", sourceIds: [P.atropine.id, P.cardiacPhysiology.id],
        },
      ],
      sources: sources("cardiacElectrical", "cardiacPhysiology", "atropine", "metoprolol", "adenosine", "amiodarone", "administration"),
      review: { status: "independent-review-required", notes: ["Nyt Elev-emne med lægemiddelmål, ikke rytmespecifikke behandlingsvalg. Kontrollér især amiodarons afhængighed af administrationsvej/tid og skellet mellem receptorvirkning, rytme og perfusion. Amerikanske produkttekster bruges til mekanismer, ikke dansk behandlingsret eller præparatvalg."] },
    },
    {
      id: "pharm-fibrin-balance", title: "Fibrin: dannelse, nedbrydning og tranexamsyre",
      objective: "Forklar fibrinolysen, tranexamsyrens afgrænsede mål og hvorfor en lægemiddelvirkning ikke erstatter vurdering af blodtab.",
      minutes: 7, level: "Elev", legacyLessonIds: ["clinical-drug-receptors", "clinical-drug-safety"], prerequisites: ["pharm-drug-groups", "pharm-drug-journey"],
      steps: [
        {
          id: "pharm-fibrin-build", title: "Fibrin forstærker trombocytproppen",
          body: ["Ved en karskade hæfter og aktiveres trombocytter, mens koagulationsreaktioner danner trombin. Trombin omdanner opløst fibrinogen til fibrin, som indgår i et stabiliserende net.", "Trombocytfunktion og fibrindannelse er forskellige dele af hæmostasen. Et lægemiddel, der påvirker den ene, erstatter ikke nødvendigvis den anden."],
          diagram: { kind: "sequence", title: "En del af koagulationen", items: [{ label: "Trombin", detail: "Enzym, der omdanner fibrinogen" }, { label: "Fibrin", detail: "Tråde danner et net" }, { label: "Stabilisering", detail: "Nettet understøtter proppen ved skaden" }], caption: "Trombocytaktivering og flere koagulationstrin er udeladt; processerne overlapper." },
          sourceIds: [P.haemostasis.id],
        },
        {
          id: "pharm-fibrin-breakdown", title: "Fibrinnettet skal også kunne fjernes",
          body: ["Kroppen regulerer nedbrydningen af fibrin. Plasminogen kan aktiveres til plasmin, som spalter fibrin; processen kaldes fibrinolyse.", "Dannelse og nedbrydning er derfor to forskellige mål for medicin. At hæmme fibrinolyse er ikke det samme som at aktivere alle koagulationsfaktorer."],
          diagram: { kind: "sequence", title: "Fibrinolyse", items: [{ label: "Plasminogen", detail: "Inaktivt forstadie" }, { label: "Plasmin", detail: "Aktivt enzym efter aktivering" }, { label: "Fibrin spaltes", detail: "Nettets struktur nedbrydes" }], caption: "Et principdiagram, ikke en måling af patientens koagulation." },
          sourceIds: [P.haemostasis.id, P.thrombolysis.id],
        },
        {
          id: "pharm-fibrin-tranexamic", title: "Tranexamsyre begrænser nedbrydningen",
          body: ["Tranexamsyre er et antifibrinolytikum. Det påvirker bindingssteder i plasminogen/plasmin, så bindingen til fibrin og nedbrydningen af nettet hæmmes.", "Virkningen er altså at beskytte fibrin mod nedbrydning. Den er forskellig fra trombolyse, som fremmer opløsning af fibrin, og fra trombocythæmning."],
          diagram: { mechanism: "tranexamic", kind: "comparison", title: "Modsatte mål i fibrinomsætningen", items: [{ label: "Antifibrinolyse", detail: "Begrænser nedbrydning af fibrin" }, { label: "Trombolyse", detail: "Fremmer nedbrydning af fibrin" }], caption: "Mål og indikation er forskellige; midlerne er ikke indbyrdes modgifte i enhver situation." },
          sourceIds: [P.tranexamic.id, P.thrombolysis.id],
        },
        {
          id: "pharm-fibrin-volume", title: "Fibrinstabilitet erstatter ikke mistet blod",
          body: ["Et middel, der begrænser fibrinnedbrydning, tilfører hverken erytrocytter eller et tilstrækkeligt cirkulerende volumen. Blødning kan fortsat true venøst tilbageløb og vævenes iltlevering.", "Hvis patienten bliver bleg, kold eller sløv efter en allerede ordineret indsats, skal blødning og perfusion vurderes igen. Givet medicin er ikke dokumentation for opnået blødningskontrol."],
          illustration: { id: "pharm-clot-sem", focus: ["red-cell", "fibrin"], caption: "Erytrocytter i et fibrinnet på et kateter. Mikroskopien viser ikke tranexamsyrens effekt." },
          sourceIds: [P.haemostasis.id, P.tranexamic.id, P.cardiacPhysiology.id, P.administration.id],
        },
        {
          id: "pharm-fibrin-kidney", title: "Udskillelsen er et andet led end virkningen",
          body: ["Tranexamsyre udskilles hovedsageligt uændret gennem nyrerne. Nedsat nyrefunktion kan derfor øge eksponeringen, selv om virkningsmålet ligger i fibrinolysen.", "Oplysninger om nyresygdom og allerede givet medicin er relevante ved faglig vurdering. Valg, dosis og indikation følger den konkrete ordination og instruks."],
          illustration: { id: "renal-nephron", focus: ["glomerulus"], caption: "Filtration er vigtig for udskillelsen. Billedet viser ikke patientens nyrefunktion." },
          sourceIds: [P.tranexamic.id, P.orders.id],
        },
        {
          id: "pharm-fibrin-check", title: "Hvilken del af balancen beskrives?", body: [], sourceIds: [P.haemostasis.id, P.tranexamic.id],
          check: {
            id: "theory-pharm-fibrin-match", kind: "match", prompt: "Par processen med dens betydning.",
            left: [{ id: "coagulation", text: "Koagulation" }, { id: "fibrinolysis", text: "Fibrinolyse" }, { id: "antifibrinolysis", text: "Antifibrinolyse" }],
            right: [{ id: "limit-breakdown", text: "Hæmning af fibrinnedbrydning" }, { id: "build", text: "Dannelse af fibrin i koaglet" }, { id: "breakdown", text: "Nedbrydning af fibrin" }],
            correct: { coagulation: "build", fibrinolysis: "breakdown", antifibrinolysis: "limit-breakdown" },
            explanation: "Det er nødvendigt at skelne mellem at danne nettet, nedbryde det og hæmme nedbrydningen. Tranexamsyre hører til det sidste princip.",
            concept: "Tre forskellige processer", revisitStepId: "pharm-fibrin-tranexamic", sourceIds: [P.haemostasis.id, P.tranexamic.id],
          },
        },
      ],
      assessment: [
        {
          id: "theory-pharm-fibrinolysis-order", kind: "order", prompt: "Sæt de viste led i fibrinolysen i rækkefølge.",
          options: [{ id: "split", text: "Fibrin spaltes" }, { id: "precursor", text: "Plasminogen findes som forstadie" }, { id: "active", text: "Aktivering danner plasmin" }], correct: ["precursor", "active", "split"],
          explanation: "Plasminogen er forstadiet; plasmin er enzymet, der spalter fibrin. Trombin hører til dannelsen af fibrin, ikke dette nedbrydningsforløb.",
          concept: "Fra forstadie til fibrinnedbrydning", revisitStepId: "pharm-fibrin-breakdown", sourceIds: [P.haemostasis.id],
        },
        {
          id: "theory-pharm-fibrin-ongoing-loss", kind: "choice", prompt: "En blødende patient bliver kold og sløv, selv om ordineret tranexamsyre er givet. Hvilken vurdering følger af mekanismen?",
          options: [{ id: "reassess", text: "Fortsat blodtab og utilstrækkelig perfusion skal vurderes" }, { id: "wait", text: "Lægemidlet erstatter den tabte iltbærende kapacitet" }, { id: "stopped", text: "Hæmmet fibrinolyse viser, at selve karskaden er lukket" }], correct: "reassess",
          explanation: "Antifibrinolyse garanterer ikke hæmostase og erstatter ikke mistede erytrocytter eller volumen. Patientens udvikling vejer tungere end registreringen af, at medicinen er givet.",
          concept: "En given behandling beviser ikke stabilisering", revisitStepId: "pharm-fibrin-volume", sourceIds: [P.tranexamic.id, P.haemostasis.id, P.cardiacPhysiology.id],
        },
        {
          id: "theory-pharm-fibrin-mechanism-multi", kind: "multi", prompt: "Hvilke to udsagn forbinder tranexamsyrens virkning og udskillelse korrekt?",
          options: [{ id: "preserve", text: "Det begrænser plasminmedieret fibrinnedbrydning" }, { id: "renal", text: "Nedsat nyrefunktion kan øge eksponeringen" }, { id: "platelet", text: "Det virker primært ved at hæmme trombocytaktivering" }, { id: "lyse", text: "Det fremmer opløsning af fibrinnettet" }], correct: ["preserve", "renal"],
          explanation: "Virkningen ved fibrin og udskillelsen gennem nyrerne er to adskilte dele af lægemidlets forløb. Trombocythæmning og trombolyse har andre mål.",
          concept: "Farmakodynamik og kinetik i samme præparat", revisitStepId: "pharm-fibrin-kidney", sourceIds: [P.tranexamic.id, P.platelets.id, P.thrombolysis.id],
        },
        {
          id: "theory-pharm-fibrin-oral", kind: "oral", prompt: "Forklar en medstuderende forskellen mellem trombocytproppen, fibrinnettet og fibrinolyse. Hvor i forklaringen hører tranexamsyre til?",
          points: ["Trombocytter hæfter og aktiveres ved skaden; koagulation danner stabiliserende fibrin.", "Plasmin nedbryder fibrin efter aktivering fra plasminogen.", "Tranexamsyre hæmmer fibrinnedbrydningen; det er hverken erstatning for blod eller en garanti for blødningskontrol."],
          explanation: "Mekanismen forklarer lægemiddelgruppen. Den angiver ikke i sig selv, om den konkrete patient skal behandles med præparatet.",
          concept: "Fibrinbalancen forklaret uden behandlingsalgoritme", revisitStepId: "pharm-fibrin-tranexamic", sourceIds: [P.haemostasis.id, P.tranexamic.id],
        },
      ],
      sources: sources("haemostasis", "tranexamic", "thrombolysis", "platelets", "cardiacPhysiology", "administration", "orders"),
      review: { status: "independent-review-required", notes: ["Nyt Elev-emne: hæmostase, antifibrinolyse og renal elimination. Ingen tidsvinduer, traumekriterier, fødselsprotokol, antidotvalg eller doser. Faglig gennemgang skal kontrollere plasminogen/plasmin-formuleringen og at mekanismens grænser er tydelige."] },
    },
    {
      id: "pharm-pain-sedation", title: "Smerte, sedation og dissociation",
      objective: "Skeln mellem smertelindring og ændret vågenhed, og forklar forskellige centrale lægemiddelmål og behovet for observation.",
      minutes: 7, level: "Elev", legacyLessonIds: ["clinical-drug-receptors", "clinical-drug-safety"], prerequisites: ["pharm-receptors", "pharm-drug-groups"],
      steps: [
        {
          id: "pharm-pain-signals", title: "Smertesignalet og oplevelsen er forskellige",
          body: ["Nociceptorer registrerer påvirkninger, som kan skade væv, og sender signaler gennem nervesystemet. Denne signalbehandling kaldes nociception.", "Smerte er patientens oplevelse og påvirkes også af blandt andet erfaring og situation. Manglende tale eller bevægelse beviser derfor ikke, at patienten er smertefri."],
          illustration: { id: "skin-servier", focus: ["nerve-endings"], caption: "Frie nerveender er én indgang til nociceptive signaler; hudbilledet viser ikke den samlede smerteoplevelse." },
          sourceIds: [P.sensation.id, P.painDefinition.id],
        },
        {
          id: "pharm-pain-different-goals", title: "Smertelindring er ikke det samme som søvnighed",
          body: ["Analgesi betyder smertelindring. Sedation mindsker vågenhed og respons; de to virkninger kan forekomme sammen, men den ene beviser ikke den anden.", "Spørg til smerte, når patienten kan svare, og vurder kontakt og respiration særskilt. En stille patient kan have behov for yderligere vurdering af både smerte og vitale funktioner."],
          diagram: { kind: "comparison", title: "To forskellige observationsmål", items: [{ label: "Analgesi", detail: "Hvordan opleves smerten?" }, { label: "Sedation", detail: "Hvordan reagerer patienten på kontakt?" }], caption: "Smerte kan også forekomme hos en patient, der ikke kan beskrive den." },
          sourceIds: [P.painDefinition.id, P.fentanyl.id, P.sedatives.id],
        },
        {
          id: "pharm-pain-opioid-gaba", title: "Opioid- og GABA-mål giver forskellige virkninger",
          body: ["Opioider som fentanyl påvirker opioidreceptorer og kan give analgesi, sedation og respirationshæmning. Benzodiazepiner som midazolam forstærker derimod den hæmmende GABA-signalering.", "De forskellige receptormål hindrer ikke, at virkningerne på vågenhed og respiration kan forstærke hinanden. Kombinationer kræver derfor fortsat tæt observation."],
          diagram: { mechanism: "cns-targets", kind: "comparison", title: "Forskellige mål, fælles risiko", items: [{ label: "Opioidreceptorer", detail: "Analgesi kan ledsages af respirationshæmning" }, { label: "GABA-signalering", detail: "Øget hæmning kan dæmpe kontakt og respiration" }], caption: "En kombination kan påvirke respirationen mere end forventet ud fra ét middel alene." },
          sourceIds: [P.fentanyl.id, P.midazolam.id, P.sedatives.id],
        },
        {
          id: "pharm-pain-ketamine", title: "Ketamin og NMDA-receptorer",
          body: ["Glutamat er et excitatorisk signalstof. Ketamin hæmmer NMDA-receptorer for glutamat og kan give analgesi og dissociation: en ændret sammenhæng mellem sanseindtryk og bevidst oplevelse.", "Virkningen adskiller sig fra opioidagonisme og GABA-forstærkning. Øjen- og ekstremitetsbevægelser kan forekomme og afgør ikke alene, om patienten er smertelindret eller kontaktbar."],
          illustration: { id: "neuro-neuron", focus: ["dendrites", "terminals"], caption: "NMDA-receptorerne er ikke vist i figuren." },
          sourceIds: [P.ketamine.id, P.painDefinition.id],
        },
        {
          id: "pharm-pain-observe", title: "Bevarede reflekser er ingen sikkerhedsgaranti",
          body: ["Ketamin kan bevare svælg- og larynxreflekser, men det gør ikke luftvej og ventilation risikofri. Respirationsdepression og laryngospasme kan forekomme.", "Følg luftpassage, åndedragenes effektivitet, kontakt og kredsløb. Samtidige opioider, benzodiazepiner eller andre CNS-depressiva kan øge påvirkningen; et enkelt normalt monitortal erstatter ikke genundersøgelse."],
          diagram: { kind: "comparison", title: "Vurder funktionerne hver for sig", items: [{ label: "Luftvej", detail: "Er der fri luftpassage?" }, { label: "Ventilation", detail: "Er åndedragene effektive?" }, { label: "Kontakt og kredsløb", detail: "Hvordan ændres patientens respons?" }], caption: "Observation og eventuelle indgreb følger den konkrete ordination, instruks og kompetence." },
          sourceIds: [P.ketamine.id, P.sedatives.id, P.administration.id],
        },
        {
          id: "pharm-pain-check", title: "Par lægemidlet med det centrale mål", body: [], sourceIds: [P.fentanyl.id, P.midazolam.id, P.ketamine.id],
          check: {
            id: "theory-pharm-pain-target-match", kind: "match", prompt: "Hvilken mekanisme passer bedst til hvert lægemiddel?",
            left: [{ id: "fentanyl", text: "Fentanyl" }, { id: "midazolam", text: "Midazolam" }, { id: "ketamine", text: "Ketamin" }],
            right: [{ id: "nmda", text: "Hæmmer NMDA-receptorfunktion" }, { id: "opioid", text: "Aktiverer opioidreceptorer" }, { id: "gaba", text: "Forstærker GABA-medieret hæmning" }],
            correct: { fentanyl: "opioid", midazolam: "gaba", ketamine: "nmda" },
            explanation: "Målene er forskellige, men patienten kan påvirkes på flere funktioner samtidig. Et mekanismenavn fortæller derfor ikke alene, om observationerne er sikre.",
            concept: "Tre centrale lægemiddelmål", revisitStepId: "pharm-pain-ketamine", sourceIds: [P.fentanyl.id, P.midazolam.id, P.ketamine.id],
          },
        },
      ],
      assessment: [
        {
          id: "theory-pharm-pain-quiet", kind: "choice", prompt: "Efter sederende medicin ligger en patient stille og svarer mindre. Hvad kan du konkludere om smerten?",
          options: [{ id: "separate", text: "Smertelindring skal vurderes særskilt; stilhed er ikke tilstrækkeligt bevis" }, { id: "none", text: "Mindre bevægelse viser, at smerten er væk" }, { id: "memory", text: "Manglende senere erindring ville bevise, at der ikke var smerte" }], correct: "separate",
          explanation: "Smerteoplevelse, respons på kontakt og hukommelse er forskellige fænomener. Sedation kan gøre smertevurderingen vanskeligere uden at dokumentere tilstrækkelig analgesi.",
          concept: "Sedation må ikke bruges som smertefacit", revisitStepId: "pharm-pain-different-goals", sourceIds: [P.painDefinition.id, P.midazolam.id],
        },
        {
          id: "theory-pharm-pain-observation-classify", kind: "classify", prompt: "Hvilken funktion belyser hver observation mest direkte?",
          categories: [{ id: "pain", text: "Smerteoplevelse" }, { id: "contact", text: "Kontakt" }, { id: "breathing", text: "Ventilation" }],
          items: [{ id: "report", text: "Patienten fortæller, at smerten er lindret" }, { id: "voice", text: "Patienten reagerer kun ved gentagen tiltale" }, { id: "shallow", text: "Åndedragene bliver langsomme og overfladiske" }],
          correct: { report: "pain", voice: "contact", shallow: "breathing" },
          explanation: "Observationerne supplerer hinanden. Mindre smerte udelukker ikke respirationshæmning, og ændret kontakt kan ikke alene fortælle, om smerten er lindret.",
          concept: "Særskilte mål for effekt og risiko", revisitStepId: "pharm-pain-observe", sourceIds: [P.painDefinition.id, P.fentanyl.id, P.sedatives.id],
        },
        {
          id: "theory-pharm-pain-combination", kind: "multi", prompt: "Hvilke to udsagn om centrale lægemidler er korrekte?",
          options: [{ id: "additive", text: "Forskellige receptormål kan stadig give forstærket respirationspåvirkning" }, { id: "ketamine-risk", text: "Ketamin ophæver ikke behovet for at vurdere luftvej og ventilation" }, { id: "cancel", text: "Et NMDA-mål neutraliserer automatisk opioidets respirationshæmning" }, { id: "quiet-safe", text: "En helt stille patient kan observeres alene med smerteskalaen" }], correct: ["additive", "ketamine-risk"],
          explanation: "Virkningsmekanismer kan påvirke de samme vitale funktioner fra forskellige udgangspunkter. Ketamin er ikke en opioidmodgift, og smerte er kun ét observationsmål.",
          concept: "Interaktion uden fælles receptor", revisitStepId: "pharm-pain-observe", sourceIds: [P.ketamine.id, P.sedatives.id, P.fentanyl.id],
        },
        {
          id: "theory-pharm-pain-oral", kind: "oral", prompt: "En medstuderende siger: »Ketamin bevarer luftvejsreflekserne, så respirationen behøver ikke vurderes.« Forklar fejlen uden at foreslå en dosis eller et indgreb.",
          points: ["Bevarede reflekser er ikke det samme som garanteret fri luftvej og effektiv ventilation.", "Respiratoriske komplikationer kan forekomme, og samtidig medicin kan forstærke påvirkningen.", "Følg luftpassage, åndedrag, kontakt og kredsløb; smertelindring vurderes også særskilt."],
          explanation: "Et typisk farmakologisk træk er ikke en garanti for den enkelte patient. Observation skal følge funktion og udvikling.",
          concept: "Fra typisk lægemiddelvirkning til konkret observation", revisitStepId: "pharm-pain-observe", sourceIds: [P.ketamine.id, P.sedatives.id, P.administration.id],
        },
      ],
      sources: sources("sensation", "painDefinition", "fentanyl", "midazolam", "sedatives", "ketamine", "administration"),
      review: { status: "independent-review-required", notes: ["Nyt Elev-emne om nociception, analgesi, sedation og dissociation. Ingen sedationsprocedure, dosis eller kompetencetildeling. Kontrollér især at patientens egen smerteoplevelse respekteres, og at bevarede reflekser ikke fremstilles som beskyttelse mod alle luftvejskomplikationer."] },
    },
    ...painTopics,
    ...neuroTopics,
    ...pharmacologyBreadthTopics.flatMap(topic => topic.id === "pharm-airway-inflammation" ? [topic, ...airwayTopics] : [topic]),
    ...clinicalPharmacologyTopics.flatMap(topic => {
      if (topic.id === "pharm-antithrombotics") return [topic, ...vascularTopics];
      if (topic.id === "pharm-diabetes-medicines") return [topic, ...metabolicTopics];
      return [topic];
    }),
    infusionTopic,
  ],
};
