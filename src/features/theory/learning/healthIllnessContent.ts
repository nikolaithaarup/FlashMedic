import type { LearningTopic } from "./types";

const health = "health-who", functionId = "health-icf", pressure = "health-hypertension", teach = "health-clarify";
const checked = "2026-12-15";

export const healthIllness: LearningTopic = {
  id: "com-health-illness", title: "Hvornår føler man sig syg?", level: "Elev", minutes: 5,
  objective: "Skeln mellem sygdom, symptomer og trivsel. Forklar en patient, hvorfor du også spørger til hverdagen.",
  legacyLessonIds: ["patient-dialogue"], prerequisites: ["com-dialogue"],
  steps: [
    {
      id: "health-feeling", title: "»Jeg føler mig jo rask«", sourceIds: [health, pressure],
      body: ["Poul har fået påvist forhøjet blodtryk. Han mærker intet og passer sit arbejde som før. Kan begge dele være rigtige?", "Ja. Sygdom kan være til stede uden mærkbare symptomer. Omvendt kan et menneske føle sig sygt, længe før årsagen er afklaret."],
      illustration: { id: "communication-blood-pressure", caption: "En måling kan finde forhøjet blodtryk, også hos en person der ikke oplever symptomer. Fotoet viser ikke et bestemt blodtryk eller en diagnose." },
    },
    {
      id: "health-context", title: "Hvad betyder det i hverdagen?", sourceIds: [health, functionId],
      body: ["Et bredt sundhedsbegreb omfatter fysisk, psykisk og social trivsel. Spørg til en konkret ændring i det, personen plejer at kunne.", "En patient med knæsmerter fortæller, at hun er holdt op med at gå i kor. Hvad ligger bag?"],
      diagram: { kind: "comparison", title: "Tre sider af samme historie", items: [
        { label: "Fysisk", detail: "Trappen gør ondt" }, { label: "Psykisk", detail: "Hun er bange for at falde" }, { label: "Socialt", detail: "Hun savner de andre i koret" },
      ] },
    },
    {
      id: "health-conversation", title: "Giv spørgsmålet mening", sourceIds: [functionId, teach],
      body: ["»Hvorfor spørger du om mit kor? Det er jo knæet, jeg har ondt i.«", "»Jeg vil gerne forstå, hvad smerterne forhindrer dig i. Kunne du gå op ad trappen i sidste uge? Hvordan gik det i dag?«"],
      diagram: { kind: "sequence", title: "Når situationen tillader en samtale", items: [
        { label: "Lyt", detail: "Hvad er vigtigt for patienten?" },
        { label: "Forklar", detail: "Brug patientens eget eksempel." },
        { label: "Afklar", detail: "»Hvordan forstår du vores plan?«" },
      ] },
    },
    {
      id: "health-check", title: "Når forklaringen rammer skævt", body: [], sourceIds: [pressure, teach],
      check: {
        id: "theory-health-check", kind: "choice", prompt: "Poul siger »Så længe jeg har det godt, kan jeg altså mærke, at mit blodtryk er fint?« Hvad svarer du?",
        options: [{ id: "echo", text: "»Vil du gentage præcis det, jeg lige sagde om blodtrykket, så jeg kan høre, om du husker det?«" }, { id: "explain", text: "»Jeg var uklar. Du kan have højt blodtryk uden at mærke det. Hvordan kan du finde ud af, hvad det ligger på?«" }, { id: "agree", text: "»Ja, når du har det godt og kan passe dit arbejde som før, kan du regne med, at blodtrykket er fint.«" }],
        correct: "explain", explanation: "Ret misforståelsen med en kort forklaring. Giv Poul mulighed for selv at sige, at trykket skal måles.",
        sourceIds: [pressure, teach], concept: "Afklar misforståelser", revisitStepId: "health-feeling",
      },
    },
  ],
  assessment: [
    {
      id: "theory-health-sort", kind: "match", prompt: "Par hver oplysning med det, den beskriver mest direkte.",
      left: [{ id: "diagnosis", text: "Påvist forhøjet blodtryk" }, { id: "symptom", text: "Jeg er svimmel" }, { id: "activity", text: "Jeg skal have hjælp i bad" }],
      right: [{ id: "experience", text: "Symptom" }, { id: "ability", text: "Funktion" }, { id: "condition", text: "Diagnose" }],
      correct: { diagnosis: "condition", symptom: "experience", activity: "ability" }, explanation: "Diagnosen, oplevelsen og behovet for hjælp beskriver forskellige forhold. Årsagen til svimmelheden er stadig åben.",
      revisitStepId: "health-feeling", sourceIds: [pressure, functionId], concept: "Sygdom, symptomer og funktion",
    },
    {
      id: "theory-health-context", kind: "multi", prompt: "Du kender smerternes placering og styrke. Hvilke to spørgsmål belyser især psykisk og social trivsel?",
      options: [{ id: "worry", text: "Hvad bekymrer dig mest?" }, { id: "spread", text: "Trækker smerterne ned i benet?" }, { id: "others", text: "Hvad savner du at gøre sammen med andre?" }],
      correct: ["worry", "others"], explanation: "Bekymring og samvær fortæller noget om trivsel. Udstråling beskriver smerternes udbredelse.",
      revisitStepId: "health-context", sourceIds: [health, functionId], concept: "Det brede sundhedsbegreb",
    },
    {
      id: "theory-health-clarify", kind: "order", prompt: "Patienten har misforstået planen. Hvordan retter du din forklaring?",
      options: [{ id: "verify", text: "Hør, hvordan patienten nu vil beskrive planen" }, { id: "identify", text: "Afklar, hvor I taler forbi hinanden" }, { id: "adapt", text: "Forklar det uklare med andre ord" }],
      correct: ["identify", "adapt", "verify"], explanation: "Find først det uklare. Tilpas forklaringen og lyt igen til patientens egne ord.",
      revisitStepId: "health-conversation", sourceIds: [teach], concept: "Teach-back i praksis",
    },
    {
      id: "theory-health-oral", kind: "oral", prompt: "En patient siger »Jeg har jo bare ondt i knæet«. Forklar med dine egne ord, hvorfor du også spørger til humør og samvær.",
      points: ["Tag udgangspunkt i smerterne og en aktivitet, der betyder noget.", "Forklar, at både bekymring og savn af fællesskab kan påvirke trivslen.", "Spørg, hvordan det passer med patientens oplevelse."],
      explanation: "Brug et eksempel fra patientens hverdag, og giv plads til, at du kan have misforstået det.",
      revisitStepId: "health-conversation", sourceIds: [health, functionId, teach], concept: "Patientens egne ord",
    },
  ],
  sources: [
    { id: health, title: "WHO · Sundhedsbegrebet i WHO’s forfatning", url: "https://www.who.int/about/governance/constitution", scope: "professional", checked },
    { id: functionId, title: "WHO · Funktionsevne og omgivelser, ICF", url: "https://www.who.int/classifications/international-classification-of-functioning-disability-and-health", scope: "professional", checked },
    { id: pressure, title: "WHO · Forhøjet blodtryk og symptomer", url: "https://www.who.int/news-room/fact-sheets/detail/hypertension", scope: "clinical", checked },
    { id: teach, title: "AHRQ · Teach-back i patientsamtalen", url: "https://www.ahrq.gov/health-literacy/professional-training/informed-choice/audio-script.html", scope: "methodology", checked },
  ],
  review: { status: "independent-review-required", notes: ["Sygdomslære 1, mål 2 og 3. Fiktive samtaler. En underviser skal observere formidling og tilpasning i praksis."] },
};
