import type { LearningSubject, Source } from "./types";

const checked = "2026-12-14";
const source = (id: string, title: string, url: string, scope: Source["scope"] = "clinical"): Source => ({ id, title, url, scope, checked });
const S = {
  acs: source("cardiology-esc-acs-2023", "ESC 2023 · Akut koronart syndrom", "https://academic.oup.com/eurheartj/article/44/38/3720/7243210"),
  infarction: source("cardiology-universal-mi-2026", "ESC/ACC/AHA/WHF 2026 · Fifth universal definition of myocardial infarction", "https://academic.oup.com/eurheartj/article/47/40/5911/8766309"),
  failure: source("cardiology-esc-hf-2026", "ESC 2026 · Hjertesvigt, især afsnit 7.3", "https://academic.oup.com/eurheartj/article/47/38/5346/8766302"),
  als: source("cardiology-rcuk-als-2025", "Resuscitation Council UK 2025 · Adult advanced life support", "https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/adult-advanced-life-support-guidelines"),
  abcde: source("cardiology-rcuk-abcde", "Resuscitation Council UK · The ABCDE approach", "https://www.resus.org.uk/library/abcde-approach"),
  shock: source("cardiology-who-bec-shock", "WHO/ICRC · Basic Emergency Care, modul 4: shock", "https://hlh.who.int/docs/librariesprovider4/clinical-care/who-icrc-basic-emergency-care.pdf"),
  electrical: source("cardiology-os-electrical", "OpenStax · Cardiac muscle and electrical activity, 19.2", "https://openstax.org/books/anatomy-and-physiology-2e/pages/19-2-cardiac-muscle-and-electrical-activity", "physiology"),
  output: source("cardiology-os-output", "OpenStax · Cardiac physiology, 19.4", "https://openstax.org/books/anatomy-and-physiology-2e/pages/19-4-cardiac-physiology", "physiology"),
  gas: source("cardiology-os-gas", "OpenStax · Gas exchange, 22.4", "https://openstax.org/books/anatomy-and-physiology-2e/pages/22-4-gas-exchange", "physiology"),
};
const sources = (...keys: (keyof typeof S)[]) => keys.map(key => S[key]);

export const cardiologySubject: LearningSubject = {
  id: "cardiology", title: "Akut hjertesygdom",
  description: "Forbind symptomer, EKG og perfusion, og opdag de slutninger ét enkelt fund ikke kan bære.",
  area: "Sygdomme og patientgrupper", illustration: "heart-internal",
  curriculum: { subject: "Sundheds- og sygdomslære 2–3", pages: [34, 39], note: "De oprindelige fire kliniske emner bevares. Shockmekanismer er fordybelse på Behandler-niveau." },
  topics: [
    {
      id: "cardiology-acs", title: "Koronar iskæmi og akut koronart syndrom",
      objective: "Forklar mistanke om ACS, og skeln mellem symptomer, elektriske fund og påvist myokardieskade.",
      minutes: 7, level: "Elev", legacyLessonIds: ["clinical-acs"],
      steps: [
        {
          id: "cardiology-acs-supply", title: "Når hjertets iltbehov ikke dækkes",
          body: ["Iskæmi opstår, når hjertemusklens iltforsyning ikke dækker behovet. En skade på en aterosklerotisk plaque kan udløse trombedannelse i en koronararterie og føre til infarkt.", "Iskæmi kan også opstå ved en ubalance i udbud og behov uden akut koronartrombose. Derfor betyder hverken iskæmi eller troponinstigning automatisk, at én bestemt mekanisme er bevist."],
          sourceIds: [S.infarction.id, S.acs.id],
          illustration: { id: "heart-internal", focus: ["lv", "aorta"], caption: "Muskelvæggen kræver sin egen blodforsyning. Kranspulsårernes fulde forløb er ikke vist her." },
          terms: [{ term: "Iskæmi", definition: "Utilstrækkelig iltforsyning i forhold til vævets behov." }, { term: "Myokardium", definition: "Hjertets muskelvæv." }],
        },
        {
          id: "cardiology-acs-symptoms", title: "Mønstret er større end brystsmerterne",
          body: ["Trykken i brystet kan ledsages af udstråling, kvalme, koldsved eller åndenød. Nogle patienter har især åndenød eller ubehag uden tydelige brystsmerter.", "Spørg til debut, varighed, udvikling og ledsagesymptomer. Vurdér samtidig ABCDE: en detaljeret smertehistorie må ikke forsinke hjælp ved påvirket respiration eller kredsløb."],
          sourceIds: [S.acs.id, S.abcde.id],
          illustration: { id: "resp-lungs", focus: ["right-lung", "left-lung"], caption: "Åndenød skal vurderes sammen med symptomer og kredsløbsfund." },
        },
        {
          id: "cardiology-acs-ecg", title: "Et EKG er et tidsbillede",
          body: ["Et tidligt 12-aflednings-EKG hjælper med at finde tegn på iskæmi og styre det videre forløb. ACS kan dog forekomme uden vedvarende ST-elevation og med et normalt første EKG.", "Sæt kurven sammen med symptomer og klinisk tilstand. Gentagelser kan blive nødvendige ved fortsat mistanke eller ændringer; et enkelt roligt øjeblik ophæver ikke et bekymrende forløb."],
          sourceIds: [S.acs.id],
          clinical: "Optagelse, konferering og visitation følger den aktuelle lokale instruks. Kurset fastlægger ingen regional behandlingsplan.",
        },
        {
          id: "cardiology-acs-injury", title: "Skade og årsag er to spørgsmål",
          body: ["Troponin kan påvise myokardieskade. Diagnosen akut myokardieinfarkt kræver, at akut skade sættes sammen med evidens for iskæmi; troponin alene fortæller ikke hele årsagen.", "SpO₂ beskriver iltmætningen i det pulserende arterielle blod. En normal SpO₂ viser ikke, at blodet passerer uhindret gennem kranspulsårerne."],
          sourceIds: [S.infarction.id, S.acs.id, S.gas.id],
          illustration: { id: "resp-alveolar-wall", focus: ["erythrocyte", "capillary"], caption: "Erytrocytternes ilt skal transporteres helt frem til det væv, som skal bruge den." },
        },
        {
          id: "cardiology-acs-check", title: "Lad ikke ét fund afslutte vurderingen",
          body: ["Hold to spor åbne: Hvor alvorligt påvirket er patienten nu, og hvad kan forklare forløbet? Symptomer, udvikling, undersøgelse og EKG bidrager med forskellige oplysninger."],
          sourceIds: [S.acs.id, S.abcde.id],
          check: {
            id: "theory-cardiology-acs-normal-ecg", kind: "choice", prompt: "Vedvarende trykken og koldsved, men første EKG uden sikre iskæmitegn. Hvilken slutning holder?",
            options: [{ id: "excluded", text: "ACS er udelukket af det første EKG" }, { id: "repeat-only", text: "Alle andre undersøgelser kan vente på næste EKG" }, { id: "integrate", text: "Mistanken vurderes fortsat ud fra hele forløbet og gentagne fund" }], correct: "integrate",
            explanation: "Et normalt første EKG udelukker ikke ACS. Fortsat mistanke kræver klinisk vurdering og relevant videre udredning.",
            concept: "Et normalt EKG udelukker ikke ACS", revisitStepId: "cardiology-acs-ecg", sourceIds: [S.acs.id],
          },
        },
      ],
      assessment: [
        {
          id: "theory-cardiology-acs-terms", kind: "match", prompt: "Forbind hvert begreb med dets betydning.",
          left: [{ id: "ischaemia", text: "Iskæmi" }, { id: "injury", text: "Myokardieskade" }, { id: "infarction", text: "Myokardieinfarkt" }],
          right: [{ id: "damaged", text: "Skade på hjertemuskelceller, med flere mulige årsager" }, { id: "ischaemic-injury", text: "Myokardieskade forårsaget af iskæmi" }, { id: "supply", text: "Iltforsyningen dækker ikke vævets behov" }],
          correct: { ischaemia: "supply", injury: "damaged", infarction: "ischaemic-injury" },
          explanation: "Begreberne beskriver forskellige led. Infarkt knytter skaden til iskæmi; troponinstigning alene fastslår ikke denne sammenhæng.",
          concept: "Iskæmi, skade og infarkt", revisitStepId: "cardiology-acs-injury", sourceIds: [S.infarction.id],
        },
        {
          id: "theory-cardiology-acs-information", kind: "multi", prompt: "Hvilke to oplysninger hjælper med at beskrive udviklingen ved mistænkt ACS?",
          options: [{ id: "course", text: "Hvornår ubehaget begyndte, og hvordan det har ændret sig" }, { id: "saturation-proof", text: "En normal SpO₂ som bevis for frie kranspulsårer" }, { id: "trend", text: "Ændringer i symptomer, vitalparametre og EKG" }, { id: "pain-free-proof", text: "Et smertefrit øjeblik som bevis for, at faren er væk" }], correct: ["course", "trend"],
          explanation: "Tidsforløb og ændringer skal følge patienten. Hverken normal SpO₂ eller aftagende smerte kan alene afslutte vurderingen.",
          concept: "Dynamisk vurdering", revisitStepId: "cardiology-acs-check", sourceIds: [S.acs.id, S.abcde.id],
        },
        {
          id: "theory-cardiology-acs-troponin", kind: "choice", prompt: "En blodprøve viser forhøjet troponin. Hvad kan du slutte ud fra dette fund alene?",
          options: [{ id: "clot", text: "Der er bevist en akut koronartrombose" }, { id: "injury", text: "Der er myokardieskade, men årsagen kræver mere information" }, { id: "ecg", text: "Patienten må have ST-elevation" }], correct: "injury",
          explanation: "Troponin er en markør for myokardieskade. Infarktdiagnose og mekanisme afgøres i sammenhæng med forløb og øvrige fund.",
          concept: "En biomarkør er ikke en fuld diagnose", revisitStepId: "cardiology-acs-injury", sourceIds: [S.infarction.id],
        },
        {
          id: "theory-cardiology-acs-oral", kind: "oral", prompt: "En kollega siger: ‘Mætningen er normal, og første EKG er pænt.’ Forklar, hvorfor vedvarende trykken og koldsved stadig kræver opmærksomhed.",
          points: ["SpO₂ viser ikke blodgennemstrømningen i kranspulsårerne.", "ACS kan forekomme uden sikre forandringer i første EKG.", "Patientens ABCDE, symptomer og ændringer skal vurderes samlet og videreformidles."],
          explanation: "Forklar begrænsningen ved hvert fund, og forbind den med den konkrete patients fortsatte symptomer.",
          concept: "Klinisk begrundelse ved mistænkt ACS", revisitStepId: "cardiology-acs-check", sourceIds: [S.acs.id, S.gas.id, S.abcde.id],
        },
      ],
      sources: sources("acs", "infarction", "abcde", "gas"),
      review: { status: "independent-review-required", notes: ["Kliniker skal kontrollere afgrænsningen mellem ACS, myokardieskade og infarkt samt dansk terminologi. Ingen diagnostiske EKG-tærskler, medicindoser eller regionale visitationsregler indgår."] },
    },
    {
      id: "cardiology-heart-failure", title: "Hjertesvigt og lungestase",
      objective: "Skeln mellem stase og utilstrækkelig perfusion, og forklar hvorfor de kan optræde sammen eller hver for sig.",
      minutes: 6, level: "Elev", legacyLessonIds: ["clinical-heart-failure"],
      steps: [
        {
          id: "cardiology-hf-two-questions", title: "Stase og perfusion vurderes hver for sig",
          body: ["Ved hjertesvigt kan forhøjede fyldningstryk give stase, mens utilstrækkelig fremadrettet blodstrøm kan give hypoperfusion. De to problemer kan optræde samtidig, men stase er ikke i sig selv det samme som shock.", "Spørg derfor både: Hvor ophobes væsken eller trykket? Og når tilstrækkeligt blod ud til organerne?"],
          sourceIds: [S.failure.id],
          illustration: { id: "heart-internal", focus: ["la", "lv", "pulmonary-veins"], caption: "Følg lungevenerne til venstre atrium og videre mod venstre ventrikel." },
        },
        {
          id: "cardiology-hf-lungs", title: "Når stasen påvirker gasudvekslingen",
          body: ["Ved kardiogent lungeødem kan forhøjet tryk i lungekredsløbet få væske ud i lungevævet og alveolerne. Det kan give åndenød, øget respirationsarbejde og dårligere iltning.", "Ortopnø er åndenød, der forværres i liggende stilling. Symptomet er nyttigt i vurderingen, men beviser ikke alene, at patienten har hjertesvigt."],
          sourceIds: [S.failure.id, S.gas.id],
          illustration: { id: "resp-alveolar-wall", focus: ["alveolus", "capillary"], caption: "Sammenlign luftrum og kapillær. Dette normale snit viser, hvor væske kan påvirke gasudvekslingen." },
          terms: [{ term: "Ortopnø", definition: "Åndenød, som forværres, når personen ligger ned." }, { term: "Stase", definition: "Ophobning med forhøjet tryk i kredsløbet, ofte ledsaget af væske i vævet." }],
        },
        {
          id: "cardiology-hf-course", title: "Spørg til ændringen fra det vanlige",
          body: ["En patient kan være forværret over flere dage eller få hurtigt udviklet lungeødem. Spørg til vanligt funktionsniveau, ny åndenød, sovestilling, hævelse, sygdomsforløb og medicin.", "Lungestase kan blandt andet skyldes omfordeling af blod og væske. Synlige ødemer og kroppens samlede væskemængde fortæller derfor ikke alene, hvordan den akutte tilstand skal forstås."],
          sourceIds: [S.failure.id, S.abcde.id],
        },
        {
          id: "cardiology-hf-perfusion", title: "Se efter organernes svar",
          body: ["Ny konfusion, kold klam hud og mindre urin kan indgå i hypoperfusion. Et bevaret blodtryk garanterer ikke tilstrækkelig organperfusion.", "Følg respiration og kredsløb sammen. Tiltagende åndenød og tegn på hypoperfusion kræver hurtig hjælp og gentagen vurdering."],
          sourceIds: [S.failure.id, S.abcde.id],
          illustration: { id: "neuro-brain", focus: ["cerebrum"], caption: "Hjernens funktion indgår i vurderingen af organernes perfusion." },
        },
        {
          id: "cardiology-hf-check", title: "Hvad fortæller lungestasen?",
          body: ["Beskriv stasetegn og perfusionstegn særskilt i din overlevering. Så kan modtageren høre både, hvad du har observeret, og hvad der stadig er usikkert."],
          sourceIds: [S.failure.id, S.abcde.id],
          check: {
            id: "theory-cardiology-hf-stasis-check", kind: "choice", prompt: "En patient har udtalt åndenød og lungestase. Hvad følger af dette alene?",
            options: [{ id: "assess-perfusion", text: "Perfusionen skal stadig vurderes særskilt" }, { id: "shock-proved", text: "Kardiogent shock er allerede bevist" }, { id: "volume-proved", text: "Der er altid et stort samlet væskeoverskud" }], correct: "assess-perfusion",
            explanation: "Stase og hypoperfusion er forskellige dimensioner. Lungeødem kan også være præget af hurtig væskeomfordeling.",
            concept: "Stase er ikke lig med shock", revisitStepId: "cardiology-hf-two-questions", sourceIds: [S.failure.id],
          },
        },
      ],
      assessment: [
        {
          id: "theory-cardiology-hf-mechanism", kind: "order", prompt: "I dette forenklede forløb udløser forhøjet lungekapillærtryk et lungeødem. Sæt de tre led i årsagsrækkefølge.",
          options: [{ id: "exchange", text: "Gasudvekslingen bliver vanskeligere" }, { id: "pressure", text: "Trykket i lungekapillærerne stiger" }, { id: "fluid", text: "Væske trænger ud i lungevæv og alveoler" }], correct: ["pressure", "fluid", "exchange"],
          explanation: "I det angivne forløb ligger trykstigningen før væskeudtræden og den påvirkede gasudveksling. Det er en mekanismeforklaring, ikke en diagnose ud fra en tegning.",
          concept: "Fra tryk til lungeødem", revisitStepId: "cardiology-hf-lungs", sourceIds: [S.failure.id, S.gas.id],
        },
        {
          id: "theory-cardiology-hf-baseline", kind: "multi", prompt: "Hvilke to spørgsmål belyser ændringen fra patientens vanlige tilstand?",
          options: [{ id: "known-diagnosis", text: "Kan den kendte diagnose alene forklare alle nye symptomer?" }, { id: "activity", text: "Hvad kunne du klare til daglig før denne forværring?" }, { id: "swelling-proof", text: "Har du hævede ben, så vi kan undlade at vurdere perfusion?" }, { id: "lying", text: "Er det blevet sværere at ligge ned eller sove som vanligt?" }], correct: ["activity", "lying"],
          explanation: "Funktionsniveau og ændret tolerance for at ligge ned beskriver udviklingen. En kendt diagnose eller ødemer erstatter ikke en aktuel vurdering.",
          concept: "Vanlig tilstand og akut ændring", revisitStepId: "cardiology-hf-course", sourceIds: [S.failure.id, S.abcde.id],
        },
        {
          id: "theory-cardiology-hf-pressure", kind: "choice", prompt: "Patienten bliver konfus og koldklam, men blodtrykket er endnu ikke lavt. Hvad er den mest holdbare vurdering?",
          options: [{ id: "wait", text: "Vent med at reagere, til trykket falder" }, { id: "exclude", text: "Hypoperfusion er udelukket" }, { id: "concern", text: "Hypoperfusion er fortsat mulig og kræver samlet, hurtig vurdering" }], correct: "concern",
          explanation: "Blodtrykket kan være opretholdt af kompensation. Organernes funktion og patientens udvikling er også afgørende.",
          concept: "Tryk og perfusion er ikke identiske", revisitStepId: "cardiology-hf-perfusion", sourceIds: [S.failure.id, S.abcde.id],
        },
        {
          id: "theory-cardiology-hf-oral", kind: "oral", prompt: "Forklar, hvordan du vil beskrive en patient med ny ortopnø, tiltagende åndenød og kold klam hud uden at gøre ét fund til en sikker diagnose.",
          points: ["Ortopnø og åndenød kan passe med lungestase, men skal ses i sammenhæng.", "Kold klam hud giver anledning til at vurdere perfusion sammen med bevidsthed, puls, blodtryk og udvikling.", "Beskriv ændringen fra det vanlige og efterspørg hurtig hjælp ved påvirket ABCDE."],
          explanation: "En brugbar overlevering skelner mellem observerede fund, mulig forklaring og den aktuelle alvor.",
          concept: "Stase og perfusion i en overlevering", revisitStepId: "cardiology-hf-check", sourceIds: [S.failure.id, S.abcde.id],
        },
      ],
      sources: sources("failure", "abcde", "gas"),
      review: { status: "independent-review-required", notes: ["Kontrollér mod ESC 2026, særligt stase, væskeomfordeling og hypoperfusion uden hypotension. Kurset anvender ikke tidligere EF-grænser eller et standardregime for væske, CPAP eller medicin."] },
    },
    {
      id: "cardiology-rhythm", title: "Fra elektrisk rytme til klinisk tilstand",
      objective: "Beskriv rytmen systematisk, og vurder dens betydning ud fra patientens perfusion og symptomer.",
      minutes: 7, level: "Elev", legacyLessonIds: ["clinical-rhythm"],
      steps: [
        {
          id: "cardiology-rhythm-patient", title: "Patienten giver kurven betydning",
          body: ["EKG viser elektrisk aktivitet. En elektrisk rytme er ikke i sig selv bevis for en effektiv puls eller tilstrækkelig organperfusion.", "Se derfor på kontakt, respiration og kredsløb samtidig med monitoren. Rytmens navn og patientens stabilitet er to oplysninger, som begge skal fremgå."],
          sourceIds: [S.electrical.id, S.als.id],
          illustration: { id: "heart-internal", focus: ["lv", "rv"], caption: "Hjertekamrene skal skabe mekanisk blodstrøm. EKG måler en anden del af funktionen." },
        },
        {
          id: "cardiology-rhythm-description", title: "Beskriv før du navngiver",
          body: ["Beskriv frekvens, regelmæssighed, relationen mellem P og QRS samt QRS-kompleksernes udseende. Kontrollér signalkvalitet og elektroder ved en uventet kurve."],
          sourceIds: [S.electrical.id, S.als.id], trace: "sinus-components",
        },
        {
          id: "cardiology-rhythm-compensation", title: "Høj frekvens kan være et svar",
          body: ["Sinustakykardi kan være et svar på feber, smerte eller lavt cirkulerende volumen. En hurtig rytme er derfor ikke automatisk en primær rytmesygdom.", "Spørg både, hvad rytmen gør ved patienten, og hvad der driver den. Frekvensen alene afgør det ikke."],
          sourceIds: [S.output.id, S.abcde.id, S.electrical.id],
          illustration: { id: "heart-conduction", focus: ["sa"], caption: "Sinusknuden kan øge frekvensen som svar på kroppens påvirkning." },
        },
        {
          id: "cardiology-rhythm-flow", title: "Flere slag er ikke altid mere blod",
          body: ["Blodstrømmen afhænger også af slagvolumen. Undersøg sammenhængen i modellen."],
          sourceIds: [S.output.id],
          model: { kind: "cardiac", task: "Hold pulsen på 100/min. Sammenlign slagvolumen 70 ml og 35 ml. Hvad sker der med minutvolumen?" },
        },
        {
          id: "cardiology-rhythm-danger", title: "Find tegnene på dårlig tolerance",
          body: ["Synkope, tegn på shock, myokardieiskæmi eller akut hjertesvigt kan betyde, at en rytme ledsages af en truet klinisk tilstand. De kræver hurtig vurdering og relevant hjælp.", "Behandlingsvalg afhænger af både rytme og tilstand. At kunne genkende faresignaler er ikke det samme som at have kompetence til kardioversion, pacing eller rytmemedicin."],
          sourceIds: [S.als.id],
          check: {
            id: "theory-cardiology-rhythm-monitor", kind: "choice", prompt: "Monitoren viser en regelmæssig rytme. Patienten er ukontaktbar og trækker ikke vejret normalt. Hvad har første prioritet?",
            options: [{ id: "name-first", text: "Find rytmens præcise navn før alarmering" }, { id: "arrest-assessment", text: "Vurdér straks for hjertestop og handl efter genoplivningsforløbet" }, { id: "rhythm-reassures", text: "Afvent, fordi en regelmæssig rytme viser effektiv cirkulation" }], correct: "arrest-assessment",
            explanation: "En organiseret rytme kan findes uden effektiv cirkulation. Klinisk erkendelse må ikke forsinkes af rytmenavngivning.",
            concept: "Elektrisk aktivitet garanterer ikke cirkulation", revisitStepId: "cardiology-rhythm-patient", sourceIds: [S.als.id, S.abcde.id],
          },
        },
      ],
      assessment: [
        {
          id: "theory-cardiology-rhythm-output", kind: "number", prompt: "I en regnemodel er frekvensen 100/min og slagvolumen 35 ml. Hvad er minutvolumen i liter pr. minut?",
          answer: 3.5, tolerance: 0.01, unit: "L/min",
          explanation: "100 × 35 ml = 3.500 ml/min = 3,5 L/min. Regnestykket beskriver blodmængde pr. tid, ikke i sig selv en diagnose.",
          concept: "Minutvolumen afhænger også af slagvolumen", revisitStepId: "cardiology-rhythm-flow", sourceIds: [S.output.id],
        },
        {
          id: "theory-cardiology-rhythm-signals", kind: "classify", prompt: "Sortér oplysningerne efter, hvad de direkte beskriver: den elektriske kurve eller patientens kliniske tolerance.",
          items: [{ id: "regular", text: "Regelmæssig afstand mellem QRS" }, { id: "syncope", text: "Patienten har haft synkope" }, { id: "p-wave", text: "P-tak før hvert QRS" }],
          categories: [{ id: "clinical", text: "Klinisk tolerance" }, { id: "electrical", text: "Elektrisk beskrivelse" }],
          correct: { regular: "electrical", syncope: "clinical", "p-wave": "electrical" },
          explanation: "Kurven beskrives elektrisk, mens patientens tegn hjælper med at vurdere betydningen. Begge spor skal med.",
          concept: "Rytmebeskrivelse og klinisk tolerance", revisitStepId: "cardiology-rhythm-description", sourceIds: [S.electrical.id, S.als.id],
        },
        {
          id: "theory-cardiology-rhythm-sinus", kind: "choice", prompt: "En patient med feber har sinustakykardi. Hvad er den bedste begrundelse for også at undersøge feber, væsketab og øvrig ABCDE?",
          options: [{ id: "response", text: "Frekvensstigningen kan være et svar på en anden påvirkning" }, { id: "always-harmless", text: "Sinustakykardi er altid ufarlig" }, { id: "always-primary", text: "Sinustakykardi beviser en primær rytmesygdom" }], correct: "response",
          explanation: "Sinustakykardi kan være kompensatorisk. Det fritager ikke for at vurdere alvoren eller finde den mulige udløsende årsag.",
          concept: "Årsag og kompensation", revisitStepId: "cardiology-rhythm-compensation", sourceIds: [S.output.id, S.abcde.id],
        },
        {
          id: "theory-cardiology-rhythm-oral", kind: "oral", prompt: "To patienter har samme monitorfrekvens. Den ene taler ubesværet, den anden er konfus og har brystsmerter. Forklar, hvorfor tallet ikke giver samme vurdering.",
          points: ["Frekvensen beskriver kun en del af rytmen og fortæller ikke slagvolumen eller perfusion.", "Bevidsthedsændring og brystsmerter kan være tegn på dårlig tolerance og kræver hurtig vurdering.", "Rytme, ABCDE, symptomer og udvikling skal samles; den vågne patient skal også vurderes."],
          explanation: "Du begrunder alvoren ud fra patienten og rytmen sammen, uden at udlede en behandling af frekvensen alene.",
          concept: "Samme frekvens, forskellig klinisk betydning", revisitStepId: "cardiology-rhythm-danger", sourceIds: [S.als.id, S.output.id],
        },
      ],
      sources: sources("electrical", "output", "als", "abcde"),
      review: { status: "independent-review-required", notes: ["Kontrollér faresignaler mod aktuel RCUK/ ERC ALS og modeltal. Sinusskitsen anvendes kun til orientering, ikke til diagnose. Ingen kardioversionsenergi, pacingprocedure eller medicindosis indgår."] },
    },
    {
      id: "cardiology-shock", title: "Fordybelse: fire veje til shock",
      objective: "Forklar fire shockmekanismer og brug dem som hypoteser uden at overfortolke hud, puls eller blodtryk.",
      minutes: 7, level: "Behandler", legacyLessonIds: ["clinical-shock-mechanisms"], prerequisites: ["cardiology-heart-failure"],
      steps: [
        {
          id: "cardiology-shock-perfusion", title: "Shock handler om organernes forsyning",
          body: ["Ved shock er kredsløbets levering til vævet utilstrækkelig. Lavt blodtryk kan indgå, men en enkelt normal måling udelukker ikke hypoperfusion.", "Sæt bevidsthed, hud, puls, blodtryk, respiration og forløb sammen. En mekanisme er en forklaringshypotese, som skal prøves mod flere fund."],
          sourceIds: [S.shock.id, S.abcde.id, S.failure.id],
          illustration: { id: "neuro-brain", focus: ["cerebrum"], caption: "Bevidsthed og ændringer over tid giver oplysninger om hjernens funktion." },
        },
        {
          id: "cardiology-shock-volume-pump", title: "For lidt volumen eller svigtende pumpe",
          body: ["Hypovolæmisk shock skyldes mangel på effektivt cirkulerende volumen, eksempelvis ved blødning eller betydeligt væsketab.", "Kardiogent shock skyldes primær hjertedysfunktion med kritisk hypoperfusion. Skeln mellem utilstrækkelig fyldning og svigtende pumpefunktion."],
          sourceIds: [S.shock.id, S.failure.id],
          illustration: { id: "heart-internal", focus: ["cava", "lv"], caption: "Sammenlign tilførsel gennem hulvenen med ventriklens pumpefunktion." },
        },
        {
          id: "cardiology-shock-distribution", title: "Karrenes regulering kan svigte",
          body: ["Ved distributivt shock er karudvidelse og ændret fordeling af blodstrøm centrale problemer. Ved eksempelvis svær infektion kan øget karpermeabilitet også flytte væske ud af blodbanen.", "Patientens hud behøver ikke være kold. Hudtemperaturen alene kan hverken bevise en bestemt shocktype eller udelukke kritisk sygdom."],
          sourceIds: [S.shock.id, S.abcde.id],
          illustration: { id: "skin-servier", focus: ["capillaries"], caption: "Hudens små kar bidrager til dens temperatur og udseende." },
        },
        {
          id: "cardiology-shock-obstruction", title: "Blodstrømmen kan blive fysisk hæmmet",
          body: ["Ved obstruktivt shock hindres hjertets fyldning eller blodets passage af et mekanisk problem. Hjertetamponade og trykpneumothorax kan eksempelvis hæmme fyldningen.", "Det er en anden mekanisme end primært muskelsvigt. Kliniske mønstre kan dog overlappe, og samme patient kan have flere mekanismer samtidig."],
          sourceIds: [S.shock.id, S.failure.id],
          illustration: { id: "resp-pleura", focus: ["pleural-space"], caption: "Find den smalle pleurahule. Ved trykpneumothorax ophobes luft under tryk; det er ikke afbildet her." },
        },
        {
          id: "cardiology-shock-check", title: "Hypotesen må ikke bremse handlingen",
          body: ["Behandl erkendte livstrusler, tilkald relevant hjælp og vurder igen, mens årsagen afklares. En arbejdshypotese må ændres, når nye fund kommer til."],
          sourceIds: [S.abcde.id, S.failure.id],
          clinical: "De fire kategorier er en forståelsesramme. Væskebehandling, vasoaktive lægemidler og invasive indgreb kræver patientspecifik vurdering, kompetence og gældende instruks.",
          check: {
            id: "theory-cardiology-shock-mixed", kind: "choice", prompt: "En patient med kendt hjertesvigt har haft betydelig diarré og får tegn på hypoperfusion. Hvad er den bedste arbejdsmåde?",
            options: [{ id: "heart-only", text: "Forklar alle fund med hjertesvigtet" }, { id: "loss-only", text: "Antag, at hjertet ikke kan spille en rolle nu" }, { id: "mixed", text: "Overvej både volumenmangel og hjertepåvirkning, og revurdér løbende" }], correct: "mixed",
            explanation: "Flere mekanismer kan bidrage. Kendt sygdom og nye væsketab skal begge indgå i vurderingen uden at fastlægge én behandling på forhånd.",
            concept: "Shockmekanismer kan overlappe", revisitStepId: "cardiology-shock-obstruction", sourceIds: [S.shock.id, S.failure.id],
          },
        },
      ],
      assessment: [
        {
          id: "theory-cardiology-shock-volume-pump", kind: "classify", prompt: "Sortér de angivne årsager til hypoperfusion: volumenmangel eller primært pumpesvigt?",
          items: [{ id: "bleed", text: "Stort blodtab mindsker cirkulerende volumen" }, { id: "pump", text: "Primært muskelsvigt sænker hjertets pumpeevne" }],
          categories: [{ id: "cardiogenic", text: "Kardiogen" }, { id: "hypovolaemic", text: "Hypovolæmisk" }],
          correct: { bleed: "hypovolaemic", pump: "cardiogenic" },
          explanation: "Tab af cirkulerende volumen og primært pumpesvigt er forskellige mekanismer, selv om de begge kan give hypoperfusion.",
          concept: "Volumenmangel og pumpesvigt", revisitStepId: "cardiology-shock-volume-pump", sourceIds: [S.shock.id, S.failure.id],
        },
        {
          id: "theory-cardiology-shock-warm", kind: "choice", prompt: "En akut syg patient er varm i huden. Hvad betyder det for mistanken om shock?",
          options: [{ id: "not-excluded", text: "Shock kan stadig være til stede; vurder hele patienten" }, { id: "excluded", text: "Shock er udelukket" }, { id: "infection-proved", text: "Septisk shock er dermed bevist" }], correct: "not-excluded",
          explanation: "Hudtemperaturen er ét fund. Den hverken udelukker shock eller fastslår den bagvedliggende årsag.",
          concept: "Undgå diagnose ud fra ét hudfund", revisitStepId: "cardiology-shock-distribution", sourceIds: [S.shock.id, S.abcde.id],
        },
        {
          id: "theory-cardiology-shock-vessels-obstruction", kind: "classify", prompt: "Sortér de angivne mekanismer: karregulering eller en fysisk hindring?",
          items: [{ id: "vessels", text: "Udbredt karudvidelse og fejlfordelt blodstrøm" }, { id: "tamponade", text: "Tryk omkring hjertet hindrer fyldning" }],
          categories: [{ id: "obstructive", text: "Obstruktiv" }, { id: "distributive", text: "Distributiv" }],
          correct: { vessels: "distributive", tamponade: "obstructive" },
          explanation: "Distributiv mekanisme handler om karrenes regulering og fordeling. Tamponade hæmmer fyldningen mekanisk og er obstruktiv.",
          concept: "Fordeling og mekanisk hindring", revisitStepId: "cardiology-shock-obstruction", sourceIds: [S.shock.id],
        },
        {
          id: "theory-cardiology-shock-oral", kind: "oral", prompt: "Forklar forskellen mellem kardiogent og obstruktivt shock, og nævn hvorfor begge stadig kræver en samlet ABCDE-vurdering.",
          points: ["Kardiogent shock skyldes primær hjertedysfunktion med kritisk hypoperfusion.", "Obstruktivt shock skyldes en mekanisk hindring for fyldning eller blodstrøm, fx tamponade.", "Fund kan overlappe, flere mekanismer kan eksistere samtidig, og livstrusler skal håndteres under afklaringen."],
          explanation: "En mekanismeforklaring hjælper med at lede efter årsagen. Den erstatter ikke vurdering af patientens aktuelle tilstand.",
          concept: "Mekanisme og klinisk prioritet", revisitStepId: "cardiology-shock-obstruction", sourceIds: [S.shock.id, S.failure.id, S.abcde.id],
        },
      ],
      sources: sources("shock", "failure", "abcde"),
      review: { status: "independent-review-required", notes: ["Kontrollér danske shockbetegnelser, blandingsmekanismer og de angivne eksempler. WHO anvendes til mekanismer, ikke som regional behandlingsinstruks. Ingen væskebolus, vasopressordosis eller invasiv procedure indgår."] },
    },
  ],
};
