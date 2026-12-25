// Fictional adult simulations. The clinical observations belong to the case,
// independently of the respiratory or pulse rate in the teaching clips.
export type Scenario = {
  id: "wheeze" | "bases" | "murmur";
  title: string;
  history: string;
  vitals: string;
  prompt: string;
  choices: { text: string; why: string }[];
  correct: number;
  debrief: string;
};

export const scenarios: Scenario[] = [
  {
    id: "wheeze", title: "Åndenød efter oprydning",
    history: "En 36-årig med astma har ryddet op på et støvet loft. Nu er det svært at få vejret. Patienten sidder foroverbøjet og taler i korte sætninger.",
    vitals: "RF 30/min · SpO₂ 91 % på luft · Puls 116/min · BT 146/86 mmHg",
    prompt: "Sammenlign højre og venstre side. Hvilket fund og hvilken vurdering passer bedst?",
    choices: [
      { text: "Korte knæk ved begge baser. Overvej lungestase.",
        why: "Krepitationer er korte og adskilte. Her kan du følge en sammenhængende tone på begge sider." },
      { text: "Pibelyde på begge sider. Mistænk luftvejsobstruktion.",
        why: "De vedvarende, lyse toner og patientens vejrtrækningsbesvær passer med forsnævrede luftveje. Astma er en mulig årsag." },
      { text: "Svækket lyd på én side. Overvej pneumothorax.",
        why: "Der er tydelige musikalske bilyde på begge sider. Du hører ingen markant ensidig svækkelse i eksemplet." },
    ],
    correct: 1,
    debrief: "Vurdér straks A og B som led i ABCDE. Taledyspnø og lav SpO₂ er faresignaler. Tilkald relevant hjælp, og følg lokal instruks. Ved revurdering kan mindre piben sammen med udtrætning betyde ringere luftskifte.",
  },
  {
    id: "bases", title: "Vågnet med åndenød",
    history: "En 78-årig er vågnet med åndenød og får det lidt bedre i siddende stilling. Anklerne er hævede. Patienten har hostet siden i går.",
    vitals: "RF 28/min · SpO₂ 89 % på luft · Puls 106/min · BT 178/104 mmHg",
    prompt: "Lyt højt og lavt på begge sider, også ude i siderne. Hvad vil du give videre?",
    choices: [
      { text: "Grove krepitationer basalt på begge sider. Lungestase er en mulighed.",
        why: "Du hører adskilte, boblende knæk nederst på begge sider. Åndenød i liggende stilling og hævede ankler støtter mistanken om stase. Sekret eller infektion kan også give krepitationer." },
      { text: "Udbredte pibelyde. Overvej bronkospasme.",
        why: "Ved pibelyde kan du følge en tone gennem en del af åndedrættet. Her er der pauser mellem de korte knæk, især basalt." },
      { text: "Svækket lyd nederst til højre. Overvej pleuravæske.",
        why: "De basale fund høres på begge sider. Der er tilkomne lyde frem for en tydelig ensidig svækkelse." },
    ],
    correct: 0,
    debrief: "Følg ABCDE. Prioritér iltning, respirationsarbejde og kredsløb. Tilkald relevant hjælp, og håndtér livstruende fund straks efter lokal instruks. Revurdér bevidsthed, RF, SpO₂ og blodtryk efter tiltag.",
  },
  {
    id: "murmur", title: "Besvimelse på trappen",
    history: "En 72-årig besvimede kort på vej op ad en trappe. Patienten er nu vågen og fortæller om tiltagende åndenød ved anstrengelse de seneste måneder.",
    vitals: "RF 20/min · SpO₂ 96 % på luft · Regelmæssig puls 88/min · BT 106/70 mmHg",
    prompt: "Sammenlign de fire lytteområder. Hvor og hvornår er mislyden tydeligst, og hvad kan den betyde?",
    choices: [
      { text: "Efter S2 langs venstre brystbenskant. Overvej aortainsufficiens.",
        why: "Aortainsufficiens kan give en aftagende lyd tidligt i diastolen. Her ligger mislyden mellem S1 og S2." },
      { text: "I hele systolen ved apex. Overvej mitralinsufficiens.",
        why: "En holosystolisk lyd med maksimum ved apex ville passe. Her er lyden kraftigst øverst til højre ved brystbenet." },
      { text: "I systolen øverst ved højre brystbenskant. Overvej aortastenose.",
        why: "Du hører mislyden mellem S1 og S2 i aortaområdet. Besvimelse og åndenød ved anstrengelse styrker mistanken. Klapforholdene afklares med ekkokardiografi." },
    ],
    correct: 2,
    debrief: "Besvimelse ved anstrengelse giver mistanke om en alvorlig kardiel årsag. Vurdér ABCDE, følg kredsløbet, og optag EKG efter lokal instruks. Overvej også rytmeforstyrrelse, selv om pulsen nu er regelmæssig.",
  },
];
