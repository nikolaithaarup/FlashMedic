import type { LearningSubject, Source } from "./types";

const checked = "2026-12-14";
const source = (id: string, title: string, url: string, scope: Source["scope"] = "law"): Source => ({ id, title, url, scope, checked });
const stps = "https://stps.dk/sundhedsfaglig/ansvar-og-retningslinjer/";
const L = {
  health: source("law-health-2026", "Retsinformation · Sundhedsloven, LBK 896/2026, §§ 15–21 og 40–43", "https://www.retsinformation.dk/eli/lta/2026/896"),
  consent: source("law-stps-consent", "Styrelsen for Patientsikkerhed · Habile patienter", stps + "patienters-retsstilling/informeret-samtykke/habile-patienter", "national"),
  children: source("law-stps-children", "Styrelsen for Patientsikkerhed · Informeret samtykke for børn og unge", stps + "patienters-retsstilling/informeret-samtykke/boern-og-unge", "national"),
  incapacity: source("law-stps-incapacity", "Styrelsen for Patientsikkerhed · Varigt inhabile og øjeblikkeligt behandlingsbehov", stps + "patienters-retsstilling/informeret-samtykke/varigt-inhabile-patienter", "national"),
  somatic: source("law-stps-somatic", "Styrelsen for Patientsikkerhed · Tvang ved somatisk behandling", stps + "patienters-retsstilling/informeret-samtykke/varigt-inhabile-patienter/somatisk-tvang", "national"),
  childAct: source("law-child-act-2026", "Retsinformation · Barnets lov, LBK 642/2026, §§ 133–138", "https://www.retsinformation.dk/eli/lta/2026/642"),
  reporting: source("law-reporting-guidance", "Socialministeriet · Sagsbehandling efter barnets lov, vejledning 9471/2024", "https://www.retsinformation.dk/eli/retsinfo/2024/9471", "national"),
  protection: source("law-sbst-protection", "Social- og Boligstyrelsen · Oplysninger i en underretning og hensyn ved mistanke om overgreb", "https://www.sbst.dk/Media/638771936889004783/Hvilke%20oplysninger%20skal%20med%20i%20en%20underretning%20-%20Guide%20til%20frivillige%20sociale%20organisationer.pdf", "national"),
  psychiatry: source("law-psychiatry", "Retsinformation · Psykiatriloven, LBK 1045/2024, §§ 1, 4–9, 24 og 31–32", "https://www.retsinformation.dk/eli/lta/2024/1045"),
  psychiatricPrinciples: source("law-sst-psychiatry", "Sundhedsstyrelsen · Tvang i psykiatrien", "https://www.sst.dk/vidensbase/sygdomme-og-behandling/psykiske-lidelser/tvang-i-psykiatrien", "national"),
  penal: source("law-penal", "Retsinformation · Straffeloven, LBK 1294/2025, §§ 13–14", "https://www.retsinformation.dk/eli/lta/2025/1294"),
  confidentiality: source("law-stps-confidentiality", "Styrelsen for Patientsikkerhed · Tavshedspligt og pårørende", stps + "patienters-retsstilling/tavshedspligt", "national"),
  records: source("law-stps-records", "Styrelsen for Patientsikkerhed · Journalføring for paramedicinere og ambulancebehandlere", stps + "sundhedsfaglig-vejledning/journalfoering/journalfoering-for-paramedicinere-og-ambulancebehandlere", "national"),
  journalAct: source("law-journal-2025", "Retsinformation · Journalføringsbekendtgørelsen, BEK 1361/2025", "https://www.retsinformation.dk/eli/lta/2025/1361"),
  delegation: source("law-stps-delegation", "Styrelsen for Patientsikkerhed · Delegation af forbeholdt sundhedsfaglig virksomhed", stps + "sundhedsfaglig-vejledning/delegation-af-forbeholdt-sundhedsfaglig-virksomhed", "national"),
  delegationAct: source("law-delegation-act", "Retsinformation · Bekendtgørelse om medhjælp, BEK 1219/2009, §§ 1–4", "https://www.retsinformation.dk/eli/lta/2009/1219"),
  authorisation: source("law-authorisation", "Retsinformation · Autorisationsloven, LBK 1008/2024, § 17", "https://www.retsinformation.dk/eli/lta/2024/1008"),
};
const sources = (...keys: (keyof typeof L)[]) => keys.map(key => L[key]);

export const lawSubject: LearningSubject = {
  id: "law", title: "Samtykke og patientrettigheder",
  description: "Forstå patientens valg, afklar hjemmel og ansvar, og gør vurderingerne forståelige for næste behandler.",
  area: "Det præhospitale arbejde", illustration: "neuro-brain",
  curriculum: { subject: "Samfundslære 1–4", pages: [31, 35, 40, 45], note: "Danske retsprincipper og præhospitale eksempler. Særlige tvangsregler og delegation ligger i Behandler-fordybelse. Forløbet giver ingen selvstændig beføjelse til behandling eller magtanvendelse." },
  topics: [
    {
      id: "law-consent", title: "Information, samtykke og afslag",
      objective: "Skeln mellem et informeret valg og et ja, som bygger på misforståelse eller pres.",
      minutes: 6, level: "Elev", legacyLessonIds: ["consent-and-refusal"],
      steps: [
        {
          id: "law-consent-choice", title: "Patienten tager stilling til en konkret indsats",
          body: ["Udgangspunktet i sundhedslovens § 15 er informeret samtykke før undersøgelse og behandling. En habil patient kan også vælge et fagligt frarådet alternativ eller afslå hjælp.", "Et ja til én undersøgelse er ikke automatisk et ja til alle efterfølgende handlinger."],
          diagram: { kind: "comparison", title: "To forskellige beslutninger", items: [{ label: "Sundhedspersonen", detail: "Vurderer, hvad der fagligt kan tilbydes" }, { label: "Patienten", detail: "Tager stilling på et informeret grundlag" }] },
          sourceIds: [L.health.id, L.consent.id],
        },
        {
          id: "law-consent-information", title: "Informationen skal kunne bruges",
          body: ["Forklar problemet, den foreslåede indsats, relevante alternativer og væsentlige risici, også ved at undlade behandling. Tilpas sproget og giv plads til spørgsmål.", "Bed patienten forklare valget med egne ord. Gentagelse af et ja viser ikke i sig selv forståelse."],
          diagram: { kind: "sequence", title: "Fra forslag til stillingtagen", items: [{ label: "Forklar", detail: "Formål, muligheder og konsekvenser" }, { label: "Afklar", detail: "Spørgsmål, forståelse og misforståelser" }, { label: "Spørg", detail: "Hvad ønsker patienten nu?" }] },
          sourceIds: [L.health.id, L.consent.id],
        },
        {
          id: "law-consent-capacity", title: "Uenighed er ikke det samme som inhabilitet",
          body: ["Samtykkekompetence vurderes i den konkrete situation: Kan patienten forstå informationen, forholde sig til mulighederne og overskue konsekvenserne?", "En diagnose, høj alder eller et afslag afgør ikke dette alene. Afklar sprog, hørelse og andre kommunikationsbarrierer, og søg faglig hjælp ved tvivl."],
          diagram: { kind: "comparison", title: "Undersøg grundlaget for valget", items: [{ label: "Forstår og vælger anderledes", detail: "Kan være et habilt afslag" }, { label: "Kan ikke forstå konsekvenserne", detail: "Kræver konkret vurdering af samtykkegrundlaget" }] },
          sourceIds: [L.health.id, L.consent.id],
        },
        {
          id: "law-consent-withdrawal", title: "Samtykket kan ændres undervejs",
          body: ["Samtykke er normalt mundtligt; stiltiende samtykke kræver utvetydig adfærd efter relevant information. Tavshed eller manglende modstand er ikke automatisk accept.", "Patienten kan trække samtykket tilbage. Afklar ønsket, oplys om relevante følger og dokumentér vurdering og videre plan. En underskrift erstatter ikke processen."],
          diagram: { kind: "sequence", title: "Når et ja bliver til et nej", items: [{ label: "Afklar", detail: "Hvilken handling afslår patienten?" }, { label: "Informér", detail: "Konsekvenser og mulige alternativer" }, { label: "Dokumentér", detail: "Valg, vurdering, råd og aftalt plan" }] },
          sourceIds: [L.health.id, L.consent.id, L.records.id],
        },
        {
          id: "law-consent-check", title: "Et afslag på én handling", body: [], sourceIds: [L.health.id, L.consent.id],
          check: { id: "theory-law-specific-refusal", kind: "choice", prompt: "En habil voksen siger nej til et stik, men ja til samtale og anden undersøgelse. Hvad følger af afslaget?", options: [{ id: "specific", text: "Afklar afslaget og fortsæt kun den hjælp, patienten samtykker til" }, { id: "all", text: "Patienten har dermed afslået enhver form for hjælp" }, { id: "earlier", text: "Et tidligere ja giver fortsat adgang til stikket" }], correct: "specific", explanation: "Samtykke vedrører den konkrete indsats og kan trækkes tilbage. Afslaget bør afklares og dokumenteres; det er ikke automatisk et afslag på alt.", concept: "Konkret og tilbagekaldeligt samtykke", revisitStepId: "law-consent-withdrawal", sourceIds: [L.health.id, L.consent.id] },
        },
      ],
      assessment: [
        { id: "theory-law-consent-match", kind: "match", prompt: "Par situationen med det centrale problem.", left: [{ id: "pressure", text: "Patienten siger ja af frygt for familiens reaktion" }, { id: "unknown", text: "Patienten tror, at undersøgelsen er noget helt andet" }, { id: "old", text: "Et gammelt ja bruges til en ny, anden behandling" }], right: [{ id: "specific", text: "Samtykkets konkrete indhold" }, { id: "voluntary", text: "Frivillighed" }, { id: "information", text: "Forståelig information" }], correct: { pressure: "voluntary", unknown: "information", old: "specific" }, explanation: "Et gyldigt samtykke kræver flere forhold samtidig. Pres, misforståelse og et uklart behandlingsomfang er forskellige problemer, som skal afklares.", concept: "Samtykkets forudsætninger", revisitStepId: "law-consent-information", sourceIds: [L.health.id, L.consent.id] },
        { id: "theory-law-capacity-disagreement", kind: "choice", prompt: "Patienten kan forklare risikoen ved at blive hjemme, men vælger det alligevel. Hvilket udsagn er korrekt?", options: [{ id: "assess", text: "Uenighed alene dokumenterer ikke manglende samtykkekompetence" }, { id: "incapable", text: "Et risikabelt valg gør automatisk patienten inhabil" }, { id: "relative", text: "En pårørende overtager derfor beslutningen" }], correct: "assess", explanation: "Evnen til at forstå og tage stilling skal vurderes konkret. At patienten vægter risiko og egne ønsker anderledes, giver ikke i sig selv andre beslutningsretten.", concept: "Habilitet versus faglig uenighed", revisitStepId: "law-consent-capacity", sourceIds: [L.health.id, L.consent.id] },
        { id: "theory-law-refusal-record", kind: "multi", prompt: "Hvilke to oplysninger gør dokumentation af et afslag mest meningsfuld?", options: [{ id: "basis", text: "Information og konkret vurdering af forståelsen" }, { id: "plan", text: "Hvad patienten afslår, og hvilke råd eller aftaler der gives" }, { id: "signature", text: "Kun at patienten har skrevet under" }, { id: "label", text: "Kun betegnelsen besværlig patient" }], correct: ["basis", "plan"], explanation: "Journalen skal gøre beslutningsgrundlag og videre forløb forståeligt. En underskrift eller vurderende etiket kan ikke beskrive dette alene.", concept: "Dokumenteret afslagsproces", revisitStepId: "law-consent-withdrawal", sourceIds: [L.health.id, L.records.id] },
        { id: "theory-law-consent-oral", kind: "oral", prompt: "En bekymret, habil patient afslår transport. Beskriv en samtale, der respekterer valget og samtidig gør risikoen tydelig.", points: ["Afklar, hvad patienten afslår, og hvorfor; undersøg forståelsen uden at sidestille uenighed med inhabilitet.", "Forklar relevante risici, alternativer og muligheder for hjælp uden pres.", "Søg nødvendig rådgivning, aftal en konkret plan og dokumentér information, vurdering og patientens valg."], explanation: "Et afslag kræver omhyggelig vurdering og kommunikation. Det ophæver hverken patientens selvbestemmelse eller sundhedspersonens faglige ansvar.", concept: "Informeret afslag i praksis", revisitStepId: "law-consent-withdrawal", sourceIds: [L.health.id, L.consent.id, L.records.id] },
      ],
      sources: sources("health", "consent", "records"), review: { status: "independent-review-required", notes: ["Juridisk review af konkret habilitetsvurdering, information, afslag og undtagelser. Eksemplerne omhandler ikke særlige regler om livsforlængende behandling eller behandlingsfravalg."] },
    },
    {
      id: "law-children", title: "Børn og unge: hvem tager stilling?",
      objective: "Forbind alder, forståelse og forældremyndighed uden at overse barnets egen inddragelse.",
      minutes: 6, level: "Elev", legacyLessonIds: ["children-consent-safeguarding"], prerequisites: ["law-consent"],
      steps: [
        {
          id: "law-child-under15", title: "Under 15 år: samtykke og inddragelse",
          body: ["Ved almindelig somatisk behandling af børn under 15 år er udgangspunktet samtykke fra forældremyndighedens indehaver. Barnet skal stadig informeres og inddrages efter sin forståelse.", "At en voksen er med i ambulancen, dokumenterer ikke i sig selv forældremyndighed eller ret til at samtykke."],
          diagram: { kind: "comparison", title: "To opgaver samtidig", items: [{ label: "Forældremyndighed", detail: "Afklar, hvem der kan samtykke" }, { label: "Barnets perspektiv", detail: "Forklar, lyt og inddrag efter forståelse" }] }, sourceIds: [L.health.id, L.children.id],
        },
        {
          id: "law-child-youth", title: "Fra 15 år er udgangspunktet den unges valg",
          body: ["En 15–17-årig, som forstår konsekvenserne, kan selv samtykke efter sundhedslovens § 17. Forældremyndighedens indehaver skal som udgangspunkt informeres og inddrages.", "Inddragelse er ikke det samme som vetoret. Ved uenighed er det den habile unges stillingtagen, der er afgørende."],
          diagram: { kind: "comparison", title: "Beslutning og inddragelse", items: [{ label: "Den habile 15–17-årige", detail: "Giver eller afslår samtykke" }, { label: "Forældremyndighedsindehaveren", detail: "Informeres og inddrages som udgangspunkt" }] }, sourceIds: [L.health.id, L.children.id],
        },
        {
          id: "law-child-understanding", title: "Fødselsdatoen er ikke hele vurderingen",
          body: ["Hvis en 15–17-årig efter individuel vurdering ikke forstår konsekvenserne, kan forældremyndighedens indehaver give samtykke. Begrænsningen skal begrundes konkret.", "Et øjeblikkeligt behandlingsbehov kan være omfattet af § 19. Forsøg på at få kontakt til en forælder må ikke forsinke behandling, der opfylder bestemmelsens betingelser."],
          diagram: { kind: "comparison", title: "Afklar to forskellige spørgsmål", items: [{ label: "Forståelse", detail: "Kan den unge selv tage stilling?" }, { label: "Uopsættelighed", detail: "Kan samtykke afventes forsvarligt?" }] }, sourceIds: [L.health.id, L.children.id],
        },
        {
          id: "law-child-disagreement", title: "Uenighed og fortrolighed kræver konkret afklaring",
          body: ["Ved fælles forældremyndighed afhænger samtykkekravet af behandlingens betydning; kendt uenighed skal afklares. Antag ikke, at én tilstedeværende voksen altid er nok.", "Tungtvejende hensyn til en 15–17-årig kan begrænse information til forældre. Lov ikke ubetinget hemmeligholdelse; søg relevant rådgivning og begrund vurderingen."],
          diagram: { kind: "sequence", title: "Ved uklare forhold", items: [{ label: "Afklar", detail: "Forældremyndighed, forståelse og indsats" }, { label: "Indhent hjælp", detail: "Behandlingsansvarlig og relevant rådgivning" }, { label: "Beskriv", detail: "Vurdering, oplysninger og beslutning" }] }, sourceIds: [L.health.id, L.children.id, L.records.id],
        },
        {
          id: "law-child-check", title: "Den 16-årige og forælderen", body: [], sourceIds: [L.health.id, L.children.id],
          check: { id: "theory-law-age16", kind: "choice", prompt: "En habil 16-årig forstår en almindelig somatisk behandling og ønsker den. Forælderen er uenig. Hvad er udgangspunktet?", options: [{ id: "young", text: "Den unge samtykker; forælderen informeres og inddrages" }, { id: "parent", text: "Kun forælderen kan give samtykke indtil 18 år" }, { id: "both", text: "Begge skal altid være enige, ellers er behandling ulovlig" }], correct: "young", explanation: "Sundhedslovens § 17 giver den habile unge fra 15 år selvstændig samtykkeret. Forældremyndighedsindehaveren inddrages, men har ikke automatisk vetoret.", concept: "Unges samtykkeret", revisitStepId: "law-child-youth", sourceIds: [L.health.id, L.children.id] },
        },
      ],
      assessment: [
        { id: "theory-law-child-classify", kind: "classify", prompt: "Placér udsagnene om almindelig somatisk behandling.", items: [{ id: "parent", text: "En 10-årigs behandling kræver som udgangspunkt forældremyndighedsindehaverens samtykke" }, { id: "ignore", text: "En 10-årig behøver ikke nogen forklaring" }, { id: "young", text: "En habil 17-årig kan selv tage stilling" }], categories: [{ id: "supported", text: "Korrekt udgangspunkt" }, { id: "wrong", text: "Forkert" }], correct: { parent: "supported", ignore: "wrong", young: "supported" }, explanation: "Samtykkeret og inddragelse er forskellige. Et barn uden selvstændig samtykkeret skal stadig informeres efter forståelse.", concept: "Alder og barnets inddragelse", revisitStepId: "law-child-under15", sourceIds: [L.health.id, L.children.id] },
        { id: "theory-law-child-capacity", kind: "choice", prompt: "En 16-årig kan efter konkret vurdering ikke forstå konsekvenserne af sin beslutning. Der er ikke øjeblikkeligt behandlingsbehov. Hvilket spor er relevant?", options: [{ id: "substitute", text: "Afklar stedfortrædende samtykke fra forældremyndighedens indehaver" }, { id: "age-only", text: "Fødselsdatoen alene gør ethvert svar bindende" }, { id: "urgent", text: "Brug § 19 alene fordi samtalen er vanskelig" }], correct: "substitute", explanation: "§ 17, stk. 2 kræver individuel vurdering af forståelsen. En vanskelig samtale skaber ikke i sig selv et øjeblikkeligt behandlingsbehov efter § 19.", concept: "Unges manglende forståelse", revisitStepId: "law-child-understanding", sourceIds: [L.health.id, L.children.id] },
        { id: "theory-law-child-confidentiality", kind: "multi", prompt: "En 17-årig ønsker ikke, at forældrene får en følsom oplysning. Hvilke to forhold er relevante?", options: [{ id: "concrete", text: "En konkret vurdering af hensynene til den unge" }, { id: "needs", text: "Oplysningens art, behandling og behov for opfølgning" }, { id: "always", text: "Et løfte om, at forældrene aldrig får noget at vide" }, { id: "automatic", text: "Automatisk videregivelse af alle detaljer" }], correct: ["concrete", "needs"], explanation: "Hovedreglen om forældreinddragelse har undtagelser. Hverken fuld automatisk videregivelse eller et ubetinget hemmelighedsløfte erstatter den konkrete vurdering.", concept: "Fortrolighed og unge", revisitStepId: "law-child-disagreement", sourceIds: [L.health.id, L.children.id] },
        { id: "theory-law-child-oral", kind: "oral", prompt: "Et barn på 11 år er bange for en undersøgelse. En voksen siger: Jeg er med barnet, så jeg bestemmer. Beskriv din afklaring.", points: ["Afklar forældremyndighed og den konkrete undersøgelses karakter.", "Forklar barnet, hvad der skal ske, og inddrag det efter forståelse; undersøg frygten.", "Afklar uenighed og behov for hjælp; et øjeblikkeligt behandlingsbehov vurderes særskilt efter § 19."], explanation: "Den voksnes rolle, barnets inddragelse og eventuel uopsættelighed er tre forskellige spørgsmål.", concept: "Samtykke omkring et barn", revisitStepId: "law-child-disagreement", sourceIds: [L.health.id, L.children.id] },
      ],
      sources: sources("health", "children", "records"), review: { status: "independent-review-required", notes: ["Juridisk review af under 15 år, § 17, forældremyndighed og fortrolighed. Særlige regelsæt, herunder psykiatriloven, kan have andre betingelser end de somatiske hovedregler."] },
    },
    {
      id: "law-safeguarding", title: "Underretning og barnets sikkerhed",
      objective: "Genkend en sagligt begrundet bekymring og adskil akut hjælp, underretning og bevisførelse.",
      minutes: 6, level: "Elev", legacyLessonIds: ["children-consent-safeguarding"], prerequisites: ["law-children"],
      steps: [
        {
          id: "law-report-threshold", title: "Bekymringen behøver ikke være bevist",
          body: ["Barnets lov § 133 pålægger personer i offentlig tjeneste eller offentligt hverv at underrette kommunen ved kendskab til eller saglig grund til at antage, at et barn kan behøve særlig støtte eller har været udsat for overgreb.", "Du skal beskrive bekymringen, ikke først bevise en forbrydelse."],
          diagram: { kind: "sequence", title: "Fra observation til rette myndighed", items: [{ label: "Konkrete forhold", detail: "Det sete, hørte og oplyste" }, { label: "Saglig bekymring", detail: "Muligt støtte- eller beskyttelsesbehov" }, { label: "Underret kommunen", detail: "Kommunen vurderer videre indsats" }] }, sourceIds: [L.childAct.id, L.reporting.id],
        },
        {
          id: "law-report-personal", title: "Pligten følger den enkelte",
          body: ["En lokal arbejdsgang kan organisere underretningen, men fjerner ikke den enkelte fagpersons ansvar. En uenig kollega eller leder ophæver ikke pligten.", "Bekymringen kan opstå under hjælp til en voksen eller under graviditet, hvis et barn kan få behov for særlig støtte efter fødslen."],
          diagram: { kind: "comparison", title: "Arbejdsgang og pligt", items: [{ label: "Lokal procedure", detail: "Hjælper med modtager, dokumentation og kontakt" }, { label: "Personligt ansvar", detail: "Sørg for, at den påkrævede underretning sker" }] }, sourceIds: [L.childAct.id, L.reporting.id],
        },
        {
          id: "law-report-content", title: "Beskriv kilden og den aktuelle risiko",
          body: ["Skeln mellem egne fund, barnets ord, andres oplysninger og din vurdering. Beskriv relevante tidspunkter og usikkerheder. Undgå ledende udspørgen og gættede forklaringer.", "Akut fare kræver relevant hjælp nu. Underretningen og den kliniske overlevering har forskellige formål og erstatter ikke hinanden."],
          diagram: { kind: "comparison", title: "To spor ved akut bekymring", items: [{ label: "Her og nu", detail: "Patientvurdering og nødvendig beskyttelse" }, { label: "Videre forløb", detail: "Underretning med konkrete oplysninger" }] }, sourceIds: [L.childAct.id, L.reporting.id, L.protection.id, L.records.id],
        },
        {
          id: "law-report-family", title: "Forældresamtykke er ikke en betingelse",
          body: ["En lovpligtig underretning kræver ikke familiens samtykke. Forklar normalt bekymringen ordentligt, men lad barnets sikkerhed styre kontakten.", "Ved mistanke om overgreb fra en forælder eller nær familie orienteres forældrene ikke på forhånd om underretningen. Kontakt kommunen efter gældende procedure og søg relevant hjælp ved akut fare."],
          diagram: { kind: "comparison", title: "Samarbejde og beskyttelse", items: [{ label: "Almindelig bekymring", detail: "Søg et sagligt samarbejde om barnet" }, { label: "Mistænkt overgreb i familien", detail: "Undlad forhåndsorientering af forældrene" }] }, sourceIds: [L.childAct.id, L.reporting.id, L.protection.id],
        },
        {
          id: "law-report-check", title: "Skal du først have sikkerhed?", body: [], sourceIds: [L.childAct.id, L.reporting.id],
          check: { id: "theory-law-report-concern", kind: "choice", prompt: "Flere konkrete observationer giver saglig bekymring for et barns omsorg, men du kan ikke bevise årsagen. Hvad er korrekt?", options: [{ id: "report", text: "Underretningspligten kan allerede være udløst; beskriv fund og usikkerhed" }, { id: "proof", text: "Underretning må vente, til overgreb er bevist" }, { id: "permission", text: "Underretning kræver altid forældrenes godkendelse" }], correct: "report", explanation: "§ 133 kræver ikke bevis for overgreb. Sagligt begrundet antagelse om behov for særlig støtte kan være nok; kommunen står for den videre vurdering.", concept: "Underretningstærsklen", revisitStepId: "law-report-threshold", sourceIds: [L.childAct.id, L.reporting.id] },
        },
      ],
      assessment: [
        { id: "theory-law-report-classify", kind: "classify", prompt: "Placér oplysningerne efter deres karakter.", items: [{ id: "seen", text: "Du ser et blåt mærke på overarmen" }, { id: "said", text: "Barnet fortæller, at en voksen slog" }, { id: "concern", text: "Du er bekymret for barnets sikkerhed" }], categories: [{ id: "observation", text: "Eget fund" }, { id: "statement", text: "Barnets oplysning" }, { id: "assessment", text: "Faglig vurdering" }], correct: { seen: "observation", said: "statement", concern: "assessment" }, explanation: "Alle tre kan være relevante, men må ikke blandes. En oplysning fra barnet skal have tydelig kilde, og din vurdering må ikke fremstå som observeret hændelse.", concept: "Kildeklar underretning", revisitStepId: "law-report-content", sourceIds: [L.protection.id, L.records.id] },
        { id: "theory-law-report-leader", kind: "choice", prompt: "Du vurderer, at underretningspligten er udløst. Lederen siger, at kommunen nok kender familien. Hvad betyder det for din pligt?", options: [{ id: "personal", text: "Pligten består; sørg for, at den nødvendige underretning sker" }, { id: "removed", text: "Lederens besked ophæver pligten" }, { id: "known", text: "Kendte familier kan ikke underrettes igen" }], correct: "personal", explanation: "Lokale procedurer kan hjælpe, men ikke tilsidesætte pligten. Kommunens tidligere kendskab gør ikke nye relevante oplysninger overflødige.", concept: "Personligt ansvar for underretning", revisitStepId: "law-report-personal", sourceIds: [L.childAct.id, L.reporting.id] },
        { id: "theory-law-report-safety", kind: "multi", prompt: "Et barn fortæller om muligt overgreb fra en forælder. Hvilke to handlinger er relevante?", options: [{ id: "protect", text: "Afklar barnets aktuelle sikkerhed og nødvendig hjælp" }, { id: "contact", text: "Kontakt kommunen uden at forhåndsorientere forældrene" }, { id: "confront", text: "Konfrontér først den mistænkte og bed om godkendelse" }, { id: "promise", text: "Lov barnet, at ingen andre får oplysningerne" }], correct: ["protect", "contact"], explanation: "Et hemmelighedsløfte eller en forhåndskonfrontation kan hindre nødvendig beskyttelse. Modtag barnets oplysninger roligt og viderebring relevante forhold ad rette vej.", concept: "Sikkerhed ved mistanke om overgreb", revisitStepId: "law-report-family", sourceIds: [L.childAct.id, L.reporting.id, L.protection.id] },
        { id: "theory-law-report-oral", kind: "oral", prompt: "På en opgave med en voksen bliver du bekymret for et barn i hjemmet. Forklar, hvad du vil gøre, selv om barnet ikke var årsagen til ambulancetilkaldet.", points: ["Vurdér akut sikkerhed og behov for hjælp til barnet.", "Beskriv konkrete observationer, oplysninger og usikkerhed uden at gøre antagelser til fakta.", "Vurdér og opfyld underretningspligten; afklar forældrekontakt ud fra risiko, og dokumentér forløbet."], explanation: "Barnets behov kan blive synligt på enhver opgave. Underretning afhænger af oplysningerne, ikke af hvem der oprindeligt var patienten.", concept: "Barnets behov i voksenopgaven", revisitStepId: "law-report-personal", sourceIds: [L.childAct.id, L.reporting.id, L.protection.id] },
      ],
      sources: sources("childAct", "reporting", "protection", "records"), review: { status: "independent-review-required", notes: ["Barnets lov § 133 er kontrolleret; den tidligere servicelovs § 153 må ikke bruges som aktuelt paragrafnummer. Juridisk review af personkreds, personligt ansvar, akut beskyttelse og informationsdeling mangler."] },
    },
    {
      id: "law-urgent-care", title: "Fordybelse: § 19 og manglende samtykke",
      objective: "Skeln mellem manglende samtykkekompetence, øjeblikkeligt behandlingsbehov og adgang til tvang.",
      minutes: 6, level: "Behandler", legacyLessonIds: ["emergency-consent-coercion"], prerequisites: ["law-consent", "law-children"],
      steps: [
        {
          id: "law-urgent-conditions", title: "§ 19 kræver både en personkreds og et akut behov",
          body: ["§ 19 omfatter patienter under 15 år eller patienter, der midlertidigt eller varigt ikke kan samtykke. Behandlingen skal være øjeblikkeligt nødvendig for overlevelse, bedre overlevelseschance på længere sigt eller et væsentligt bedre behandlingsresultat.", "Almindelig travlhed er ikke tilstrækkeligt."],
          diagram: { kind: "sequence", title: "To betingelser skal være opfyldt", items: [{ label: "Personkreds", detail: "Under 15 år eller uden evne til at samtykke" }, { label: "Øjeblikkeligt behov", detail: "Behandling kan ikke afvente relevant samtykke" }, { label: "Afgrænset behandling", detail: "Kun den indsats, der er begrundet i behovet" }] }, sourceIds: [L.health.id, L.incapacity.id],
        },
        {
          id: "law-urgent-substitute", title: "Pårørende overtager ikke altid beslutningen",
          body: ["§ 18 handler om varigt manglende samtykkekompetence og mulighed for stedfortrædende samtykke. Den er ikke en generel regel om, at pårørende bestemmer ved enhver midlertidig påvirkning.", "Kan et relevant samtykke indhentes uden at forsinke nødvendig behandling, skal det afklares. Patienten inddrages mest muligt."],
          diagram: { kind: "comparison", title: "Forskellige samtykkespor", items: [{ label: "§ 18", detail: "Varig inhabilitet og stedfortrædende samtykke" }, { label: "§ 19", detail: "Øjeblikkeligt behov i bestemmelsens personkreds" }] }, sourceIds: [L.health.id, L.incapacity.id],
        },
        {
          id: "law-urgent-resistance", title: "Uden samtykke er ikke en generel tvangstilladelse",
          body: ["§ 19 tilsidesætter ikke generelt en habil voksens afslag. Modstand, fastholdelse og frihedsberøvelse kræver særskilt, konkret afklaring af hjemmel, nødvendighed og ansvar.", "Somatisk tvangsbehandling efter særloven kræver læge- eller tandlægebeslutning og lovens øvrige betingelser. Et pårørendesamtykke alene ophæver ikke patientens modstand."],
          diagram: { kind: "comparison", title: "Hold spørgsmålene adskilt", items: [{ label: "Samtykkegrundlag", detail: "Hvem kan tage stilling, og kan det afventes?" }, { label: "Indgreb ved modstand", detail: "Hvilken konkret hjemmel og beslutning kræves?" }] }, sourceIds: [L.health.id, L.incapacity.id, L.somatic.id],
        },
        {
          id: "law-urgent-reassess", title: "Grundlaget skal følge patientens tilstand",
          body: ["Når patienten igen kan forstå og tage stilling, skal samtykket vurderes på ny. Et tidligere akut behov gælder ikke automatisk for resten af forløbet.", "Beskriv fund, tidskritisk behov, samtykkevurdering, udført behandling og indhentede råd. Søg relevant hjælp ved uklar hjemmel, uden at forsinke uopsættelig nødvendig indsats."],
          diagram: { kind: "sequence", title: "Revurdér undervejs", items: [{ label: "Før", detail: "Tilstand og begrundelse for øjeblikkelig handling" }, { label: "Under", detail: "Respons og ændringer i forståelsen" }, { label: "Efter", detail: "Nyt samtykkegrundlag og dokumenteret plan" }] }, sourceIds: [L.health.id, L.incapacity.id, L.records.id],
        },
        {
          id: "law-urgent-check", title: "Et nej fra en habil patient", body: [], sourceIds: [L.health.id, L.consent.id],
          check: { id: "theory-law-19-habile", kind: "choice", prompt: "En habil voksen forstår en alvorlig behandlingsrisiko og afslår. Kan § 19 bruges alene, fordi du mener, at behandling er bedst?", options: [{ id: "no", text: "Nej; bestemmelsen er ikke en generel tilsidesættelse af et habilt afslag" }, { id: "yes", text: "Ja; alvorlig risiko ophæver altid selvbestemmelsen" }, { id: "family", text: "Ja, hvis en pårørende ønsker behandlingen" }], correct: "no", explanation: "Både personkreds og øjeblikkeligt behov er afgørende. Uenighed eller pårørendes ønske gør ikke i sig selv en habil voksen omfattet af § 19.", concept: "§ 19 og habilt afslag", revisitStepId: "law-urgent-resistance", sourceIds: [L.health.id, L.consent.id] },
        },
      ],
      assessment: [
        { id: "theory-law-19-conditions", kind: "multi", prompt: "Hvilke to forhold skal afklares, før § 19 bruges som grundlag for behandling uden samtykke?", options: [{ id: "person", text: "Om patienten er i bestemmelsens personkreds" }, { id: "urgency", text: "Om behandlingen er øjeblikkeligt nødvendig i lovens forstand" }, { id: "shift", text: "Om vagtskiftet nærmer sig" }, { id: "agreement", text: "Om familien er enig med personalet" }], correct: ["person", "urgency"], explanation: "Bestemmelsen bygger på patientens mulighed for samtykke/alder og et konkret uopsætteligt behov. Arbejdspres og familiens holdning opfylder ikke disse betingelser.", concept: "§ 19s to grundbetingelser", revisitStepId: "law-urgent-conditions", sourceIds: [L.health.id, L.incapacity.id] },
        { id: "theory-law-18-19-match", kind: "match", prompt: "Par spørgsmålet med det mest relevante udgangspunkt.", left: [{ id: "permanent", text: "Varigt inhabil patient; der er tid til stedfortrædende samtykke" }, { id: "unconscious", text: "Bevidstløs patient; øjeblikkelig behandling er nødvendig for overlevelse" }, { id: "capable", text: "Habil patient tager stilling efter information" }], right: [{ id: "consent", text: "§ 15: informeret samtykke" }, { id: "urgent", text: "§ 19: øjeblikkeligt behandlingsbehov" }, { id: "substitute", text: "§ 18: stedfortrædende samtykke" }], correct: { permanent: "substitute", unconscious: "urgent", capable: "consent" }, explanation: "Parringen angiver samtykkesporet. Den afgør ikke automatisk spørgsmål om transport med magt eller en bestemt behandling.", concept: "Forskellige samtykkegrundlag", revisitStepId: "law-urgent-substitute", sourceIds: [L.health.id, L.incapacity.id] },
        { id: "theory-law-19-recovery", kind: "choice", prompt: "En patient behandlet akut uden samtykke genvinder evnen til at forstå og tage stilling. Hvad gør du med samtykkegrundlaget?", options: [{ id: "renew", text: "Revurdér det og inddrag patienten i den videre behandling" }, { id: "whole", text: "Bevar automatisk § 19 for resten af kontakten" }, { id: "relative", text: "Lad kun de pårørende bestemme resten" }], correct: "renew", explanation: "Patientens aktuelle tilstand bestemmer det videre samtykkegrundlag. En tidligere nødsituation er ikke et vedvarende samtykke eller en generel undtagelse.", concept: "Ændret samtykkekompetence", revisitStepId: "law-urgent-reassess", sourceIds: [L.health.id, L.incapacity.id] },
        { id: "theory-law-19-oral", kind: "oral", prompt: "Sammenlign en bevidstløs patient med uopsætteligt behandlingsbehov og en varigt inhabil patient, der modsætter sig en behandling, som godt kan vente.", points: ["Den første situation kan opfylde § 19s personkreds og øjeblikkelige behandlingsbehov.", "I den anden skal stedfortrædende samtykke og eventuel somatisk tvang vurderes efter de relevante regler; pårørendes accept er ikke nok til at ignorere modstand.", "Afklar rette beslutningstager, dokumentér grundlaget og søg faglig/juridisk hjælp efter situationen."], explanation: "Inhabilitet alene er ikke en fælles tilladelse til enhver behandling. Uopsættelighed, modstand og lovgrundlag skal vurderes hver for sig.", concept: "Akut behandling versus planlagt tvang", revisitStepId: "law-urgent-resistance", sourceIds: [L.health.id, L.incapacity.id, L.somatic.id] },
      ],
      sources: sources("health", "consent", "incapacity", "somatic", "records"), review: { status: "independent-review-required", notes: ["Prioriteret juridisk review af § 19, forholdet til modstand og frihedsberøvelse, særlige behandlingsfravalg og somatisk tvang. Ingen teknik, medicindosis eller generel transport-/fastholdelsesbeføjelse gives."] },
    },
    {
      id: "law-psychiatric-coercion", title: "Fordybelse: psykiatrilovens betingelser og roller",
      objective: "Forklar, hvorfor en diagnose eller uro ikke alene giver adgang til psykiatrisk tvangsindlæggelse.",
      minutes: 6, level: "Behandler", legacyLessonIds: ["emergency-consent-coercion"], prerequisites: ["law-consent", "law-urgent-care"],
      steps: [
        {
          id: "law-psych-criteria", title: "§ 5 har flere betingelser",
          body: ["Tvangsindlæggelse kræver sindssygdom eller en ganske ligestillet tilstand og, at det er uforsvarligt ikke at frihedsberøve med behandlingsformål.", "Der skal samtidig være væsentligt forringet udsigt til helbredelse eller betydelig og afgørende bedring, eller nærliggende og væsentlig fare for patienten selv eller andre. Uro alene er ikke nok."],
          diagram: { kind: "comparison", title: "Tilstandskrav plus ét af to kriterier", items: [{ label: "Behandlingskriterium", detail: "Udsigt til helbredelse eller betydelig og afgørende bedring forringes væsentligt" }, { label: "Farekriterium", detail: "Nærliggende og væsentlig fare for personen eller andre" }], caption: "En lægelig vurdering skal forbinde de konkrete fund med lovens betingelser." }, sourceIds: [L.psychiatry.id, L.psychiatricPrinciples.id],
        },
        {
          id: "law-psych-roles", title: "Undersøgelse, iværksættelse og modtagelse har forskellige ansvar",
          body: ["Den indlæggende læge undersøger patienten og udfærdiger den nødvendige erklæring. Politiet beslutter iværksættelsen og bistår. På modtagende afdeling afgøres det, om betingelserne for indlæggelse er opfyldt.", "Ambulancepersonalet bidrager med observation, pleje og sikker overlevering. En pårørendes ønske erstatter ikke de lovbestemte beslutninger."],
          diagram: { kind: "sequence", title: "Roller ved tvangsindlæggelse, §§ 6–9", items: [{ label: "Indlæggende læge", detail: "Egen undersøgelse og erklæring" }, { label: "Politi", detail: "Iværksættelse og bistand" }, { label: "Modtagende overlæge", detail: "Afgør, om indlæggelsesbetingelserne er opfyldt" }], caption: "Lovens regler om stedfortræden og den konkrete procedure gælder fortsat." }, sourceIds: [L.psychiatry.id, L.records.id],
        },
        {
          id: "law-psych-least", title: "Frivillig medvirken skal stadig søges",
          body: ["Psykiatrilovens § 4 kræver forsøg på frivillig medvirken, mindre indgribende muligheder og skånsomhed. Et lovgrundlag gør ikke enhver fremgangsmåde nødvendig.", "Beskriv konkrete handlinger, udsagn og risici. Fortsæt samtidig den somatiske vurdering; en psykiatrisk problemstilling forklarer ikke automatisk nye fysiske fund."],
          diagram: { kind: "sequence", title: "Nødvendighed vurderes løbende", items: [{ label: "Søg medvirken", detail: "Forklaring, ro og mulige valg" }, { label: "Afgræns indgrebet", detail: "Mindst indgribende tilstrækkelige mulighed" }, { label: "Revurdér", detail: "Behov og forholdsmæssighed undervejs" }] }, sourceIds: [L.psychiatry.id, L.psychiatricPrinciples.id, L.records.id],
        },
        {
          id: "law-psych-rights", title: "Patientrettigheder ophører ikke ved tvang",
          body: ["Tvangsindlæggelse medfører rettigheder til information, patientrådgiver og klagevejledning efter loven. Overlever, hvad patienten har fået forklaret, og hvad der er uafklaret.", "Børn har særlige beskyttelsesregler: På psykiatrisk afdeling ophæver forældres accept ikke tvangsreglerne, når et barn under 15 år ikke selv giver informeret samtykke til behandlingen."],
          diagram: { kind: "comparison", title: "Bevar rettigheder og klarhed", items: [{ label: "Begrundelse", detail: "Hvad sker der, hvorfor og efter hvilket grundlag?" }, { label: "Bistand og klage", detail: "Rette kontakt og lovbestemt vejledning" }] }, sourceIds: [L.psychiatry.id, L.psychiatricPrinciples.id],
        },
        {
          id: "law-psych-check", title: "Et ønske er ikke en erklæring", body: [], sourceIds: [L.psychiatry.id],
          check: { id: "theory-law-psych-relative", kind: "choice", prompt: "En pårørende siger: Han har en psykiatrisk diagnose, så I skal tage ham med med magt. Hvad er den korrekte vurdering?", options: [{ id: "criteria", text: "Konkrete betingelser og lovbestemte læge-/myndighedsroller skal afklares" }, { id: "diagnosis", text: "Diagnosen er i sig selv tilstrækkelig hjemmel" }, { id: "family", text: "Den pårørende kan samtykke til tvangsindlæggelse på hans vegne" }], correct: "criteria", explanation: "En diagnose eller et familieønske opfylder ikke automatisk § 5 eller proceduren i §§ 6–9. Den aktuelle tilstand, risiko og nødvendige beslutninger skal afklares.", concept: "Tvang kræver konkret lovgrundlag", revisitStepId: "law-psych-criteria", sourceIds: [L.psychiatry.id] },
        },
      ],
      assessment: [
        { id: "theory-law-psych-roles", kind: "match", prompt: "Par rollen med dens centrale opgave ved tvangsindlæggelse.", left: [{ id: "doctor", text: "Indlæggende læge" }, { id: "police", text: "Politiet" }, { id: "receiving", text: "Modtagende overlæge" }], right: [{ id: "receive", text: "Afgør, om indlæggelsesbetingelserne er opfyldt" }, { id: "examine", text: "Egen undersøgelse og nødvendig erklæring" }, { id: "implement", text: "Beslutter iværksættelsen og bistår" }], correct: { doctor: "examine", police: "implement", receiving: "receive" }, explanation: "Rollerne er lovbestemte og kan ikke erstattes af en generel besked om, at patienten skal med. Lovens regler om stedfortræden gælder fortsat.", concept: "Rollefordeling efter §§ 6–9", revisitStepId: "law-psych-roles", sourceIds: [L.psychiatry.id] },
        { id: "theory-law-psych-criteria", kind: "multi", prompt: "Hvilke to oplysninger beskriver centrale dele af § 5s samlede vurdering?", options: [{ id: "condition", text: "Sindssygdom eller en ganske ligestillet tilstand" }, { id: "criterion", text: "Behandlingskriterium eller nærliggende, væsentlig fare samt uforsvarlighed ved ikke at frihedsberøve" }, { id: "disagree", text: "Uenighed med ambulancepersonalets forslag alene" }, { id: "past", text: "En tidligere diagnose uden vurdering af den aktuelle situation" }], correct: ["condition", "criterion"], explanation: "Tilstandskravet og de yderligere betingelser skal ses sammen. En tidligere diagnose, en konflikt eller almindelig uro giver ikke alene adgang til tvangsindlæggelse.", concept: "Samlede betingelser for tvangsindlæggelse", revisitStepId: "law-psych-criteria", sourceIds: [L.psychiatry.id] },
        { id: "theory-law-psych-least", kind: "choice", prompt: "Patienten begynder at samarbejde efter rolig forklaring. Hvad betyder det for den planlagte fremgangsmåde?", options: [{ id: "reassess", text: "Revurdér nødvendighed og mindst indgribende mulighed med rette ansvarlige" }, { id: "fixed", text: "Tidligere planlagt tvang skal altid gennemføres uændret" }, { id: "all-ended", text: "Alle juridiske og kliniske vurderinger er automatisk afsluttet" }], correct: "reassess", explanation: "Ændret medvirken er relevant for nødvendighed og omfang. Den erstatter ikke de ansvarliges vurdering, men må heller ikke ignoreres.", concept: "Mindste middel og ændret medvirken", revisitStepId: "law-psych-least", sourceIds: [L.psychiatry.id, L.psychiatricPrinciples.id] },
        { id: "theory-law-psych-oral", kind: "oral", prompt: "Forklar til en ny kollega, hvorfor en tvangsindlæggelsesopgave stadig kræver dialog, somatisk vurdering og en præcis overlevering.", points: ["Lovens kriterier, beslutninger og roller skal være afklaret; de giver ikke fri adgang til enhver tvangsform.", "Frivillig medvirken og mindre indgribende muligheder skal søges, og nye fysiske fund skal vurderes.", "Overlever aktuelle fund, udvikling, relevante beslutninger, patientinformation og uafklarede forhold."], explanation: "Det retlige grundlag og den løbende omsorg er begge nødvendige. Tvang ophæver ikke patientens øvrige rettigheder.", concept: "Sikker omsorg ved psykiatrisk tvang", revisitStepId: "law-psych-rights", sourceIds: [L.psychiatry.id, L.psychiatricPrinciples.id, L.records.id] },
      ],
      sources: sources("psychiatry", "psychiatricPrinciples", "records"), review: { status: "independent-review-required", notes: ["Prioriteret juridisk review. LBK 1045/2024 er læst sammen med senere ændringer, herunder love 305 og 306/2026. Ingen fastholdelsesmetoder, sedationsregimer, papirgange eller klagefrister læres som selvstændig instruks."] },
    },
    {
      id: "law-emergency-force", title: "Fordybelse: nødværge og nødret",
      objective: "Adskil afværgelse af angreb fra afværgelse af truende skade og undgå at bruge begreberne som almindelige behandlingsinstrukser.",
      minutes: 6, level: "Behandler", legacyLessonIds: ["professional-authority"], prerequisites: ["law-urgent-care"],
      steps: [
        {
          id: "law-force-defence", title: "Nødværge retter sig mod et uretmæssigt angreb",
          body: ["Straffelovens § 13 vedrører nødvendig afværgelse af et påbegyndt eller overhængende uretmæssigt angreb. Handlingen må ikke åbenbart gå ud over det forsvarlige i forhold til angrebet.", "Bestemmelsen handler om at standse angrebet. Den giver ikke adgang til gengældelse efterfølgende."],
          diagram: { kind: "sequence", title: "Nødværgens afgrænsning", items: [{ label: "Aktuelt eller overhængende angreb", detail: "Et uretmæssigt angreb skal foreligge" }, { label: "Nødvendig afværgelse", detail: "Handlingen skal rette sig mod faren" }, { label: "Forsvarlig grænse", detail: "Indgrebet vurderes i forhold til angrebet" }] }, sourceIds: [L.penal.id],
        },
        {
          id: "law-force-necessity", title: "Nødret retter sig mod truende skade",
          body: ["Straffelovens § 14 kan fritage en ellers strafbar handling for straf, når den er nødvendig for at afværge truende skade på person eller gods, og lovovertrædelsen er forholdsvis underordnet.", "Det er en snæver konkret vurdering, ikke en generel tilladelse til at fravige patientrettigheder."],
          diagram: { kind: "comparison", title: "To forskellige udgangspunkter", items: [{ label: "§ 13 · Nødværge", detail: "Afværgelse af uretmæssigt angreb" }, { label: "§ 14 · Nødret", detail: "Afværgelse af truende skade under snævre betingelser" }] }, sourceIds: [L.penal.id],
        },
        {
          id: "law-force-boundary", title: "Bekymring er ikke i sig selv nødret",
          body: ["En patient kan træffe et risikabelt valg uden at miste sin samtykkeret. Nødret må ikke blive en standardforklaring på transport eller behandling mod et habilt afslag.", "Afklar den konkrete fare, alternativerne og relevant særlovgivning. Tilkald nødvendig faglig og myndighedsmæssig hjælp."],
          diagram: { kind: "comparison", title: "Afklar før et indgreb begrundes", items: [{ label: "Patientens valg", detail: "Forståelse, information og eventuelt afslag" }, { label: "Den konkrete fare", detail: "Aktuel nødvendighed, alternativer og hjemmel" }] }, sourceIds: [L.penal.id, L.health.id, L.consent.id],
        },
        {
          id: "law-force-document", title: "Beskriv hvad der faktisk skete",
          body: ["Efter en farlig situation skal relevante skader og patientbehov håndteres. Dokumentér konkrete hændelser, hvorfor handling var nødvendig, hvilke alternativer der var, og hvornår faren ophørte.", "Et journalord som nødret eller nødværge er ikke i sig selv en begrundelse. Følg også gældende rapporteringsprocedure."],
          diagram: { kind: "sequence", title: "Gør vurderingen efterprøvbar", items: [{ label: "Før", detail: "Faren og de mulige alternativer" }, { label: "Under", detail: "Handling, varighed og løbende behov" }, { label: "Efter", detail: "Resultat, skade, hjælp og dokumentation" }] }, sourceIds: [L.penal.id, L.records.id],
        },
        {
          id: "law-force-check", title: "Skeln mellem begreberne", body: [], sourceIds: [L.penal.id],
          check: { id: "theory-law-force-match", kind: "match", prompt: "Par princippet med det relevante udgangspunkt. Det er ikke en afgørelse af en konkret sag.", left: [{ id: "attack", text: "Nødvendig afværgelse af et overhængende uretmæssigt angreb" }, { id: "harm", text: "Nødvendig afværgelse af truende skade ved en forholdsvis underordnet lovovertrædelse" }], right: [{ id: "necessity", text: "Nødret · § 14" }, { id: "defence", text: "Nødværge · § 13" }], correct: { attack: "defence", harm: "necessity" }, explanation: "Nødværge handler om angreb; nødret om truende skade under sine egne betingelser. Begge kræver konkret vurdering af nødvendighed og grænser.", concept: "Nødværge versus nødret", revisitStepId: "law-force-necessity", sourceIds: [L.penal.id] },
        },
      ],
      assessment: [
        { id: "theory-law-defence-ended", kind: "choice", prompt: "Et angreb er ophørt, og ingen ny overhængende fare er til stede. En kollega vil fortsat fastholde personen alene på grund af det tidligere angreb. Hvordan vurderes begrundelsen?", options: [{ id: "not-defence", text: "Det tidligere angreb alene begrunder ikke fortsat nødværge" }, { id: "still", text: "Nødværge gælder automatisk, indtil politiet ankommer" }, { id: "profession", text: "Det tidligere angreb gør revurdering unødvendig" }], correct: "not-defence", explanation: "§ 13 kræver nødvendig afværgelse af et påbegyndt eller overhængende angreb. Et tidligere angreb alene er ikke en vedvarende begrundelse; grundlag og behov må vurderes aktuelt.", concept: "Afværgelse stopper med behovet", revisitStepId: "law-force-defence", sourceIds: [L.penal.id] },
        { id: "theory-law-force-conditions", kind: "multi", prompt: "Hvilke to spørgsmål er centrale, når et indgreb overvejes begrundet med nødret?", options: [{ id: "necessary", text: "Var indgrebet nødvendigt for at afværge den truende skade?" }, { id: "relative", text: "Var lovovertrædelsen forholdsvis underordnet i den konkrete situation?" }, { id: "easy", text: "Gjorde indgrebet opgaven hurtigere at afslutte?" }, { id: "word", text: "Blev ordet nødret skrevet i journalen?" }], correct: ["necessary", "relative"], explanation: "Nødvendighed og forholdet mellem skade og lovovertrædelse er lovens kriterier. Praktisk bekvemmelighed og et journalord opfylder dem ikke.", concept: "Nødrettens konkrete betingelser", revisitStepId: "law-force-necessity", sourceIds: [L.penal.id] },
        { id: "theory-law-force-classify", kind: "classify", prompt: "Skeln mellem en faktisk beskrivelse og en utilstrækkelig begrundelse.", items: [{ id: "event", text: "Beskriver den truende skade og hvorfor en mindre indgribende mulighed ikke var tilstrækkelig" }, { id: "label", text: "Skriver alene: Vi brugte nødret" }, { id: "after", text: "Beskriver varighed, ophør af fare og patientens tilstand bagefter" }], categories: [{ id: "useful", text: "Gør hændelsen forståelig" }, { id: "insufficient", text: "Utilstrækkeligt alene" }], correct: { event: "useful", label: "insufficient", after: "useful" }, explanation: "Konkrete oplysninger gør vurderingen efterprøvbar. Selv en udførlig journal gør dog ikke automatisk en handling lovlig.", concept: "Hændelsesbeskrivelse versus etiket", revisitStepId: "law-force-document", sourceIds: [L.penal.id, L.records.id] },
        { id: "theory-law-force-oral", kind: "oral", prompt: "Hvorfor er det problematisk at sige: Hvis patienten ikke vil med, bruger vi bare nødret?", points: ["Et habilt afslag er ikke i sig selv et nødretstilfælde.", "Nødret kræver konkret truende skade, nødvendig handling og en forholdsvis underordnet lovovertrædelse; relevante særlove og alternativer skal afklares.", "Tilkald nødvendig hjælp, afgræns handlinger og dokumentér faktiske forhold frem for et generelt nøgleord."], explanation: "En standardfrase springer over den vurdering, reglerne kræver. Forløbet giver ingen operationel beføjelse til tvang.", concept: "Ingen generel nødretsinstruks", revisitStepId: "law-force-boundary", sourceIds: [L.penal.id, L.health.id, L.consent.id] },
      ],
      sources: sources("penal", "health", "consent", "records"), review: { status: "independent-review-required", notes: ["Straffelovens § 13 er nødværge, § 14 er nødret. Juridisk review af eksempler og forholdet til særlovgivning kræves; facitterne er begrebsøvelser, ikke afgørelser af konkrete magtanvendelser."] },
    },
    {
      id: "law-confidentiality", title: "Tavshedspligt og nødvendig videregivelse",
      objective: "Afklar modtager, formål og lovligt grundlag, før fortrolige oplysninger deles.",
      minutes: 6, level: "Elev", legacyLessonIds: ["confidentiality-records"], prerequisites: ["law-consent"],
      steps: [
        {
          id: "law-confidential-scope", title: "Fortrolighed gælder også som elev",
          body: ["Sundhedslovens § 40 beskytter helbredsoplysninger og andre fortrolige forhold. Tavshedspligten gælder også studerende, der deltager i behandling som led i uddannelsen.", "En spændende patientkontakt er ikke frit undervisningsmateriale. Undlad genkendelige oplysninger i privat chat, opslag og uformelle samtaler uden lovligt grundlag."],
          diagram: { kind: "comparison", title: "Adgang er knyttet til opgaven", items: [{ label: "Relevant patientarbejde", detail: "Afklar nødvendighed og lovligt grundlag" }, { label: "Privat interesse", detail: "Nysgerrighed giver ingen adgang til oplysninger" }] }, sourceIds: [L.health.id, L.confidentiality.id],
        },
        {
          id: "law-confidential-family", title: "At lytte er ikke det samme som at videregive",
          body: ["Du kan modtage relevante oplysninger fra pårørende uden dermed at give dem fortrolige oplysninger tilbage. Et familieforhold giver ikke automatisk ret til alle detaljer.", "Afklar med patienten, hvem der må få hvilke oplysninger. Et samtykke kan være afgrænset, eksempelvis til hvor patienten bliver bragt hen."],
          diagram: { kind: "comparison", title: "Information går i to retninger", items: [{ label: "Modtage", detail: "Lyt til relevante oplysninger og angiv kilden" }, { label: "Videregive", detail: "Afklar patientens samtykke eller anden hjemmel" }] }, sourceIds: [L.health.id, L.confidentiality.id],
        },
        {
          id: "law-confidential-treatment", title: "Overlevering kræver relevante oplysninger",
          body: ["§ 41 giver regler om videregivelse mellem sundhedspersoner. Nødvendige oplysninger til aktuel behandling kan i bestemte tilfælde videregives uden samtykke, under hensyn til patientens interesser og rettigheder.", "Patientens eventuelle frabedelse skal indgå. Afklar grundlaget ved tvivl; kollegastatus alene er ikke nok."],
          diagram: { kind: "sequence", title: "Før oplysninger deles", items: [{ label: "Modtager og formål", detail: "Hvem skal bruge hvad og hvorfor?" }, { label: "Lovligt grundlag", detail: "Samtykke eller konkret undtagelse" }, { label: "Nødvendigt indhold", detail: "Del kun relevante oplysninger" }] }, sourceIds: [L.health.id, L.confidentiality.id],
        },
        {
          id: "law-confidential-exceptions", title: "En pligt kan give et andet grundlag",
          body: ["Lovpligtig underretning om et barn er et eksempel på videregivelse, som ikke kræver familiens accept. Andre undtagelser kan handle om væsentlige hensyn til patienten eller andre.", "Undtagelser er konkrete. Afklar rette modtager, nødvendige oplysninger og dokumentation; de gør ikke hele journalen frit tilgængelig."],
          diagram: { kind: "comparison", title: "Undtagelsen har et formål", items: [{ label: "Pligt eller særlig hjemmel", detail: "Begrund hvorfor oplysninger må eller skal deles" }, { label: "Afgrænsning", detail: "Vælg nødvendig modtager og relevant indhold" }] }, sourceIds: [L.health.id, L.childAct.id, L.confidentiality.id],
        },
        {
          id: "law-confidential-check", title: "En pårørende giver oplysninger", body: [], sourceIds: [L.health.id, L.confidentiality.id],
          check: { id: "theory-law-family-listen", kind: "choice", prompt: "Patienten ønsker ikke, at ægtefællen får behandlingsoplysninger. Ægtefællen vil fortælle om et nyligt medicinindtag. Hvad er korrekt?", options: [{ id: "listen", text: "Du kan lytte til relevante oplysninger uden at give fortrolige oplysninger tilbage" }, { id: "reject", text: "Tavshedspligten forbyder dig at høre ægtefællens oplysninger" }, { id: "exchange", text: "Når ægtefællen fortæller noget, må hele forløbet deles til gengæld" }], correct: "listen", explanation: "Modtagelse og videregivelse er forskellige handlinger. Patientens grænse for information til den pårørende skal respekteres, medmindre en konkret lovlig undtagelse gælder.", concept: "Modtage versus videregive", revisitStepId: "law-confidential-family", sourceIds: [L.health.id, L.confidentiality.id] },
        },
      ],
      assessment: [
        { id: "theory-law-confidential-classify", kind: "classify", prompt: "Placér udsagnene om fortrolighed.", items: [{ id: "student", text: "En elev, der deltager i behandling, er omfattet af tavshedspligt" }, { id: "colleague", text: "Alle kolleger har automatisk ret til hele patientjournalen" }, { id: "limited", text: "Et samtykke til pårørende kan være begrænset til bestemte oplysninger" }], categories: [{ id: "correct", text: "Korrekt" }, { id: "incorrect", text: "Forkert" }], correct: { student: "correct", colleague: "incorrect", limited: "correct" }, explanation: "Rolle eller relation er ikke i sig selv et ubegrænset adgangsgrundlag. Formål, nødvendighed og patientens rettigheder skal afklares.", concept: "Afgrænset adgang til oplysninger", revisitStepId: "law-confidential-scope", sourceIds: [L.health.id, L.confidentiality.id] },
        { id: "theory-law-handover-data", kind: "multi", prompt: "Du overleverer på et lovligt grundlag til modtagende behandler. Hvilke to oplysninger er relevante i en akut medicinrelateret situation?", options: [{ id: "given", text: "Givet præparat, dosis, tidspunkt og respons" }, { id: "uncertain", text: "Relevante usikkerheder om patientens eget indtag" }, { id: "gossip", text: "Uvedkommende private forhold, som virker interessante" }, { id: "whole", text: "Hele livshistorien uden vurdering af relevans" }], correct: ["given", "uncertain"], explanation: "Relevante behandlingsoplysninger understøtter sikker fortsættelse. Lovligt grundlag betyder stadig, at uvedkommende private forhold skal sorteres fra.", concept: "Nødvendige oplysninger i overlevering", revisitStepId: "law-confidential-treatment", sourceIds: [L.health.id, L.records.id] },
        { id: "theory-law-confidential-report", kind: "choice", prompt: "Underretningspligten om et barn er udløst, men familien vil ikke samtykke til videregivelsen. Hvad er korrekt?", options: [{ id: "duty", text: "Den lovpligtige underretning kræver ikke familiens samtykke" }, { id: "wait", text: "Tavshedspligten betyder, at underretningen skal opgives" }, { id: "public", text: "Alle oplysninger må nu deles offentligt" }], correct: "duty", explanation: "En lovbestemt pligt giver grundlag for den nødvendige videregivelse til rette myndighed. Den er ikke et generelt ophør af fortrolighed.", concept: "Underretningspligt og fortrolighed", revisitStepId: "law-confidential-exceptions", sourceIds: [L.health.id, L.childAct.id] },
        { id: "theory-law-confidential-oral", kind: "oral", prompt: "En person ringer og siger, at hun er patientens datter og vil have alle detaljer. Beskriv din afklaring.", points: ["Afklar identitet, relation, formål og hvilke oplysninger der efterspørges.", "Undersøg patientens samtykke og dets omfang eller en konkret anden hjemmel; relationen alene giver ikke fuld adgang.", "Del kun nødvendige oplysninger på en forsvarlig måde, og dokumentér relevant samtykke eller andet grundlag."], explanation: "Fortrolighed kræver både et lovligt grundlag og en passende afgrænsning af de oplysninger, der deles.", concept: "Pårørendehenvendelse og afgrænsning", revisitStepId: "law-confidential-family", sourceIds: [L.health.id, L.confidentiality.id, L.records.id] },
      ],
      sources: sources("health", "confidentiality", "childAct", "records"), review: { status: "independent-review-required", notes: ["Juridisk review af §§ 40–43, patientens frabedelse, væsentlige hensyn og lokal sikker kommunikation. Forløbet giver ingen adgang til virkelige patientjournaler eller private oplysninger."] },
    },
    {
      id: "law-records", title: "En journal, næste behandler kan bruge",
      objective: "Gør kliniske fund, beslutninger og ændringer forståelige uden at blande oplysninger, observationer og vurderinger.",
      minutes: 6, level: "Elev", legacyLessonIds: ["confidentiality-records"], prerequisites: ["law-confidentiality"],
      steps: [
        {
          id: "law-record-purpose", title: "Journalen skal støtte den næste beslutning",
          body: ["Journalen beskriver patientens tilstand, planlagt og udført behandling samt opfølgning. Skriv nødvendige oplysninger, så en anden sundhedsperson kan forstå forløbet.", "Du har ansvar for egne notater og for at journalføre udførte sundhedsfaglige opgaver, også når opgaven er delegeret. Mundtlig overlevering erstatter ikke journalen."],
          diagram: { kind: "sequence", title: "Et forståeligt behandlingsforløb", items: [{ label: "Fund og vurdering", detail: "Hvad var problemet og beslutningsgrundlaget?" }, { label: "Handling", detail: "Hvad blev faktisk gjort?" }, { label: "Respons og plan", detail: "Hvad ændrede sig, og hvad skal følges?" }] }, sourceIds: [L.journalAct.id, L.records.id],
        },
        {
          id: "law-record-sources", title: "Lad kilden følge oplysningen",
          body: ["Patientens fortælling, pårørendes oplysninger og dine egne fund er ikke det samme. Angiv kilden og hold observation adskilt fra fortolkning.", "Skriv eksempelvis: Patienten oplyser ingen smerter; observeres klamtsvedende. Undgå etiketter, der skjuler, hvad personen faktisk sagde eller gjorde."],
          diagram: { kind: "comparison", title: "Tre lag i et notat", items: [{ label: "Oplysning", detail: "Patienten fortæller om fald i går" }, { label: "Fund", detail: "Du observerer hævelse ved anklen" }, { label: "Vurdering", detail: "Du mistænker en skade, som kræver videre afklaring" }] }, sourceIds: [L.journalAct.id, L.records.id],
        },
        {
          id: "law-record-time", title: "Tid, behandling og råd skal kunne genfindes",
          body: ["Dokumentér relevante tidspunkter, faktisk behandling og respons. Et usikkert indtagstidspunkt må ikke skrives som et sikkert klokkeslæt.", "Ved faglige råd eller delegation skal rådgiveren kunne identificeres, og rådets indhold fremgå. Beskriv også relevant information, samtykke eller afslag og den aftalte opfølgning."],
          diagram: { kind: "comparison", title: "Gør handlinger efterprøvelige", items: [{ label: "Udført indsats", detail: "Hvad, hvornår og med hvilken respons?" }, { label: "Råd og beslutning", detail: "Fra hvem, med hvilket indhold og hvilken plan?" }] }, sourceIds: [L.journalAct.id, L.records.id, L.health.id],
        },
        {
          id: "law-record-correction", title: "Rettelser skal være sporbare",
          body: ["Journalfør snarest muligt. Tilpas standardtekst til den aktuelle patient, så ikke-udførte undersøgelser ikke fremstår som udført.", "En afsluttet fejlagtig oplysning rettes ved en sporbar tilføjelse med korrekt indhold, ophav og tidspunkt. Den oprindelige oplysning må ikke blot slettes eller overskrives."],
          diagram: { kind: "sequence", title: "Når et afsluttet notat er forkert", items: [{ label: "Bevar", detail: "Den oprindelige oplysning skal kunne ses" }, { label: "Ret", detail: "Tilføj den korrekte oplysning" }, { label: "Identificér", detail: "Hvem rettede hvad og hvornår?" }] }, sourceIds: [L.journalAct.id, L.records.id],
        },
        {
          id: "law-record-check", title: "Find standardtekstfejlen", body: [], sourceIds: [L.journalAct.id, L.records.id],
          check: { id: "theory-law-record-macro", kind: "choice", prompt: "En standardtekst siger: Normal kraft i begge ben. Benenes kraft blev ikke undersøgt. Hvad er korrekt?", options: [{ id: "actual", text: "Tilpas notatet, så det beskriver det faktisk undersøgte og eventuelle begrænsninger" }, { id: "keep", text: "Behold teksten, fordi patienten ikke klagede over benene" }, { id: "assume", text: "Antag normal kraft ud fra normal tale" }], correct: "actual", explanation: "Journalen skal afspejle den konkrete patientkontakt. En standardtekst kan ikke dokumentere en undersøgelse, som ikke er foretaget.", concept: "Faktisk undersøgelse i journalen", revisitStepId: "law-record-correction", sourceIds: [L.journalAct.id, L.records.id] },
        },
      ],
      assessment: [
        { id: "theory-law-record-classify", kind: "classify", prompt: "Placér hvert journaludsagn efter dets funktion.", items: [{ id: "report", text: "Ægtefællen oplyser, at patienten besvimede" }, { id: "observed", text: "Målt blodtryk 90/60 mmHg" }, { id: "judgment", text: "Mistanke om kredsløbspåvirkning" }], categories: [{ id: "source", text: "Oplysning fra andre" }, { id: "finding", text: "Eget fund" }, { id: "assessment", text: "Faglig vurdering" }], correct: { report: "source", observed: "finding", judgment: "assessment" }, explanation: "Journalen skal vise, hvordan viden er fremkommet. En mistanke er vigtig, men må ikke præsenteres som en sikker, observeret årsag.", concept: "Oplysning, fund og vurdering", revisitStepId: "law-record-sources", sourceIds: [L.journalAct.id, L.records.id] },
        { id: "theory-law-record-advice", kind: "multi", prompt: "Du får telefonisk råd om den konkrete patient. Hvilke to dele skal kunne genfindes i relevant dokumentation?", options: [{ id: "who", text: "Entydig identifikation af rådgiveren" }, { id: "what", text: "Rådets indhold og relevant plan eller udført handling" }, { id: "generic", text: "Kun formuleringen læge kontaktet" }, { id: "assume", text: "En forventning om, at rådgiveren skriver dit notat" }], correct: ["who", "what"], explanation: "Den, der modtager rådet, skal dokumentere indhold og hvem der gav det. En generel kontaktmarkering viser ikke, hvilken beslutning der blev truffet.", concept: "Dokumentation af råd", revisitStepId: "law-record-time", sourceIds: [L.journalAct.id, L.records.id] },
        { id: "theory-law-record-correction", kind: "choice", prompt: "Efter afslutning opdager du et forkert behandlingstidspunkt i journalen. Hvad er korrekt?", options: [{ id: "trace", text: "Foretag en sporbar rettelse med korrekt tidspunkt og angivelse af rettelsen" }, { id: "erase", text: "Slet den gamle oplysning, så den ikke længere kan ses" }, { id: "leave", text: "Behold fejlen, fordi notatet allerede er afsluttet" }], correct: "trace", explanation: "Rettelser skal bevare sporbarheden. Hverken sletning af historikken eller en kendt urigtig oplysning gør journalen pålidelig.", concept: "Sporbar rettelse", revisitStepId: "law-record-correction", sourceIds: [L.journalAct.id, L.records.id] },
        { id: "theory-law-record-oral", kind: "oral", prompt: "Giv en kort struktur til journal og overlevering af en patient, der blev dårligere efter en behandling.", points: ["Beskriv tilstand og relevante fund før behandlingen samt kilden til anamnesen.", "Angiv den faktisk udførte behandling, relevante tidspunkter og udviklingen bagefter uden at gøre mistanke om årsag til sikker viden.", "Dokumentér nye handlinger, råd med rådgiver, information til patienten og videre plan."], explanation: "En forståelig tidslinje gør det muligt at revurdere sammenhænge og fortsætte behandlingen sikkert.", concept: "Tidsforløb og klinisk ansvar", revisitStepId: "law-record-time", sourceIds: [L.journalAct.id, L.records.id] },
      ],
      sources: sources("journalAct", "records", "health"), review: { status: "independent-review-required", notes: ["Kontrolleret mod journalføringsbekendtgørelsen BEK 1361/2025, gældende fra 1. januar 2026. Fagligt/juridisk review og tilpasning til lokalt journalsystem mangler; eksemplerne er opdigtede."] },
    },
    {
      id: "law-delegation", title: "Fordybelse: kompetence, delegation og ansvar",
      objective: "Skeln mellem faglig kunnen, en delegeret opgave og den retlige adgang til at udføre den.",
      minutes: 6, level: "Behandler", legacyLessonIds: ["professional-authority"], prerequisites: ["law-consent", "law-records"],
      steps: [
        {
          id: "law-delegation-authority", title: "Kunnen og beføjelse er forskellige",
          body: ["En færdighed kan være trænet uden, at du må udføre den selvstændigt i alle situationer. Autorisation, forbeholdt virksomhed, delegation og arbejdsstedets organisering sætter rammerne.", "Autorisationslovens § 17 kræver omhu og samvittighedsfuldhed. Et undervisningsforløb eller et korrekt testsvar udvider ikke din behandlingsret."],
          diagram: { kind: "comparison", title: "To nødvendige afklaringer", items: [{ label: "Faglig forudsætning", detail: "Kan jeg udføre opgaven forsvarligt?" }, { label: "Retlig og organisatorisk ramme", detail: "Må jeg udføre den her og på dette grundlag?" }] }, sourceIds: [L.authorisation.id, L.delegationAct.id, L.delegation.id],
        },
        {
          id: "law-delegation-types", title: "Konkret delegation og rammedelegation",
          body: ["Konkret delegation vedrører en bestemt opgave hos en bestemt patient. Rammedelegation giver mulighed for opgaver inden for en på forhånd fastlagt ramme.", "Rammen skal kunne genkendes i den aktuelle situation. Et lægemiddelnavn i en instruks er ikke alene nok; betingelser, begrænsninger og opfølgning skal være forstået."],
          diagram: { kind: "comparison", title: "To former for delegation", items: [{ label: "Konkret", detail: "En bestemt opgave i en konkret patientsituation" }, { label: "Ramme", detail: "Opgaver inden for klart fastlagte betingelser" }] }, sourceIds: [L.delegation.id, L.delegationAct.id],
        },
        {
          id: "law-delegation-responsibility", title: "Begge sider har pligter",
          body: ["Den delegerende skal sikre egnet medhjælp, forståelig instruktion og nødvendigt tilsyn. Modtageren skal følge instruktionen og sige fra, hvis opgaven ikke kan udføres forsvarligt.", "En uklar besked skal afklares. Du skal som udgangspunkt selv journalføre den sundhedsfaglige opgave, du udfører på delegation."],
          diagram: { kind: "comparison", title: "Ansvar i samarbejdet", items: [{ label: "Den delegerende", detail: "Udvælgelse, instruktion og nødvendigt tilsyn" }, { label: "Medhjælpen", detail: "Følg instruktionen, sig fra ved utilstrækkelige forudsætninger" }] }, sourceIds: [L.delegationAct.id, L.delegation.id, L.records.id],
        },
        {
          id: "law-delegation-readback", title: "En telefonisk besked skal blive entydig",
          body: ["Gentag den konkrete besked og afklar patient, handling og relevante enheder. Ved uoverensstemmelse mellem besked, præparat eller kompetence skal du standse op og afklare det.", "Notér rådgiver, delegationens indhold, udførelse og respons. Beslutninger om psykiatrisk tvang kan ikke blot delegeres som en almindelig medhjælpsopgave."],
          diagram: { kind: "sequence", title: "Fra besked til sikker udførelse", items: [{ label: "Gentag og afklar", detail: "Samme patient, handling og forståelse" }, { label: "Kontrollér rammer", detail: "Kompetence, betingelser og hjælp ved problemer" }, { label: "Udfør og følg", detail: "Observation og dokumentation efter opgaven" }] }, sourceIds: [L.delegation.id, L.delegationAct.id, L.records.id],
        },
        {
          id: "law-delegation-check", title: "Når beskeden ikke passer", body: [], sourceIds: [L.delegation.id, L.delegationAct.id],
          check: { id: "theory-law-delegation-unclear", kind: "choice", prompt: "Du får en opgave, men forstår ikke den konkrete instruks og er usikker på, om du kan udføre den forsvarligt. Hvad er korrekt?", options: [{ id: "clarify", text: "Sig tydeligt fra over for uklarheden og afklar opgave, kompetence og nødvendig hjælp" }, { id: "perform", text: "Udfør den alligevel, da lægen har alt ansvar" }, { id: "guess", text: "Erstat den med det, du tror, lægen mente" }], correct: "clarify", explanation: "Medhjælpen har pligt til at følge en forstået instruks og sige fra ved utilstrækkelige forudsætninger. Gæt eller blind udførelse opfylder ikke dette.", concept: "Medhjælpens pligt til afklaring", revisitStepId: "law-delegation-responsibility", sourceIds: [L.delegation.id, L.delegationAct.id] },
        },
      ],
      assessment: [
        { id: "theory-law-delegation-match", kind: "match", prompt: "Par eksemplet med begrebet.", left: [{ id: "one", text: "En bestemt opgave delegeres til dig hos én konkret patient" }, { id: "frame", text: "Du handler inden for en på forhånd aftalt, afgrænset patientgruppe og instruks" }, { id: "practice", text: "Du har øvet en færdighed i simulation" }], right: [{ id: "training", text: "Træning; ikke i sig selv delegation" }, { id: "concrete", text: "Konkret delegation" }, { id: "framework", text: "Rammedelegation" }], correct: { one: "concrete", frame: "framework", practice: "training" }, explanation: "Træning kan give færdigheder. Delegation beskriver den retlige overdragelse af en opgave og dens rammer; det er ikke det samme.", concept: "Træning og delegationsformer", revisitStepId: "law-delegation-types", sourceIds: [L.delegation.id, L.delegationAct.id] },
        { id: "theory-law-delegation-duties", kind: "multi", prompt: "Hvilke to pligter ligger hos den, der delegerer en forbeholdt opgave?", options: [{ id: "instruct", text: "Sikre kvalifikationer og relevant, forstået instruktion" }, { id: "supervise", text: "Føre tilsyn i nødvendigt omfang" }, { id: "remove", text: "Fjerne medhjælpens mulighed for at sige fra" }, { id: "blank", text: "Gøre alle fremtidige opgaver automatisk tilladte" }], correct: ["instruct", "supervise"], explanation: "Udvælgelse, instruktion og tilsyn er centrale pligter. Delegation er afgrænset og ophæver ikke medhjælpens pligt til at reagere på usikkerhed.", concept: "Den delegerendes ansvar", revisitStepId: "law-delegation-responsibility", sourceIds: [L.delegationAct.id, L.delegation.id] },
        { id: "theory-law-delegation-journal", kind: "choice", prompt: "Du har udført en delegeret sundhedsfaglig opgave efter telefonisk lægelig besked. Hvad er udgangspunktet for din journalføring?", options: [{ id: "own", text: "Du dokumenterer opgaven, relevant respons, beskedens indhold og rådgiverens identitet" }, { id: "none", text: "Delegation betyder, at du ikke skal journalføre noget" }, { id: "name", text: "Rådgiverens navn alene er tilstrækkeligt" }], correct: "own", explanation: "Den udførte indsats og beslutningsgrundlaget skal kunne genfindes. At opgaven er delegeret, gør ikke behandlingsforløbet selvforklarende.", concept: "Delegeret opgave og eget notat", revisitStepId: "law-delegation-readback", sourceIds: [L.records.id, L.journalAct.id, L.delegation.id] },
        { id: "theory-law-delegation-oral", kind: "oral", prompt: "Forklar, hvad du vil afklare, hvis en læge beder dig udføre en opgave uden for din sædvanlige instruks.", points: ["Afklar den konkrete opgave, patient, betingelser og om opgaven kan delegeres.", "Vurdér egne forudsætninger og sig fra, hvis du ikke kan udføre opgaven forsvarligt; afklar oplæring, støtte og tilsyn.", "Gentag beskeden, afklar uklarheder og dokumentér delegation, rådgiver, udførelse og observation."], explanation: "En konkret besked skal passe til både lovgrundlag, arbejdsstedets organisering og medhjælpens faktiske forudsætninger.", concept: "Afgrænset og forsvarlig delegation", revisitStepId: "law-delegation-authority", sourceIds: [L.authorisation.id, L.delegation.id, L.delegationAct.id, L.records.id] },
      ],
      sources: sources("authorisation", "delegation", "delegationAct", "records", "journalAct"), review: { status: "independent-review-required", notes: ["Juridisk og lokal kompetencegennemgang af delegation, forbeholdt virksomhed og ansvarsfordeling mangler. Ingen national kompetenceliste for alle ambulancepersonaler eller ny medicinbeføjelse udledes."] },
    },
  ],
};
