export type Organ = "lung" | "heart";
export type Mode = Organ | "mixed";
export type Level = "intro" | "advanced";

type Description = {
  organ: Organ;
  title: string;
  sound: string;
  meaning: string;
  // Parallel descriptions for the second task, where the labels are hidden.
  pattern: string;
  cue: string;
};

export const findings = {
  normal: {
    organ: "lung", title: "Normal respirationslyd",
    sound: "Blød, susende luftlyd uden tydelige bilyde. Perifert høres inspirationen typisk tydeligere end eksspirationen.",
    meaning: "Sammenlign med samme niveau på den anden side. Et normalt lyttefund udelukker hverken lungeemboli eller anden alvorlig sygdom.",
    pattern: "Jævnt sus uden tydelige bilyde", cue: "Lyt til en hel respiration. Er der en tone eller små knæk oven i luftlyden?",
  },
  wheeze: {
    organ: "lung", title: "Pibelyde (wheezing)",
    sound: "En vedvarende, musikalsk tone oven i luftlyden. Den høres ofte tydeligst under eksspiration.",
    meaning: "Kan skyldes forsnævrede luftveje ved fx astma eller KOL. Mindre piben ved tiltagende udtrætning kan være et faresignal.",
    pattern: "Vedvarende, lys og musikalsk tone", cue: "Prøv at følge en enkelt tone. Fortsætter den, eller brydes den op i korte klik?",
  },
  rhonchi: {
    organ: "lung", title: "Dybe rhonchi",
    sound: "En lav, sammenhængende, snorkende eller brummende lyd. Den kan forekomme i begge respirationsfaser.",
    meaning: "Kan hænge sammen med sekret i større luftveje og ændre sig efter hoste. Beskriv karakteren, da betegnelsen bruges forskelligt.",
    pattern: "Dyb, vedvarende brummen", cue: "Læg mærke til tonehøjden. Minder lyden om snorken eller en lys fløjtetone?",
  },
  crackles: {
    organ: "lung", title: "Krepitation",
    sound: "Adskilte, korte knæk i serier, ofte under inspiration. Der er ingen vedvarende musikalsk tone.",
    meaning: "Beskriv udbredelse og fase. Krepitation kan bl.a. høres ved ødem, infektion eller fibrose. Undergruppen er ikke angivet i alle kilder.",
    pattern: "En serie korte, adskilte knæk", cue: "Lyt efter enkelte små knæk og pauserne mellem dem.",
  },
  fine: {
    organ: "lung", title: "Fin krepitation",
    sound: "Meget korte, lyse knitrelyde, ofte i den sidste del af inspirationen.",
    meaning: "Kan fx høres ved lungeødem eller fibrose. Lyt basalt på begge sider og vurder fundet sammen med dyspnø og iltmætning.",
    pattern: "Meget korte, fine og lyse knæk", cue: "Sammenlign varigheden af de enkelte knæk med grovere, boblende lyde.",
  },
  coarse: {
    organ: "lung", title: "Grov krepitation",
    sound: "Tydeligt adskilte, lidt længere og dybere knæk med en boblende karakter.",
    meaning: "Kan bl.a. forekomme ved sekret i luftvejene. Beskriv, om lyden ændrer sig efter hoste, hvis patienten kan medvirke.",
    pattern: "Grovere, boblende knæk med små pauser", cue: "Er brummelyden sammenhængende, eller kan du skelne de enkelte knæk?",
  },
  stridor: {
    organ: "lung", title: "Stridor",
    sound: "En skarp, ofte ru og høj lyd, typisk under inspiration. Stridor høres ofte tydeligst over halsen.",
    meaning: "Mistænk truet øvre luftvej. Vurder A med det samme og tilkald relevant hjælp. Fase og lokalisation hjælper med at skelne fra pibelyde.",
    pattern: "Skarp, ru lyd fra de øvre luftveje", cue: "Lyt efter en gennemtrængende lyd. Spørg også, hvor den er kraftigst.",
  },
  rub: {
    organ: "lung", title: "Pleural gnidningslyd",
    sound: "En ru, skrabende lyd i takt med åndedrættet. Den kan høres i både inspiration og eksspiration.",
    meaning: "Kan skyldes irriterede pleurablade. Kontrollér for støj fra tøj eller bevægelse af stetoskopet, og spørg til respirationssynkrone smerter.",
    pattern: "Ru skraben i takt med respirationen", cue: "Lyder det som to flader, der gnider, eller som en vedvarende tone?",
  },
  reduced: {
    organ: "lung", title: "Svækket eller ophævet respirationslyd",
    sound: "Luftlyden er markant svagere eller mangler. Sammenlign tilsvarende felter ved samme respirationsdybde og kontrollér kontakten med huden.",
    meaning: "Overvej bl.a. pneumothorax, pleuravæske eller meget lille luftskifte. En næsten lydløs thorax hos en udtrættet astmapatient er et faresignal. En lydfil alene kan ikke vise fravær af luftskifte.",
    pattern: "Markant mindre luftlyd end på modsatte side", cue: "Sammenlign to symmetriske punkter.",
  },
  mixed: {
    organ: "lung", title: "Pibelyde og krepitation",
    sound: "Både musikalske toner og adskilte små knæk kan høres i optagelsen.",
    meaning: "Flere fund kan optræde samtidigt eller i forskellige dele af åndedrættet. Beskriv begge og vurder patienten systematisk.",
    pattern: "Både toner og adskilte knæk", cue: "Følg først den vedvarende lyd og derefter de korte lyde.",
  },
  s1s2: {
    organ: "heart", title: "Første og anden hjertetone (S1 og S2)",
    sound: "To hovedtoner pr. cyklus. S1 markerer starten på systolen og S2 overgangen til diastolen. Ved rolig puls er pausen efter S2 typisk længst.",
    meaning: "Brug pulsen som støtte til at finde systolen. Ved hurtig puls bliver tidsforskellen mindre tydelig. Normale toner udelukker ikke hjertesygdom.",
    pattern: "To hovedtoner uden tydelig ekstralyd", cue: "Find de to hovedtoner. Hører du noget i pauserne?",
  },
  s3: {
    organ: "heart", title: "Tredje hjertetone (S3)",
    sound: "En kort, dyb ekstratone lige efter S2, tidligt i diastolen under hurtig fyldning af ventriklerne.",
    meaning: "Kan være fysiologisk hos unge. Hos en ældre patient med dyspnø kan S3 støtte mistanke om hjertesvigt.",
    pattern: "Kort ekstratone lige efter S2", cue: "Find S2. Ligger ekstratonen tættere på den eller på næste S1?",
  },
  s4: {
    organ: "heart", title: "Fjerde hjertetone (S4)",
    sound: "En kort, dyb ekstratone umiddelbart før S1, sent i diastolen i forbindelse med atriernes kontraktion.",
    meaning: "Kan høres ved en stiv ventrikel. En egentlig S4 kræver en effektiv atriekontraktion og forventes ikke ved atrieflimren.",
    pattern: "Kort ekstratone lige før S1", cue: "Find S1 og lyt umiddelbart før og efter den.",
  },
  systolic: {
    organ: "heart", title: "Systolisk mislyd",
    sound: "En længere susende lyd i intervallet fra S1 til S2. Den kan fylde hele eller en del af systolen.",
    meaning: "Kan fx høres ved aortastenose eller mitralinsufficiens. Beskriv tidspunkt og hvor lyden er kraftigst. Klapfejlen kan ikke fastslås ud fra klippet.",
    pattern: "Sus mellem S1 og S2", cue: "Følg suset fra slag til slag. Slutter det ved S2, eller begynder det efter S2?",
  },
  diastolic: {
    organ: "heart", title: "Diastolisk mislyd",
    sound: "Et længere sus eller en rumlen i intervallet efter S2 og frem til næste S1.",
    meaning: "Kan fx høres ved aortainsufficiens eller mitralstenose. En diastolisk mislyd bør vurderes nærmere. Beskriv fund og kredsløbspåvirkning.",
    pattern: "Sus mellem S2 og næste S1", cue: "Skeln mellem en kort ekstratone og en længere lyd i pausen.",
  },
} satisfies Record<string, Description>;

export type Finding = keyof typeof findings;
export const findingIds = Object.keys(findings) as Finding[];
