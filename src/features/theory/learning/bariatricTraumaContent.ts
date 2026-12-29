import type { LearningTopic, Source } from "./types";

const checked = "2026-12-15";
const S = {
  trauma: { id: "ba-trauma", title: "Lægehåndbogen · Abdominaltraume, vurdering på skadestedet", url: "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/kirurgi/symptomer-og-tegn/traumatologi/abdominaltraume/", scope: "clinical", checked },
  assessment: { id: "ba-assessment", title: "Resuscitation Council UK · ABCDE, kredsløb og eksponering", url: "https://www.resus.org.uk/library/abcde-approach", scope: "clinical", checked },
  body: { id: "ba-body", title: "Emergencies in obese patients · Afsnittet om traumer", url: "https://link.springer.com/article/10.1186/s44158-021-00019-2", scope: "clinical", checked },
  consent: { id: "ba-consent", title: "Styrelsen for Patientsikkerhed · Informeret samtykke", url: "https://stps.dk/sundhedsfaglig/ansvar-og-retningslinjer/patienters-retsstilling/informeret-samtykke", scope: "national", checked },
  cuff: { id: "ba-cuff", title: "Ishigami m.fl. · Cuff(SZ), betydningen af manchetstørrelse", url: "https://pubmed.ncbi.nlm.nih.gov/37548984/", scope: "methodology", checked },
} as const satisfies Record<string, Source>;
const injury = [S.trauma.id, S.assessment.id];
const examination = [S.body.id, S.assessment.id, S.trauma.id];
const pressure = [S.cuff.id, S.assessment.id];

export const bariatricTraumaTopic: LearningTopic = {
  id: "trauma-bariatric", title: "Traume ved svær overvægt",
  objective: "Opdag tegn på skjult skade, tilpas undersøgelsen, og fortæl præcist, hvilke fund der er usikre.",
  minutes: 7, level: "Elev", legacyLessonIds: ["clinical-trauma-pattern", "clinical-haemorrhage"], prerequisites: ["trauma-haemorrhage"],
  steps: [
    { id: "ba-impact", title: "Lene har ondt efter et sammenstød",
      body: ["Lene er 49 år og har svær overvægt. Efter en bilulykke fortæller hun, at selen strammede hårdt om maven. Hun er vågen og har ondt nederst i maven. I ser ingen større ydre blødning."],
      diagram: { kind: "comparison", title: "Fiktiv case · første vurdering", items: [
        { label: "Hvad haster?", detail: "Vurdér ABCDE og håndtér livstruende fund straks." },
        { label: "Hvad kan være skjult?", detail: "Kraften fra selen kan have skadet væv under huden. Spørg, hvor det gør ondt, og om smerterne ændrer sig." },
      ] }, sourceIds: injury },
    { id: "ba-exposure", title: "Et område er svært at se",
      body: ["En hudfold dækker en del af det ømme område. Forklar Lene, hvorfor I vil undersøge huden dér, og spørg om lov. Skærm hende mod indblik, og dæk hende til igen for at begrænse varmetab."],
      illustration: { id: "skin-servier", focus: ["epidermis", "subcutis"], caption: "Huden og underhuden. Tegningen viser normal anatomi." },
      sourceIds: [...examination, S.consent.id] },
    { id: "ba-uncertainty", title: "Hvad kan du melde?", body: [], sourceIds: examination,
      check: { id: "theory-ba-exposure", kind: "choice", prompt: "En hudfold dækker en del af det ømme område på Lenes mave. Du ser ingen mærker på resten. Hvad melder du?",
        options: [{ id: "normal", text: "Hele det ømme område er undersøgt uden tegn på skade." }, { id: "limited", text: "Den synlige hud er uden mærker. Vi mangler at se under hudfolden." }, { id: "certain", text: "Ømheden viser, at der er en blødning under hudfolden." }],
        correct: "limited", explanation: "Sig, hvad du faktisk har set, og hvad der mangler. Selv intakt hud over hele området udelukker ikke indre skade.",
        concept: "En ufuldstændig undersøgelse", revisitStepId: "ba-exposure", sourceIds: examination } },
    { id: "ba-cuff-fit", title: "Passer manchetten?",
      body: ["Din makker måler blodtrykket til 128/78 mmHg. Lenes overarm er større end det interval, der står på manchetten. En for lille manchet kan vise et for højt tryk."],
      diagram: { kind: "comparison", title: "To grunde til at være varsom", items: [
        { label: "Målingen", detail: "Gentag med en manchet, der passer til overarmens omkreds. Træk ikke et fast tal fra." },
        { label: "Kredsløbet", detail: "Selv et korrekt målt normalt tryk kan ses tidligt ved blodtab. Følg også hud, puls og kontakt." },
      ] }, sourceIds: pressure },
    { id: "ba-hidden", title: "Et mærke efter selen",
      body: ["Nu ser I et tværgående mærke på den nedre del af maven. Lene har mere ondt. Mærket viser, hvor selen har trykket, men fortæller ikke, hvilke organer der kan være skadet."],
      illustration: { id: "gi-digestive", focus: ["small-intestine", "colon"], caption: "Se tarmenes placering. Figuren viser ingen skade." },
      sourceIds: injury },
    { id: "ba-change", title: "Lene svarer langsommere",
      body: ["Pulsen er steget fra 94 til 122/min. Lene er klam og svarer langsommere. I har endnu ikke en ny blodtryksmåling."],
      diagram: { kind: "sequence", title: "Reagér på ændringen", items: [
        { label: "Gentag ABCDE straks", detail: "Mistænk indre blødning. Håndtér kritiske fund, og tilkald relevant hjælp uden at vente på blodtrykket." },
        { label: "Meld udviklingen", detail: "Oplys om seletrykket, tiltagende smerter, puls, hud, kontakt og den usikre måling." },
        { label: "Planlæg transport tidligt", detail: "Afklar sideløbende behovet for egnet udstyr og assistance efter lokal instruks." },
      ] }, sourceIds: [...examination, S.cuff.id] },
  ],
  assessment: [
    { id: "theory-ba-priority", kind: "choice", prompt: "Efter et sammenstød er Lene blevet klam og sløv. Første blodtryk var 128/78 med for lille manchet. Hvad prioriterer du?",
      options: [{ id: "measure", text: "Afvent en sikker blodtryksmåling før ny vurdering" }, { id: "local", text: "Undersøg først, hvilket organ der er skadet" }, { id: "urgent", text: "Gentag ABCDE og meld forværringen med mistanke om blødning" }],
      correct: "urgent", explanation: "Klam hud og ny sløvhed kræver akut vurdering. Et usikkert blodtryk må ikke forsinke hjælp.",
      concept: "Forværring trods et tilsyneladende normalt tryk", revisitStepId: "ba-change", sourceIds: [...injury, S.cuff.id] },
    { id: "theory-ba-pressure", kind: "multi", prompt: "En manchet er for lille til patientens overarm. Hvilke to udsagn passer?",
      options: [{ id: "over", text: "Blodtrykket kan være målt for højt" }, { id: "twice", text: "To ens målinger fjerner fejlen" }, { id: "fit", text: "Vælg manchet efter overarmens omkreds" }, { id: "adjust", text: "En fast korrektion giver det rigtige tryk" }],
      correct: ["over", "fit"], explanation: "Forkert størrelse kan give en systematisk fejl. Gentag med en passende manchet, og oplys om usikkerheden ved første måling.",
      concept: "Overarmsomkreds og måleusikkerhed", revisitStepId: "ba-cuff-fit", sourceIds: pressure },
    { id: "theory-ba-handover", kind: "classify", prompt: "Sortér din melding om Lene. Hvad har I observeret, og hvad mistænker I?",
      items: [{ id: "bruise", text: "Mærke efter selen" }, { id: "bleed", text: "Mulig indre blødning" }, { id: "response", text: "Langsommere svar end før" }],
      categories: [{ id: "seen", text: "Fund" }, { id: "suspected", text: "Mistanke" }],
      correct: { bruise: "seen", bleed: "suspected", response: "seen" }, explanation: "I har set mærket og ændringen i kontakt. De understøtter mistanken om skade uden at bevise en blødning.",
      concept: "Fund og mistanke ved overlevering", revisitStepId: "ba-hidden", sourceIds: injury },
    { id: "theory-ba-oral", kind: "oral", prompt: "En hudfold dækker det område, hvor selen ramte Lene. Forklar hende undersøgelsen. Fortæl bagefter din makker, hvad I skal følge.",
      points: ["Forklar formålet, spørg om lov og sørg for afskærmning og varme.", "Fortæl, hvad I kunne undersøge. Få synlige tegn udelukker ikke indre skade.", "Følg smerter, hud, puls og kontakt. Gentag ABCDE ved ændringer."],
      explanation: "En respektfuld undersøgelse og en præcis melding hjælper teamet med at opdage forværring.",
      concept: "Værdig undersøgelse og genvurdering", revisitStepId: "ba-exposure", sourceIds: [...examination, S.consent.id] },
  ],
  sources: Object.values(S),
  review: { status: "independent-review-required", notes: ["Gennemgå undersøgelsesvilkår, fejlkilder og den samlede traumecase. Praktisk undersøgelse og valg af transportudstyr kræver vejledt træning."] },
};
