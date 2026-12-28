import type { Mechanism } from "./mechanismModels";
import type { LearningTopic, Source } from "./types";
import type { Scene } from "./visuals/types";

function source(key: string, title: string, url: string, scope: Source["scope"] = "clinical"): Source {
  return { id: "pharm-analgesia-" + key, title, url, scope, checked: "2026-12-21" };
}

const S = {
  patch: { ...source("patch", "EMA · Durogesic, afsnit 4.4 og 5.2 om varme og fortsat optagelse fra huden", "https://www.ema.europa.eu/da/documents/referral/durogesic-article-30-referral-annex-iii_da.pdf"), checked: "2026-12-28" },
  morphine: { ...source("morphine", "DLI Medicin · Morphin, virkning og respirationsdepression", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/dli-medicin/?id=6385"), checked: "2026-12-28" },
  bone: source("bone", "Cleveland Clinic · Knoglehindens nerver", "https://my.clevelandclinic.org/health/body/22740-periosteum", "anatomy"),
  receptor: source("receptor", "Lægehåndbogen · Højpotente opioider og my-receptoren", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/psykiatri/tilstande-og-sygdomme/afhaengighed/nye-hoejpotente-opioider/"),
  fentanyl: source("fentanyl", "DailyMed · Fentanyl, især afsnit 12 om hjernestammen", "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=1ed25b2c-334e-4021-ada1-3396f07630dc"),
  fentaDk: source("fenta-dk", "DLI Medicin · Fentanyl, bivirkninger og interaktioner", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/dli-medicin/?id=5787"),
  gas: source("gas", "BJA Education · Gasudveksling og hypoventilation", "https://pmc.ncbi.nlm.nih.gov/articles/PMC11873002/", "physiology"),
  abc: source("abc", "Resuscitation Council UK · ABCDE, iltmætning og ventilation", "https://www.resus.org.uk/library/abcde-approach"),
  naloxone: source("naloxone", "EMA · Nyxoid, naloxon som næsespray, afsnit 4 og 5", "https://www.ema.europa.eu/da/documents/product-information/nyxoid-epar-product-information_da.pdf"),
  mixed: source("mixed", "SAMHSA · Naloxon ved blandingsforgiftning", "https://library.samhsa.gov/sites/default/files/five-essential-steps-for-first-responders.pdf"),
  rescue: source("rescue", "American Heart Association 2025 · Opioidforgiftning med og uden puls", "https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-and-pediatric-special-circumstances-of-resuscitation"),
  toradolDk: source("toradol-dk", "Dansk indlægsseddel · Toradol til injektion, afsnit 2 om kontraindikationer", "https://xnet.dkma.dk/indlaegsseddel/PdfFileServlet?formulationid=24728&lang=da"),
  toradol: source("toradol", "Produktresumé · Toradol, ketorolac til injektion, afsnit 4 og 5", "https://www.medicines.org.uk/emc/product/14193/smpc"),
  nsaid: source("nsaid", "Australian Prescriber · Virkning og risici ved NSAID", "https://pmc.ncbi.nlm.nih.gov/articles/PMC12378001/"),
  cox: source("cox", "NCBI Bookshelf · COX-hæmmere, herunder ibuprofen og ketorolac", "https://www.ncbi.nlm.nih.gov/sites/books/NBK549795/"),
  bleeding: source("bleeding", "Lægehåndbogen · Hæmatemese og melæna", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/mave-tarm/symptomer-og-tegn/haematemese-og-melaena/"),
  para: source("para", "DLI Medicin · Paracetamol og danske præparatnavne", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/dli-medicin/?id=6381"),
  overdose: source("overdose", "Lægehåndbogen · Paracetamolforgiftning, sygehistorie og akut vurdering", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/akut-og-foerstehjaelp/tilstande-og-sygdomme/forgiftninger/paracetamolforgiftning/"),
  nac: source("nac", "NEJM · Acetylcystein og glutathion ved paracetamolforgiftning", "https://pmc.ncbi.nlm.nih.gov/articles/PMC2637612/"),
};

export const painModels = {
  "opioid-ventilation": {
    title: "Fra hjernestamme til alveoler",
    task: "Følg virkningen ud til lungerne.",
    note: "Markeringerne viser organernes anatomi. Vurdér åndedragene hos patienten.",
    frames: [
      {
        label: "Hjernestamme", takeaway: "Fentanyl kan dæmpe hjernestammens reaktion på stigende CO₂.",
        description: "Hjernestammen foran lillehjernen i et snit gennem hjernen.",
        visual: { kind: "art", id: "neuro-brain-sagittal", caption: "Her findes centre, der styrer vejrtrækningen.", focus: { x: 45, y: 74, radius: 11, label: "Hjernestamme" } },
      },
      {
        label: "Alveoler", takeaway: "Ved langsomme, små åndedrag når mindre frisk luft ud til alveolerne.",
        description: "En klynge alveoler for enden af en lille luftvej.",
        visual: { kind: "art", id: "resp-alveoli", caption: "Så kan CO₂ ophobes i blodet.", focus: { x: 73, y: 56, radius: 17, label: "Alveoler" } },
      },
    ],
  },
  "nsaid-sites": {
    title: "Hvorfor spørge til mavesår og væsketab?",
    task: "Vælg et sted og se, hvad ketorolac kan ændre.",
    note: "Figurerne viser normale strukturer. Risikoen afhænger også af sygdom og anden medicin.",
    frames: [
      {
        label: "Mavesæk", takeaway: "Færre prostaglandiner kan svække slimhindens beskyttelse.",
        description: "Mavesækken under leveren i oversigten over fordøjelsen.",
        visual: { kind: "art", id: "gi-digestive", caption: "Risikoen for mavesår og blødning kan stige.", focus: { x: 72, y: 59, radius: 16, label: "Mavesæk" } },
      },
      {
        label: "Blodplader", takeaway: "Ketorolac hæmmer også blodpladernes evne til at klumpe sammen.",
        description: "En af de lyse blodplader i det lilla fibrinnet.",
        visual: { kind: "art", id: "pharm-platelet-aggregation", caption: "En blødning kan vare længere.", focus: { x: 18, y: 85, radius: 10, label: "Blodplade" } },
      },
      {
        label: "Nyre", takeaway: "Ved væsketab hjælper prostaglandiner med at bevare blodtilførslen til nyrerne.",
        description: "Det lille røde kar, som fører blod hen til glomerulus.",
        visual: { kind: "art", id: "renal-nephron", caption: "Når karret snævrer ind, kan filtrationen falde.", focus: { x: 20, y: 27, radius: 7, label: "Tilførende kar" } },
      },
    ],
  },
} as const satisfies Record<string, Mechanism>;

const opioid: LearningTopic = {
  id: "pharm-fentanyl-naloxone", title: "Fentanyl og naloxon",
  objective: "Opdag utilstrækkelig ventilation efter et opioid, og forklar, hvorfor patienten kan blive sløv igen efter naloxon.",
  minutes: 7, level: "Elev", legacyLessonIds: ["clinical-drug-receptors", "clinical-drug-safety"], prerequisites: ["pharm-pain-sedation"],
  steps: [
    {
      id: "pharm-fentanyl-pain", title: "Gør det mindre ondt?",
      body: ["En cyklist har stærke smerter i låret efter et fald. I mistænker et brud. Knoglehinden har nerver, der kan sende smertesignaler.",
        "Fentanyl aktiverer især my-receptorer i nervesystemet. Ligesom morfin kan det lindre smerter, gøre patienten døsig og hæmme vejrtrækningen. Spørg til smerterne igen, og læg mærke til, hvor let patienten svarer."],
      illustration: { id: "locomotor-bone", focus: ["periosteum"], caption: "Knoglehinden er løftet til side på tegningen. Den viser en normal rørknogle." },
      terms: [
        { term: "My-receptor (μ)", definition: "En opioidreceptor, som fentanyl aktiverer." },
        { term: "Analgesi", definition: "Smertelindring. Den kan vurderes ved at spørge, hvordan smerterne har ændret sig." },
      ],
      sourceIds: [S.bone.id, S.receptor.id, S.fentanyl.id, S.fentaDk.id, S.abc.id, S.morphine.id],
    },
    {
      id: "pharm-fentanyl-drive", title: "Når åndedragene bliver mindre",
      body: ["Normalt vil mere kuldioxid i blodet få os til at trække vejret mere. Fentanyl kan dæmpe den reaktion i hjernestammen.",
        "Åndedragene kan blive både langsommere og mere overfladiske. Så når der mindre frisk luft ud til alveolerne, og patienten kan få svært ved at komme af med kuldioxid."],
      diagram: { kind: "sequence", mechanism: "opioid-ventilation", title: "Fra svagere signal til mindre ventilation", items: [
        { label: "Hjernestammen", detail: "Reagerer svagere på stigende CO₂" },
        { label: "Alveolerne", detail: "Får mindre frisk luft ved langsomme og små åndedrag" },
      ] },
      terms: [{ term: "Hypoventilation", definition: "For lidt luftudskiftning i alveolerne i forhold til kroppens produktion af kuldioxid." }],
      sourceIds: [S.fentanyl.id, S.gas.id],
    },
    {
      id: "pharm-fentanyl-saturation", title: "Kan du stole på iltmætningen?",
      body: ["Pulsoximeteret viser en iltmætning på 97 procent. Det fortæller dig ikke, hvor meget kuldioxid patienten kommer af med. Især ved ilttilskud kan iltmætningen se fin ud, selv om ventilationen svigter.",
        "Tæl åndedragene, se på brystkassens bevægelser, og vurder luftpassage og kontakt. Sammenlign med før smertelindringen."],
      illustration: { id: "clinical-pulseox", focus: ["saturation", "pulse"], caption: "Til venstre ses iltmætningen. Tallet til højre er pulsen." },
      terms: [{ term: "SpO₂", definition: "Pulsoximeterets skøn over, hvor stor en del af hæmoglobinet i arterieblodet der bærer ilt." }],
      sourceIds: [S.abc.id, S.fentanyl.id],
    },
    {
      id: "pharm-fentanyl-antidote", title: "Naloxon ved opioidpåvirkning",
      body: ["Naloxon konkurrerer med opioidet om receptorerne uden selv at aktivere dem. Det kan bedre vejrtrækningen. Naloxon findes blandt andet som næsespray.",
        "Har patienten sikker puls, men trækker vejret utilstrækkeligt, så tilkald hjælp, skab fri luftvej og støt straks ventilationen. Vent ikke på, at naloxon virker. Følg lokal instruks."],
      illustration: { id: "resp-airways", focus: ["nasal-cavity", "pharynx"], caption: "Næsespray optages gennem næseslimhinden. Tjek fortsat, at der er fri passage gennem svælget." },
      terms: [{ term: "Opioidantagonist", definition: "Et stof, som blokerer opioidreceptorer og dermed kan modvirke opioidets effekt." }],
      sourceIds: [S.naloxone.id, S.rescue.id, S.abc.id],
    },
    {
      id: "pharm-fentanyl-return", title: "Patienten bliver sløv igen",
      body: ["Nogle opioider virker længere end naloxon. Spørg også til fentanylplastre som Durogesic. En varmepude over plastret kan øge optagelsen. Selv efter at plastret er fjernet, kan fentanyl fortsat optages fra huden.",
        "Følg vejrtrækning og bevidsthed under transporten. Naloxon ophæver hverken virkningen af alkohol eller af benzodiazepiner. Ved fysisk afhængighed af opioider kan naloxon udløse akutte abstinenser."],
      illustration: { id: "skin-servier", focus: ["epidermis", "capillaries"], caption: "Fentanyl kan passere gennem huden og nå blodet i de små kar. Selve plastret er ikke vist." },
      sourceIds: [S.naloxone.id, S.abc.id, S.mixed.id, S.patch.id],
    },
    {
      id: "pharm-fentanyl-check", title: "På vej til hospitalet", body: [], sourceIds: [S.abc.id, S.rescue.id],
      check: {
        id: "theory-pharm-fentanyl-priority", kind: "choice", prompt: "Efter fentanyl har patienten sikker puls, men kun 6 små åndedrag i minuttet. På ilt er mætningen 98 %. Hvad haster mest?",
        options: [{ id: "wait", text: "Afvent et fald i iltmætningen" }, { id: "support", text: "Skab fri luftvej og støt ventilationen" }, { id: "score", text: "Få en ny smertescore først" }],
        correct: "support", explanation: "De få, små åndedrag kræver straks ventilationsstøtte. Ilt kan holde mætningen høj, mens kuldioxid ophobes. Vent ikke på effekt af naloxon.",
        concept: "Ventilation trods høj iltmætning", revisitStepId: "pharm-fentanyl-antidote", sourceIds: [S.abc.id, S.rescue.id],
      },
    },
  ],
  assessment: [
    {
      id: "theory-pharm-fentanyl-centre", kind: "anatomy", prompt: "Hvor kan fentanyl dæmpe respirationscentrenes reaktion på stigende kuldioxid?",
      illustration: "neuro-brain", regions: ["cerebrum", "brainstem", "cerebellum"], correct: "brainstem",
      explanation: "Hjernestammen rummer centre, som regulerer vejrtrækningen. Den fortsætter ned mod rygmarven foran lillehjernen.",
      concept: "Regulering af vejrtrækningen", revisitStepId: "pharm-fentanyl-drive", sourceIds: [S.fentanyl.id],
    },
    {
      id: "theory-pharm-fentanyl-sequence", kind: "order", prompt: "Følg virkningen fra fentanyl til ophobning af kuldioxid.",
      options: [{ id: "air", text: "Mindre frisk luft når alveolerne" }, { id: "co2", text: "Kuldioxid ophobes i blodet" }, { id: "mu", text: "Fentanyl aktiverer my-receptorer" }, { id: "breath", text: "Åndedragene bliver små og langsomme" }],
      correct: ["mu", "breath", "air", "co2"], explanation: "Når åndedragene bliver små og sjældne, kan lungerne udskille mindre kuldioxid, end kroppen danner.",
      concept: "Fra receptoreffekt til hypoventilation", revisitStepId: "pharm-fentanyl-drive", sourceIds: [S.receptor.id, S.fentanyl.id, S.gas.id],
    },
    {
      id: "theory-pharm-fentanyl-mixed", kind: "choice", prompt: "En patient har taget et opioid og diazepam. Vejrtrækningen bedres efter naloxon. Hvorfor kan patienten stadig være døsig?",
      options: [{ id: "both", text: "Naloxon har ophævet begge stoffers virkning" }, { id: "opioid", text: "Døsigheden udelukker opioidpåvirkning" }, { id: "diazepam", text: "Diazepam kan stadig virke sløvende" }],
      correct: "diazepam", explanation: "Diazepam er et benzodiazepin. Naloxon retter sig mod opioidreceptorerne. Vurdér fortsat luftvej, ventilation og andre årsager til sløvhed.",
      concept: "Blandingsforgiftning", revisitStepId: "pharm-fentanyl-return", sourceIds: [S.naloxone.id, S.abc.id, S.mixed.id],
    },
    {
      id: "theory-pharm-fentanyl-oral", kind: "oral", prompt: "Et fentanylplaster er fjernet. Patienten taler igen efter naloxon. Forklar din makker, hvorfor I skal blive ved med at observere, og hvad I følger.",
      points: ["Fentanyl kan fortsat optages fra huden og virke længere end naloxon.", "Vejrtrækningen kan blive utilstrækkelig igen.", "Følg kontakt, luftpassage og åndedragenes hyppighed og dybde."],
      explanation: "Fortæl også ved overleveringen, hvornår patienten fik naloxon, og hvordan vejrtrækningen har ændret sig siden.",
      concept: "Ny respirationshæmning efter naloxon", revisitStepId: "pharm-fentanyl-return", sourceIds: [S.naloxone.id, S.abc.id, S.patch.id],
    },
  ],
  sources: [S.patch, S.morphine, S.bone, S.receptor, S.fentanyl, S.fentaDk, S.gas, S.abc, S.naloxone, S.mixed, S.rescue],
  review: { status: "independent-review-required", notes: ["Kontrollér iltning, ventilation og risikoen for ny respirationshæmning ved brug af depotplaster. Eksemplet med ventilationsstøtte forudsætter sikker puls."] },
};

const nonOpioid: LearningTopic = {
  id: "pharm-ketorolac-paracetamol", title: "Ketorolac, andre NSAID og paracetamol",
  objective: "Find risiko for blødning, nyrepåvirkning og dobbeltindtag, når du gennemgår patientens smertestillende medicin.",
  minutes: 8, level: "Elev", legacyLessonIds: ["clinical-drug-receptors", "clinical-drug-safety"], prerequisites: ["pharm-drug-groups"],
  steps: [
    {
      id: "pharm-ketorolac-cox", title: "Toradol efter en operation",
      body: ["Du henter en patient, der har fået Toradol på hospitalet efter en knæoperation. Det aktive stof er ketorolac. Ligesom ibuprofen hører det til den gruppe, der kaldes NSAID.",
        "Stofferne hæmmer enzymer, der hedder COX. Så danner vævet færre prostaglandiner. Det kan dæmpe smerter og inflammation, for eksempel omkring et led."],
      illustration: { id: "locomotor-joint", focus: ["capsule"], caption: "Kapslen omgiver leddet. Her ser du et normalt led i snit." },
      terms: [
        { term: "NSAID", definition: "Non-steroide antiinflammatoriske lægemidler. Gruppen omfatter blandt andet ketorolac og ibuprofen." },
        { term: "COX", definition: "Cyclooxygenase. Et enzym, der indgår i dannelsen af blandt andet prostaglandiner." },
        { term: "Prostaglandiner", definition: "Lokale signalstoffer, der blandt andet påvirker smerte, maveslimhinde og blodgennemstrømning i nyrerne." },
      ],
      sourceIds: [S.toradol.id, S.nsaid.id, S.cox.id],
    },
    {
      id: "pharm-ketorolac-sites", title: "Hvad sker der andre steder?",
      body: ["Prostaglandiner er også med til at beskytte maveslimhinden og holde blodkarrene i nyrerne åbne. Derfor kan et middel mod smerter påvirke både maven og nyrerne.",
        "Ketorolac kan desuden gøre det sværere for blodpladerne at klumpe sammen. Skift mellem de tre billeder. Hvor kan et stort væsketab gøre en forskel?"],
      diagram: { kind: "comparison", mechanism: "nsaid-sites", title: "Tre virkninger af ketorolac", items: [
        { label: "Mavesæk", detail: "Slimhinden mister noget af sin beskyttelse" },
        { label: "Blodplader", detail: "Blodpladerne klumper mindre effektivt sammen" },
        { label: "Nyre", detail: "Filtrationen kan falde, især ved væsketab" },
      ] },
      terms: [{ term: "Trombocytaggregation", definition: "Blodplader klumper sammen og er med til at lukke en skade på et kar." }],
      sourceIds: [S.toradol.id, S.cox.id, S.nsaid.id],
    },
    {
      id: "pharm-ketorolac-history", title: "Spørg også til håndkøbsmedicin",
      body: ["Patienten har også taget ibuprofen. Toradol må ikke gives sammen med andre NSAID som ibuprofen eller med warfarin. Afklar tidspunkterne, og giv straks besked om mulig samtidig brug.",
        "Spørg til mavesår, blodfortyndende medicin, nyresygdom og væsketab. Blodigt opkast eller sort, tjæreagtig afføring kan være tegn på blødning og kræver akut vurdering."],
      illustration: { id: "gi-digestive", focus: ["stomach", "oesophagus"], caption: "Blødning fra mavesækken eller spiserøret kan vise sig som blodigt opkast." },
      terms: [{ term: "Melæna", definition: "Sort, tjæreagtig afføring på grund af fordøjet blod." }],
      sourceIds: [S.toradolDk.id, S.toradol.id, S.bleeding.id, S.nsaid.id],
    },
    {
      id: "pharm-ketorolac-brands", title: "To pakker med samme stof",
      body: ["En anden patient har taget både Panodil og Pamol. Begge indeholder paracetamol, som lindrer smerter og sænker feber. Det hører til en anden gruppe end ibuprofen.",
        "Se efter aktivt stof og styrke på pakkerne. Spørg, hvor mange tabletter patienten har taget fra hver pakke, og hvornår. Husk også gentagne doser over flere dage."],
      sourceIds: [S.para.id, S.overdose.id, S.nac.id, S.cox.id],
    },
    {
      id: "pharm-ketorolac-liver", title: "Når leveren ikke kan følge med",
      body: ["Når leveren nedbryder paracetamol, dannes også et giftigt stof. Normalt gør glutathion det uskadeligt. Ved en overdosis kan glutathion slippe op, så levercellerne tager skade.",
        "Mistanke om overdosering kræver akut vurdering på hospitalet, selv om patienten har det godt. Modgiften acetylcystein hjælper leveren med at danne mere glutathion."],
      illustration: { id: "gi-liver", focus: ["liver"], caption: "Det er levercellerne, der kan tage skade. Figuren viser leverens normale anatomi." },
      terms: [{ term: "Glutathion", definition: "Et stof i cellerne, der blandt andet hjælper med at uskadeliggøre et giftigt nedbrydningsprodukt af paracetamol." }],
      sourceIds: [S.overdose.id, S.nac.id],
    },
    {
      id: "pharm-ketorolac-check", title: "Sortér patientens medicin", body: [], sourceIds: [S.toradolDk.id, S.para.id, S.cox.id, S.overdose.id],
      check: {
        id: "theory-pharm-ketorolac-groups", kind: "classify", prompt: "Hvilke præparater er NSAID, og hvilke indeholder paracetamol?",
        categories: [{ id: "nsaid", text: "NSAID" }, { id: "para", text: "Paracetamol" }],
        items: [{ id: "tor", text: "Toradol" }, { id: "pam", text: "Pamol" }, { id: "pan", text: "Panodil" }, { id: "ibu", text: "Ibuprofen" }],
        correct: { tor: "nsaid", pam: "para", pan: "para", ibu: "nsaid" },
        explanation: "Toradol indeholder ketorolac. Det må ikke kombineres med ibuprofen, da begge er NSAID. Tæl paracetamol fra både Pamol og Panodil med i den samlede dosis.",
        concept: "Samme stof eller samme gruppe", revisitStepId: "pharm-ketorolac-brands", sourceIds: [S.toradolDk.id, S.para.id, S.cox.id, S.overdose.id],
      },
    },
  ],
  assessment: [
    {
      id: "theory-pharm-ketorolac-bleed", kind: "multi", prompt: "En patient har fået ketorolac og har nu sort, tjæreagtig afføring. Hvilke to virkninger kan øge risikoen for blødning?",
      options: [{ id: "mucosa", text: "Svagere beskyttelse af maveslimhinden" }, { id: "acid", text: "Neutralisering af mavesyren" }, { id: "clot", text: "Blodplader, der klumper dårligere sammen" }, { id: "fibrin", text: "Direkte opløsning af fibrintråde" }],
      correct: ["mucosa", "clot"], explanation: "Ketorolac kan svække slimhindens beskyttelse og hæmme blodpladerne. Tegn på blødning kræver akut vurdering, uanset årsag.",
      concept: "Slimhindebeskyttelse og blodplader", revisitStepId: "pharm-ketorolac-sites", sourceIds: [S.toradol.id, S.nsaid.id, S.bleeding.id],
    },
    {
      id: "theory-pharm-ketorolac-kidney", kind: "choice", prompt: "Hvorfor øger et stort væsketab risikoen for nyrepåvirkning ved ketorolac?",
      options: [{ id: "urine", text: "Ketorolac blokerer afløbet fra nyren" }, { id: "flow", text: "Nyren kan være afhængig af prostaglandiner for at bevare blodtilførslen" }, { id: "liver", text: "Ketorolac tømmer leverens lager af glutathion" }],
      correct: "flow", explanation: "Ved væsketab kan det tilførende kar i nyren snævre ind, når ketorolac dæmper dannelsen af prostaglandiner. Så kan filtrationen falde.",
      concept: "Væsketab og NSAID", revisitStepId: "pharm-ketorolac-sites", sourceIds: [S.cox.id, S.toradol.id],
    },
    {
      id: "theory-pharm-ketorolac-organ", kind: "anatomy", prompt: "Hvilket organ er særligt udsat ved en overdosis paracetamol?",
      illustration: "gi-digestive", regions: ["stomach", "liver", "small-intestine"], correct: "liver",
      explanation: "Leveren danner et giftigt nedbrydningsprodukt. Ved overdosering kan mængden overstige leverens evne til at uskadeliggøre det.",
      concept: "Leverskade ved overdosering", revisitStepId: "pharm-ketorolac-liver", sourceIds: [S.nac.id, S.overdose.id],
    },
    {
      id: "theory-pharm-ketorolac-oral", kind: "oral", prompt: "En patient har taget ukendte mængder Panodil og Pamol, men har det godt. Hvad vil du afklare og melde videre?",
      points: ["Begge præparater indeholder paracetamol.", "Afklar styrke, antal og tidspunkter for begge præparater. Giv usikkerhederne videre.", "Mulig overdosering kræver akut vurdering på hospitalet, selv uden symptomer."],
      explanation: "Tæl alle doser med. Også gentagne for høje doser kan skade leveren. Vent ikke på symptomer.",
      concept: "Mistanke om paracetamolforgiftning", revisitStepId: "pharm-ketorolac-liver", sourceIds: [S.overdose.id, S.para.id, S.nac.id],
    },
  ],
  sources: [S.toradolDk, S.toradol, S.nsaid, S.cox, S.bleeding, S.para, S.overdose, S.nac],
  review: { status: "independent-review-required", notes: ["Kontrollér risici ved ketorolac og håndtering af mulig paracetamolforgiftning. Toradol er givet på hospitalet før transporten."] },
};

export const painTopics: LearningTopic[] = [opioid, nonOpioid];

export const painClinical: Record<string, Scene> = {
  "pharm-fentanyl-check": { art: "data", title: "Patienten får ilt", readings: [["Åndedrag", "6 små pr. minut"], ["Iltmætning", "98 %"]] },
  // These are generic tablets, not identifiable brands. Pins locate the separate packs.
  "pharm-ketorolac-brands": { art: "@context-medicines", title: "Tjek begge pakker. Udseendet alene afslører ikke indholdet.", pins: [["Runde tabletter", 86, 126], ["Aflange tabletter", 218, 139]] },
  "pharm-ketorolac-check": { art: "@clinical-pharmacy", title: "En samtale om medicin" },
};

export const painAssessment: Record<string, Scene> = {
  "theory-pharm-fentanyl-sequence": { art: "@resp-alveoli", title: "En lille luftvej og alveolerne" },
  "theory-pharm-fentanyl-mixed": { art: "@context-medicines", title: "Flere slags medicin" },
  "theory-pharm-fentanyl-oral": { art: "@resp-lungs", title: "Luftvejene og brystkassen" },
  "theory-pharm-ketorolac-bleed": { art: "@body-511", title: "En skade i et lille blodkar" },
  "theory-pharm-ketorolac-kidney": { art: "@renal-nephron", title: "Nefronet og de små blodkar" },
  "theory-pharm-ketorolac-oral": { art: "@clinical-pharmacy", title: "Samtale om patientens medicin" },
};
