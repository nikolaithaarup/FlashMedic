import type { GuidedLesson } from "../guidedModules/types";

const handbook = "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/";
const valve = handbook + "hjerte-kar/tilstande-og-sygdomme/klapsygdomme/";
const sources = {
  hygiene: { title: "SSI · Rengøring af flergangsudstyr", url: "https://hygiejne.ssi.dk/-/media/arkiv/subsites/infektionshygiejne/formidling/infektionshygiejnisk-inspirationsboks/infektionshygiejniske-forholdsregler-overordnet/sprgsmlskort---generelle-forholdsregler---quiz.pdf#page=6" },
  abcde: { title: "Resuscitation Council UK · ABCDE", url: "https://www.resus.org.uk/library/abcde-approach" },
  technique: { title: "Open RN · Undersøgelse af lungerne", url: "https://www.ncbi.nlm.nih.gov/sites/books/NBK596716/" },
  lung: { title: "Sarkar m.fl. · Lungelyde og deres timing", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4518345/" },
  terminology: { title: "European Respiratory Society · Betegnelser for lungelyde", url: "https://publications.ersnet.org/content/erj/47/3/724" },
  breathing: { title: "Lægehåndbogen · Åndedrætsbesvær", url: handbook + "generelt/symptomer-og-tegn/vejrtraekningsproblemer-og-aandedraetsbesvaer/" },
  asthma: { title: "Lægehåndbogen · Akut astma hos unge og voksne", url: handbook + "lunger/tilstande-og-sygdomme/obstruktive-lungesygdomme/astma-akut-hos-unge-og-voksne/" },
  stridor: { title: "MSD Manual · Stridor", url: "https://www.msdmanuals.com/professional/pulmonary-disorders/symptoms-of-pulmonary-disorders/stridor" },
  areas: { title: "Open RN · Hjertets lytteområder", url: "https://www.ncbi.nlm.nih.gov/sites/books/NBK596723/" },
  heart: { title: "MSD Manual · Hjertelyde og mislyde", url: "https://www.msdmanuals.com/professional/cardiovascular-disorders/approach-to-the-cardiac-patient/cardiac-auscultation" },
  valves: { title: "Patienthåndbogen · Mislyd ved hjertet hos voksne", url: "https://www.sundhed.dk/borger/patienthaandbogen/hjerte-og-blodkar/symptomer/mislyd-hos-voksne/" },
  aorticStenosis: { title: "Lægehåndbogen · Aortastenose", url: valve + "aortastenose/" },
  mitralRegurgitation: { title: "Lægehåndbogen · Mitralinsufficiens", url: valve + "mitralinsufficiens/" },
  aorticRegurgitation: { title: "Lægehåndbogen · Aortainsufficiens", url: valve + "aortainsufficiens/" },
};

// Only surface audio from the reviewed catalogue. A missing subtype is never
// inferred from a broad label, position, or a patient's diagnosis.
export const lessonSounds: Record<string, string[]> = {
  "aus-normal": ["normal"],
  "aus-wheeze": ["wheeze"],
  "aus-rhonchi": ["rhonchi"],
  "aus-stridor": ["stridor"],
  "aus-crackles": ["crackles"],
  "aus-fine": ["fine"],
  "aus-coarse": ["coarse"],
  "aus-rub": ["rub"],
  "aus-tones": ["s1s2"],
  "aus-extra": ["s3", "s4"],
  "aus-murmur": ["systolic", "diastolic"],
  "aus-combined": ["mixed"],
};

export const lessonMaps: Record<string, "front" | "back" | "heart"> = {
  "aus-front": "front",
  "aus-back": "back",
  "aus-areas": "heart",
};

export const lessonFigureIds = new Set([
  "aus-contact", "aus-normal", "aus-wheeze", "aus-stridor", "aus-crackles", "aus-fine", "aus-coarse",
  "aus-tones", "aus-extra", "aus-stenosis", "aus-mitral", "aus-aortic", "aus-patient",
]);

const lungPractice = (...related: string[]): GuidedLesson["practice"] =>
  ({ mode: "auscultation", label: "Træn lungelyde", organ: "lung", related });
const heartPractice = (...related: string[]): GuidedLesson["practice"] =>
  ({ mode: "auscultation", label: "Træn hjertelyde", organ: "heart", related });

export const auscultationLessons: GuidedLesson[] = [
  {
    id: "aus-technique", title: "Sådan lytter du på lungerne",
    objective: "Find de samme lyttefelter på begge sider af brystkassen og begræns støj fra tøj og bevægelse.",
    sources: [sources.technique, sources.lung, sources.abcde, sources.hygiene], practice: lungPractice(),
    steps: [
      {
        id: "aus-contact", title: "Læg membranen direkte på huden",
        body: [
          "Forklar undersøgelsen, og lad patienten sidde op, hvis tilstanden tillader det. Blot kun det område, du skal lytte på.",
          "Hold membranen i ro mellem ribbenene og slangen fri af tøjet. Rengør stetoskopet mellem patienter, og følg de lokale hygiejneinstrukser.",
        ],
      },
      {
        id: "aus-front", title: "Sammenlign i samme højde",
        body: [
          "Begynd fortil lige under kravebenene. Lyt til en hel ind- og udånding på hver side, før du går et niveau ned. Husk også siderne under armhulerne.",
          "Bed om lidt dybere vejrtrækninger gennem munden, hvis patienten kan klare det. Giv plads til pauser ved ubehag.",
        ],
      },
      {
        id: "aus-back", title: "Husk lungebaserne",
        body: [
          "Lyt mellem og neden for skulderbladene. Undgå selve knoglen, som dæmper lyden. Sammenlign igen fra side til side, helt ned til lungebaserne.",
          "Kan patienten ikke flyttes forsvarligt, så lyt dér, hvor du kan komme til. Fortæl ved overleveringen, hvilke områder du fik undersøgt.",
        ],
      },
      {
        id: "aus-contact-check", title: "Når det skratter",
        body: ["En upåvirket patient trækker vejret roligt. Du hører en kort skrattelyd, hver gang du flytter stetoskopet."],
        check: {
          id: "aus-noise", kind: "multi", prompt: "Hvordan undersøger du, om lyden skyldes din teknik?",
          options: [
            { id: "skin", text: "Tjek kontakten mellem membran og hud." },
            { id: "bone", text: "Lyt direkte på skulderbladet." },
            { id: "still", text: "Hold slangen fri og lyt igen uden at flytte hånden." },
          ],
          correct: ["skin", "still"],
          explanation: "Friktion kan lyde som knitren. Lyt samme sted igen med rolig hånd. Skulderbladet dæmper også de lyde, du gerne vil høre.",
        },
      },
    ],
  },
  {
    id: "aus-airways", title: "Normal respiration, pibelyde og stridor",
    objective: "Skeln mellem normal respirationslyd, høj pibelyd, dybe rhonchi og stridor. Genkend tegn på en truet luftvej.",
    sources: [sources.lung, sources.terminology, sources.breathing, sources.stridor, sources.abcde], practice: lungPractice("normal", "wheeze", "rhonchi", "stridor"),
    steps: [
      {
        id: "aus-normal", title: "Følg brystkassens bevægelse",
        body: [
          "Lyt, mens brystkassen hæver sig under inspiration og falder under eksspiration. Perifert over lungerne er den normale respirationslyd blød og susende. Den kaldes også vesikulær.",
          "Du hører typisk mest af indåndingen og kun starten af udåndingen. Tæt på luftrøret er lyden kraftigere og mere rørformet.",
        ],
      },
      {
        id: "aus-wheeze", title: "En høj, vedvarende pibelyd",
        body: [
          "Prøv at følge en enkelt tone gennem udåndingen. Den kan lyde som en fløjte. Den kaldes også wheeze eller sibilerende rhonchi.",
          "Pibelyde kan opstå, når luftvejene er forsnævrede, fx ved astma eller KOL. De høres ofte tydeligst under udåndingen, men kan også høres ved indånding.",
        ],
      },
      {
        id: "aus-rhonchi", title: "Dybe, snorkende rhonchi",
        body: [
          "Lyt efter en dyb, brummende eller snorkende lyd, der varer ved gennem en del af åndedrættet. På dansk kaldes den også sonore rhonchi.",
          "Sekret i større luftveje kan spille en rolle. Beskriv gerne lydens karakter, da ordet rhonchi også bruges om lysere pibelyde.",
        ],
      },
      {
        id: "aus-stridor", title: "En skarp lyd fra halsen",
        body: [
          "Stridor er en kraftig, ofte skærende lyd, som typisk er tydeligst ved halsen under indånding. Den kan også høres i begge faser.",
          "Nyopstået stridor kan betyde, at de øvre luftveje er truede. Vurdér straks A, tilkald relevant hjælp, og følg lokale instrukser. Resten af undersøgelsen må vente.",
        ],
      },
      {
        id: "aus-airway-check", title: "Hvor hører du lyden?",
        body: ["En patient er pludselig blevet hæs og forpustet. Du hører en skarp lyd ved indånding, kraftigst over halsen."],
        check: {
          id: "aus-airway-priority", kind: "choice", prompt: "Hvad skal du prioritere?",
          options: [
            { id: "lungs", text: "Sammenlign alle lungefelter for at afklare bronkospasme." },
            { id: "airway", text: "Vurdér straks luftvejen, og tilkald hjælp." },
            { id: "saturation", text: "Afvent en stabil måling af SpO₂." },
          ],
          correct: "airway",
          explanation: "Hæshed og inspiratorisk lyd ved halsen giver mistanke om stridor. En komplet lungestetoskopi eller måling af SpO₂ må aldrig forsinke håndtering af en truet luftvej.",
        },
      },
    ],
  },
  {
    id: "aus-chest", title: "Knitren, gnidning og svækkede lyde",
    objective: "Beskriv korte bilyde og sideforskel. Vurdér, hvornår svagere respirationslyde kan være et faresignal.",
    sources: [sources.terminology, sources.lung, sources.technique, sources.breathing, sources.asthma, sources.abcde], practice: lungPractice("normal", "fine", "coarse", "crackles", "rub"),
    steps: [
      {
        id: "aus-crackles", title: "Små, adskilte knæk",
        body: [
          "Krepitationer kaldes også knitrelyde eller crackles. Lyt efter en række korte knæk med små ophold imellem. De kommer ofte under indåndingen.",
          "Læg mærke til, hvor de høres, og om de gentager sig samme sted i næste åndedrag.",
        ],
      },
      {
        id: "aus-fine", title: "Fine krepitationer",
        body: [
          "De enkelte knæk er meget korte og lyse, lidt som velcro, der langsomt trækkes fra hinanden. De kan være tydeligst sent i indåndingen.",
          "Fine krepitationer ved begge lungebaser kan fx høres ved lungestase eller fibrose. Spørg, hvor hurtigt åndenøden er kommet.",
        ],
      },
      {
        id: "aus-coarse", title: "Grove krepitationer",
        body: [
          "Grove krepitationer er dybere, lidt længere og kan lyde boblende. De er stadig adskilte. Sonore rhonchi lyder mere som en vedvarende brummen.",
          "Sekret kan bidrage. Er du i tvivl om typen, så beskriv tidspunkt og udbredelse, fx »knitrelyde under indånding nederst på højre side«.",
        ],
      },
      {
        id: "aus-rub", title: "Når lungehinderne gnider",
        body: [
          "En pleural gnidningslyd kan lyde som to stykker læder, der skraber mod hinanden. Den er ofte lokal og kan følge både ind- og udånding.",
          "Spørg, om dyb indånding gør ondt. Lyden kan skyldes irritation af lungehinderne. Tjek også, om slangen eller tøjet gnider mod huden.",
        ],
      },
      {
        id: "aus-quiet", title: "Svækket eller ophævet respirationslyd",
        body: [
          "Sammenlign med samme sted på modsatte side. Ved tydelig forskel skal du straks vurdere vejrtrækning, brystbevægelser og kredsløb. Ensidig svækkelse kan fx ses ved pneumothorax eller pleuravæske.",
          "Ved svær obstruktion kan luftskiftet blive så ringe, at pibelydene forsvinder på begge sider. Det kaldes tyst thorax.",
        ],
      },
      {
        id: "aus-quiet-check", title: "Pibelydene forsvinder",
        body: ["En patient med astma bliver sløv, taler kun i enkelte ord og trækker vejret mere overfladisk. Nu er der næsten stille over begge lunger."],
        check: {
          id: "aus-deterioration", kind: "choice", prompt: "Hvordan vurderer du ændringen?",
          options: [
            { id: "relief", text: "De aftagende pibelyde taler for bedring." },
            { id: "volume", text: "Sværhedsgraden kan først vurderes, når SpO₂ falder." },
            { id: "failure", text: "Mistænk truende respirationssvigt. Revurdér straks ABCDE." },
          ],
          correct: "failure",
          explanation: "Sløvhed og svagere respiration er faresignaler. Der kan være for lidt luftstrøm til at frembringe pibelyde. Tilkald hjælp, og håndtér livstruende fund straks efter lokal instruks.",
        },
      },
    ],
  },
  {
    id: "aus-cycle", title: "Hjertets lytteområder og toner",
    objective: "Find de fire klassiske lytteområder. Brug S1 og S2 til at placere systole, diastole og ekstra hjertelyde.",
    sources: [sources.areas, sources.valves, sources.heart], practice: heartPractice("s1s2", "s3", "s4"),
    steps: [
      {
        id: "aus-areas", title: "Find de fire lytteområder",
        body: [
          "Lyt ved brystbenet i 2. interkostalrum mellem andet og tredje ribben. Aortaområdet ligger på patientens højre side og pulmonalområdet på venstre.",
          "Følg venstre brystbenskant ned til 4.–5. interkostalrum for trikuspidalområdet. Mitralområdet ligger ved apex, typisk i 5. interkostalrum under midten af venstre kraveben.",
        ],
      },
      {
        id: "aus-apex", title: "Fra basis til apex",
        body: [
          "Områderne viser, hvor lyden fra en klap ofte høres tydeligst. Selve klappen kan ligge et andet sted. Begynd med membranen, og følg flere slag i hvert område.",
          "Hvis patienten tåler venstre sideleje, kan dybe toner fra venstre hjertekammer træde tydeligere frem ved apex. Brug let tryk med klokken på et traditionelt stetoskop.",
        ],
      },
      {
        id: "aus-tones", title: "Find S1 og S2",
        body: [
          "Første hjertelyd, S1, opstår i forbindelse med lukning af mitral- og trikuspidalklappen. Anden hjertelyd, S2, hænger sammen med lukning af aorta- og pulmonalklappen.",
          "Systolen går fra S1 til S2. Diastolen går fra S2 til næste S1. Ved høj puls bliver diastolen kortere, så det kan være svært at skelne faserne.",
        ],
      },
      {
        id: "aus-cycle-check", title: "Ét hjerteslag ad gangen", body: [],
        check: {
          id: "aus-sequence", kind: "order", prompt: "Begynd med første hjertelyd. Hvilken rækkefølge følger tonerne og intervallerne?",
          options: [
            { id: "diastole", text: "Diastolen frem til næste slag" },
            { id: "s2", text: "S2" },
            { id: "s1", text: "S1" },
            { id: "systole", text: "Systolen mellem tonerne" },
          ],
          correct: ["s1", "systole", "s2", "diastole"],
          explanation: "S1 markerer starten på systolen. Ved S2 begynder diastolen, hvor hjertekamrene først slapper af og derefter fyldes.",
        },
      },
      {
        id: "aus-extra", title: "En ekstra tone i diastolen",
        body: [
          "S3 høres kort efter S2, mens hjertekammeret fyldes hurtigt. Den kan være normal hos unge. Hos en ældre patient med åndenød kan den styrke mistanken om hjertesvigt.",
          "S4 kan høres lige før næste S1, når forkammeret presser blod ind i et stift hjertekammer. En spaltet S2 kan også lyde som to toner, især under indånding.",
        ],
      },
    ],
  },
  {
    id: "aus-valves", title: "Systoliske og diastoliske mislyde",
    objective: "Beskriv mislydens timing, form og udbredelse. Genkend tre klassiske mønstre uden at slutte fra lyd til sikker klapdiagnose.",
    sources: [sources.heart, sources.aorticStenosis, sources.mitralRegurgitation, sources.aorticRegurgitation], practice: heartPractice("s1s2", "systolic", "diastolic"),
    steps: [
      {
        id: "aus-murmur", title: "Hvornår begynder mislyden?",
        body: [
          "Turbulent blodstrøm kan give en længere susende eller ru mislyd. Find først de korte toner S1 og S2, og lyt så efter det, der ligger imellem dem.",
          "Mellem S1 og S2 er mislyden systolisk. Mellem S2 og næste S1 er den diastolisk. Nogle mislyde strækker sig over begge faser.",
        ],
      },
      {
        id: "aus-stenosis", title: "En mislyd, der tiltager og aftager",
        body: [
          "Ved aortastenose kan du høre en ru systolisk mislyd, der først tager til og så aftager. Lyt øverst ved brystbenet, især til højre. Lyden kan forplante sig til halskarrene.",
          "Spørg til åndenød, brystsmerter og besvimelse ved anstrengelse. Lydstyrken siger ikke sikkert, hvor snæver klappen er.",
        ],
      },
      {
        id: "aus-mitral", title: "Hele vejen fra S1 til S2",
        body: [
          "Ved mitralinsufficiens løber blod tilbage til venstre forkammer under systolen. Den klassiske mislyd er blæsende og fylder hele systolen. Det kaldes en holosystolisk mislyd.",
          "Lyt ved apex. Mislyden kan forplante sig ud mod venstre armhule.",
        ],
      },
      {
        id: "aus-aortic", title: "En aftagende lyd efter S2",
        body: [
          "Ved aortainsufficiens løber blod tilbage fra aorta til venstre hjertekammer i diastolen. En lys, blæsende mislyd kan begynde lige efter S2 og gradvist aftage.",
          "Lyt langs venstre brystbenskant. Hvis patienten kan sidde let foroverbøjet, kan lyden træde tydeligere frem.",
        ],
      },
      {
        id: "aus-valve-check", title: "Placér mislyden i hjerteslaget", body: [],
        check: {
          id: "aus-timing", kind: "classify", prompt: "I hvilken fase hører du hver af de tre mislyde?",
          items: [
            { id: "ejection", text: "Tiltager og aftager mellem S1 og S2" },
            { id: "early", text: "Begynder efter S2 og toner ud før næste S1" },
            { id: "whole", text: "Fylder hele intervallet fra S1 til S2" },
          ],
          categories: [{ id: "sys", text: "Systole" }, { id: "dia", text: "Diastole" }],
          correct: { ejection: "sys", early: "dia", whole: "sys" },
          explanation: "Både en uddrivningsmislyd og en holosystolisk mislyd ligger mellem S1 og S2. Lyden efter S2 i dette eksempel er diastolisk. En klapfejl afklares med ekkokardiografi.",
        },
      },
    ],
  },
  {
    id: "aus-assessment", title: "Fra fund til overlevering",
    objective: "Sæt lyden i sammenhæng med sygehistorie og vitalparametre. Giv en kort overlevering, der adskiller fund fra mistanke.",
    sources: [sources.abcde, sources.breathing, sources.asthma, sources.aorticStenosis],
    practice: { mode: "auscultation", label: "Træn blandede lyde", organ: "mixed", related: [] },
    steps: [
      {
        id: "aus-combined", title: "Flere lyde på samme tid",
        body: [
          "Du kan godt høre både pibelyde og krepitationer. Følg først den vedvarende tone. Lyt igen efter de korte knæk. Beskriv begge fund, også når årsagen er uklar.",
          "Spørg til debut, hoste, feber, brystsmerter og kendt hjerte- eller lungesygdom. Er åndenøden værre i liggende stilling?",
        ],
      },
      {
        id: "aus-patient", title: "Hvad har ændret sig?", example: true,
        body: [
          "En 74-årig har tiltagende åndenød og sover nu siddende. Du hører krepitationer basalt på begge sider. Efter nogle minutter taler patienten kun i korte sætninger.",
          "Lungestase er en mulighed. Revurdér straks ABCDE, tilkald hjælp, og håndtér livstruende problemer undervejs. Hold målingerne op mod patientens respirationsarbejde.",
        ],
      },
      {
        id: "aus-oxygen", title: "En pæn saturation", body: ["Patienten får nu ilt. SpO₂ er 97 %, men patienten bliver døsig og trækker vejret overfladisk."],
        check: {
          id: "aus-ventilation", kind: "choice", prompt: "Hvad kan du slutte af målingen?",
          options: [
            { id: "gas", text: "Patienten udskiller tilstrækkeligt CO₂." },
            { id: "limited", text: "Ventilationen kan stadig være utilstrækkelig." },
            { id: "improved", text: "Årsagen til åndenøden er ved at forsvinde." },
          ],
          correct: "limited",
          explanation: "SpO₂ siger noget om iltmætningen. Den viser hverken CO₂-niveauet eller årsagen til åndenøden. Døsighed og overfladisk respiration kræver straks en ny vurdering af A og B.",
        },
      },
      {
        id: "aus-report", title: "Fortæl, hvad du hørte", example: true,
        body: [
          "»74 år, tiltagende åndenød, værst i liggende stilling. Krepitationer basalt på begge sider. SpO₂ er steget til 97 % med ilt, men patienten bliver døsig og trækker vejret overfladisk. Jeg er bekymret for respirationssvigt.«",
          "Supplér med aktuelle vitalparametre, ilttilførsel, øvrige tiltag og effekt. Sig til, hvis støj eller patientens tilstand gjorde et fund usikkert.",
        ],
      },
    ],
  },
];
