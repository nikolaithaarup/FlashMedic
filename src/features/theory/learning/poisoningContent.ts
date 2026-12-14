import type { LearningSubject, Source } from "./types";

const checked = "2026-12-14";
const source = (id: string, title: string, url: string, scope: Source["scope"] = "clinical"): Source => ({ id, title, url, scope, checked });
const lh = "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/";
const T = {
  assessment: source("tox-lh-assessment", "Lægehåndbogen · Akut lægemiddelforgiftning", lh + "akut-og-foerstehjaelp/symptomer-og-tegn/akutte-tilstande/akut-laegemiddelforgiftning/"),
  abcde: source("tox-rcuk-abcde", "Resuscitation Council UK · ABCDE", "https://www.resus.org.uk/library/abcde-approach"),
  special: source("tox-erc-special", "ERC/RCUK · Særlige omstændigheder, forgiftninger, 2025", "https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/special-circumstances-guidelines"),
  firstAid: source("tox-erc-first-aid", "ERC/RCUK · Førstehjælp ved opioidforgiftning, 2025", "https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/first-aid-guidelines"),
  who: source("tox-who-opioid", "WHO · Opioid overdose", "https://www.who.int/news-room/fact-sheets/detail/opioid-overdose"),
  opioid: source("tox-ema-naloxone", "EMA · Nyxoid, produktinformation: effekt, tilbagefald og begrænsninger", "https://www.ema.europa.eu/en/documents/product-information/nyxoid-epar-product-information_en.pdf"),
  ventilation: source("tox-os-ventilation", "OpenStax · Ventilation og dødt rum, 22.3", "https://openstax.org/books/anatomy-and-physiology-2e/pages/22-3-the-process-of-breathing", "physiology"),
  co: source("tox-lh-co", "Lægehåndbogen · Kulilteforgiftning", lh + "akut-og-foerstehjaelp/tilstande-og-sygdomme/forgiftninger/kulilteforgiftning/"),
  coMeasurement: source("tox-cdc-co", "CDC · Clinical Guidance for Carbon Monoxide Poisoning", "https://www.cdc.gov/carbon-monoxide/hcp/clinical-guidance/"),
  antimuscarinic: source("tox-rch-antimuscarinic", "Royal Children's Hospital · Anticholinergic syndrome", "https://www.rch.org.au/clinicalguide/guideline_index/Anticholinergic_syndrome/"),
  cholinergic: source("tox-cdc-cholinergic", "CDC · Toxicological Principles, 2026: kolinerge og antikolinerge mønstre", "https://www.cdc.gov/environmental-health-studies/media/pdfs/2026/06/Module-2-Toxicological-Principles-2026-508.pdf"),
  cholinergicMechanism: source("tox-atsdr-muscarinic", "ATSDR · Kolinerge effekter på muskarine receptorer", "https://archive.cdc.gov/www_atsdr_cdc_gov/csem/cholinesterase-inhibitors/muscarinic.html", "physiology"),
  serotonin: source("tox-rch-serotonin", "Royal Children's Hospital · Serotonin toxicity", "https://www.rch.org.au/clinicalguide/guideline_index/Serotonin_toxicity/"),
  stimulant: source("tox-sst-substances", "Sundhedsstyrelsen · Vejledning om akutte rusmiddelforgiftninger, toksidromer", "https://www.retsinformation.dk/eli/mt/2012/77", "national"),
  paracetamol: source("tox-lh-paracetamol", "Lægehåndbogen · Paracetamolforgiftning", lh + "akut-og-foerstehjaelp/tilstande-og-sygdomme/forgiftninger/paracetamolforgiftning/"),
  paracetamolInfo: source("tox-medline-paracetamol", "MedlinePlus · Acetaminophen overdose", "https://medlineplus.gov/ency/article/002598.htm"),
  advice: source("tox-regionh-giftlinjen", "Region Hovedstaden · Giftlinjen, landsdækkende rådgivning", "https://www.regionh.dk/sundhed/akut/skade/sider/giftlinjen.aspx", "national"),
  combination: source("tox-fda-combination", "FDA · Risiko ved benzodiazepiner sammen med opioider og andre CNS-depressiva", "https://www.fda.gov/drugs/drug-safety-and-availability/fda-requiring-boxed-warning-updated-improve-safe-use-benzodiazepine-drug-class"),
};
const sources = (...keys: (keyof typeof T)[]) => keys.map(key => T[key]);

export const poisoningSubject: LearningSubject = {
  id: "poisoning", title: "Forgiftninger",
  description: "Forbind eksponering med vitale funktioner, og genkend de fund, der ikke må berolige dig for tidligt.",
  area: "Sygdomme og patientgrupper", illustration: "resp-alveolar-wall",
  curriculum: { subject: "Farmakologi 3–4", pages: [37, 40], note: "Elevgrundlag med særskilt Behandler-fordybelse om antidot og blandingsforgiftning. Ingen toksiske dosisgrænser, antidotdoser eller lokale observations-/visitationsregler." },
  topics: [
    {
      id: "tox-systematic-assessment", title: "Patient først, eksponering præcist",
      objective: "Prioritér truede funktioner og indhent en brugbar eksponeringshistorie uden falsk præcision.",
      minutes: 7, level: "Elev", legacyLessonIds: ["clinical-poisoning"],
      steps: [
        {
          id: "tox-assessment-exposure", title: "Eksponering er mere end tabletter",
          body: ["Stoffer kan optages gennem tarm, luftveje, hud eller injektion. Mængde, koncentration, varighed og indtagsvej påvirker risikoen.", "Lokal skade og systemisk påvirkning er forskellige. Et stof kan skade slimhinden ved kontakten og samtidig blive optaget; et lille synligt fund fortæller ikke nødvendigvis hele historien."],
          illustration: { id: "resp-alveolar-wall", focus: ["alveolus", "capillary"], caption: "Indåndede stoffer kan passere fra alveoleluft til blod. Billedet viser normal anatomi." },
          sourceIds: [T.assessment.id, T.co.id],
        },
        {
          id: "tox-assessment-safety", title: "Er stedet stadig farligt?",
          body: ["Gas, røg, spild eller forurenet tøj kan fortsat udsætte både patient og hjælpere. Stop op ved mistanke om en farlig atmosfære eller kemisk forurening.", "Sikker adgang, værnemidler og eventuel dekontaminering kræver relevant beredskab og procedure. En bevidstløs patient i et lukket rum er ikke bevis på, at luften er sikker."],
          illustration: { id: "skin-epidermis", focus: ["epidermis"], caption: "Hudens barriere er ikke universel beskyttelse mod kemikalier. Figuren viser ingen konkret eksponering." },
          sourceIds: [T.special.id, T.co.id],
        },
        {
          id: "tox-assessment-abcde", title: "Et stofnavn erstatter ikke ABCDE",
          body: ["Vurdér luftvej, ventilation, kredsløb, bevidsthed og temperatur systematisk. Reagér på truede funktioner, mens oplysninger indsamles parallelt.", "En sløv patient med langsom, overfladisk respiration kræver hurtig vurdering af luftvej og ventilation. Små pupiller kan støtte opioidmistanke, men pupilstørrelse alene stiller ikke diagnosen."],
          illustration: { id: "resp-airways", focus: ["tongue", "pharynx"], caption: "Nedsat bevidsthed kan også true den øvre luftvej. Respirationsproblemet er ikke altid kun centralt." },
          sourceIds: [T.abcde.id, T.assessment.id, T.who.id],
        },
        {
          id: "tox-assessment-history", title: "Skeln mellem viden og skøn",
          body: ["Afklar præparat eller stof, styrke, mulig mængde, tidspunkt og indtagsvej. Spørg til gentagne indtag, andre lægemidler og alkohol.", "Angiv, hvor oplysningerne kommer fra: set indtag, patientens udsagn eller et skøn ud fra emballage. Tom emballage er et spor, ikke et sikkert mål for indtaget."],
          sourceIds: [T.assessment.id, T.paracetamol.id],
        },
        {
          id: "tox-assessment-advice", title: "Videregiv den kliniske udvikling",
          body: ["Beskriv ændringer i kontakt, respiration, kredsløb og temperatur sammen med eksponeringen. Emballage og præparatoplysninger kan støtte den toksikologiske vurdering, hvis de kan håndteres sikkert.", "Giftlinjen kan rådgive om forgiftninger. Faglig kontakt, behandling og transport følger lokale procedurer; en ufuldstændig historie må ikke forsinke indsats mod kritiske fund."],
          sourceIds: [T.assessment.id, T.special.id, T.advice.id],
        },
        {
          id: "tox-assessment-check", title: "Hvad ved du faktisk?", body: [], sourceIds: [T.assessment.id],
          check: {
            id: "theory-tox-history-classify", kind: "classify", prompt: "Placér hver oplysning efter, hvordan den er fremkommet.",
            items: [{ id: "seen", text: "En pårørende så patienten synke tabletterne" }, { id: "said", text: "Patienten fortæller, at indtaget skete klokken 14" }, { id: "box", text: "Der mangler tabletter i en pakke" }],
            categories: [{ id: "reported", text: "Patientens oplysning" }, { id: "estimated", text: "Indirekte spor" }, { id: "witnessed", text: "Vidneoplysning" }],
            correct: { seen: "witnessed", said: "reported", box: "estimated" },
            explanation: "Alle tre kan være nyttige. Oplysningens kilde skal følge med, så usikkerhed ikke bliver til et sikkert indtagstal i overleveringen.",
            concept: "Eksponeringshistoriens sikkerhed", revisitStepId: "tox-assessment-history", sourceIds: [T.assessment.id],
          },
        },
      ],
      assessment: [
        {
          id: "theory-tox-priority", kind: "choice", prompt: "En meget sløv patient trækker vejret langsomt og overfladisk. En ven leder efter pakningen. Hvad prioriteres nu?",
          options: [{ id: "vital", text: "Vurdér og understøt truet luftvej og ventilation efter kompetence" }, { id: "package", text: "Afvent pakningen før vurdering af respirationen" }, { id: "interview", text: "Færdiggør hele medicininterviewet først" }], correct: "vital",
          explanation: "Vitale funktioner har første prioritet. En kollega kan indsamle oplysninger samtidig; sikker identifikation af stoffet er ikke en forudsætning for at erkende respirationssvigt.",
          concept: "Patientens funktioner før stofnavnet", revisitStepId: "tox-assessment-abcde", sourceIds: [T.abcde.id, T.assessment.id],
        },
        {
          id: "theory-tox-exposure-multi", kind: "multi", prompt: "Hvilke to oplysninger bør indgå ud over stofnavn og mulig mængde?",
          options: [{ id: "time-route", text: "Tidspunkter og indtagsvej" }, { id: "other", text: "Andre stoffer og hvor sikre oplysningerne er" }, { id: "brand-proof", text: "At pakningens farve beviser indholdet" }, { id: "no-symptoms", text: "At fravær af symptomer udelukker forgiftning" }], correct: ["time-route", "other"],
          explanation: "Tidsforløb, vej, blandinger og usikkerhed ændrer vurderingen. Hverken pakningsfarve eller tidlig symptomfrihed giver den sikkerhed.",
          concept: "En brugbar eksponeringshistorie", revisitStepId: "tox-assessment-history", sourceIds: [T.assessment.id, T.paracetamol.id],
        },
        {
          id: "theory-tox-pupils", kind: "choice", prompt: "En patient har små pupiller og påvirket bevidsthed. Hvad kan du slutte?",
          options: [{ id: "clue", text: "Opioidpåvirkning er en mulighed; vitale funktioner og andre årsager skal vurderes" }, { id: "certain", text: "Opioidforgiftning er bevist uden flere oplysninger" }, { id: "safe", text: "Små pupiller betyder, at ventilationen er sikker" }], correct: "clue",
          explanation: "Pupiller er ét fund. Respiration, bevidsthed, eksponering og differentialdiagnoser indgår i helheden; en pupilstørrelse må ikke blive en sikkerhedstest.",
          concept: "Fund er spor, ikke alene diagnoser", revisitStepId: "tox-assessment-abcde", sourceIds: [T.assessment.id, T.who.id],
        },
        {
          id: "theory-tox-assessment-oral", kind: "oral", prompt: "Overlever en mulig forgiftning, hvor indtaget er usikkert. Hvilke oplysninger skal modtageren have for at kunne fortsætte vurderingen?",
          points: ["Aktuelle ABCDE-fund, ændringer over tid og udførte indsatser med respons.", "Muligt stof, formulering, mængde, tidspunkter og indtagsvej samt eventuelle blandinger.", "Oplysningernes kilder, usikkerheder og eventuel fortsat eksponering."],
          explanation: "En nyttig overlevering gør både patientens tilstand og historiens begrænsninger tydelige.",
          concept: "Klinik og eksponering i samme overlevering", revisitStepId: "tox-assessment-advice", sourceIds: [T.assessment.id, T.special.id],
        },
      ],
      sources: sources("assessment", "abcde", "special", "co", "who", "paracetamol", "advice"),
      review: { status: "independent-review-required", notes: ["Kontrollér klinisk prioritering, sikker adgang og håndtering af usikre oplysninger. Lokale værnemidler, dekontaminering og kontaktveje er ikke specificeret."] },
    },
    {
      id: "tox-opioid-breathing", title: "Opioider: når ventilationen svigter",
      objective: "Forklar, hvordan central respirationshæmning påvirker luftskifte, og hvorfor en normal SpO₂ ikke altid beroliger.",
      minutes: 7, level: "Elev", legacyLessonIds: ["clinical-poisoning"], prerequisites: ["tox-systematic-assessment"],
      steps: [
        {
          id: "tox-opioid-control", title: "Respirationen reguleres løbende",
          body: ["Hjernestammen tilpasser respirationen til kroppens behov, blandt andet ud fra CO₂ og pH. Opioider kan hæmme denne regulering.", "Respirationsfrekvens og åndedragenes dybde kan falde. Luftvejen kan samtidig blive mindre sikker, når bevidstheden og muskeltonus reduceres."],
          illustration: { id: "neuro-brain-sagittal", focus: ["brainstem"], caption: "Hjernestammen rummer respirationskredsløb. Et anatomisk sted erstatter ikke vurderingen af faktisk ventilation." },
          sourceIds: [T.who.id, T.ventilation.id, T.abcde.id],
        },
        {
          id: "tox-opioid-alveoli", title: "Lavere ventilation ophober CO₂",
          body: ["Når mindre frisk luft når alveolerne, kan kroppen ikke udskille den dannede CO₂ tilstrækkeligt. Samtidig kan iltoptagelsen svigte.", "En frekvens alene beskriver ikke luftskiftet. Små, overfladiske åndedrag kan give utilstrækkelig alveolær ventilation, selv om brystkassen bevæger sig."],
          illustration: { id: "resp-alveoli", focus: ["bronchiole", "alveoli"], caption: "En del af hvert åndedrag bliver i de ledende luftveje og deltager ikke i gasudvekslingen." },
          sourceIds: [T.ventilation.id, T.abcde.id],
        },
        {
          id: "tox-opioid-model", title: "Frekvens og dybde virker sammen",
          body: ["Modellen viser luftvolumen, ikke en konkret patient eller behovet for behandling."],
          model: { kind: "ventilation", task: "Sæt frekvens til 6/min, tidalvolumen til 200 ml og dødt rum til 150 ml. Se, hvor lidt der når alveolerne." },
          sourceIds: [T.ventilation.id],
        },
        {
          id: "tox-opioid-saturation", title: "Iltmætning måler ikke CO₂",
          body: ["SpO₂ beskriver et estimat af hæmoglobinets iltmætning. Den måler ikke, hvor meget CO₂ patienten udskiller.", "Under ilttilførsel kan SpO₂ være høj, selv om ventilationen er utilstrækkelig. Vurdér åndedrag, luftpassage, kontakt og eventuel kapnografi sammen med saturationens udvikling."],
          illustration: { id: "resp-alveolar-wall", focus: ["erythrocyte", "alveolus"], caption: "Iltbundet hæmoglobin og alveolært luftskifte er beslægtede, men forskellige størrelser." },
          sourceIds: [T.abcde.id, T.ventilation.id],
        },
        {
          id: "tox-opioid-support", title: "Antidot erstatter ikke respirationsstøtte",
          body: ["Naloxon modvirker opioidvirkning ved receptorerne. Luftvej og ventilation skal vurderes og understøttes, mens relevant hjælp og behandling iværksættes.", "Ved manglende normal vejrtrækning skal hjertestop vurderes efter gældende algoritme. Et muligt opioidindtag må ikke forsinke genoplivning eller nødvendige tiltag mod respirationssvigt."],
          sourceIds: [T.who.id, T.firstAid.id, T.opioid.id],
        },
        {
          id: "tox-opioid-check", title: "Læs patienten sammen med målingen", body: [], sourceIds: [T.abcde.id, T.who.id],
          check: {
            id: "theory-tox-normal-spo2", kind: "choice", prompt: "En svært vækkelig patient på ilt har RF 6/min, overfladiske åndedrag og SpO₂ 98 %. Hvad er den vigtigste fortolkning?",
            options: [{ id: "ventilation", text: "Ventilationen kan være alvorligt utilstrækkelig trods SpO₂" }, { id: "safe", text: "SpO₂ beviser normal ventilation" }, { id: "wait", text: "Der er kun behov for indsats, hvis SpO₂ senere falder" }], correct: "ventilation",
            explanation: "Saturation er ikke en måling af CO₂-udskillelse. Langsom, overfladisk respiration og svært nedsat kontakt er alvorlige fund, også ved høj SpO₂ under ilt.",
            concept: "Oxygenering er ikke ventilation", revisitStepId: "tox-opioid-saturation", sourceIds: [T.abcde.id, T.who.id],
          },
        },
      ],
      assessment: [
        {
          id: "theory-tox-brainstem", kind: "anatomy", prompt: "Find hjernestammen, hvor flere kredsløb for respirationsregulering ligger.", illustration: "neuro-brain-sagittal", regions: ["brainstem", "cerebellum", "corpus-callosum"], correct: "brainstem",
          explanation: "Hjernestammen omfatter blandt andet pons og medulla oblongata. Den afmærkede storstruktur viser ikke hver enkelt respirationskerne.",
          concept: "Central respirationsregulering", revisitStepId: "tox-opioid-control", sourceIds: [T.ventilation.id],
        },
        {
          id: "theory-tox-ventilation-number", kind: "number", prompt: "Undervisningsmodel: RF 6/min, tidalvolumen 200 ml og dødt rum 150 ml. Brug RF × (tidalvolumen − dødt rum). Hvor stor er den alveolære ventilation i liter/min?", answer: 0.3, tolerance: 0, unit: "l/min",
          explanation: "6 × (200 − 150) = 300 ml/min = 0,3 l/min. 1,2 l/min er total minutventilation; en del af den bidrager ikke til gasudveksling.",
          concept: "Effektiv ventilation i et afgrænset eksempel", revisitStepId: "tox-opioid-model", sourceIds: [T.ventilation.id],
        },
        {
          id: "theory-tox-opioid-clues", kind: "multi", prompt: "Hvilke to fund støtter især mistanke om alvorlig opioidpåvirkning i en relevant eksponeringshistorie?",
          options: [{ id: "slow", text: "Langsom, overfladisk respiration" }, { id: "contact", text: "Svært nedsat bevidsthed" }, { id: "normal-monitor", text: "En normal saturation under ilt udelukker påvirkning" }, { id: "pupil-alone", text: "Pupilstørrelsen beviser diagnosen alene" }], correct: ["slow", "contact"],
          explanation: "Respirationshæmning og bevidsthedspåvirkning er centrale. Pupiller og eksponering er støtteoplysninger, mens normal SpO₂ ikke udelukker utilstrækkelig ventilation.",
          concept: "Respiration og kontakt som faresignaler", revisitStepId: "tox-opioid-control", sourceIds: [T.who.id, T.abcde.id],
        },
        {
          id: "theory-tox-opioid-oral", kind: "oral", prompt: "Forklar, hvorfor ilttilførsel og naloxon ikke må få dig til at holde op med at vurdere luftvej og ventilation.",
          points: ["Ilt kan forbedre iltmætningen uden at rette utilstrækkelig CO₂-udskillelse.", "Naloxon retter kun den opioidmedierede del og erstatter ikke respirationsstøtte.", "Luftpassage, åndedragenes effektivitet, kontakt og udvikling skal vurderes igen."],
          explanation: "Behandlingsrespons måles i patientens funktioner. En givet intervention er ikke i sig selv et bevis på bedring.",
          concept: "Genundersøg efter indsatsen", revisitStepId: "tox-opioid-support", sourceIds: [T.abcde.id, T.who.id, T.opioid.id],
        },
      ],
      sources: sources("who", "ventilation", "abcde", "firstAid", "opioid"),
      review: { status: "independent-review-required", notes: ["Nyt Elevgrundlag koblet til den generelle forgiftningslektion. Den eksisterende Behandler-lektion om opioider kobles særskilt til antidotfordybelsen. Kontrollér anatomi, ilt/ventilationsskel og modellens begrænsning."] },
    },
    {
      id: "tox-carbon-monoxide", title: "Kulilte: når SpO₂ kan vildlede",
      objective: "Forbind eksponeringsmønster og ilttransport med pulsoximetriens begrænsning ved kulilte.",
      minutes: 6, level: "Elev", legacyLessonIds: ["clinical-carbon-monoxide"], prerequisites: ["tox-systematic-assessment"],
      steps: [
        {
          id: "tox-co-source", title: "En fælles kilde kan ramme flere",
          body: ["Kulilte, CO, dannes ved ufuldstændig forbrænding og kan ophobes i lukkede eller dårligt ventilerede rum. Gassen kan ikke vurderes sikkert med lugtesansen.", "Tænk på fælles eksponering, når flere personer samme sted får hovedpine, kvalme, svimmelhed eller konfusion. Sikker adgang og stop for eksponeringen kommer først."],
          illustration: { id: "resp-lungs", focus: ["trachea", "main-bronchi"], caption: "Eksponeringen sker gennem den indåndede luft. Normal luftvejsanatomi afslører ikke en farlig atmosfære." },
          sourceIds: [T.co.id, T.coMeasurement.id],
        },
        {
          id: "tox-co-haemoglobin", title: "Hæmoglobinets transport forstyrres",
          body: ["CO binder til hæmoglobin og mindsker blodets mulighed for at transportere og afgive ilt. CO kan også forstyrre cellernes iltudnyttelse.", "Hjerne og hjerte er sårbare over for denne påvirkning. Symptomerne kan derfor være neurologiske eller kardielle, selv uden markant åndenød."],
          illustration: { id: "resp-alveolar-wall", focus: ["erythrocyte", "capillary"], caption: "Hæmoglobin ligger i erytrocytterne. Figuren viser ikke CO-binding eller en målt iltmætning." },
          sourceIds: [T.co.id, T.coMeasurement.id],
        },
        {
          id: "tox-co-oximeter", title: "Almindelig pulsoximetri kan snyde",
          body: ["Et almindeligt pulsoximeter med to bølgelængder kan ikke skelne pålideligt mellem oxyhæmoglobin og carboxyhæmoglobin. En pæn SpO₂ kan derfor være misvisende.", "Bekræftelse kræver relevant CO-Hb-måling og klinisk vurdering. Normal SpO₂ må ikke afkræfte en troværdig CO-eksponering."],
          diagram: { kind: "comparison", title: "To forskellige målinger", items: [{ label: "Almindelig SpO₂", detail: "Kan være falsk beroligende ved CO" }, { label: "CO-Hb", detail: "Måler CO-bundet hæmoglobin med egnet metode" }], caption: "Begge skal forstås sammen med eksponering, tidspunkt og patientens tilstand." },
          sourceIds: [T.coMeasurement.id],
        },
        {
          id: "tox-co-timing", title: "Tid og allerede givet ilt betyder noget",
          body: ["CO-Hb falder efter, at eksponeringen er stoppet, og ilttilførsel påvirker forløbet. En senere måling skal derfor forstås sammen med tidspunkt og allerede udført behandling.", "CO-Hb-tallet alene beskriver ikke sikkert forgiftningens alvor. Overlever også bevidsthedspåvirkning, synkope, brystsmerter og andre fund under forløbet."],
          illustration: { id: "neuro-brain", focus: ["cerebrum"], caption: "Tidligere neurologiske symptomer er relevante, selv hvis patienten virker bedre ved næste vurdering." },
          sourceIds: [T.co.id, T.coMeasurement.id],
        },
        {
          id: "tox-co-care", title: "Mistanken skal følges videre",
          body: ["Vurdér og behandl patienten efter gældende procedure, med ilt, monitorering og relevant akut vurdering. En usikker CO-Hb-værdi må ikke forsinke nødvendig indsats.", "Gravide og andre sårbare patienter kræver særlig opmærksomhed. Beslutninger om hyperbar behandling og videre forløb træffes med relevant specialistrådgivning."],
          sourceIds: [T.co.id, T.coMeasurement.id],
        },
        {
          id: "tox-co-check", title: "Hvilken oplysning vejer tungest?", body: [], sourceIds: [T.co.id, T.coMeasurement.id],
          check: {
            id: "theory-tox-co-cluster", kind: "choice", prompt: "To personer i samme rum med et defekt fyr har hovedpine og kvalme. Begge har SpO₂ 99 %. Hvordan bruges saturationerne?",
            options: [{ id: "not-exclude", text: "De udelukker ikke CO; eksponeringen kræver akut vurdering" }, { id: "rule-out", text: "De udelukker en relevant fælles forgiftning" }, { id: "prove", text: "De beviser, at symptomerne er psykiske" }], correct: "not-exclude",
            explanation: "Eksponeringsmønsteret er væsentligt, og almindelig SpO₂ er upålidelig ved CO-Hb. Et normalt tal gør hverken stedet eller patienterne sikre.",
            concept: "Fælles eksponering trods normal SpO₂", revisitStepId: "tox-co-oximeter", sourceIds: [T.co.id, T.coMeasurement.id],
          },
        },
      ],
      assessment: [
        {
          id: "theory-tox-co-haemoglobin-short", kind: "short", prompt: "Hvad kaldes hæmoglobin med bundet kulilte? Skriv betegnelsen eller forkortelsen.", correct: "carboxyhæmoglobin", accepted: ["carboxyhaemoglobin", "carboxyhemoglobin", "karboxyhæmoglobin", "CO-Hb", "COHb"],
          explanation: "Carboxyhæmoglobin forkortes CO-Hb. Det skal skelnes fra oxyhæmoglobin, hvor der er bundet ilt.",
          concept: "CO-bundet hæmoglobin", revisitStepId: "tox-co-oximeter", sourceIds: [T.coMeasurement.id, T.co.id],
        },
        {
          id: "theory-tox-co-timing-multi", kind: "multi", prompt: "Hvilke to oplysninger er særligt nyttige ved fortolkning af en CO-Hb-måling?",
          options: [{ id: "exposure", text: "Hvornår eksponeringen stoppede" }, { id: "oxygen", text: "Om og hvornår patienten fik ilt" }, { id: "normal", text: "At en normal SpO₂ gør prøven overflødig" }, { id: "single", text: "At ét tal alene angiver den fulde alvor" }], correct: ["exposure", "oxygen"],
          explanation: "Både ophørt eksponering og ilt påvirker CO-Hb over tid. Symptomer, forløb og eksponering skal vurderes sammen med målingen.",
          concept: "CO-Hb skal have en tidslinje", revisitStepId: "tox-co-timing", sourceIds: [T.coMeasurement.id],
        },
        {
          id: "theory-tox-co-mechanism", kind: "choice", prompt: "Hvorfor kan CO påvirke hjernen, selv om et almindeligt pulsoximeter viser en høj værdi?",
          options: [{ id: "transport", text: "Ilttransport og -udnyttelse kan være påvirket, og pulsoximeteret kan fejlfortolke CO-Hb" }, { id: "brain-only", text: "CO kan kun påvirke hjernen og aldrig hjertet" }, { id: "pulse", text: "Pulsoximeteret måler direkte hjernevævets iltbehov" }], correct: "transport",
          explanation: "Målingen er ikke en direkte test af vævenes iltlevering eller udnyttelse. CO's virkninger og målemetodens begrænsning skal tænkes sammen.",
          concept: "Mekanisme og målefejl", revisitStepId: "tox-co-haemoglobin", sourceIds: [T.coMeasurement.id, T.co.id],
        },
        {
          id: "theory-tox-co-oral", kind: "oral", prompt: "En mulig CO-eksponeret patient er blevet mindre svimmel efter at være kommet udenfor. Forklar, hvad du stadig skal vide og vurdere.",
          points: ["Eksponeringskilde, varighed, andre berørte personer og sikkerhed på stedet.", "Aktuel ABCDE, tidligere neurologiske/kardielle symptomer og udviklingen.", "Tid for eksponeringsophør, allerede givet ilt og behov for videre vurdering efter procedure; bedring alene afslutter ikke forløbet."],
          explanation: "Bedring er relevant, men erstatter ikke en vurdering af hele eksponeringen og dens følger.",
          concept: "CO-forløb frem for ét øjebliksbillede", revisitStepId: "tox-co-care", sourceIds: [T.co.id, T.coMeasurement.id],
        },
      ],
      sources: sources("co", "coMeasurement"),
      review: { status: "independent-review-required", notes: ["Kontrollér målemetodernes begrænsninger og CO's mekanismer. Ingen fast CO-Hb-grænse, iltflow, observationsvarighed eller hyperbar visitationsregel gives. Normal ilttransportmodel må ikke bruges ved CO-påvirkning."] },
    },
    {
      id: "tox-toxidromes", title: "Toksidromer og andre forklaringer",
      objective: "Brug mønstre af fund til at formulere mistanke uden at overse somatisk sygdom eller blandede påvirkninger.",
      minutes: 8, level: "Elev", legacyLessonIds: ["clinical-poisoning"], prerequisites: ["tox-systematic-assessment"],
      steps: [
        {
          id: "tox-pattern-definition", title: "Et toksidrom er et mønster",
          body: ["Et toksidrom er en kombination af symptomer og fund, som kan pege mod en bestemt type stofpåvirkning. Kontakt, pupiller, hud, temperatur og vitale funktioner ses sammen.", "Et mønster er en arbejdshypotese. Flere stoffer, tidspunktet og patientens sygdomme kan ændre eller sløre det."],
          illustration: { id: "neuro-brain", focus: ["cerebrum", "brainstem"], caption: "Både kontakt og vitale funktioner kan påvirkes. Et anatomisk billede kan ikke fastlægge toksidromet." },
          sourceIds: [T.assessment.id, T.stimulant.id],
          terms: [{ term: "Toksidrom", definition: "Et genkendeligt mønster af kliniske fund ved en type forgiftning; ikke en stofanalyse." }],
        },
        {
          id: "tox-pattern-stimulant", title: "Aktivering kan belaste flere systemer",
          body: ["Sympatomimetisk påvirkning kan give uro, høj puls, blodtryksstigning, store pupiller og sved. Øget aktivitet og varmeproduktion kan føre til hypertermi.", "Brystsmerter, udtalt temperaturstigning eller kramper er alvorlige fund. De må ikke bortforklares med, at patienten blot virker opkørt."],
          illustration: { id: "skin-servier", focus: ["sweat-gland", "sweat-duct"], caption: "Sved er et fund i helheden, ikke en sikker stofbestemmelse." },
          sourceIds: [T.stimulant.id, T.assessment.id],
        },
        {
          id: "tox-pattern-antimuscarinic", title: "Tørhed kan være et nyttigt skel",
          body: ["Antimuskarin påvirkning kan give delirium, store pupiller, hurtig puls samt tør hud og mund. Blokeret acetylkolinvirkning mindsker blandt andet sekretion.", "Urinretention kan forekomme. Tørhed støtter mønstret, men fravær eller tilstedeværelse af ét fund kan ikke alene afgøre diagnosen."],
          illustration: { id: "skin-servier", focus: ["sweat-gland"], caption: "Svedkirtlernes funktion kan hæmmes ved antimuskarin påvirkning. Normal hud er vist." },
          sourceIds: [T.antimuscarinic.id],
        },
        {
          id: "tox-pattern-cholinergic", title: "Øget sekretion peger i en anden retning",
          body: ["Kolinerg overstimulation kan øge sekretion og påvirke bronkier, pupiller og muskler. Små pupiller sammen med spyt, tårer, bronkiesekret og muskeltrækninger kan støtte mistanken.", "Respirationen kan være truet. Ved mulig kemikalieeksponering skal egen sikkerhed og risiko for videre kontaminering afklares samtidig med hjælp til patienten."],
          diagram: { kind: "comparison", title: "Sekretion hjælper med at skelne mønstre", items: [{ label: "Kolinerg påvirkning", detail: "Øget sekret; ofte små pupiller" }, { label: "Antimuskarin påvirkning", detail: "Tør mund og hud; ofte store pupiller" }], caption: "Mønstre kan være ufuldstændige. Ét fund bestemmer ikke diagnosen." },
          sourceIds: [T.cholinergic.id, T.cholinergicMechanism.id, T.antimuscarinic.id, T.special.id],
        },
        {
          id: "tox-pattern-serotonin", title: "Se også efter neuromuskulære fund",
          body: ["Serotonerg toksicitet kan opstå ved påvirkning fra serotonerge stoffer, især kombinationer. Uro og temperaturstigning kan ledsages af hyperrefleksi og klonus.", "Klonus er gentagne rytmiske muskelsammentrækninger. Kombinationen af eksponering og neuromuskulære fund er mere oplysende end uro alene og kræver relevant akut vurdering."],
          illustration: { id: "locomotor-fibers", focus: ["muscle-fiber"], caption: "Muskelsammentrækninger kan give kliniske spor. Figuren viser ikke klonus eller en undersøgelsesteknik." },
          sourceIds: [T.serotonin.id],
        },
        {
          id: "tox-pattern-differential", title: "Forgiftning kan ligne anden sygdom",
          body: ["Hypoglykæmi, hypoksi, infektion, hovedskade og neurologisk sygdom kan give ændret adfærd eller bevidsthed. Alkoholduft beviser ikke, at alkohol forklarer tilstanden.", "Undersøg systematisk og mål relevante værdier, herunder blodglukose. En mulig forgiftning og en anden akut sygdom kan være til stede samtidig."],
          illustration: { id: "endocrine-pancreas", focus: ["pancreas"], caption: "Glukoseregulering er en af flere somatiske forklaringer, der skal overvejes ved ændret kontakt." },
          sourceIds: [T.assessment.id, T.antimuscarinic.id, T.abcde.id],
        },
        {
          id: "tox-pattern-check", title: "Placér de støttende fund", body: [], sourceIds: [T.stimulant.id, T.antimuscarinic.id, T.serotonin.id],
          check: {
            id: "theory-tox-pattern-classify", kind: "classify", prompt: "Placér hvert samlet mønster ved den mest nærliggende mistanke. Det er ikke en sikker diagnose.",
            items: [{ id: "sweat", text: "Uro, høj puls og udtalt sved" }, { id: "dry", text: "Delirium, store pupiller og tør mund/hud" }, { id: "clonus", text: "Serotonerg eksponering, hyperrefleksi og klonus" }],
            categories: [{ id: "antimuscarinic", text: "Antimuskarin påvirkning" }, { id: "serotonin", text: "Serotonerg toksicitet" }, { id: "sympathetic", text: "Sympatomimetisk påvirkning" }],
            correct: { sweat: "sympathetic", dry: "antimuscarinic", clonus: "serotonin" },
            explanation: "Fundene støtter forskellige mønstre, men kan overlappe. Blandinger og somatiske differentialdiagnoser skal stadig vurderes.",
            concept: "Mønstre frem for enkelttegn", revisitStepId: "tox-pattern-definition", sourceIds: [T.stimulant.id, T.antimuscarinic.id, T.serotonin.id],
          },
        },
      ],
      assessment: [
        {
          id: "theory-tox-alcohol-differential", kind: "choice", prompt: "En sløv patient lugter af alkohol. En kollega foreslår at springe blodglukosemålingen over. Hvad er den bedste vurdering?",
          options: [{ id: "assess", text: "Fortsæt systematisk vurdering; hypoglykæmi eller anden sygdom kan være samtidig" }, { id: "smell", text: "Lugten gør andre forklaringer usandsynlige nok til at stoppe" }, { id: "wait", text: "Vent med undersøgelsen, til patienten er ædru" }], correct: "assess",
          explanation: "Alkoholduft er ikke et mål for årsagen til bevidsthedspåvirkningen. Kritiske somatiske forklaringer skal undersøges nu.",
          concept: "Undgå fastlåsning på rusmidler", revisitStepId: "tox-pattern-differential", sourceIds: [T.assessment.id, T.abcde.id],
        },
        {
          id: "theory-tox-dry-skin", kind: "choice", prompt: "Begge patienter er urolige med høj puls. Den ene har udtalt tør mund, tør hud og urinretention. Hvilken mekanisme støttes især af disse ekstra fund?",
          options: [{ id: "muscarinic", text: "Hæmmet muskarin acetylkolinvirkning" }, { id: "opioid", text: "Isoleret opioidbetinget respirationshæmning" }, { id: "cholinergic", text: "Øget kolinerg sekretion i kirtlerne" }], correct: "muscarinic",
          explanation: "Tørhed og urinretention passer til antimuskarin påvirkning. Det er støtte til en mistanke, ikke en erstatning for undersøgelse og eksponeringshistorie.",
          concept: "Sekretion som del af toksidromet", revisitStepId: "tox-pattern-antimuscarinic", sourceIds: [T.antimuscarinic.id],
        },
        {
          id: "theory-tox-serotonin-multi", kind: "multi", prompt: "Hvilke to oplysninger styrker mistanke om serotonerg toksicitet frem for uspecifik uro alene?",
          options: [{ id: "exposure", text: "Relevant serotonerg kombination eller nylig ændring" }, { id: "neuromuscular", text: "Klonus og hyperrefleksi" }, { id: "personality", text: "At patienten normalt taler hurtigt" }, { id: "pupil-proof", text: "At store pupiller alene beviser toksiciteten" }], correct: ["exposure", "neuromuscular"],
          explanation: "Eksponering sammen med neuromuskulære fund er centralt. Personlighed og pupilstørrelse alene kan ikke bære diagnosen.",
          concept: "Eksponering og neuromuskulære tegn", revisitStepId: "tox-pattern-serotonin", sourceIds: [T.serotonin.id],
        },
        {
          id: "theory-tox-cholinergic-cluster", kind: "choice", prompt: "Efter mulig kemikalieeksponering ses små pupiller, meget spyt, bronkiesekret og muskeltrækninger. Hvilket mønster passer bedst til kombinationen?",
          options: [{ id: "cholinergic", text: "Kolinerg påvirkning med risiko for respirationssvigt" }, { id: "opioid-only", text: "Isoleret opioidpåvirkning er bevist af pupillerne" }, { id: "antimuscarinic", text: "Antimuskarin påvirkning med hæmmet sekretion" }], correct: "cholinergic",
          explanation: "Sekret og muskeltrækninger gør mønstret bredere end små pupiller alene. Beskyt mod fortsat eksponering, vurder de vitale funktioner, og søg relevant hjælp; toksidromet er stadig en mistanke.",
          concept: "Kolinergt mønster og respiratorisk risiko", revisitStepId: "tox-pattern-cholinergic", sourceIds: [T.cholinergic.id, T.cholinergicMechanism.id, T.special.id],
        },
        {
          id: "theory-tox-pattern-oral", kind: "oral", prompt: "En patient er urolig, varm og takykard. Beskriv, hvordan du bruger toksidromer uden at overse en anden akut sygdom.",
          points: ["Vurdér ABCDE og temperatur; reager på truede funktioner.", "Saml eksponering med kontakt, pupiller, hud/sekret og relevante neuromuskulære fund.", "Undersøg somatiske alternativer og mulige blandinger; et mønster er ikke en sikker stofanalyse."],
          explanation: "Toksidromer strukturerer mistanken. De må ikke lukke den kliniske vurdering for tidligt.",
          concept: "Brug mønstre med åben differentialdiagnose", revisitStepId: "tox-pattern-differential", sourceIds: [T.assessment.id, T.antimuscarinic.id, T.serotonin.id],
        },
      ],
      sources: sources("assessment", "stimulant", "antimuscarinic", "cholinergic", "cholinergicMechanism", "serotonin", "abcde", "special"),
      review: { status: "independent-review-required", notes: ["Toksidromer er støtte til mistanke, ikke en valideret diagnostisk score. RCH-kilder bruges til mekanismer og kliniske mønstre; australske børnedoser, kriterier og observationstider overføres ikke. Den danske 2012-vejledning bruges kun til beskrivelse af rusmiddelmønstre, ikke som aktuel regional behandlingsinstruks."] },
    },
    {
      id: "tox-antidotes-delayed", title: "Fordybelse: antidot, tilbagefald og forsinket skade",
      objective: "Forklar, hvorfor initial bedring eller tidlig symptomfrihed ikke nødvendigvis betyder, at forgiftningsrisikoen er overstået.",
      minutes: 7, level: "Behandler", legacyLessonIds: ["clinical-opioids", "clinical-poisoning"], prerequisites: ["tox-opioid-breathing", "tox-systematic-assessment"],
      steps: [
        {
          id: "tox-delayed-antidote", title: "Antidotens mål er afgrænset",
          body: ["Naloxon modvirker opioidreceptorernes påvirkning. Samtidige stoffer kan stadig give sedation eller respirationssvigt, og responsen kan være ufuldstændig.", "Manglende fuld opvågning kan derfor have flere forklaringer. Fortsæt vurdering og nødvendig respirationsstøtte; konkludér ikke ud fra ét behandlingssvar alene."],
          illustration: { id: "neuro-brain-sagittal", focus: ["brainstem"], caption: "En funktion kan være påvirket af flere stoffer og sygdomme samtidig." },
          sourceIds: [T.opioid.id, T.combination.id, T.abcde.id],
        },
        {
          id: "tox-delayed-recurrence", title: "Opioidet kan virke længere end naloxon",
          body: ["Et længerevirkende opioid kan stadig være til stede, når naloxons virkning aftager. Respirationshæmningen kan derfor vende tilbage.", "Følg respiration og bevidsthed over tid. Videre observation og behandling afhænger af præparat, forløb og gældende instruks; der findes ikke én sikker tid for alle."],
          diagram: { kind: "sequence", title: "Muligt tilbagefald efter bedring", items: [{ label: "Naloxon virker", detail: "Opioidvirkning modvirkes" }, { label: "Antagonismen aftager", detail: "Opioidet kan fortsat være til stede" }, { label: "Respirationen svækkes", detail: "Ny vurdering og nødvendig støtte" }], caption: "Forløbet har ingen fast fælles tidsgrænse." },
          sourceIds: [T.opioid.id, T.who.id],
        },
        {
          id: "tox-delayed-liver", title: "Symptomfrihed kan komme før leverskade",
          body: ["Ved paracetamoloverdosering kan toksiske metabolitter skade levercellerne, mens de første symptomer er få eller helt mangler.", "Tidlig upåvirket kontakt afkræfter derfor ikke risikoen. Indtag, tidspunkter, formulering og patientforhold er afgørende for hurtig toksikologisk vurdering."],
          illustration: { id: "gi-liver", focus: ["liver"], caption: "Leverpåvirkning kan udvikles, før patientens udseende gør alvoren tydelig. Figuren viser normal lever." },
          sourceIds: [T.paracetamol.id, T.paracetamolInfo.id],
        },
        {
          id: "tox-delayed-pattern", title: "En enkelt dosis og gentagne indtag er forskellige",
          body: ["Spørg, om indtaget skete samlet eller over længere tid. Depotpræparater og samtidige stoffer kan ændre optagelsen og gøre tidslinjen vanskeligere at tolke.", "Et usikkert tidspunkt skal overleveres som usikkert. En vurdering beregnet til ét kendt indtag må ikke automatisk anvendes på gentagne eller ukendte indtag."],
          sourceIds: [T.paracetamol.id, T.assessment.id],
        },
        {
          id: "tox-delayed-whole-person", title: "Stabilisering og videre sikkerhed hører sammen",
          body: ["Når de akutte funktioner er håndteret, skal baggrunden for eksponeringen og risiko for ny skade også vurderes. Mød patienten roligt og uden bebrejdelser.", "Et muligt selvpåført indtag kræver både somatisk og relevant psykiatrisk opfølgning. Kortvarig bedring ophæver ikke behovet for en samlet plan."],
          sourceIds: [T.assessment.id, T.serotonin.id],
        },
        {
          id: "tox-delayed-check", title: "Skeln mellem to typer forsinkelse", body: [], sourceIds: [T.opioid.id, T.paracetamol.id],
          check: {
            id: "theory-tox-delayed-match", kind: "match", prompt: "Par forløbet med den mest relevante mekanisme.",
            left: [{ id: "opioid", text: "Respirationshæmning vender tilbage efter naloxon" }, { id: "paracetamol", text: "Få tidlige symptomer efter muligt paracetamoloverindtag" }, { id: "depot", text: "Senere påvirkning efter depotpræparat" }],
            right: [{ id: "release", text: "Frigivelse og optagelse kan være forsinket" }, { id: "injury", text: "Organskade kan udvikle sig, før symptomerne er tydelige" }, { id: "duration", text: "Opioidet kan virke længere end antagonisten" }],
            correct: { opioid: "duration", paracetamol: "injury", depot: "release" },
            explanation: "Tilbagefald, forsinket organskade og langsom optagelse er forskellige mekanismer. Alle kræver, at tidsforløbet indgår i vurderingen.",
            concept: "Forsinkelsens mekanisme", revisitStepId: "tox-delayed-recurrence", sourceIds: [T.opioid.id, T.paracetamol.id],
          },
        },
      ],
      assessment: [
        {
          id: "theory-tox-naloxone-recurrence", kind: "choice", prompt: "En patient bliver igen sløv med langsom respiration efter først at have reageret på naloxon. Hvilken forklaring skal overvejes?",
          options: [{ id: "duration", text: "Opioidvirkning kan fortsætte, når naloxonvirkningen aftager" }, { id: "cure", text: "Den første effekt beviser, at forgiftningen er afsluttet" }, { id: "impossible", text: "Tilbagevendende respirationshæmning er umulig efter en antagonist" }], correct: "duration",
          explanation: "Naloxon kan have kortere virkningsvarighed end opioidet. Vurdér og håndtér de truede funktioner igen, og overvej også andre samtidige årsager.",
          concept: "Antagonist og agonist har forskellige tidsforløb", revisitStepId: "tox-delayed-recurrence", sourceIds: [T.opioid.id],
        },
        {
          id: "theory-tox-paracetamol-symptoms", kind: "choice", prompt: "En patient fortæller om muligt for stort paracetamolindtag, men føler sig rask. Hvilket udsagn er korrekt?",
          options: [{ id: "history", text: "Historien kræver vurdering; tidlig symptomfrihed udelukker ikke risiko" }, { id: "wait-pain", text: "Vurdering kan altid vente til mavesmerter opstår" }, { id: "awake", text: "Normal kontakt udelukker leverskade senere" }], correct: "history",
          explanation: "Paracetamolforgiftning kan være diskret tidligt. Toksikologisk vurdering bygger på mere end aktuelle symptomer og må ikke afvente tydelig organskade.",
          concept: "Tidlig ro er ikke en sikkerhedsmarkør", revisitStepId: "tox-delayed-liver", sourceIds: [T.paracetamol.id, T.paracetamolInfo.id],
        },
        {
          id: "theory-tox-delayed-information", kind: "multi", prompt: "Hvilke to oplysninger skal fremgå, når paracetamolindtaget ikke er én sikker engangshændelse?",
          options: [{ id: "pattern", text: "Om indtaget er gentaget og hvilke tidspunkter der kendes" }, { id: "uncertainty", text: "Formulering, samtidige stoffer og usikkerheder" }, { id: "invent", text: "Et præcist tidspunkt valgt for at gøre vurderingen lettere" }, { id: "appearance", text: "Kun at patienten ser upåvirket ud" }], correct: ["pattern", "uncertainty"],
          explanation: "Indtagsmønster og usikkerhed kan ændre videre undersøgelser og behandling. Det er bedre at overlevere en ærlig tidslinje end at skabe falsk præcision.",
          concept: "Tidslinje uden gættet sikkerhed", revisitStepId: "tox-delayed-pattern", sourceIds: [T.paracetamol.id, T.assessment.id],
        },
        {
          id: "theory-tox-delayed-oral", kind: "oral", prompt: "Sammenlign en opioidpåvirket patient, der vågner efter naloxon, med en symptomfri patient efter muligt paracetamoloverindtag. Hvorfor kræver begge fortsat vurdering?",
          points: ["Opioidvirkning kan vende tilbage, og blandinger kan fortsat påvirke respirationen.", "Paracetamol kan give forsinket leverskade trods få tidlige symptomer.", "Begge forløb kræver eksponeringshistorie, genvurdering og en konkret videre plan; én universel observationstid er utilstrækkelig."],
          explanation: "De to patienter kan se bedre ud af forskellige grunde. Den aktuelle tilstand skal sættes ind i stoffets og patientens tidsforløb.",
          concept: "Bedring, forsinkelse og fortsat risiko", revisitStepId: "tox-delayed-liver", sourceIds: [T.opioid.id, T.paracetamol.id, T.assessment.id],
        },
      ],
      sources: sources("opioid", "combination", "abcde", "who", "paracetamol", "paracetamolInfo", "assessment", "serotonin"),
      review: { status: "independent-review-required", notes: ["Behandler-fordybelse bevarer koblingen til clinical-opioids. Ingen toksisk mængdegrænse, antidotdosis, nomogramanvendelse eller observationsregel indføres. Klinisk, toksikologisk og lokal gennemgang er nødvendig før offentlig frigivelse."] },
    },
  ],
};
