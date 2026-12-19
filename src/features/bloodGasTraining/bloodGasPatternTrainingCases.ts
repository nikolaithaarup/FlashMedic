import type { BloodGasPatternId, BloodGasValueDirection } from "./bloodGasTrainingCases";

export type BloodGasPatternTrainingValue = {
  analyteId: string;
  label: string;
  unit: string;
  expectedDirection: BloodGasValueDirection;
  explanation: string;
};

export type BloodGasPatternTrainingCase = {
  id: string;
  title: string;
  neutralTitle: string;
  level: "intro" | "intermediate" | "advanced";
  patternId: BloodGasPatternId;
  scenario: string;
  taskPrompt: string;
  valuesToPredict: BloodGasPatternTrainingValue[];
  acceptedAlternatives?: Record<string, BloodGasValueDirection[]>;
  keyLearningPoint: string;
  commonPitfall: string;
  prehospitalRelevance: string;
  limitation: string;
};

const value = (analyteId: string, label: string, unit: string, expectedDirection: BloodGasValueDirection, explanation: string): BloodGasPatternTrainingValue => ({ analyteId, label, unit, expectedDirection, explanation });

export const bloodGasPatternTrainingCases: BloodGasPatternTrainingCase[] = [
  {
    id: "pattern-primary-metabolic-acidosis", title: "Primær metabolisk acidose", neutralTitle: "Mønstercase", level: "intro", patternId: "primary-metabolic-acidosis",
    scenario: "En patient har haft voldsom diarré i flere døgn og er blevet sløv. Vejrtrækningen er nu hurtig og dyb.",
    taskPrompt: "Antag, at tab af base via tarmen er hovedproblemet. Hvilket mønster passer bedst?",
    valuesToPredict: [
      value("ph", "pH", "uden enhed", "low", "Ved et stort tab af base falder pH typisk. Kompensation kan begrænse faldet."),
      value("hco3", "HCO₃⁻", "mmol/L", "low", "Tarmen kan miste bikarbonat ved diarré. Det gør lavt HCO₃⁻ sandsynligt."),
      value("be", "BE", "mmol/L", "low", "Ved et stort tab af base ligger BE typisk under intervallet."),
      value("pco2", "pCO₂", "kPa", "uncertain", "pCO₂ kan falde ved respiratorisk kompensation, men afhænger af tidspunkt og ventilation."),
      value("lactate", "Laktat", "mmol/L", "uncertain", "Metabolisk acidose fortæller ikke i sig selv, om laktat er forhøjet."),
    ],
    acceptedAlternatives: { ph: ["reference"], pco2: ["low"] },
    keyLearningPoint: "Lavt bikarbonat og lav BE støtter en metabolisk påvirkning. pCO₂ kan falde som kompensation.",
    commonPitfall: "At tolke en lav pCO₂ som en selvstændig respiratorisk alkalose.",
    prehospitalRelevance: "Sammenhold prøven med respiration, perfusion og udvikling over tid.",
    limitation: "Årsag og graden af kompensation kan ikke vurderes sikkert ud fra mønstret alene.",
  },
  {
    id: "pattern-respiratory-acidosis", title: "Respiratorisk acidose", neutralTitle: "Mønstercase", level: "intermediate", patternId: "respiratory-acidosis",
    scenario: "En patient med lungesygdom er udtrættet og trækker vejret langsomt og overfladisk. Der er ingen tidligere blodgas.",
    taskPrompt: "Hvilke værdier passer med utilstrækkelig ventilation af alveolerne? Varigheden er ukendt.",
    valuesToPredict: [
      value("ph", "pH", "uden enhed", "low", "pH er ofte lav, men kan ligge tættere på forventet område ved kompensation."),
      value("pco2", "pCO₂", "kPa", "high", "Når ventilationen ikke kan følge med produktionen af CO₂, ophobes der CO₂."),
      value("hco3", "HCO₃⁻", "mmol/L", "uncertain", "HCO₃⁻ kan ligge i forventet område eller være forhøjet afhængigt af varigheden."),
      value("be", "BE", "mmol/L", "uncertain", "BE kan variere med kompensation og samtidige processer."),
    ],
    acceptedAlternatives: { ph: ["reference", "uncertain"], hco3: ["reference", "high"], be: ["reference", "high"] },
    keyLearningPoint: "Høj pCO₂ er det centrale fund. pH og HCO₃⁻ kan variere med varigheden.",
    commonPitfall: "At afgøre, om tilstanden er akut eller kronisk, ud fra én prøve.",
    prehospitalRelevance: "Vurder ventilation, bevidsthed og ændringer undervejs.",
    limitation: "Kompensation og patientens normale niveau kan ikke vurderes sikkert ud fra én venøs prøve.",
  },
  {
    id: "pattern-respiratory-alkalosis", title: "Respiratorisk alkalose", neutralTitle: "Mønstercase", level: "intermediate", patternId: "respiratory-alkalosis",
    scenario: "En patient med smerter trækker vejret dybt og hurtigt og mærker prikken i fingrene. Du kender ikke varigheden.",
    taskPrompt: "Antag, at patienten ventilerer mere, end stofskiftet kræver. Hvilke ændringer passer med det?",
    valuesToPredict: [
      value("ph", "pH", "uden enhed", "high", "Lav pCO₂ trækker typisk pH i alkalotisk retning."),
      value("pco2", "pCO₂", "kPa", "low", "Ved øget ventilation er pCO₂ typisk lav."),
      value("hco3", "HCO₃⁻", "mmol/L", "uncertain", "Afhængigt af varigheden kan bikarbonat ligge i intervallet eller under det."),
      value("be", "BE", "mmol/L", "uncertain", "BE kan ikke vurderes sikkert uden flere oplysninger."),
    ],
    acceptedAlternatives: { ph: ["reference", "uncertain"], hco3: ["reference", "low"], be: ["reference", "low"] },
    keyLearningPoint: "Lav pCO₂ trækker pH i alkalotisk retning. HCO₃⁻ afhænger blandt andet af varigheden.",
    commonPitfall: "At tro, at blodgassen også forklarer, hvorfor patienten hyperventilerer.",
    prehospitalRelevance: "Sammenhold med respirationsmønster, smerter, temperatur og kredsløb.",
    limitation: "Årsagen til den øgede ventilation kan ikke afgøres ud fra blodgassen alene.",
  },
  {
    id: "pattern-hyperglycaemic-acidosis", title: "Svær hyperglykæmi med metabolisk acidose", neutralTitle: "Mønstercase", level: "intermediate", patternId: "hyperglycaemia-metabolic-acidosis",
    scenario: "En patient med type 1-diabetes har sprunget sin insulin over, tisser hyppigt og trækker vejret dybt. En blodprøve viser forhøjede ketoner.",
    taskPrompt: "Hvilke fund vil typisk passe med mistanken om diabetisk ketoacidose?",
    valuesToPredict: [
      value("glucose", "Glukose", "mmol/L", "high", "Ved insulinmangel og de beskrevne symptomer er høj glukose sandsynlig. Ketoacidose kan også forekomme uden markant forhøjet glukose."),
      value("ph", "pH", "uden enhed", "low", "Den metaboliske syrepåvirkning giver typisk lav pH."),
      value("hco3", "HCO₃⁻", "mmol/L", "low", "Ved metabolisk acidose er bikarbonat ofte lavt."),
      value("be", "BE", "mmol/L", "low", "Ved betydelig metabolisk acidose er BE ofte under intervallet."),
      value("potassium", "K⁺", "mmol/L", "uncertain", "Kalium ligger ofte i intervallet eller over det, selv om kroppen samlet set mangler kalium. Du kan ikke forudsige tallet sikkert."),
    ],
    acceptedAlternatives: { glucose: ["uncertain"], potassium: ["reference", "high"] },
    keyLearningPoint: "Høj glukose sammen med et metabolisk acidosemønster kan støtte mistanken om en betydelig metabolisk påvirkning.",
    commonPitfall: "At antage en bestemt kaliumretning eller konkludere en diagnose uden flere oplysninger.",
    prehospitalRelevance: "Se værdierne sammen med symptomer, væskestatus og udvikling.",
    limitation: "En ketonmåling alene fortæller hverken, hvor lav pH er, eller hvor alvorligt patienten er påvirket.",
  },
  {
    id: "pattern-elevated-lactate", title: "Forhøjet laktat / belastningsmønster", neutralTitle: "Mønstercase", level: "intermediate", patternId: "hypoperfusion-elevated-lactate",
    scenario: "Patienten er kold og klam, pulsen er hurtig, og den kapillære respons er langsom. Du har ingen tidligere prøver.",
    taskPrompt: "Hvilken ændring er typisk ved nedsat vævsperfusion? Hvad er mere usikkert?",
    valuesToPredict: [
      value("lactate", "Laktat", "mmol/L", "high", "Nedsat vævsperfusion kan øge laktat. En stigning er mulig, men ikke sikker."),
      value("ph", "pH", "uden enhed", "uncertain", "pH kan være lav eller fortsat ligge i forventet område."),
      value("be", "BE", "mmol/L", "uncertain", "BE kan være negativ, men afhænger af påvirkningens omfang og andre samtidige processer."),
      value("pco2", "pCO₂", "kPa", "uncertain", "pCO₂ kan variere med patientens ventilation og andre samtidige processer."),
    ],
    acceptedAlternatives: { lactate: ["uncertain"], ph: ["low", "reference"], be: ["low"] },
    keyLearningPoint: "Laktat kan være forhøjet, uden at pH endnu er tydeligt påvirket.",
    commonPitfall: "At bruge en pH inden for forventet område til at overse laktatstigningen – eller knytte laktat til én bestemt årsag.",
    prehospitalRelevance: "Følg perfusion, klinisk udvikling og eventuelle nye målinger.",
    limitation: "Laktat er uspecifikt og skal altid ses sammen med patienten og prøvetidspunktet.",
  },
  {
    id: "pattern-inflammation-crp", title: "Forhøjet CRP / inflammationsmønster", neutralTitle: "Mønstercase", level: "intro", patternId: "inflammation-elevated-crp",
    scenario: "Patienten har hostet, haft kulderystelser og feber i tre døgn. Der er endnu ingen oplysninger om vejrtrækning og kredsløb.",
    taskPrompt: "Hvad vil du typisk vente ved en vedvarende inflammationsreaktion? Hvad mangler du viden om?",
    valuesToPredict: [
      value("crp", "CRP", "mg/L", "high", "Over flere døgn kan leveren nå at danne mere CRP ved inflammation. Feber siger ikke, hvad tallet bliver."),
      value("ph", "pH", "uden enhed", "uncertain", "CRP fortæller ikke, om pH er påvirket."),
      value("pco2", "pCO₂", "kPa", "uncertain", "pCO₂ afhænger af patientens ventilation og øvrige tilstand."),
      value("hco3", "HCO₃⁻", "mmol/L", "uncertain", "CRP alene siger ikke noget sikkert om HCO₃⁻."),
      value("lactate", "Laktat", "mmol/L", "uncertain", "CRP alene siger ikke noget sikkert om laktat eller akut alvorlighed."),
    ],
    acceptedAlternatives: { crp: ["uncertain"] },
    keyLearningPoint: "CRP kan støtte mistanken om inflammation, men siger ikke alene noget sikkert om årsag eller akut alvorlighed.",
    commonPitfall: "At lade CRP stå alene i vurderingen af patienten.",
    prehospitalRelevance: "Videregiv CRP sammen med vitalparametre, symptomer og sygdomsvarighed.",
    limitation: "CRP er uspecifik, ændrer sig over tid og skal ses sammen med patienten.",
  },
  {
    id: "pattern-renal-electrolyte", title: "Nyretal og elektrolytter", neutralTitle: "Mønstercase", level: "advanced", patternId: "renal-electrolyte-disturbance",
    scenario: "En 42-årig mand med svær nyresygdom bliver mere og mere sløv. Han har næsten ikke ladet vandet i flere døgn.",
    taskPrompt: "Hvilke værdier vil ofte ændre sig, når nyrerne udskiller færre affaldsstoffer? Hvad kan du ikke afgøre?",
    valuesToPredict: [
      value("creatinine", "Kreatinin", "µmol/L", "high", "Nyrepåvirkningsmønstret omfatter forhøjet kreatinin."),
      value("urea", "Karbamid", "mmol/L", "high", "Karbamid er ofte forhøjet, men påvirkes også af andre forhold."),
      value("potassium", "K⁺", "mmol/L", "uncertain", "Kalium kan være højt, men prøvekvalitet og den konkrete situation betyder meget."),
      value("hco3", "HCO₃⁻", "mmol/L", "uncertain", "Bikarbonat kan være lavt ved metabolisk acidose, men det er ikke givet."),
      value("ph", "pH", "uden enhed", "uncertain", "pH afhænger af sværhedsgrad og samtidige processer."),
    ],
    acceptedAlternatives: { potassium: ["high"], hco3: ["low"], ph: ["low"] },
    keyLearningPoint: "Nyretallene kan være forhøjede, mens kalium og syre-base-status afhænger af den konkrete situation.",
    commonPitfall: "At kalde påvirkningen akut uden tidligere værdier eller overse mulig prøvefejl.",
    prehospitalRelevance: "Sammenhold med EKG, prøvekvalitet, kendte værdier og den kliniske udvikling.",
    limitation: "En enkelt prøve kan ikke sikkert vise årsag, varighed eller ændring fra patientens normale niveau.",
  },
  {
    id: "pattern-hyponatraemia", title: "Hyponatriæmi-fokuseret mønster", neutralTitle: "Mønstercase", level: "intro", patternId: "renal-electrolyte-disturbance",
    scenario: "En patient er blevet konfus efter at have drukket mange liter vand på få timer. Der er ingen oplysninger om glukose.",
    taskPrompt: "Antag, at problemet alene skyldes fortynding af kroppens salte. Hvilke værdier passer bedst?",
    valuesToPredict: [
      value("sodium", "Na⁺", "mmol/L", "low", "Meget vand i forhold til kroppens saltmængde kan fortynde natrium i plasma."),
      value("ph", "pH", "uden enhed", "reference", "Uden tegn på syre-base-forstyrrelse forventes pH at ligge inden for forventet område."),
      value("hco3", "HCO₃⁻", "mmol/L", "reference", "Isoleret hyponatriæmi påvirker ikke nødvendigvis HCO₃⁻."),
      value("glucose", "Glukose", "mmol/L", "uncertain", "Glukose kan påvirke fortolkningen af natrium, men niveauet er ikke oplyst."),
    ],
    acceptedAlternatives: { ph: ["uncertain"], hco3: ["uncertain"] },
    keyLearningPoint: "Lavt natrium kan være hovedfundet, selv om syre-base-værdierne ligger inden for forventet område.",
    commonPitfall: "At fortolke natrium uden at kende glukose, væskestatus og udvikling.",
    prehospitalRelevance: "Sammenhold natrium med neurologiske symptomer, væskestatus og glukose.",
    limitation: "Årsag, varighed og ændringshastighed kan ikke vurderes sikkert ud fra én måling.",
  },
  {
    id: "pattern-broadly-unremarkable", title: "Bredt upåfaldende VGAS", neutralTitle: "Mønstercase", level: "intro", patternId: "normalish",
    scenario: "En voksen blev kortvarigt svimmel ved oprejsning. Patienten har det nu som vanligt og har upåfaldende vejrtrækning og kredsløb.",
    taskPrompt: "Hvad vil du umiddelbart forvente? Brug »Usikker«, hvis du mangler oplysninger.",
    valuesToPredict: [
      value("ph", "pH", "uden enhed", "reference", "Der er ingen oplagt grund til at forvente en forskydning, men vi kender først pH efter måling."),
      value("pco2", "pCO₂", "kPa", "reference", "Der er ingen oplyst respiratorisk hovedafvigelse."),
      value("hco3", "HCO₃⁻", "mmol/L", "reference", "Der er ingen oplyst metabolisk hovedafvigelse."),
      value("be", "BE", "mmol/L", "reference", "BE forventes omkring referenceområdet."),
      value("lactate", "Laktat", "mmol/L", "reference", "Der er ingen tegn på vedvarende kredsløbsbelastning i beskrivelsen. Det udelukker ikke en stigning."),
    ],
    acceptedAlternatives: { ph: ["uncertain"], pco2: ["uncertain"], hco3: ["uncertain"], be: ["uncertain"], lactate: ["uncertain"] },
    keyLearningPoint: "Værdier inden for forventet område er ikke det samme som en upåvirket patient.",
    commonPitfall: "At lade en upåfaldende prøve overskygge symptomer eller unormale vitalparametre.",
    prehospitalRelevance: "Patientens tilstand, vitalparametre og udvikling vejer fortsat tungt.",
    limitation: "En upåfaldende venøs prøve udelukker ikke alvorlig sygdom. Lokale referenceområder gælder.",
  },
  {
    id: "pattern-mixed-uncertain", title: "Blandet eller usikkert billede", neutralTitle: "Mønstercase", level: "advanced", patternId: "mixed-or-uncertain",
    scenario: "En patient er sløv, koldsvedende og har uregelmæssig vejrtrækning. Der er ingen målinger eller oplysninger om forløbet.",
    taskPrompt: "Hvilke retninger kan du fastslå med sikkerhed ud fra beskrivelsen?",
    valuesToPredict: [
      value("ph", "pH", "uden enhed", "uncertain", "Processer, der trækker i hver sin retning, kan give lav, normal eller høj pH."),
      value("pco2", "pCO₂", "kPa", "uncertain", "Uden konkrete målinger kan pCO₂ ikke vurderes sikkert."),
      value("hco3", "HCO₃⁻", "mmol/L", "uncertain", "Uden konkrete målinger kan HCO₃⁻ ikke vurderes sikkert."),
      value("be", "BE", "mmol/L", "uncertain", "BE kan ikke vurderes sikkert uden konkrete oplysninger."),
      value("lactate", "Laktat", "mmol/L", "uncertain", "Et blandet syre-base-billede siger ikke i sig selv noget sikkert om laktat."),
    ],
    keyLearningPoint: "Usikker er det rigtige svar, når oplysningerne ikke peger sikkert i én retning.",
    commonPitfall: "At presse et komplekst patientbillede ind i ét enkelt syre-base-mønster.",
    prehospitalRelevance: "Prioritér patientens tilstand, vitalparametre, prøvekvalitet og udvikling over tid.",
    limitation: "De enkelte processer kan ikke vurderes sikkert uden konkrete værdier og mere klinisk kontekst.",
  },
  {
    id: "pattern-metabolic-acidosis-compensation", title: "Metabolisk acidose med respiratorisk kompensation", neutralTitle: "Mønstercase", level: "intermediate", patternId: "primary-metabolic-acidosis",
    scenario: "En patient har mistet meget væske ved diarré og trækker nu vejret markant hurtigere og dybere end vanligt.",
    taskPrompt: "Antag, at patienten prøver at modvirke tab af base gennem vejrtrækningen. Hvilket mønster passer?",
    valuesToPredict: [
      value("ph", "pH", "uden enhed", "low", "pH er typisk lav, men kan være tæt på reference ved udtalt kompensation."),
      value("hco3", "HCO₃⁻", "mmol/L", "low", "Lavt bikarbonat er den centrale metaboliske afvigelse."),
      value("be", "BE", "mmol/L", "low", "Ved et stort tab af base falder BE typisk under intervallet."),
      value("pco2", "pCO₂", "kPa", "low", "Øget ventilation sænker ofte pCO₂ som respiratorisk kompensation."),
    ],
    acceptedAlternatives: { ph: ["reference", "uncertain"], pco2: ["uncertain"] },
    keyLearningPoint: "Lav pCO₂ kan være kompensation for en metabolisk acidose og er ikke nødvendigvis en selvstændig respiratorisk alkalose.",
    commonPitfall: "At vurdere den lave pCO₂ uden samtidig at se på HCO₃⁻ og BE.",
    prehospitalRelevance: "Se respirationsmønstret sammen med perfusion, bevidsthed og udvikling.",
    limitation: "Kompensationens omfang og årsagen til syrepåvirkningen kan ikke vurderes sikkert ud fra scenariet alene.",
  },
  {
    id: "pattern-hyperglycaemia-without-acidosis", title: "Hyperglykæmi uden tydeligt acidosemønster", neutralTitle: "Mønstercase", level: "intro", patternId: "hyperglycaemia-without-acidosis",
    scenario: "En patient med diabetes er tørstig og tisser ofte. Patienten taler ubesværet, og der er ingen oplysninger om ketoner.",
    taskPrompt: "Hvad forventer du ved et isoleret problem med sukkerstofskiftet?",
    valuesToPredict: [
      value("glucose", "Glukose", "mmol/L", "high", "Tørst og hyppige vandladninger hos en patient med diabetes kan passe med høj glukose. En måling må afklare det."),
      value("ph", "pH", "uden enhed", "reference", "Uden et acidotisk billede forventes pH ofte i referenceområdet."),
      value("hco3", "HCO₃⁻", "mmol/L", "reference", "HCO₃⁻ forventes ofte i referenceområdet, når der ikke er tegn på metabolisk acidose."),
      value("be", "BE", "mmol/L", "reference", "BE forventes uden tydelig negativ forskydning."),
      value("potassium", "K⁺", "mmol/L", "uncertain", "Kalium kan variere og kan ikke forudsiges ud fra høj glukose alene."),
    ],
    acceptedAlternatives: { glucose: ["uncertain"], ph: ["uncertain"], hco3: ["uncertain"], be: ["uncertain"] },
    keyLearningPoint: "Høj glukose alene er ikke det samme som et metabolisk acidosemønster.",
    commonPitfall: "At antage lav pH eller lavt bikarbonat alene på baggrund af hyperglykæmi.",
    prehospitalRelevance: "Sammenhold glukose med respiration, væskestatus, symptomer og øvrige målinger.",
    limitation: "Scenariet beviser ikke årsagen til hyperglykæmien og udelukker ikke senere udvikling.",
  },
  {
    id: "pattern-crp-with-unremarkable-vgas", title: "Forhøjet CRP med bredt upåfaldende VGAS", neutralTitle: "Mønstercase", level: "intermediate", patternId: "inflammation-elevated-crp",
    scenario: "Efter tre døgn med hoste og feber er patienten fortsat vågen, varm og upåvirket i hvile. Vejrtrækningen er rolig.",
    taskPrompt: "Hvad vil du typisk forvente ved inflammation uden tydelige tegn på svigt af ventilation eller kredsløb?",
    valuesToPredict: [
      value("crp", "CRP", "mg/L", "high", "CRP forventes forhøjet efter flere dages inflammatorisk påvirkning."),
      value("ph", "pH", "uden enhed", "reference", "pH kan fortsat ligge i referenceområdet."),
      value("pco2", "pCO₂", "kPa", "reference", "Uden tegn på ændret ventilation forventes pCO₂ ofte i referenceområdet."),
      value("hco3", "HCO₃⁻", "mmol/L", "reference", "HCO₃⁻ forventes ofte i referenceområdet uden metabolisk påvirkning."),
      value("be", "BE", "mmol/L", "reference", "BE forventes ofte uden tydelig forskydning."),
      value("lactate", "Laktat", "mmol/L", "uncertain", "CRP kan ikke afgøre, om laktat er påvirket."),
    ],
    acceptedAlternatives: { crp: ["uncertain"], ph: ["uncertain"], pco2: ["uncertain"], hco3: ["uncertain"], be: ["uncertain"] },
    keyLearningPoint: "CRP kan støtte mistanken om inflammation, selv om VGAS ellers er bredt upåfaldende.",
    commonPitfall: "At bruge CRP alene som mål for årsag eller akut alvorlighed.",
    prehospitalRelevance: "Videregiv CRP sammen med sygdomsvarighed, vitalparametre og klinisk udvikling.",
    limitation: "CRP er uspecifik og en upåfaldende VGAS udelukker ikke en klinisk påvirket patient.",
  },
  {
    id: "pattern-lactate-after-strain", title: "Laktatstigning uden tydelig acidæmi", neutralTitle: "Mønstercase", level: "intermediate", patternId: "hypoperfusion-elevated-lactate",
    scenario: "Patienten er lige kommet i mål efter en hård spurt på cykel. Vejrtrækningen falder til ro, og patienten er vågen.",
    taskPrompt: "Hvad er sandsynligt i en prøve taget kort efter belastningen?",
    valuesToPredict: [
      value("lactate", "Laktat", "mmol/L", "high", "Laktat kan fortsat være forhøjet kort efter kraftigt muskelarbejde."),
      value("ph", "pH", "uden enhed", "reference", "pH kan være i referenceområdet, selv om laktat er forhøjet."),
      value("be", "BE", "mmol/L", "uncertain", "BE kan være let negativ eller ligge i referenceområdet."),
      value("pco2", "pCO₂", "kPa", "uncertain", "pCO₂ afhænger af ventilationen på prøvetidspunktet."),
    ],
    acceptedAlternatives: { lactate: ["uncertain"], ph: ["low", "uncertain"], be: ["low", "reference"], pco2: ["low", "reference"] },
    keyLearningPoint: "Laktat kan være forhøjet, selv om pH ligger i intervallet. En enkelt værdi forklarer ikke årsagen.",
    commonPitfall: "At tolke en enkelt laktatværdi uden tidspunkt, klinisk udvikling og prøvekvalitet.",
    prehospitalRelevance: "Se målingen sammen med hændelsesforløb, perfusion og ændringer undervejs.",
    limitation: "Én prøve kan ikke sikkert afgøre årsagen eller vise, om laktat er på vej op eller ned.",
  },
  {
    id: "pattern-renal-hyperkalaemia", title: "Hyperkaliæmi ved nyrepåvirkning", neutralTitle: "Mønstercase", level: "advanced", patternId: "renal-electrolyte-disturbance",
    scenario: "En 41-årig mand i dialyse er udeblevet fra sin seneste behandling. Han er usædvanligt svag og har næsten ingen urinproduktion.",
    taskPrompt: "Hvilket mønster kan følge af utilstrækkelig udskillelse via nyrerne?",
    valuesToPredict: [
      value("potassium", "K⁺", "mmol/L", "high", "Når nyrerne udskiller for lidt kalium, kan det ophobes. Svaghed alene afslører ikke kaliumværdien."),
      value("creatinine", "Kreatinin", "µmol/L", "high", "Kreatinin forventes forhøjet ved den beskrevne nyrepåvirkning."),
      value("urea", "Karbamid", "mmol/L", "high", "Karbamid er ofte forhøjet, men påvirkes også af andre forhold."),
      value("hco3", "HCO₃⁻", "mmol/L", "uncertain", "Bikarbonat kan være lavt, men afhænger af graden og varigheden af nyrepåvirkningen."),
      value("ph", "pH", "uden enhed", "uncertain", "pH kan være lav eller ligge i referenceområdet afhængigt af samtidige processer."),
    ],
    acceptedAlternatives: { potassium: ["uncertain"], hco3: ["low"], ph: ["low", "reference"] },
    keyLearningPoint: "Kalium og nyretal kan være forhøjede, mens syre-base-påvirkningen afhænger af patientens tidligere værdier, varighed og samtidige processer.",
    commonPitfall: "At overse prøvekvalitet eller kalde nyrepåvirkningen akut uden tidligere værdier.",
    prehospitalRelevance: "Kalium skal ses sammen med EKG, medicin, prøvekvalitet og klinisk udvikling.",
    limitation: "En enkelt prøve kan ikke sikkert vise varighed, årsag eller ændring fra patientens normale niveau.",
  },
  {
    id: "pattern-mixed-respiratory-circulatory-strain", title: "Samtidig respiratorisk og kredsløbsmæssig belastning", neutralTitle: "Mønstercase", level: "advanced", patternId: "mixed-or-uncertain",
    scenario: "Patienten er kold og klam med langsom kapillærrespons og hurtig puls. Vejrtrækningen er både hurtig og dyb.",
    taskPrompt: "Hvad er sandsynligt, når både vævsperfusion og ventilation er ændret?",
    valuesToPredict: [
      value("lactate", "Laktat", "mmol/L", "high", "Det kredsløbsmæssige belastningsbillede gør forhøjet laktat sandsynligt."),
      value("ph", "pH", "uden enhed", "uncertain", "Lavt bikarbonat og lav pCO₂ kan trække pH i hver sin retning."),
      value("pco2", "pCO₂", "kPa", "low", "Takypnø med øget ventilation sænker ofte pCO₂."),
      value("hco3", "HCO₃⁻", "mmol/L", "uncertain", "Bikarbonat kan være lavt ved metabolisk påvirkning, men kan ikke forudsiges sikkert."),
      value("be", "BE", "mmol/L", "uncertain", "BE kan være negativ ved metabolisk påvirkning, men graden er ukendt."),
    ],
    acceptedAlternatives: { lactate: ["uncertain"], ph: ["low", "reference"], pco2: ["uncertain"], hco3: ["low"], be: ["low"] },
    keyLearningPoint: "I et blandet billede kan pH skjule modsatrettede processer, så de enkelte værdier skal vurderes hver for sig.",
    commonPitfall: "At kalde en næsten normal pH for en normal syre-base-status.",
    prehospitalRelevance: "Sammenhold prøven med ventilation, perfusion, vitalparametre og udvikling over tid.",
    limitation: "Årsag og bidraget fra hver proces kan ikke vurderes sikkert ud fra én venøs prøve.",
  },
];

export function buildBloodGasPatternTrainingDeck(cases = bloodGasPatternTrainingCases, random: () => number = Math.random) {
  const deck = [...cases];
  for (let index = deck.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [deck[index], deck[swapIndex]] = [deck[swapIndex], deck[index]];
  }
  return deck;
}
