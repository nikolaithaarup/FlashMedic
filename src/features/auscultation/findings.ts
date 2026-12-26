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
    sound: "Blød, susende lyd uden tydelige bilyde. Over de perifere lungefelter høres indåndingen typisk tydeligere end udåndingen.",
    meaning: "Sammenlign de to sider i samme højde. Normale respirationslyde udelukker hverken lungeemboli eller anden alvorlig sygdom.",
    pattern: "Jævnt sus uden tydelige bilyde", cue: "Lyt til et helt åndedrag. Hører du en tone eller små knæk oven i luftlyden?",
  },
  wheeze: {
    organ: "lung", title: "Pibelyde (wheezing)",
    sound: "En musikalsk tone, der varer ved i en del af åndedrættet. Den høres ofte tydeligst under udåndingen.",
    meaning: "Pibelyde kan skyldes forsnævrede luftveje ved fx astma eller KOL. Aftagende piben hos en patient, der bliver mere udtrættet, er et faresignal.",
    pattern: "Fløjtetoner uden tydelig knitren", cue: "Prøv at følge en enkelt tone. Varer den ved, eller hører du kun korte klik?",
  },
  rhonchi: {
    organ: "lung", title: "Dybe rhonchi",
    sound: "En dyb, sammenhængende lyd, der minder om snorken eller brummen. Den kan høres under både ind- og udånding.",
    meaning: "Lyden kan skyldes sekret i de større luftveje og ændre sig efter hoste. Beskriv, hvad du hører, da betegnelsen rhonchi bruges forskelligt.",
    pattern: "Dyb, vedvarende brummen", cue: "Læg mærke til tonehøjden. Minder lyden om snorken eller en lys fløjtetone?",
  },
  crackles: {
    organ: "lung", title: "Krepitation",
    sound: "Korte, adskilte knæk i serier, ofte under indåndingen. Hvert knæk er kortere end en pibelyd.",
    meaning: "Beskriv, hvor og hvornår du hører knitrelydene. De kan bl.a. forekomme ved lungeødem, infektion eller fibrose. I lydtræningen tæller både fine og grove knæk som krepitation.",
    pattern: "Korte, adskilte knæk uden tydelig piben", cue: "Lyt efter enkelte små knæk og pauserne mellem dem.",
  },
  fine: {
    organ: "lung", title: "Fin krepitation",
    sound: "Meget korte, lyse knitrelyde, ofte i den sidste del af inspirationen.",
    meaning: "Kan fx høres ved lungeødem eller fibrose. Lyt basalt på begge sider, og vurdér fundet sammen med graden af åndenød og iltmætningen.",
    pattern: "Meget korte, fine og lyse knæk", cue: "Sammenlign varigheden af de enkelte knæk med grovere, boblende lyde.",
  },
  coarse: {
    organ: "lung", title: "Grov krepitation",
    sound: "Adskilte knæk, der typisk er lidt længere og dybere end ved fin krepitation. De kan lyde boblende.",
    meaning: "Sekret i luftvejene kan bidrage. Hvis patienten kan hoste, så læg mærke til, om lyden ændrer sig bagefter.",
    pattern: "Grovere, boblende knæk med små pauser", cue: "Kan du skelne flere små knæk, eller hører du en sammenhængende brummen?",
  },
  stridor: {
    organ: "lung", title: "Stridor",
    sound: "En skarp, ofte ru og høj lyd, typisk under inspiration. Stridor høres ofte tydeligst over halsen.",
    meaning: "Akut stridor kan være tegn på en truet luftvej. Vurdér straks A, og tilkald hjælp. Læg mærke til, hvornår og hvor lyden er kraftigst.",
    pattern: "Skarp, ru lyd fra de øvre luftveje", cue: "Lyt efter en gennemtrængende lyd. Uden oplysninger om sted og fase kan den være svær at skelne fra en pibelyd.",
  },
  rub: {
    organ: "lung", title: "Pleural gnidningslyd",
    sound: "En ru, skrabende lyd i takt med åndedrættet. Den kan høres i både inspiration og eksspiration.",
    meaning: "Kan skyldes irritation af lungehinderne. Tjek for støj fra tøj eller bevægelse af stetoskopet, og spørg, om det gør ondt at trække vejret.",
    pattern: "Ru skraben i takt med respirationen", cue: "Lyder det som to flader, der gnider, eller som en vedvarende tone?",
  },
  reduced: {
    organ: "lung", title: "Svækket eller ophævet respirationslyd",
    sound: "Respirationslyden er svagere end forventet eller mangler. Kontrollér hudkontakten, og sammenlign siderne ved samme respirationsdybde.",
    meaning: "Overvej bl.a. pneumothorax, pleuravæske eller nedsat luftskifte. Hos en udtrættet patient med astma er tyst thorax et faresignal. Lydstyrken i et klip kan ikke bruges til at vurdere luftskiftet.",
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
    sound: "To hovedtoner pr. hjerteslag. S1 markerer starten på systolen og S2 overgangen til diastolen. Ved rolig puls er pausen efter S2 typisk længst.",
    meaning: "Ved hurtig puls forkortes diastolen, så det kan være sværere at skelne tonerne. Vurdér også pulsen og rytmen. Normale hjertetoner udelukker ikke hjertesygdom.",
    pattern: "To hovedtoner uden tydelig ekstralyd", cue: "Find de to hovedtoner. Hører du noget i pauserne?",
  },
  split: {
    organ: "heart", title: "Spaltet anden hjertetone (S2)",
    sound: "S2 høres som to tætliggende lyde ved overgangen til diastolen. S3 kommer lidt senere og er typisk dybere.",
    meaning: "Normalt øges afstanden mellem de to dele af S2 under indåndingen. I dette undervisningseksempel høres spaltningen ved hvert slag. Lyden alene kan ikke fastslå årsagen.",
    pattern: "To tætte komponenter af S2", cue: "Lyt til afslutningen af systolen.",
  },
  s3: {
    organ: "heart", title: "Tredje hjertetone (S3)",
    sound: "En kort, dyb ekstratone lige efter S2, tidligt i diastolen under hurtig fyldning af ventriklerne.",
    meaning: "Kan være fysiologisk hos unge. Hos en ældre patient med dyspnø kan S3 støtte mistanke om hjertesvigt.",
    pattern: "Dyb ekstratone kort efter S2", cue: "Find S2. Ligger ekstratonen tættere på den eller på næste S1?",
  },
  s4: {
    organ: "heart", title: "Fjerde hjertetone (S4)",
    sound: "En kort, dyb ekstratone lige før S1. Den opstår sent i diastolen, når forkamrene trækker sig sammen.",
    meaning: "S4 kan høres, når et hjertekammer er stift. Tonen kræver en effektiv sammentrækning af forkammeret og forventes derfor ikke ved atrieflimren.",
    pattern: "Dyb ekstratone lige før S1", cue: "Find S1, og lyt efter en svagere tone lige inden.",
  },
  systolic: {
    organ: "heart", title: "Systolisk mislyd",
    sound: "En længere susende lyd i intervallet fra S1 til S2. Den kan fylde hele eller en del af systolen.",
    meaning: "Kan fx høres ved aortastenose eller mitralinsufficiens. Beskriv, hvornår og hvor lyden er kraftigst. Et klip alene kan ikke afgøre, om der er en klapfejl.",
    pattern: "Sus mellem S1 og S2", cue: "Følg suset fra slag til slag. Ligger det før eller efter S2?",
  },
  diastolic: {
    organ: "heart", title: "Diastolisk mislyd",
    sound: "Et sus eller en rumlen mellem S2 og næste S1. Lyden kan begynde lige efter S2 og aftage længe før næste slag.",
    meaning: "Kan fx høres ved aortainsufficiens eller mitralstenose. En diastolisk mislyd bør udredes. Beskriv fundet, og vurdér, om kredsløbet er påvirket.",
    pattern: "Sus eller rumlen mellem S2 og næste S1", cue: "Lyt til pausen efter S2. Kan du følge et længere sus, eller hører du kun en kort ekstratone?",
  },
} satisfies Record<string, Description>;

export type Finding = keyof typeof findings;
export const findingIds = Object.keys(findings) as Finding[];
