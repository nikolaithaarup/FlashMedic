import type { GuidedLesson } from "../guidedModules/types";

const handbook = "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/";
const valve = handbook + "hjerte-kar/tilstande-og-sygdomme/klapsygdomme/";
const sources = {
  hygiene: { title: "SSI · Rengøring af flergangsudstyr", url: "https://hygiejne.ssi.dk/-/media/arkiv/subsites/infektionshygiejne/formidling/infektionshygiejnisk-inspirationsboks/infektionshygiejniske-forholdsregler-overordnet/sprgsmlskort---generelle-forholdsregler---quiz.pdf#page=6" },
  abcde: { title: "Resuscitation Council UK · ABCDE", url: "https://www.resus.org.uk/library/abcde-approach" },
  technique: { title: "Open RN · Undersøgelse af lungerne", url: "https://www.ncbi.nlm.nih.gov/sites/books/NBK596716/" },
  lung: { title: "MSD Manual · Lungelyde og undersøgelse af thorax", url: "https://www.msdmanuals.com/professional/pulmonary-disorders/approach-to-the-pulmonary-patient/evaluation-of-the-patient-with-pulmonary-issues" },
  terminology: { title: "European Respiratory Society · Betegnelser for lungelyde", url: "https://publications.ersnet.org/content/erj/47/3/724" },
  agreement: { title: "Melbye m.fl. · Hvor sikkert skelner vi mellem lungelyde?", url: "https://pubmed.ncbi.nlm.nih.gov/27158515/" },
  breathing: { title: "Lægehåndbogen · Åndedrætsbesvær", url: handbook + "generelt/symptomer-og-tegn/vejrtraekningsproblemer-og-aandedraetsbesvaer/" },
  asthma: { title: "Lægehåndbogen · Akut astma hos unge og voksne", url: handbook + "lunger/tilstande-og-sygdomme/obstruktive-lungesygdomme/astma-akut-hos-unge-og-voksne/" },
  stridor: { title: "MSD Manual · Stridor", url: "https://www.msdmanuals.com/professional/pulmonary-disorders/symptoms-of-pulmonary-disorders/stridor" },
  areas: { title: "Open RN · Hjertets lytteområder", url: "https://www.ncbi.nlm.nih.gov/sites/books/NBK596723/" },
  heart: { title: "MSD Manual · Hjertelyde og mislyde", url: "https://www.msdmanuals.com/professional/cardiovascular-disorders/approach-to-the-cardiac-patient/cardiac-auscultation" },
  rhythm: { title: "NICE · Uregelmæssig puls og EKG ved mistanke om atrieflimren", url: "https://www.nice.org.uk/guidance/ng196/chapter/Recommendations" },
  valves: { title: "Patienthåndbogen · Mislyd ved hjertet hos voksne", url: "https://www.sundhed.dk/borger/patienthaandbogen/hjerte-og-blodkar/symptomer/mislyd-hos-voksne/" },
  aorticStenosis: { title: "Lægehåndbogen · Aortastenose", url: valve + "aortastenose/" },
  mitralRegurgitation: { title: "Lægehåndbogen · Mitralinsufficiens", url: valve + "mitralinsufficiens/" },
  aorticRegurgitation: { title: "Lægehåndbogen · Aortainsufficiens", url: valve + "aortainsufficiens/" },
  heartFailure: { title: "Lægehåndbogen · Hjertesvigt", url: handbook + "hjerte-kar/tilstande-og-sygdomme/hjertesvigt/hjertesvigt/" },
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
          "Hold membranen i ro mellem ribbenene og slangen fri af tøjet. Hold pause ved ubehag. Rengør stetoskopet mellem patienter og ved synlig forurening. Følg lokale instrukser om desinfektion.",
        ],
      },
      {
        id: "aus-front", title: "Sammenlign i samme højde",
        body: ["Begynd under kravebenene. Lyt til et helt åndedrag på hver side, før du går nedad. Husk at lytte under armene. Bed patienten trække vejret lidt dybere gennem munden, hvis det er muligt."],
      },
      {
        id: "aus-back", title: "Husk lungebaserne",
        body: ["Lyt mellem og under skulderbladene. Undgå at placere stetoskopet på knoglerne. Sammenlign siderne helt ned til lungebaserne. Flyt kun patienten, hvis det er forsvarligt."],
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
    sources: [sources.lung, sources.terminology, sources.breathing, sources.stridor, sources.abcde], practice: lungPractice("normal", "wheeze", "rhonchi"),
    steps: [
      {
        id: "aus-normal", title: "Følg brystkassens bevægelse",
        body: [
          "Lyt, mens brystkassen hæver sig under inspiration og falder under eksspiration. Perifert over lungerne er den normale respirationslyd blød og susende. Den kaldes også vesikulær.",
          "Du hører typisk det meste af indåndingen og kun starten af udåndingen. Over luftrøret er lyden kraftigere og mere ru.",
        ],
      },
      {
        id: "aus-wheeze", title: "En høj, vedvarende pibelyd",
        body: [
          "Prøv at følge en enkelt tone gennem en del af åndedrættet. Den kan lyde som en fløjte. På engelsk kaldes lyden wheeze.",
          "Pibelyde kan opstå, når luftvejene er forsnævrede, fx ved astma eller KOL. De høres ofte tydeligst under udåndingen, men kan også høres ved indånding.",
        ],
      },
      {
        id: "aus-rhonchi", title: "Dybe, snorkende rhonchi",
        body: [
          "Lyt efter en dyb, brummende eller snorkende lyd, der varer ved gennem en del af åndedrættet. Læg mærke til, om lyden ændrer sig efter hoste.",
          "Sekret i de større luftveje kan spille en rolle. Beskriv altid lydens karakter, da ordet rhonchi også bruges om lysere pibelyde.",
        ],
      },
      {
        id: "aus-stridor", title: "En skarp lyd fra halsen",
        body: [
          "Stridor er en skarp, ofte ru lyd, som typisk høres tydeligst over halsen under indånding. Den kan også høres under udåndingen.",
          "Nyopstået stridor kan være tegn på en truet luftvej. Vurdér straks A, tilkald hjælp, og følg lokale instrukser. Den fulde lungestetoskopi kan vente.",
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
    sources: [sources.terminology, sources.agreement, sources.lung, sources.technique, sources.breathing, sources.asthma, sources.abcde], practice: lungPractice("normal", "fine", "coarse", "crackles"),
    steps: [
      {
        id: "aus-crackles", title: "Små, adskilte knæk",
        body: [
          "Krepitationer kaldes også knitrelyde eller crackles. Lyt efter en række korte knæk med små ophold imellem. De kommer ofte under indåndingen.",
          "Læg mærke til, hvor og hvornår du hører dem. Det kan være svært at skelne fine fra grove krepitationer. I lydtræningen er svaret i begge tilfælde krepitation.",
        ],
      },
      {
        id: "aus-fine", title: "Fine krepitationer",
        body: [
          "De enkelte knæk er meget korte og lyse, lidt som en velcrolukning, der åbnes langsomt. De kan være tydeligst sent i indåndingen.",
          "Fine krepitationer ved begge lungebaser kan fx høres ved lungestase eller fibrose. Spørg, hvor hurtigt åndenøden er kommet.",
        ],
      },
      {
        id: "aus-coarse", title: "Grove krepitationer",
        body: [
          "Grove krepitationer er dybere og lidt længere end fine krepitationer. De kan lyde boblende. Du kan stadig skelne de enkelte knæk. Dybe rhonchi lyder mere som en vedvarende brummen.",
          "Sekret kan bidrage. Er du i tvivl om typen, så beskriv, hvad du hører, fx »knitrelyde under indånding nederst på højre side«.",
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
          "Sammenlign siderne i samme højde. Ved tydelig forskel skal du straks vurdere vejrtrækning, brystkassens bevægelser og kredsløb. Ensidig svækkelse kan fx ses ved pneumothorax eller pleuravæske.",
          "Ved svær obstruktion kan luftskiftet blive så ringe, at det er næsten stille over begge lunger. Det kaldes tyst thorax og er et faresignal.",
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
    sources: [sources.areas, sources.valves, sources.heart, sources.rhythm], practice: heartPractice("s1s2", "s3", "s4"),
    steps: [
      {
        id: "aus-areas", title: "Find de fire lytteområder",
        body: ["I 2. interkostalrum ved brystbenet finder du aortaområdet (A) på patientens højre side og pulmonalområdet (P) til venstre. Find trikuspidalområdet (T) længere nede ved venstre brystbenskant og mitralområdet (M) ved apex."],
      },
      {
        id: "aus-apex", title: "Fra basis til apex",
        body: [
          "Lytteområderne viser, hvor klaplydene ofte høres bedst. Selve klappen kan ligge et andet sted. Det 2. interkostalrum er mellemrummet mellem 2. og 3. ribben.",
          "Lyt ved venstre brystbenskant i 4.–5. interkostalrum (T) og i 5. interkostalrum under midten af venstre kraveben (M). Begynd med membranen, og følg flere slag hvert sted.",
          "Hvis patienten tåler venstre sideleje, kan dybe toner fra venstre hjertekammer træde tydeligere frem ved apex. Brug let tryk med klokken på et traditionelt stetoskop.",
        ],
      },
      {
        id: "aus-tones", title: "Find S1 og S2",
        body: [
          "Første hjertetone (S1) høres, når mitral- og trikuspidalklappen lukker. Anden hjertetone (S2) høres, når aorta- og pulmonalklappen lukker.",
          "Systolen går fra S1 til S2. Diastolen går fra S2 til næste S1 og bliver kortere ved høj puls.",
          "Lyt fra én S1 til den næste. Ved regelmæssig rytme er intervallerne omtrent lige lange. Hvis de varierer, så mærk pulsen, og vurdér rytmen med EKG. Lyden alene kan ikke afgøre årsagen.",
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
          "S4 kan høres lige før næste S1, når forkammeret presser blod ind i et stift hjertekammer.",
          "Hører du to helt tætte lyde ved S2, kan det være en spaltet anden hjertetone. Det er almindeligt under indånding. Sammenlign med S3 under Lydeksempler.",
        ],
      },
    ],
  },
  {
    id: "aus-valves", title: "Systoliske og diastoliske mislyde",
    objective: "Placér mislyden i hjertecyklussen, og beskriv, hvordan den ændrer sig. Genkend tre klassiske mønstre, og kend grænserne for, hvad lyden kan fortælle.",
    sources: [sources.heart, sources.aorticStenosis, sources.mitralRegurgitation, sources.aorticRegurgitation], practice: heartPractice("s1s2", "systolic", "diastolic"),
    steps: [
      {
        id: "aus-murmur", title: "Hvornår begynder mislyden?",
        body: [
          "Turbulent blodstrøm kan give en susende eller ru mislyd. Find de korte toner S1 og S2. Lyt efter, om suset gentager sig på samme tidspunkt i hvert slag.",
          "Mellem S1 og S2 er mislyden systolisk. Efter S2 og før næste S1 er den diastolisk. I det diastoliske eksempel høres et svagt sus, der aftager lige efter S2.",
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
          "Lyt nederst langs venstre brystbenskant. Hvis patienten kan sidde let foroverbøjet, kan lyden træde tydeligere frem.",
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
    sources: [sources.abcde, sources.breathing, sources.heartFailure],
    practice: { mode: "auscultation", label: "Træn blandede lyde", organ: "mixed", related: [] },
    steps: [
      {
        id: "aus-combined", title: "Flere lyde på samme tid",
        body: [
          "Du kan høre både pibelyde og krepitationer hos samme patient. De kan komme i forskellige åndedrag. Følg først tonen, og lyt så efter de korte knæk. Beskriv begge fund.",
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
