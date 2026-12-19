import { respiratoryFailureTopic } from "./respiratoryFailureContent";
import type { LearningSubject, Source } from "./types";

const checked = "2026-12-14";
const ap = "https://openstax.org/books/anatomy-and-physiology-2e/pages/";
const references = {
  anatomy: {
    id: "acute-resp-anatomy", title: "OpenStax · Luftvejenes anatomi, 22.1",
    url: ap + "22-1-organs-and-structures-of-the-respiratory-system", scope: "anatomy", checked,
  },
  breathing: {
    id: "acute-resp-breathing", title: "OpenStax · Ventilation og dødt rum, 22.3",
    url: ap + "22-3-the-process-of-breathing", scope: "physiology", checked,
  },
  exchange: {
    id: "acute-resp-exchange", title: "OpenStax · Ventilation, perfusion og gasudveksling, 22.4",
    url: ap + "22-4-gas-exchange", scope: "physiology", checked,
  },
  abcde: {
    id: "acute-resp-abcde", title: "Resuscitation Council UK · ABCDE",
    url: "https://www.resus.org.uk/library/abcde-approach", scope: "clinical", checked,
  },
  bec: {
    id: "acute-resp-bec", title: "WHO/ICRC · Basic Emergency Care, oversigtskort",
    url: "https://cdn.who.int/media/docs/default-source/integrated-health-services-(ihs)/csy/bec-quick-cards/becp-edu29-pdf-en-finl.pdf", scope: "clinical", checked,
  },
  gina: {
    id: "acute-resp-gina", title: "GINA · Asthma Management and Prevention, Summary Guide 2026",
    url: "https://ginasthma.org/wp-content/uploads/2026/07/GINA-Summary-Guide-2026-WEB-WMS.pdf", scope: "clinical", checked,
  },
  copd: {
    id: "acute-resp-copd", title: "NHLBI · KOL og ændringer i luftveje og alveoler",
    url: "https://www.nhlbi.nih.gov/health/copd/causes", scope: "clinical", checked,
  },
  gold: {
    id: "acute-resp-gold", title: "GOLD · COPD Report 2027, udgivet november 2026",
    url: "https://goldcopd.org/wp-content/uploads/2026/11/GOLD-Report-2027-FINAL-v1.1-20Nov2026_WMV.pdf", scope: "clinical", checked,
  },
  nice: {
    id: "acute-resp-nice-copd", title: "NICE NG115 · KOL: akut forværring og klinisk vurdering",
    url: "https://www.nice.org.uk/guidance/ng115/chapter/recommendations", scope: "clinical", checked,
  },
  pneumonia: {
    id: "acute-resp-pneumonia", title: "NHLBI · Pneumoni",
    url: "https://www.nhlbi.nih.gov/health/pneumonia", scope: "clinical", checked,
  },
  oedema: {
    id: "acute-resp-oedema", title: "Lægehåndbogen · Lungeødem",
    url: "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/lunger/tilstande-og-sygdomme/hjertekar/lungeoedem/", scope: "clinical", checked,
  },
  embolism: {
    id: "acute-resp-embolism", title: "ESC/ERS · Akut lungeemboli, 2019",
    url: "https://academic.oup.com/eurheartj/article/41/4/543/5556136", scope: "clinical", checked,
  },
  anaphylaxis: {
    id: "acute-resp-anaphylaxis", title: "Resuscitation Council UK · Anafylaksi, faglig vejledning 2021",
    url: "https://www.resus.org.uk/sites/default/files/2021-05/Emergency%20Treatment%20of%20Anaphylaxis%20May%202021_0.pdf", scope: "clinical", checked,
  },
  special: {
    id: "acute-resp-special", title: "ERC/RCUK · Særlige omstændigheder og anafylaksi, 2025",
    url: "https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/special-circumstances-guidelines", scope: "clinical", checked,
  },
} as const satisfies Record<string, Source>;
const sources = (...keys: (keyof typeof references)[]): readonly Source[] => keys.map(key => references[key]);

export const respiratoryEmergenciesSubject: LearningSubject = {
  id: "respiratory-emergencies",
  title: "Akutte luftvejs- og lungesygdomme",
  description: "Find den truede luftvej, forstå obstruktion og skeln mellem problemer med luft, blodflow og allergiske reaktioner.",
  area: "Sygdomme og patientgrupper",
  illustration: "resp-lungs",
  curriculum: {
    subject: "Sundheds- og sygdomslære 2–3", pages: [35, 39],
    note: "Tematisk kobling til LUP Ambulancebehandler. Klinisk genkendelse og forklaring; konkrete behandlinger følger gældende instruks og kompetence.",
  },
  topics: [
    {
      id: "acute-resp-airway",
      title: "Øvre og nedre luftvejsobstruktion",
      objective: "Brug lyd, luftpassage og patientens tilstand til at lokalisere og prioritere en luftvejsobstruktion.",
      minutes: 6, level: "Elev", legacyLessonIds: ["clinical-airway-obstruction"],
      steps: [
        {
          id: "acute-airway-upper", title: "Lyt efter, hvor luften bremses",
          body: [
            "Larynx forbinder svælget med trachea. Forsnævring omkring strubehovedet eller den centrale luftvej kan give stridor: en skarp lyd, ofte tydeligst under indånding.",
            "Snorken kan opstå ved nedsat muskeltonus. Gurglende lyd kan skyldes sekret eller opkast i øvre luftvej. Lyt samtidig efter, om der faktisk passerer luft.",
          ],
          illustration: { id: "resp-airways", focus: ["pharynx", "larynx", "trachea"], caption: "Følg passagen fra svælg gennem strubehoved til trachea." },
          sourceIds: ["acute-resp-anatomy", "acute-resp-bec", "acute-resp-abcde"],
        },
        {
          id: "acute-airway-lower", title: "Piben fra bronkierne",
          body: [
            "Pibende udånding kan opstå, når luft presses gennem forsnævrede bronkier. Kontraktion af glat muskulatur, hævet slimhinde og sekret kan øge modstanden.",
            "Wheeze er en beskrivelse af lyden, ikke en færdig diagnose. Både astma, KOL og andre tilstande kan give pibelyde.",
          ],
          illustration: { id: "resp-lungs", focus: ["trachea", "main-bronchi"], caption: "Fra trachea leder hovedbronkierne luften videre til hver sin lunge." },
          sourceIds: ["acute-resp-gina", "acute-resp-copd", "acute-resp-anatomy"],
        },
        {
          id: "acute-airway-sounds", title: "Kobl lyd til mulig forklaring", body: [],
          sourceIds: ["acute-resp-bec", "acute-resp-abcde", "acute-resp-gina"],
          check: {
            id: "theory-acute-resp-sound-match", kind: "match",
            prompt: "Par hver lyd med den forklaring, der passer bedst. En lyd alene fastlægger ikke diagnosen.",
            left: [{ id: "gurgle", text: "Gurglende lyd ved munden" }, { id: "stridor", text: "Skarp stridor ved indånding" }, { id: "wheeze", text: "Pibende udånding over brystkassen" }],
            right: [{ id: "bronchi", text: "Luft passerer forsnævrede bronkier" }, { id: "fluid", text: "Væske eller sekret i øvre luftvej" }, { id: "central", text: "Forsnævring omkring larynx eller central luftvej" }],
            correct: { gurgle: "fluid", stridor: "central", wheeze: "bronchi" },
            explanation: "Lyden kan hjælpe med at lokalisere problemet. Gurglende lyd må ikke automatisk tolkes som sygdom i alveolerne; stridor og wheeze beskriver forskellige typiske passager.",
            concept: "Respirationslyde og mulig lokalisation", revisitStepId: "acute-airway-upper", sourceIds: ["acute-resp-bec", "acute-resp-abcde", "acute-resp-gina"],
          },
        },
        {
          id: "acute-airway-quiet", title: "Stille kan være kritisk",
          body: [
            "En støjende luftvej kan blive stille, fordi passagen bedres, eller fordi næsten ingen luft længere passerer. Ved komplet obstruktion kan luftlyde ved mund og næse helt mangle.",
            "Sammenhold lyden med luftflow, brystkassens bevægelser, indtrækninger, tale og kontakt. Tiltagende arbejde med mindre luftpassage kræver hurtig reaktion og relevant hjælp.",
          ],
          sourceIds: ["acute-resp-abcde", "acute-resp-bec"],
        },
        {
          id: "acute-airway-reassess", title: "Beskriv ændringen, og vurdér igen",
          body: [
            "Sig konkret, hvad du observerer: Kan patienten tale? Er stemmen ændret? Flytter brystkassen sig, og mærkes luft ved munden? Bliver patienten mere sløv?",
            "En truet luftvej prioriteres med det samme. Efter en indsats vurderes luftvej, respiration og kontakt igen; næste vurdering afgør, om indsatsen har hjulpet.",
          ],
          sourceIds: ["acute-resp-abcde", "acute-resp-bec"],
        },
      ],
      assessment: [
        {
          id: "theory-acute-resp-larynx", kind: "anatomy",
          prompt: "Vælg larynx, strubehovedet, på tegningen.",
          illustration: "resp-airways", regions: ["pharynx", "larynx", "trachea"], correct: "larynx",
          explanation: "Larynx ligger mellem svælget og trachea og indeholder stemmelæberne. Forsnævring her kan påvirke både luftpassage og stemme.",
          concept: "Strubehovedets placering", revisitStepId: "acute-airway-upper", sourceIds: ["acute-resp-anatomy"],
        },
        {
          id: "theory-acute-resp-quiet-airway", kind: "choice",
          prompt: "Støjende indånding bliver næsten lydløs. Indtrækningerne tiltager, og du mærker kun lidt luft ved munden. Hvordan tolker du ændringen?",
          options: [{ id: "improved", text: "Passagen er bedret, fordi støjen er aftaget" }, { id: "lower", text: "Problemet er nu sikkert flyttet til bronkierne" }, { id: "critical", text: "Luftpassagen kan være ved at svigte trods mindre støj" }],
          correct: "critical", explanation: "Mindre lyd sammen med mere arbejde og ringe luftflow er ikke tegn på bedring. Vurdér og håndtér den truede luftvej straks med relevant hjælp.",
          concept: "Aftagende lyd ved kritisk luftpassage", revisitStepId: "acute-airway-quiet", sourceIds: ["acute-resp-abcde", "acute-resp-bec"],
        },
        {
          id: "theory-acute-resp-warning-signs", kind: "multi",
          prompt: "Hvilke to ændringer hos en akut dyspnøisk patient bør øge din bekymring? Vælg to.",
          options: [{ id: "sentences", text: "Patienten kan igen tale i længere sætninger" }, { id: "words", text: "Patienten kan kun sige enkelte ord" }, { id: "air-entry", text: "Bedre luftindgang med mindre respirationsarbejde" }, { id: "drowsy", text: "Patienten bliver tiltagende sløv" }],
          correct: ["words", "drowsy"], explanation: "Faldende taleevne og tiltagende sløvhed er alvorlige ændringer. Bedre luftindgang, lettere vejrtrækning og længere tale kan støtte bedring, men udviklingen skal fortsat følges.",
          concept: "Kliniske tegn på respiratorisk forværring", revisitStepId: "acute-airway-reassess", sourceIds: ["acute-resp-gina", "acute-resp-abcde"],
        },
        {
          id: "theory-acute-resp-airway-oral", kind: "oral",
          prompt: "En sløv patient har gurglende respiration. Forklar højt, hvorfor luftvejen skal prioriteres, og hvilke observationer du vil give videre til kollegaen.",
          points: ["Gurglende lyd kan skyldes væske i øvre luftvej; sløvhed kan svække evnen til at holde den fri.", "Beskriv luftpassage, brystkassens bevægelser, lyd og reaktion på kontakt.", "Tilkald relevant hjælp, håndtér kritiske fund efter kompetence og instruks, og genvurdér effekten."],
          explanation: "En konkret beskrivelse hjælper teamet med at handle på det truede A og følge ændringer.",
          concept: "Prioritering og overlevering ved truet luftvej", revisitStepId: "acute-airway-reassess", sourceIds: ["acute-resp-abcde", "acute-resp-bec"],
        },
      ],
      sources: sources("anatomy", "abcde", "bec", "gina", "copd"),
      review: { status: "independent-review-required", notes: ["Kontrollér klinisk nuance i lydlokalisation og tegn på truet luftvej. Lyd alene stiller ingen diagnose.", "Gennemgå udpegningsmarkørens tydelighed. Konkrete luftvejsmanøvrer og fremmedlegemealgoritmer undervises praktisk efter gældende instruks."] },
    },
    {
      id: "acute-resp-asthma-copd",
      title: "Astma og KOL ved akut forværring",
      objective: "Forklar obstruktion, genkend udtrætning, og undgå at lade en kendt lungediagnose eller saturation stå alene.",
      minutes: 7, level: "Elev", legacyLessonIds: ["clinical-asthma-copd"],
      steps: [
        {
          id: "acute-obstructive-asthma", title: "Astma: varierende luftvejsforsnævring",
          body: [
            "Ved astma varierer symptomer og udåndingsflow over tid. Inflammation, bronkial muskelkontraktion og sekret kan forsnævre luftvejene. Luftvejsbegrænsningen kan med tiden blive mere vedvarende.",
            "En akut forværring kan opstå, selv om patienten normalt har få symptomer. Vurdér det aktuelle anfald ud fra patientens tilstand, ikke kun den sædvanlige sygdomsbyrde.",
          ],
          illustration: { id: "resp-lungs", focus: ["main-bronchi", "right-lung", "left-lung"], caption: "Følg bronkiernes forgreninger gennem brystkassen." },
          sourceIds: ["acute-resp-gina"],
        },
        {
          id: "acute-obstructive-copd", title: "KOL: luftveje og elastisk tilbagespring",
          body: [
            "KOL giver vedvarende begrænsning af luftflow. Ved emfysem ødelægges alveolevægge, og elastisk tilbagespring mindskes. Inflammation og sekret i luftvejene bidrager også til obstruktion.",
            "Forsnævring øger modstanden og gør udåndingen langsommere. Hvis næste indånding begynder, før den foregående udånding er tilstrækkelig, kan mere luft blive tilbage i lungerne.",
          ],
          illustration: { id: "resp-alveoli", focus: ["bronchiole", "alveoli"], caption: "Sammenlign den lille luftvej med alveoler og kapillærnet." },
          sourceIds: ["acute-resp-copd", "acute-resp-gold"],
        },
        {
          id: "acute-obstructive-fatigue", title: "Arbejdet kan overstige kræfterne",
          body: [
            "Talebesvær, tiltagende træthed og ændret bevidsthed er faresignaler ved svær dyspnø. Ved meget lavt luftflow kan den pibende lyd aftage.",
            "Et næsten stille bryst hos en udtrættet astmapatient kan derfor være livstruende. Bedring kræver en samlet vurdering af luftindgang, arbejde, kontakt og målinger over tid.",
          ],
          sourceIds: ["acute-resp-gina", "acute-resp-nice-copd", "acute-resp-abcde"],
        },
        {
          id: "acute-obstructive-fatigue-check", title: "Er det bedring?", body: [],
          sourceIds: ["acute-resp-gina", "acute-resp-abcde"],
          check: {
            id: "theory-acute-resp-silent-chest", kind: "choice",
            prompt: "En voksen med svær astma piber mindre end før, men er nu sløv og har svag luftindgang ved auskultation. Hvilken vurdering passer bedst?",
            options: [{ id: "fatigue", text: "Mulig livstruende forværring med utilstrækkelig ventilation" }, { id: "relief", text: "Forventet bedring, fordi bronkierne larmer mindre" }, { id: "sleep", text: "Søvnbehov efter anstrengelse uden tegn på respiratorisk svigt" }],
            correct: "fatigue", explanation: "Sløvhed og ringe luftindgang kan betyde alvorlig udtrætning. Mindre wheeze er kun betryggende, når resten af vurderingen også viser bedring.",
            concept: "Stille bryst og udtrætning", revisitStepId: "acute-obstructive-fatigue", sourceIds: ["acute-resp-gina", "acute-resp-abcde"],
          },
        },
        {
          id: "acute-obstructive-broader", title: "Sammenlign med patientens vanlige tilstand",
          body: [
            "Afklar debut, ændret hoste eller ekspektorat, brystsmerter og vanligt funktionsniveau. Kendt astma eller KOL udelukker ikke infektion, pneumothorax, hjertesvigt eller lungeemboli.",
            "SpO₂ beskriver iltmætning og måler ikke CO₂. Under ilttilførsel kan saturationen se tilfredsstillende ud, selv om ventilationen svigter. Bevidsthed, respirationsarbejde og udvikling er fortsat afgørende.",
          ],
          sourceIds: ["acute-resp-gina", "acute-resp-nice-copd", "acute-resp-abcde"],
        },
      ],
      assessment: [
        {
          id: "theory-acute-resp-air-trapping-order", kind: "order",
          prompt: "Placér mekanismen i rækkefølge. Forudsæt, at udåndingstiden er for kort til at tømme lungerne tilstrækkeligt.",
          options: [{ id: "slow", text: "Udåndingen tager længere tid" }, { id: "trapped", text: "Næste indånding starter, mens ekstra luft er tilbage" }, { id: "narrow", text: "Luftvejen forsnævres" }, { id: "resistance", text: "Modstanden mod luftflow stiger" }],
          correct: ["narrow", "resistance", "slow", "trapped"],
          explanation: "Ved begrænset udåndingsflow kan en kort udåndingstid føre til luftfangst. Rækkefølgen forklarer en mekanisme; den angiver ingen ventilatorindstilling.",
          concept: "Obstruktion og utilstrækkelig udånding", revisitStepId: "acute-obstructive-copd", sourceIds: ["acute-resp-gold", "acute-resp-copd"],
        },
        {
          id: "theory-acute-resp-improvement", kind: "multi",
          prompt: "Efter en indsats mod akut bronkial obstruktion: Hvilke to ændringer støtter samlet en reel bedring? Vælg to.",
          options: [{ id: "quiet-alone", text: "Pibelyden aftager, mens kontakten bliver dårligere" }, { id: "speech", text: "Patienten kan tale længere sætninger og er mere kontaktbar" }, { id: "flow", text: "Bedre luftindgang med mindre respirationsarbejde" }, { id: "saturation-alone", text: "En enkelt højere SpO₂ trods fortsat udtrætning" }],
          correct: ["speech", "flow"], explanation: "Tale, kontakt, luftindgang og arbejde giver sammen nyttig information om responsen. En isoleret lydændring eller saturationsværdi kan ikke overtrumfe klinisk forværring.",
          concept: "Samlet vurdering af behandlingsrespons", revisitStepId: "acute-obstructive-fatigue", sourceIds: ["acute-resp-gina", "acute-resp-abcde"],
        },
        {
          id: "theory-acute-resp-co2-saturation", kind: "choice",
          prompt: "En patient med KOL får ilt og har SpO₂ 97 %. Patienten bliver sløv og trækker vejret overfladisk. Hvilken konklusion er rigtig?",
          options: [{ id: "oxygen-rules-out", text: "Saturationen udelukker utilstrækkelig ventilation" }, { id: "chronic", text: "Sløvheden kan regnes som patientens normale KOL-tilstand" }, { id: "ventilation", text: "Ventilationen kan svigte, og CO₂ kan være høj trods saturationen" }],
          correct: "ventilation", explanation: "Pulsoximetri måler ikke CO₂. Sløvhed og overfladisk respiration kræver en ny akut vurdering. Talværdien er et eksempel, ikke et anbefalet iltmål.",
          concept: "Iltmætning er ikke et mål for CO₂-udskillelse", revisitStepId: "acute-obstructive-broader", sourceIds: ["acute-resp-abcde"],
        },
        {
          id: "theory-acute-resp-copd-oral", kind: "oral",
          prompt: "En patient med kendt KOL får pludselig ny åndenød og ensidige brystsmerter. Forklar, hvorfor du undersøger bredere end en sædvanlig KOL-forværring.",
          points: ["Ny debut og symptomer skal sammenlignes med patientens vanlige tilstand.", "Pneumothorax, lungeemboli og hjerteproblemer er relevante alternativer; en kendt KOL-diagnose udelukker dem ikke.", "Vurdér ABCDE og udvikling, få relevant hjælp ved kritiske fund, og lad flere fund styre arbejdsdiagnosen."],
          explanation: "Sygehistorien retter opmærksomheden, men bekræfter ikke én bestemt diagnose. Behovet for akut hjælp afhænger af den samlede tilstand.",
          concept: "Undgå at forklare alle nye symptomer med KOL", revisitStepId: "acute-obstructive-broader", sourceIds: ["acute-resp-gina", "acute-resp-nice-copd", "acute-resp-abcde"],
        },
      ],
      sources: sources("gina", "copd", "gold", "nice", "abcde"),
      review: { status: "independent-review-required", notes: ["Klinisk gennemgang af udtrætning, luftfangst og alternative årsager til dyspnø er nødvendig.", "Ingen iltmål, lægemiddeldoser, NIV-kriterier eller ventilatorindstillinger er indført. Den nævnte SpO₂ er en oplyst observation i en case."] },
    },
    respiratoryFailureTopic,
    {
      id: "acute-resp-differentials",
      title: "Fordybelse: alveoler eller perfusion?",
      objective: "Sammenlign pneumoni, lungeødem og lungeemboli gennem ventilation, perfusion og den samlede patientvurdering.",
      minutes: 8, level: "Behandler", legacyLessonIds: ["clinical-lung-differentials"],
      steps: [
        {
          id: "acute-diff-pneumonia", title: "Pneumoni: luften får dårligere adgang",
          body: [
            "Pneumoni er infektion i lungevævet. Inflammation og væske i alveoler kan begrænse ventilationen, selv om blod fortsat passerer området. Blodet får dermed dårligere mulighed for at optage ilt.",
            "Feber, hoste og forløb støtter mistanken, men ét symptom fastslår eller afkræfter ikke diagnosen.",
          ],
          illustration: { id: "resp-alveolar-wall", focus: ["alveolus", "capillary"], caption: "Find luftrum og kapillær på hver side af den tynde barriere." },
          sourceIds: ["acute-resp-pneumonia", "acute-resp-exchange"],
        },
        {
          id: "acute-diff-oedema", title: "Lungeødem: væske i lungevævet",
          body: [
            "Lungeødem er væskeophobning i interstitiet og eventuelt alveolerne. Ved en kardiel årsag kan øget tryk bagud fra venstre del af hjertet øge væskefiltrationen i lungekapillærerne.",
            "Der findes også ikke-kardielle årsager. Ortopnø, hvor åndenøden forværres i liggende stilling, kan støtte mistanken om hjertesvigt, men er ikke alene diagnostisk.",
          ],
          illustration: { id: "heart-internal", focus: ["pulmonary-veins", "la", "lv"], caption: "Følg blodets vej fra lungevenerne til venstre atrium og ventrikel." },
          sourceIds: ["acute-resp-oedema"],
        },
        {
          id: "acute-diff-embolism", title: "Lungeemboli: blodets vej bremses",
          body: [
            "En emboli i lungekredsløbet mindsker perfusionen af et område, som stadig kan være ventileret. Denne ventilation bidrager mindre til gasudveksling og øger det alveolære døde rum.",
            "Modstanden i lungekredsløbet kan også belaste højre ventrikel. Derfor vurderes både respiration og kredsløb. Normal SpO₂ udelukker ikke lungeemboli.",
          ],
          illustration: { id: "resp-alveoli", focus: ["pulmonary-arteriole", "alveoli", "capillary-bed"], caption: "Følg luftvejen mod alveolerne og blodets separate vej mod kapillærnettet." },
          sourceIds: ["acute-resp-embolism", "acute-resp-breathing", "acute-resp-exchange"],
        },
        {
          id: "acute-diff-dead-space", title: "Afprøv mere dødt rum",
          body: ["Fysiologisk dødt rum omfatter både anatomisk og alveolært dødt rum."],
          model: { kind: "ventilation", task: "Hold frekvens og tidalvolumen faste. Øg dødt rum, og sammenlign ventilationsmængderne." },
          sourceIds: ["acute-resp-breathing", "acute-resp-exchange"],
        },
        {
          id: "acute-diff-mechanism-check", title: "Hvilken vej er påvirket?", body: [],
          sourceIds: ["acute-resp-exchange", "acute-resp-pneumonia", "acute-resp-embolism"],
          check: {
            id: "theory-acute-resp-vq-classify", kind: "classify",
            prompt: "Sorter det primære problem i hvert beskrevet lungeområde. I en patient kan flere mekanismer optræde samtidigt.",
            items: [{ id: "filled", text: "Væske fylder alveoler; blodtilførslen fortsætter" }, { id: "clot", text: "En emboli mindsker blodflow; lufttilførslen fortsætter" }, { id: "plug", text: "Sekret lukker luftvejen; området får fortsat blod" }],
            categories: [{ id: "perfusion", text: "Nedsat perfusion" }, { id: "ventilation", text: "Nedsat ventilation" }],
            correct: { filled: "ventilation", clot: "perfusion", plug: "ventilation" },
            explanation: "Ventilation er tilførsel af luft; perfusion er blodflow. Når én vej svigter, udnyttes den anden dårligere. Opgaven isolerer mekanismer, ikke hele sygdomsforløb.",
            concept: "Ventilationsproblem versus perfusionsproblem", revisitStepId: "acute-diff-embolism", sourceIds: ["acute-resp-exchange", "acute-resp-pneumonia", "acute-resp-embolism"],
          },
        },
        {
          id: "acute-diff-clinical", title: "Lad flere fund forme mistanken",
          body: [
            "Pludselig dyspnø, respirationsafhængige smerter og nylig immobilisering kan støtte mistanke om lungeemboli. Hoste, feber, ortopnø og kendt hjertesygdom giver andre spor.",
            "Krepitation er ikke en diagnose. Sammenhold debut, anamnese, temperatur, kredsløb og respiration. Vær klar til at ændre arbejdsdiagnosen; ingen enkelt saturationsværdi kan afgøre årsagen.",
          ],
          sourceIds: ["acute-resp-embolism", "acute-resp-pneumonia", "acute-resp-oedema", "acute-resp-abcde"],
        },
      ],
      assessment: [
        {
          id: "theory-acute-resp-pe-normal-saturation", kind: "choice",
          prompt: "Efter flere dages immobilisering får en patient pludselig dyspnø og respirationsafhængige brystsmerter. SpO₂ er 98 % på luft. Hvordan påvirker det mistanken om lungeemboli?",
          options: [{ id: "excluded", text: "Lungeemboli kan udelukkes ud fra saturationen" }, { id: "possible", text: "Lungeemboli er stadig mulig og skal vurderes i sammenhæng" }, { id: "pneumonia", text: "Saturationen gør pneumoni til den sikre forklaring" }],
          correct: "possible", explanation: "Normal iltmætning kan forekomme ved lungeemboli. Debut, symptomer og risikofaktorer kræver fortsat vurdering; de beviser heller ikke diagnosen alene.",
          concept: "Normal saturation udelukker ikke emboli", revisitStepId: "acute-diff-clinical", sourceIds: ["acute-resp-embolism"],
        },
        {
          id: "theory-acute-resp-dead-space-number", kind: "number",
          prompt: "I en undervisningsmodel er frekvensen 12/min, tidalvolumen 500 mL og fysiologisk dødt rum 250 mL pr. åndedrag. Beregn effektiv alveolær ventilation: (tidalvolumen − dødt rum) × frekvens ÷ 1.000. Svar i L/min.",
          answer: 3, tolerance: 0.05, unit: "L/min",
          explanation: "(500 − 250) × 12 ÷ 1.000 = 3 L/min. Den totale minutventilation er 6 L/min, men halvdelen er her dødrumsventilation. Tallene er modelantagelser, ikke behandlingsmål.",
          concept: "Dødt rum og effektiv ventilation", revisitStepId: "acute-diff-dead-space", sourceIds: ["acute-resp-breathing"],
        },
        {
          id: "theory-acute-resp-perfusion-term", kind: "short",
          prompt: "Hvilket fagord betegner blodgennemstrømningen gennem lungernes kapillærnet? Skriv ét fagord.",
          correct: "perfusion", accepted: ["lungeperfusion", "pulmonal perfusion"],
          explanation: "Perfusion er blodgennemstrømning. Ventilation betegner luftens bevægelse, og diffusion er gassernes passage over blod-luft-barrieren.",
          concept: "Perfusion som blodgennemstrømning", revisitStepId: "acute-diff-embolism", sourceIds: ["acute-resp-exchange"],
        },
        {
          id: "theory-acute-resp-differential-oral", kind: "oral",
          prompt: "Patient A har hoste og feber gennem tre dage. Patient B får pludselig dyspnø efter immobilisering med benbrud. Forklar mulige problemer med ventilation og perfusion uden at fastslå en diagnose ud fra historien alene.",
          points: ["Pneumoni er en mulighed hos A; dårligt ventilerede alveoler kan fortsat være perfunderede.", "Lungeemboli er en mulighed hos B; blodflow kan falde til ventilerede områder, og højre del af hjertet kan belastes.", "Begge kræver samlet ABCDE-vurdering, flere oplysninger og genvurdering. Sygehistorie eller saturation alene afgør ikke diagnosen."],
          explanation: "Mekanismen hjælper dig med at forklare dine mistanker og indsamle relevante fund. Den erstatter ikke klinisk diagnostik.",
          concept: "Mekanisme og klinisk differentialdiagnostik", revisitStepId: "acute-diff-clinical", sourceIds: ["acute-resp-pneumonia", "acute-resp-embolism", "acute-resp-exchange", "acute-resp-abcde"],
        },
      ],
      sources: sources("pneumonia", "oedema", "embolism", "exchange", "breathing", "abcde"),
      review: { status: "independent-review-required", notes: ["Behandler-fordybelse bevares. Uafhængig gennemgang af V/Q, dødrumsbegreb og differentialdiagnostisk nuance er nødvendig.", "Modellen er en afgrænset volumenberegning. Ingen embolisandsynlighed, PERC/Wells-score, D-dimergrænse eller behandlingsalgoritme er indbygget."] },
    },
    {
      id: "acute-resp-anaphylaxis",
      title: "Anafylaksi: mere end et udslæt",
      objective: "Genkend hurtigt udviklende ABC-påvirkning ved en mulig allergisk reaktion og forklar, hvorfor hudfund ikke afgør alvoren.",
      minutes: 6, level: "Elev", legacyLessonIds: ["clinical-anaphylaxis"],
      steps: [
        {
          id: "acute-anaphylaxis-airway", title: "En reaktion kan ramme A og B",
          body: [
            "Anafylaksi er en potentielt livstruende overfølsomhedsreaktion, som ofte udvikles hurtigt. Hævelse omkring luftvejen kan give hæshed og stridor. Bronkospasme kan give pibende respiration og åndenød.",
            "Afklar muligt udløsende fødemiddel, medicin eller insektstik, mens patientens ABC vurderes. Man behøver ikke have identificeret udløseren for at reagere på kritiske fund.",
          ],
          illustration: { id: "resp-airways", focus: ["larynx", "pharynx"], caption: "Find larynx: en central passage, hvor hævelse kan true luftvejen." },
          sourceIds: ["acute-resp-anaphylaxis", "acute-resp-special"],
        },
        {
          id: "acute-anaphylaxis-circulation", title: "Karrene påvirker kredsløbet",
          body: [
            "Karudvidelse og øget karpermeabilitet kan flytte væske ud i vævene og mindske det venøse tilbageløb. Resultatet kan blive utilstrækkelig organperfusion og shock.",
            "Svimmelhed, kollaps eller kredsløbspåvirkning efter en mulig eksponering kræver derfor samme opmærksomhed som hævelse og åndenød. Flere mekanismer kan optræde samtidig.",
          ],
          illustration: { id: "skin-servier", focus: ["capillaries", "dermis"], caption: "Se blodkarrene i dermis tæt på det omgivende væv." },
          sourceIds: ["acute-resp-anaphylaxis", "acute-resp-special"],
        },
        {
          id: "acute-anaphylaxis-skin", title: "Huden er ét spor",
          body: [
            "Nældefeber, rødme eller hævelse kan støtte mistanken om anafylaksi. Hudforandringer kan imidlertid mangle, selv om luftvej, respiration eller kredsløb er alvorligt påvirket.",
            "Et isoleret kløende udslæt er ikke i sig selv anafylaksi. Undersøg resten af patienten og følg udviklingen; en reaktion kan ændre karakter.",
          ],
          sourceIds: ["acute-resp-anaphylaxis", "acute-resp-special"],
        },
        {
          id: "acute-anaphylaxis-check", title: "Find den beskrevne ABC-påvirkning", body: [],
          sourceIds: ["acute-resp-anaphylaxis", "acute-resp-special"],
          check: {
            id: "theory-acute-resp-anaphylaxis-classify", kind: "classify",
            prompt: "Efter en mulig allergeneksponering: Sorter efter, om der er ABC-påvirkning eller kun hudfund.",
            items: [{ id: "hives", text: "Nældefeber; normal stemme, respiration og kredsløb" }, { id: "stridor", text: "Hæshed og stridor uden udslæt" }, { id: "collapse", text: "Kollaps og lavt blodtryk" }],
            categories: [{ id: "abc", text: "ABC-påvirkning" }, { id: "skin", text: "Kun hudfund" }],
            correct: { hives: "skin", stridor: "abc", collapse: "abc" },
            explanation: "Luftvejs- og kredsløbsproblemer kan være anafylaksi uden udslæt. Hudfund alene er ikke nok til denne diagnose, men patienten skal undersøges og genvurderes.",
            concept: "ABC-påvirkning versus isolerede hudfund", revisitStepId: "acute-anaphylaxis-skin", sourceIds: ["acute-resp-anaphylaxis", "acute-resp-special"],
          },
        },
        {
          id: "acute-anaphylaxis-treatment", title: "Prioritér den livstruende reaktion",
          body: [
            "Intramuskulært adrenalin er førstevalgsbehandling ved anafylaksi med ABC-påvirkning. Antihistamin kan lindre hudsymptomer, men behandler ikke det akutte luftvejs- eller kredsløbssvigt og må ikke forsinke adrenalin.",
            "Tilkald relevant hjælp og vurder responsen løbende. Vedvarende ABC-problemer kræver fortsat akut håndtering, også hvis udslættet aftager. Følg gældende instruks og kompetence.",
          ],
          sourceIds: ["acute-resp-special", "acute-resp-anaphylaxis", "acute-resp-abcde"],
        },
      ],
      assessment: [
        {
          id: "theory-acute-resp-anaphylaxis-no-rash", kind: "choice",
          prompt: "Få minutter efter et insektstik får en voksen stridor og lavt blodtryk. Der ses intet udslæt. Hvilken vurdering er mest relevant?",
          options: [{ id: "wait-rash", text: "Anafylaksi kræver udslæt, før den kan mistænkes" }, { id: "skin-only", text: "Reaktionen er kun lokal, fordi huden ellers er normal" }, { id: "suspect", text: "Mistænk anafylaksi med ABC-påvirkning trods manglende hudfund" }],
          correct: "suspect", explanation: "Det hurtige forløb efter eksponering sammen med luftvejs- og kredsløbspåvirkning giver mistanke om anafylaksi. Fravær af udslæt må ikke forsinke reaktionen på kritiske fund.",
          concept: "Anafylaksi uden hudforandringer", revisitStepId: "acute-anaphylaxis-skin", sourceIds: ["acute-resp-special", "acute-resp-anaphylaxis"],
        },
        {
          id: "theory-acute-resp-anaphylaxis-first-line", kind: "choice",
          prompt: "En patient har anafylaksi med vejrtrækningsbesvær og kredsløbspåvirkning. Hvilket behandlingsprincip er korrekt?",
          options: [{ id: "adrenaline", text: "Intramuskulært adrenalin er førstevalg efter gældende instruks" }, { id: "antihistamine", text: "Antihistamin er førstevalg mod det akutte ABC-svigt" }, { id: "rash-response", text: "Behandling af ABC kan afvente, om udslættet falder til ro" }],
          correct: "adrenaline", explanation: "Adrenalin er førstevalg ved anafylaksi med ABC-påvirkning. Antihistamin kan have en rolle ved hudsymptomer, men erstatter ikke behandling af livstruende problemer. Doser og gentagelse kræver den aktuelle instruks.",
          concept: "Adrenalin og antihistamin har forskellige roller", revisitStepId: "acute-anaphylaxis-treatment", sourceIds: ["acute-resp-special", "acute-resp-anaphylaxis"],
        },
        {
          id: "theory-acute-resp-anaphylaxis-abc-match", kind: "match",
          prompt: "Par hver mekanisme med den ABC-funktion, den rammer direkte. En patient kan have alle tre problemer samtidig.",
          left: [{ id: "bronchospasm", text: "Bronkospasme begrænser luftflow i lungerne" }, { id: "leak", text: "Karudvidelse og væskelækage mindsker organperfusion" }, { id: "laryngeal", text: "Hævelse omkring larynx truer luftpassagen" }],
          right: [{ id: "airway", text: "A · luftvej" }, { id: "breathing", text: "B · respiration" }, { id: "circulation", text: "C · kredsløb" }],
          correct: { bronchospasm: "breathing", leak: "circulation", laryngeal: "airway" },
          explanation: "Hævelse kan true den centrale luftvej, bronkospasme hæmmer ventilationen, og karpåvirkning kan give shock. ABC hjælper med at beskrive problemerne uden at kræve, at de optræder enkeltvis.",
          concept: "Anafylaksiens samtidige ABC-mekanismer", revisitStepId: "acute-anaphylaxis-circulation", sourceIds: ["acute-resp-anaphylaxis", "acute-resp-special"],
        },
        {
          id: "theory-acute-resp-anaphylaxis-oral", kind: "oral",
          prompt: "Efter behandling bliver udslættet svagere, men patienten er fortsat hæs, dyspnøisk og svimmel. Forklar højt, hvad der afgør din vurdering af responsen.",
          points: ["Aftagende udslæt viser ikke i sig selv, at anafylaksien er under kontrol.", "Hæshed, dyspnø og svimmelhed kræver genvurdering af luftvej, respiration og kredsløb.", "Beskriv udvikling og allerede givet behandling; vedvarende kritiske fund kræver hjælp og fortsat håndtering efter instruks."],
          explanation: "Respons vurderes på de truede funktioner og udviklingen over tid.",
          concept: "Genvurdering efter behandling af anafylaksi", revisitStepId: "acute-anaphylaxis-treatment", sourceIds: ["acute-resp-abcde", "acute-resp-special", "acute-resp-anaphylaxis"],
        },
      ],
      sources: sources("anaphylaxis", "special", "abcde"),
      review: { status: "independent-review-required", notes: ["Høj prioritet til uafhængig klinisk gennemgang af ABC-genkendelse, atypiske præsentationer og lægemiddelprincipper.", "International vejledning understøtter principperne. Ingen regional dosis, gentagelsesinterval, administrationsbeføjelse eller observationsperiode er angivet."] },
    },
  ],
};
