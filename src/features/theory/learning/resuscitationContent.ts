import type { LearningSubject, Source } from "./types";

const checked = "2026-12-14";
const source = (id: string, title: string, url: string, scope: Source["scope"] = "clinical"): Source => ({ id, title, url, scope, checked });
const root = "https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/";
const S = {
  danish: source("resuscitation-drg-bls-2025", "Dansk Råd for Genoplivning · ERC 2025, basal genoplivning af voksne", "https://genoplivning.dk/wp-content/uploads/2026/02/ERC-BLS-Guideline-2025-final.pdf", "national"),
  algorithm: source("resuscitation-drg-algorithm-2025", "Dansk Råd for Genoplivning · Basal genoplivning, algoritme 2025", "https://genoplivning.dk/wp-content/uploads/2025/10/3-Universal-BLS-algorithm_A_DA_V1.0.pdf", "national"),
  bls: source("resuscitation-rcuk-bls-2025", "Resuscitation Council UK 2025 · Adult basic life support", root + "adult-basic-life-support-guidelines"),
  als: source("resuscitation-rcuk-als-2025", "Resuscitation Council UK 2025 · Adult advanced life support", root + "adult-advanced-life-support-guidelines"),
  rosc: source("resuscitation-rcuk-rosc-2025", "Resuscitation Council UK 2025 · Post-resuscitation care", root + "post-resuscitation-care-guidelines"),
  abcde: source("resuscitation-rcuk-abcde", "Resuscitation Council UK · The ABCDE approach", "https://www.resus.org.uk/library/abcde-approach"),
  gas: source("resuscitation-os-gas", "OpenStax · Gas exchange, 22.4", "https://openstax.org/books/anatomy-and-physiology-2e/pages/22-4-gas-exchange", "physiology"),
  electrical: source("resuscitation-os-electrical", "OpenStax · Cardiac muscle and electrical activity, 19.2", "https://openstax.org/books/anatomy-and-physiology-2e/pages/19-2-cardiac-muscle-and-electrical-activity", "physiology"),
};
const sources = (...keys: (keyof typeof S)[]) => keys.map(key => S[key]);

export const resuscitationSubject: LearningSubject = {
  id: "resuscitation", title: "Hjertestop og genoplivning",
  description: "Erkend hjertestop hos voksne, forstå HLR-kvalitet og rytmegrupper, og følg patienten efter ROSC.",
  area: "Undersøgelse og behandling", illustration: "heart-conduction",
  curriculum: { subject: "Præhospitalt virke 1–3 og 6", pages: [30, 34, 38, 47], note: "Fire oprindelige emner bevares. Forløbet gælder voksne; efterbehandling er fordybelse på Behandler-niveau." },
  topics: [
    {
      id: "resuscitation-recognition", title: "Erkend hjertestop",
      objective: "Genkend kombinationen af manglende respons og unormal vejrtrækning, og forklar den tidlige fælles indsats.",
      minutes: 6, level: "Elev", legacyLessonIds: ["clinical-recognise-arrest"],
      steps: [
        {
          id: "resuscitation-recognition-response", title: "Manglende respons kræver tidlig hjælp",
          body: ["Sørg for sikker adgang, og undersøg respons. En voksen, der ikke reagerer, kræver straks hjælp.", "Ring 112 på højttaler, mens du vurderer vejrtrækningen. I et professionelt team aktiveres den relevante hjælp. Alarmering skal ikke vente på, at unormal vejrtrækning er bekræftet."],
          sourceIds: [S.algorithm.id, S.danish.id],
          illustration: { id: "neuro-brain", focus: ["cerebrum"], caption: "Undersøg respons tidligt hos en kollapset person." },
        },
        {
          id: "resuscitation-recognition-breathing", title: "Gisp er ikke normal vejrtrækning",
          body: ["Skab fri luftvej og undersøg, om vejrtrækningen er normal. Spredte gisp, langsom besværet respiration eller andre unormale mønstre kan forekomme ved hjertestop.", "Manglende respons sammen med manglende eller unormal vejrtrækning skal føre til mistanke om hjertestop og hurtig HLR. Vent ikke på, at alle bevægelser er væk."],
          sourceIds: [S.danish.id, S.bls.id],
          illustration: { id: "resp-airways", focus: ["tongue", "pharynx", "trachea"], caption: "Følg luftens passage fra mund og svælg mod trachea." },
          terms: [{ term: "Agonal respiration", definition: "Unormale, ofte spredte gisp, som kan ses ved hjertestop og ikke tæller som normal vejrtrækning." }],
        },
        {
          id: "resuscitation-recognition-movement", title: "Kortvarige kramper kan vildlede",
          body: ["Krampeagtige bevægelser kan forekomme omkring starten af et hjertestop. Når bevægelserne ophører, skal respons og vejrtrækning vurderes.", "Beskriv det, du ser: reagerer personen, og er vejrtrækningen normal? Et vidnes ord som ‘krampe’ eller ‘han trækker vejret lidt’ afslutter ikke vurderingen."],
          sourceIds: [S.danish.id, S.bls.id],
        },
        {
          id: "resuscitation-recognition-team", title: "Hjælp, HLR og hjertestarter hænger sammen",
          body: ["Start HLR ved erkendt hjertestop. Hvis I er flere, kan en anden hente en hjertestarter, mens indsatsen fortsætter. Tilslut den, så snart den er tilgængelig, og følg instruktionerne.", "Fordel opgaver tydeligt: hvem ringer, hvem starter HLR, og hvem henter AED? Det mindsker risikoen for, at alle forventer, at en anden handler."],
          sourceIds: [S.algorithm.id, S.danish.id, S.abcde.id],
        },
        {
          id: "resuscitation-recognition-check", title: "Brug tegnene, ikke ventetiden",
          body: ["Ved tvivl kan den sundhedsfaglige visitator hjælpe med erkendelse og HLR. En ukontaktbar person med unormal vejrtrækning skal ikke blot lægges til observation."],
          sourceIds: [S.danish.id, S.bls.id],
          check: {
            id: "theory-resuscitation-gasp-check", kind: "choice", prompt: "En voksen reagerer ikke og tager enkelte langsomme gisp. Hvad passer bedst?",
            options: [{ id: "normal", text: "Gispene viser tilstrækkelig normal vejrtrækning" }, { id: "arrest", text: "Mistænk hjertestop, tilkald hjælp og start HLR" }, { id: "observe", text: "Observer, til gispene er helt ophørt" }], correct: "arrest",
            explanation: "Gisp hos en ukontaktbar person er ikke normal vejrtrækning. Det må ikke forsinke alarmering og HLR.",
            concept: "Agonal respiration kan ledsage hjertestop", revisitStepId: "resuscitation-recognition-breathing", sourceIds: [S.danish.id, S.bls.id],
          },
        },
      ],
      assessment: [
        {
          id: "theory-resuscitation-call-early", kind: "choice", prompt: "Du er alene med din telefon hos en voksen, der ikke reagerer. Hvornår skal du ringe 112 i 2025-forløbet?",
          options: [{ id: "after-aed", text: "Først når du har hentet en hjertestarter" }, { id: "after-proof", text: "Først efter fuld sikkerhed om hjertestop" }, { id: "now", text: "Straks; sæt gerne højttaler på og vurder vejrtrækningen undervejs" }], correct: "now",
          explanation: "Manglende respons udløser tidlig alarmering. Opkaldet skal ikke vente på, at vejrtrækningen er klassificeret med fuld sikkerhed.",
          concept: "Tidlig alarmering ved manglende respons", revisitStepId: "resuscitation-recognition-response", sourceIds: [S.algorithm.id, S.danish.id],
        },
        {
          id: "theory-resuscitation-observation-classify", kind: "classify", prompt: "Sortér de beskrevne observationer. Kategorien ‘vågen’ betyder ikke, at personen er rask.",
          items: [{ id: "gasps", text: "Reagerer ikke; enkelte langsomme gisp" }, { id: "no-breaths", text: "Reagerer ikke; ingen vejrtrækning" }, { id: "speaks", text: "Er vågen og svarer i hele sætninger" }],
          categories: [{ id: "awake", text: "Vågen; vurder øvrig sygdom" }, { id: "suspect-arrest", text: "Mistænk hjertestop og start HLR" }],
          correct: { gasps: "suspect-arrest", "no-breaths": "suspect-arrest", speaks: "awake" },
          explanation: "Manglende respons med unormal eller ophørt vejrtrækning er afgørende. Den vågne person vurderes efter sin øvrige tilstand.",
          concept: "Respons og vejrtrækning i sammenhæng", revisitStepId: "resuscitation-recognition-breathing", sourceIds: [S.danish.id, S.abcde.id],
        },
        {
          id: "theory-resuscitation-parallel-help", kind: "multi", prompt: "I er flere ved et erkendt hjertestop. Hvilke to handlinger bør understøtte den igangværende HLR?",
          options: [{ id: "call", text: "Sørg for, at 112 eller relevant akut hjælp er tilkaldt" }, { id: "wait-aed", text: "Alle afventer hjertestarteren, før HLR påbegyndes" }, { id: "fetch-aed", text: "Lad en anden hente AED, og følg den ved tilslutning" }, { id: "name-rhythm", text: "Vent på et præcist rytmenavn før videre indsats" }], correct: ["call", "fetch-aed"],
          explanation: "Alarmering, HLR og tidlig AED-brug støtter hinanden. Tydelige opgaver hjælper teamet med at få dem til at ske.",
          concept: "Fælles tidlig indsats", revisitStepId: "resuscitation-recognition-team", sourceIds: [S.algorithm.id, S.danish.id],
        },
        {
          id: "theory-resuscitation-recognition-oral", kind: "oral", prompt: "Et vidne siger: ‘Han krampede og trækker stadig vejret lidt.’ Forklar, hvilke observationer du skal afklare, og hvorfor tiden er vigtig.",
          points: ["Afklar respons og om vejrtrækningen er normal; korte krampeagtige bevægelser kan forekomme ved hjertestop.", "Spredte gisp tæller ikke som normal vejrtrækning hos den ukontaktbare.", "Tilkald hjælp tidligt, start HLR ved mistanke om hjertestop og få AED tilsluttet hurtigt."],
          explanation: "Din forklaring omsætter vidnets ord til konkrete observationer og handlinger.",
          concept: "Genkend hjertestop trods vildledende tegn", revisitStepId: "resuscitation-recognition-movement", sourceIds: [S.danish.id, S.bls.id],
        },
      ],
      sources: sources("danish", "algorithm", "bls", "abcde"),
      review: { status: "independent-review-required", notes: ["Kontrollér mod dansk ERC 2025, især alarmering før fuld vejrtrækningsafklaring, gisp og krampeagtig debut. Voksenforløb; ingen børne- eller druknealgoritme. Quizzen erstatter ikke praktisk HLR-træning."] },
    },
    {
      id: "resuscitation-cpr-quality", title: "Hvad gør HLR effektiv?",
      objective: "Forbind kompressionskvalitet, ventilation og samarbejde med målet om blodstrøm under genoplivning.",
      minutes: 6, level: "Elev", legacyLessonIds: ["clinical-cpr-quality"], prerequisites: ["resuscitation-recognition"],
      steps: [
        {
          id: "resuscitation-quality-purpose", title: "Skab blodstrøm, mens årsagen behandles",
          body: ["Brystkompressioner skal skabe blodstrøm under hjertestoppet. Ventilation tilfører luft til gasudvekslingen. Begge dele indgår i at støtte organernes iltforsyning.", "HLR-kvalitet handler derfor både om selve trykkene og om at undgå unødvendige pauser. En tilsluttet monitor kan ikke erstatte denne indsats."],
          sourceIds: [S.als.id, S.gas.id],
          illustration: { id: "heart-internal", focus: ["aorta", "lv"], caption: "Kredsløbet skal understøttes. Billedet viser ikke håndplacering eller en kompressionsteknik." },
        },
        {
          id: "resuscitation-quality-compression", title: "Tempo og dybde har hver sit mål",
          body: ["Ved HLR til voksne er målet 100–120 brystkompressioner/min og en dybde på mindst 5 cm, men højst 6 cm. Håndroden placeres på nederste halvdel af brystbenet.", "For højt tempo kan gøre det svært at holde god dybde og slip. Øv kombinationen med praktisk feedback; et korrekt frekvenstal dokumenterer ikke alene god HLR."],
          sourceIds: [S.danish.id, S.bls.id],
        },
        {
          id: "resuscitation-quality-recoil", title: "Slip helt og begræns pauserne",
          body: ["Lad brystkassen vende helt tilbage efter hvert tryk, og undgå at læne dig på den mellem kompressionerne. Bevar kontakten med hænderne.", "Planlæg opgaver og skift, så kompressionerne afbrydes mindst muligt. Når I er flere, gør en tydelig aftale om afløser det lettere at opdage og håndtere faldende kvalitet."],
          sourceIds: [S.danish.id, S.als.id, S.abcde.id],
        },
        {
          id: "resuscitation-quality-ventilation", title: "Giv plads til effektiv ventilation",
          body: ["Ved basal HLR til voksne giver en person, som er uddannet i indblæsninger, 30 kompressioner efterfulgt af 2 indblæsninger. Giv luft nok til, at brystkassen netop begynder at hæve sig; undgå overdreven ventilation.", "En person uden denne træning kan give kontinuerlige brystkompressioner med vejledning. Avancerede luftveje ændrer forløbet og håndteres efter ALS-træning og instruks."],
          sourceIds: [S.danish.id, S.bls.id, S.als.id],
          illustration: { id: "resp-lungs", focus: ["trachea", "main-bronchi"], caption: "Følg luftvejen fra trachea gennem hovedbronkierne til lungerne." },
        },
        {
          id: "resuscitation-quality-check", title: "Gør feedback konkret",
          body: ["Brug konkrete observationer: tempo, dybde, fuldt slip, pauser og brystkassens bevægelse ved ventilation. Sig, hvad der skal justeres, og følg om kvaliteten bliver bedre."],
          sourceIds: [S.danish.id, S.als.id],
          check: {
            id: "theory-resuscitation-quality-recoil", kind: "choice", prompt: "Kompressionerne har passende tempo, men hjælperen læner sig på brystkassen mellem trykkene. Hvilken feedback passer?",
            options: [{ id: "full-recoil", text: "Lad brystkassen vende helt tilbage uden at læne dig på den" }, { id: "faster", text: "Øg tempoet for at kompensere" }, { id: "ignore", text: "Frekvensen er passende, så teknikken behøver ingen ændring" }], correct: "full-recoil",
            explanation: "Fuldt slip er et selvstændigt kvalitetsmål. Korrekt tempo ophæver ikke behovet for at rette en anden fejl.",
            concept: "Flere samtidige kvalitetsmål", revisitStepId: "resuscitation-quality-recoil", sourceIds: [S.danish.id, S.bls.id],
          },
        },
      ],
      assessment: [
        {
          id: "theory-resuscitation-quality-rate", kind: "scale", prompt: "Indstil en anbefalet kompressionsfrekvens til HLR hos en voksen.",
          min: 60, max: 160, step: 10, answer: 110, tolerance: 10, unit: "kompressioner/min",
          explanation: "Det anbefalede interval er 100–120/min. Dybde, fuldt slip og korte pauser skal samtidig være i orden.",
          concept: "Kompressionsfrekvens hos voksne", revisitStepId: "resuscitation-quality-compression", sourceIds: [S.danish.id, S.bls.id],
        },
        {
          id: "theory-resuscitation-quality-improvements", kind: "multi", prompt: "Hvilke to handlinger understøtter effektiv HLR?",
          options: [{ id: "overventilate", text: "Gør hver indblæsning så stor som muligt" }, { id: "release", text: "Fjern den vedvarende belastning mellem kompressionerne" }, { id: "pause-long", text: "Hold en lang pause for at aftale alle næste opgaver" }, { id: "prepare", text: "Forbered opgaver og afløser, så unødvendige pauser begrænses" }], correct: ["release", "prepare"],
          explanation: "Komplet recoil og færre unødvendige pauser understøtter kompressionskvaliteten. Overdreven ventilation er ikke et kvalitetsmål.",
          concept: "Ret fejl uden at skabe nye pauser", revisitStepId: "resuscitation-quality-check", sourceIds: [S.danish.id, S.als.id],
        },
        {
          id: "theory-resuscitation-quality-breaths", kind: "choice", prompt: "Du giver basal HLR til en voksen og er uddannet i indblæsninger. Hvilket svar passer til dette forløb?",
          options: [{ id: "fifteen-two", text: "15 kompressioner og 2 indblæsninger" }, { id: "thirty-five", text: "30 kompressioner og 5 indblæsninger" }, { id: "thirty-two", text: "30 kompressioner og 2 indblæsninger med netop synlig brysthævning" }], correct: "thirty-two",
          explanation: "Det angivne basale voksenforløb er 30:2 for personer trænet i indblæsninger. Dette spørgsmål beskriver ikke HLR efter anlæggelse af en avanceret luftvej.",
          concept: "Ventilation i basal HLR til voksne", revisitStepId: "resuscitation-quality-ventilation", sourceIds: [S.danish.id, S.bls.id],
        },
        {
          id: "theory-resuscitation-quality-oral", kind: "oral", prompt: "Du skal give en makker kort feedback under HLR-træning. Nævn de vigtigste kompressionsmål og én ting, der gør samarbejdet mere effektivt.",
          points: ["100–120/min, dybde 5–6 cm og fuldt slip uden at læne sig på brystkassen.", "Begræns unødvendige pauser og giv effektiv ventilation efter det relevante forløb.", "Fordel opgaver og forbered afløser, så kvaliteten kan fastholdes."],
          explanation: "Konkrete observationer gør feedback anvendelig. Den praktiske teknik skal vurderes ved træning, ikke alene i en quiz.",
          concept: "Kvalitet og samarbejde", revisitStepId: "resuscitation-quality-check", sourceIds: [S.danish.id, S.als.id, S.abcde.id],
        },
      ],
      sources: sources("danish", "bls", "als", "abcde", "gas"),
      review: { status: "independent-review-required", notes: ["Uafhængig HLR-underviser skal kontrollere alle voksenmål og grænsen mellem basal og avanceret luftvej. Ingen håndplacering markeres på et anatomisk hjertebillede. Praktisk kunnen vurderes ikke af selvtest."] },
    },
    {
      id: "resuscitation-rhythms", title: "Stødbar og ikke-stødbar rytme",
      objective: "Skeln mellem rytmegrupperne ved hjertestop og forklar, hvorfor ingen af dem ophæver behovet for HLR og årsagsbehandling.",
      minutes: 7, level: "Elev", legacyLessonIds: ["clinical-arrest-rhythms"], prerequisites: ["resuscitation-recognition", "resuscitation-cpr-quality"],
      steps: [
        {
          id: "resuscitation-rhythms-circulation", title: "En kurve er ikke en puls",
          body: ["Hjertestop er en klinisk tilstand. EKG hjælper teamet med at vælge rytmeforløb, men elektrisk aktivitet alene viser ikke, at hjertet skaber effektiv cirkulation.", "PEA betyder pulsløs elektrisk aktivitet: der er elektrisk aktivitet, men ingen effektiv puls. Et organiseret monitorbillede må derfor ikke afslutte hjertestopvurderingen."],
          sourceIds: [S.als.id, S.electrical.id],
          illustration: { id: "heart-conduction", focus: ["sa", "av", "purkinje"], caption: "Det normale ledningsvæv er vist her som baggrund for forskellen mellem signal og blodstrøm." },
          terms: [{ term: "PEA", definition: "Pulsløs elektrisk aktivitet: elektrisk aktivitet uden effektiv puls." }],
        },
        {
          id: "resuscitation-rhythms-groups", title: "To rytmegrupper ved hjertestop",
          body: ["Ventrikelflimren (VF) og pulsløs ventrikulær takykardi (pVT) er stødbare rytmer. Asystoli og PEA er ikke-stødbare.", "Ordet pulsløs er afgørende ved VT. VT med puls vurderes efter patientens kliniske tilstand i et andet forløb end hjertestop."],
          sourceIds: [S.als.id],
        },
        {
          id: "resuscitation-rhythms-shock", title: "Et stød erstatter ikke kompressioner",
          body: ["Defibrillering bruges mod de stødbare rytmer. Efter et stød genoptages HLR straks efter apparatets og teamets forløb; et afgivet stød beviser ikke, at en puls er kommet tilbage.", "Følg AED's instruktioner. Ingen må berøre patienten under analyse og stød; øvrige unødvendige pauser begrænses."],
          sourceIds: [S.danish.id, S.bls.id, S.als.id],
          illustration: { id: "heart-internal", focus: ["rv", "lv"], caption: "Målet er effektiv mekanisk cirkulation. Et elektrisk stød er ikke i sig selv dokumentation for dette." },
        },
        {
          id: "resuscitation-rhythms-causes", title: "Ikke-stødbar betyder fortsat indsats",
          body: ["Ved PEA og asystoli fortsætter genoplivningsindsatsen uden defibrillering af disse rytmer. Teamet leder samtidig efter årsager, der kan behandles.", "Hypoksi, hypovolæmi, elektrolytforstyrrelser og mekaniske hindringer som tamponade er eksempler. Det er eksempler, ikke en komplet ALS-algoritme."],
          sourceIds: [S.als.id],
          clinical: "Rytmefortolkning, medicin, energivalg og behandling af reversible årsager kræver relevant uddannelse og den gældende instruks.",
        },
        {
          id: "resuscitation-rhythms-check", title: "Vurder tegn på ROSC samlet",
          body: ["En ændret kurve eller stigende udåndet CO₂ kan vække mistanke om ROSC. Beslutningen bygger på flere kliniske og fysiologiske tegn, så kompressionerne ikke stoppes på grund af ét tal alene."],
          sourceIds: [S.als.id],
          check: {
            id: "theory-resuscitation-etco2-alone", kind: "choice", prompt: "ETCO₂ stiger under HLR, men der er endnu ingen andre tegn på ROSC. Hvad er den holdbare slutning?",
            options: [{ id: "stop", text: "Stands straks kompressionerne alene på grund af tallet" }, { id: "possible", text: "ROSC er mulig; vurder flere tegn og undgå stop alene på dette grundlag" }, { id: "certain", text: "Effektiv cirkulation er sikkert genoprettet" }], correct: "possible",
            explanation: "En ETCO₂-stigning kan være et signal, men bør ikke alene udløse afbrydelse af kompressionerne.",
            concept: "ROSC kræver samlet vurdering", revisitStepId: "resuscitation-rhythms-check", sourceIds: [S.als.id],
          },
        },
      ],
      assessment: [
        {
          id: "theory-resuscitation-rhythm-groups", kind: "classify", prompt: "Sortér de angivne rytmer hos en patient med hjertestop.",
          items: [{ id: "vf", text: "Ventrikelflimren (VF)" }, { id: "pvt", text: "Pulsløs VT" }, { id: "asystole", text: "Asystoli" }],
          categories: [{ id: "nonshockable", text: "Ikke-stødbar" }, { id: "shockable", text: "Stødbar" }],
          correct: { vf: "shockable", pvt: "shockable", asystole: "nonshockable" },
          explanation: "VF og pulsløs VT er stødbare. PEA og asystoli er ikke-stødbare; det betyder ikke, at genoplivning ophører.",
          concept: "Rytmegrupper ved hjertestop", revisitStepId: "resuscitation-rhythms-groups", sourceIds: [S.als.id],
        },
        {
          id: "theory-resuscitation-pea-circulation", kind: "choice", prompt: "Et uddannet team konstaterer PEA. Hvilket udsagn beskriver situationen?",
          options: [{ id: "electrical-no-pulse", text: "Der er elektrisk aktivitet, men ingen effektiv puls" }, { id: "pulse-guaranteed", text: "EKG beviser en effektiv puls" }, { id: "shock-flatline", text: "PEA behandles som en stødbar rytme alene på grund af QRS-komplekser" }], correct: "electrical-no-pulse",
          explanation: "PEA illustrerer forskellen mellem elektrisk og mekanisk aktivitet. Rytmen er ikke-stødbar i hjertestopforløbet.",
          concept: "PEA og mekanisk cirkulation", revisitStepId: "resuscitation-rhythms-circulation", sourceIds: [S.als.id],
        },
        {
          id: "theory-resuscitation-after-shock", kind: "multi", prompt: "Hvilke to udsagn gælder i det almindelige voksenforløb, når AED netop har afgivet stød?",
          options: [{ id: "pulse-proof", text: "Stødet beviser, at patienten nu har puls" }, { id: "resume", text: "Genoptag HLR straks efter AED's instruktion" }, { id: "observe-first", text: "Hold en længere observationspause for at se, om stødet virker" }, { id: "continue-plan", text: "Fortsæt det instruerede forløb; ROSC er endnu ikke dokumenteret af stødet alene" }], correct: ["resume", "continue-plan"],
          explanation: "Et stød er en intervention, ikke et ROSC-fund. HLR genoptages med mindst mulig forsinkelse.",
          concept: "Genoptag HLR efter stød", revisitStepId: "resuscitation-rhythms-shock", sourceIds: [S.danish.id, S.bls.id, S.als.id],
        },
        {
          id: "theory-resuscitation-rhythms-oral", kind: "oral", prompt: "Forklar, hvorfor ‘ikke-stødbar’ ikke betyder ‘ingen behandling’, og hvorfor ordet ‘pulsløs’ skal med, når du kalder VT stødbar i hjertestopforløbet.",
          points: ["Ved PEA og asystoli fortsætter HLR og søgning efter behandlingsbare årsager efter ALS-forløbet.", "VF og pulsløs VT er de stødbare hjertestoprytmer.", "VT med puls er en anden klinisk situation og vurderes ud fra rytme og patientens tilstand."],
          explanation: "Rytmegruppen fortæller om defibrillering i hjertestopforløbet. Den siger ikke, at de øvrige indsatser er unødvendige.",
          concept: "Rytmegruppe og fortsat genoplivning", revisitStepId: "resuscitation-rhythms-causes", sourceIds: [S.als.id],
        },
      ],
      sources: sources("als", "danish", "bls", "electrical"),
      review: { status: "independent-review-required", notes: ["Kontrollér rytmegrupper, PEA-definition, ETCO₂-begrænsning og umiddelbar genoptagelse af HLR. Der vises ingen kunstigt tegnede VF/VT-strimler eller energidoser. Spørgsmålene giver rytmen som tekst, så de ikke foregiver træning i visuel EKG-diagnose."] },
    },
    {
      id: "resuscitation-rosc", title: "Fordybelse: efter genoprettet cirkulation",
      objective: "Forklar, hvorfor ROSC starter en ny kritisk fase med fortsat støtte, overvågning og årsagsafklaring.",
      minutes: 7, level: "Behandler", legacyLessonIds: ["clinical-rosc"], prerequisites: ["resuscitation-rhythms"],
      steps: [
        {
          id: "resuscitation-rosc-transition", title: "ROSC er begyndelsen på næste fase",
          body: ["ROSC betyder genoprettet spontan cirkulation. Det er et vigtigt skift, men fortæller ikke, at årsagen er løst, eller at organerne fungerer normalt.", "Fortsæt straks med systematisk vurdering og støtte af luftvej, respiration og kredsløb. Følg udviklingen tæt, fordi patienten kan forværres igen."],
          sourceIds: [S.rosc.id, S.abcde.id],
          illustration: { id: "heart-internal", focus: ["lv", "aorta"], caption: "Følg blodets vej fra venstre ventrikel til aorta og kroppens organer." },
          terms: [{ term: "ROSC", definition: "Return of spontaneous circulation: genoprettet spontan cirkulation." }],
        },
        {
          id: "resuscitation-rosc-breathing", title: "Iltning og ventilation skal følges",
          body: ["Luftvejs- og ventilationsstøtte kan stadig være nødvendig. Umiddelbart efter ROSC bruges højeste tilgængelige iltkoncentration, indtil iltningen kan måles pålideligt.", "Når SpO₂ er pålidelig, anbefaler ERC/RCUK 2025 titrering mod 94–98 %. Undgå både hypoksæmi og hyperoksæmi. En normal SpO₂ viser ikke, om CO₂-udskillelsen er passende."],
          sourceIds: [S.rosc.id, S.abcde.id],
          illustration: { id: "resp-alveoli", focus: ["alveoli", "capillary-bed"], caption: "Luft og blodstrøm mødes ved alveolerne." },
        },
        {
          id: "resuscitation-rosc-circulation", title: "Følg perfusionen og søg årsagen",
          body: ["Efter ROSC skal hypotension undgås, og cirkulationen vurderes gentagne gange. Puls, blodtryk, bevidsthed og øvrige fund skal læses som et forløb.", "EKG og oplysninger om tiden før hjertestoppet bidrager til årsagsafklaring. En puls fortæller ikke, om der stadig er eksempelvis koronar iskæmi eller en anden udløsende sygdom."],
          sourceIds: [S.rosc.id, S.abcde.id],
        },
        {
          id: "resuscitation-rosc-brain", title: "Bevidstløshed er ikke en tidlig prognose",
          body: ["Hjernen er sårbar efter hjertestop. Følg bevidsthed, temperatur og kramper, mens iltning og perfusion understøttes. Hos fortsat komatøse patienter indgår forebyggelse af feber i efterbehandlingen.", "En tidlig bevidsthedsvurdering kan påvirkes af mange forhold, herunder sedation. Prognose må ikke afgøres ud fra ét tidligt fund; den kræver en senere, samlet specialistvurdering."],
          sourceIds: [S.rosc.id],
          illustration: { id: "neuro-brain", focus: ["cerebrum", "brainstem"], caption: "Fortsat støtte af iltning og perfusion skal beskytte hjernens funktion." },
        },
        {
          id: "resuscitation-rosc-handover", title: "Overlevér et tidsforløb",
          body: ["Giv modtageren en klar tidslinje: kollaps eller fund, begyndt HLR, relevante rytmer og indsatser, ROSC samt patientens aktuelle ABCDE og ændringer.", "Markér usikre tidspunkter som usikre. Det er bedre at skelne mellem kendte og anslåede oplysninger end at give falsk præcision."],
          sourceIds: [S.rosc.id, S.abcde.id],
          check: {
            id: "theory-resuscitation-rosc-prognosis", kind: "choice", prompt: "En patient er fortsat bevidstløs kort efter ROSC. Hvad kan du konkludere nu?",
            options: [{ id: "poor-certain", text: "Det beviser en dårlig neurologisk prognose" }, { id: "needs-support", text: "Patienten kræver fortsat støtte og vurdering; ét tidligt fund afgør ikke prognosen" }, { id: "well", text: "Puls betyder, at den kritiske fase er overstået" }], correct: "needs-support",
            explanation: "Tidlig bevidstløshed skal føre til fortsat omhyggelig behandling og vurdering. Neurologisk prognose kræver flere modaliteter og passende tidspunkt.",
            concept: "Undgå for tidlig prognose", revisitStepId: "resuscitation-rosc-brain", sourceIds: [S.rosc.id],
          },
        },
      ],
      assessment: [
        {
          id: "theory-resuscitation-rosc-name", kind: "short", prompt: "Hvilken forkortelse betyder ‘genoprettet spontan cirkulation’? Skriv forkortelsen.",
          correct: "ROSC", accepted: [],
          explanation: "ROSC står for return of spontaneous circulation. Det markerer overgang til fortsat behandling efter hjertestoppet.",
          concept: "Betydningen af ROSC", revisitStepId: "resuscitation-rosc-transition", sourceIds: [S.rosc.id],
        },
        {
          id: "theory-resuscitation-rosc-oxygen", kind: "choice", prompt: "Efter ROSC er SpO₂ nu pålidelig. Hvilket mål angiver ERC/RCUK 2025 for ilttitrering i dette voksenforløb?",
          options: [{ id: "94-98", text: "94–98 %" }, { id: "always-100", text: "Altid 100 %, uanset måling og ilttilførsel" }, { id: "88-92-all", text: "88–92 % til alle efter hjertestop" }], correct: "94-98",
          explanation: "Når iltningen kan måles pålideligt, titreres mod 94–98 %. Målet er hverken for lidt eller unødigt meget ilt; ventilationen vurderes særskilt.",
          concept: "Iltmål efter pålidelig måling", revisitStepId: "resuscitation-rosc-breathing", sourceIds: [S.rosc.id],
        },
        {
          id: "theory-resuscitation-rosc-priorities", kind: "multi", prompt: "Hvilke to udsagn passer til tiden efter ROSC?",
          options: [{ id: "done", text: "En spontan puls betyder, at monitorering kan afsluttes" }, { id: "reassess", text: "Luftvej, respiration og kredsløb skal fortsat vurderes og støttes" }, { id: "prognosis", text: "Ét tidligt bevidsthedsfund afgør den endelige prognose" }, { id: "timeline", text: "Tidsforløb, aktuelle fund og ændringer skal følge med i overleveringen" }], correct: ["reassess", "timeline"],
          explanation: "ROSC ophæver ikke risikoen for ny forværring. Fortsat vurdering og en præcis, ærlig overlevering understøtter næste led i behandlingen.",
          concept: "Fortsat kritisk behandling og overlevering", revisitStepId: "resuscitation-rosc-handover", sourceIds: [S.rosc.id, S.abcde.id],
        },
        {
          id: "theory-resuscitation-rosc-oral", kind: "oral", prompt: "Forklar til en ny kollega, hvorfor en tilbagevendt puls ikke er ‘opgaven færdig’. Inddrag respiration, kredsløb og hjernen.",
          points: ["Luftvej og ventilation kan stadig kræve støtte; iltning måles og ilt titreres, når målingen er pålidelig.", "Perfusion og årsagen til hjertestoppet skal fortsat vurderes; forværring kan komme igen.", "Hjernen skal beskyttes, og neurologisk prognose må ikke afgøres af ét tidligt fund."],
          explanation: "ROSC ændrer målet for indsatsen, men patienten kræver fortsat struktureret behandling og observation.",
          concept: "ROSC som ny kritisk fase", revisitStepId: "resuscitation-rosc-transition", sourceIds: [S.rosc.id, S.abcde.id],
        },
      ],
      sources: sources("rosc", "abcde"),
      review: { status: "independent-review-required", notes: ["Kontrollér ERC/RCUK 2025-mål, pålidelighedsbetingelsen for SpO₂ og grænserne for neurologisk prognose. Ingen intensiv protokol, blodtryksbehandling, køleprocedure eller regional destinationsregel indgår."] },
    },
  ],
};
