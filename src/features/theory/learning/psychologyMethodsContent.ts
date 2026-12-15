import type { LearningTopic, Source } from "./types";

const textbook = "https://openstax.org/books/psychology-2e/pages/";
const handbook = "https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/";
const source = (id: string, title: string, url: string): Source => ({ id, title, url, scope: "methodology", checked: "2026-12-15" });
const S = {
  learning: source("psy-fear-learning", "OpenStax · Klassisk betingning", textbook + "6-2-classical-conditioning"),
  appraisal: source("psy-fear-appraisal", "OpenStax · Lazarus og Folkman om stress og vurdering", textbook + "14-1-what-is-stress"),
  recall: source("psy-fear-recall", "Interviewstudie · Frygt for blod, skader og nåle", "https://pubmed.ncbi.nlm.nih.gov/7993325/"),
  ott: source("psy-fear-ott", "Ott m.fl. 2012 · Ordvalg før blodprøvetagning", "https://pubmed.ncbi.nlm.nih.gov/22001664/"),
  dutt: source("psy-fear-dutt", "Dutt-Gupta m.fl. 2007 · Kommunikation før venekanyle", "https://www.sciencedirect.com/science/article/pii/S0007091217359664"),
  allocation: source("psy-fear-random", "Cochrane · Lodtrækning og risiko for skævhed", handbook + "chapter-08"),
  transfer: source("psy-fear-transfer", "Cochrane · Usikkerhed og overførbarhed", handbook + "chapter-15"),
};

export const psychologyMethodsTopic: LearningTopic = {
  id: "psy-fear-methods", title: "Hvorfor trækker hun armen til sig?",
  objective: "Brug to psykologiske teorier om samme hændelse, og vurdér, hvad interview og forsøg kan forklare.",
  minutes: 7, level: "Elev", legacyLessonIds: ["psychiatric-symptoms"], prerequisites: ["psy-symptoms"],
  steps: [
    {
      id: "psy-fear-cue", title: "Lyden af en pakke",
      body: ["I ambulancen trækker Sara armen til sig, da din makker åbner en pakke. Hun fortæller, at samme lyd flere gange har været fulgt af smertefulde stik."],
      diagram: { kind: "sequence", title: "Klassisk betingning", items: [
        { label: "Før", detail: "En neutral lyd følges af et smertefuldt stik." },
        { label: "Nu", detail: "Lyden alene kan udløse frygt, før noget rører armen." },
      ], caption: "En mulig indlært reaktion. Bevægelsen alene afgør ikke årsagen." },
      sourceIds: [S.learning.id, S.recall.id],
    },
    {
      id: "psy-fear-meaning", title: "»Kan jeg nå at sige stop?«",
      body: ["Sara fortæller, at hun især frygter at miste kontrollen. I Lazarus og Folkmans stressteori afhænger reaktionen også af, hvordan hun vurderer situationen og sine muligheder."],
      diagram: { kind: "comparison", title: "Kognitiv vurdering", items: [
        { label: "Primær vurdering", detail: "Hvad truer mig? Det kan gøre ondt igen." },
        { label: "Sekundær vurdering", detail: "Hvad kan jeg gøre? Vil de lytte, hvis jeg siger stop?" },
      ], caption: "En lært reaktion og en vurdering her og nu kan optræde sammen." },
      sourceIds: [S.learning.id, S.appraisal.id],
    },
    {
      id: "psy-fear-check", title: "Vælg en forklaring at undersøge", body: [], sourceIds: [S.learning.id, S.appraisal.id],
      check: {
        id: "theory-psy-fear-control", kind: "choice",
        prompt: "Du vil undersøge Saras oplevelse af at kunne håndtere situationen. Hvilket spørgsmål passer bedst?",
        options: [{ id: "cue", text: "Hvad forbinder du lyden af pakken med?" }, { id: "agency", text: "Hvad kunne hjælpe dig med at bevare kontrollen?" }, { id: "pain", text: "Hvor ondt gjorde det ved sidste stik?" }],
        correct: "agency", explanation: "Spørgsmålet om kontrol retter sig mod Saras handlemuligheder. Spørgsmålet om lyden undersøger især en mulig indlært forbindelse.",
        concept: "Sekundær vurdering", revisitStepId: "psy-fear-meaning", sourceIds: [S.learning.id, S.appraisal.id],
      },
    },
    {
      id: "psy-fear-recall", title: "Kan man spørge sig frem til årsagen?",
      body: ["Forskere interviewede 128 studerende med frygt for blod, skader eller stik. Nogle knyttede frygten til noget, de selv havde oplevet, andre til noget, de så ske for en anden."],
      diagram: { kind: "comparison", title: "Et interview om fortiden", items: [
        { label: "Styrke", detail: "Vi hører, hvordan deltagerne selv husker frygtens opståen." },
        { label: "Begrænsning", detail: "Hukommelsen kan svigte. Omkring hver fjerde huskede ingen begyndelse." },
      ], caption: "Studiet kan ikke afgøre, hvorfor Sara trækker armen til sig." },
      sourceIds: [S.recall.id, S.transfer.id],
    },
    {
      id: "psy-fear-trials", title: "Gør en advarsel stikket mere smertefuldt?",
      body: ["To forsøg brugte lodtrækning til at fordele forskellige formuleringer før et stik. Det gør grupperne mere sammenlignelige."],
      diagram: { kind: "comparison", title: "Deltagernes egne smertevurderinger", items: [
        { label: "Ott · blodprøve", detail: "98 raske i analysen. Højere gennemsnitlig smerte efter ordet »sting« end efter »beware«." },
        { label: "Dutt-Gupta · venekanyle", detail: "101 patienter før planlagt operation. Ingen sikker forskel i smertetal med og uden advarsel." },
      ], caption: "I artiklen svarer »sting« til »stik« og »beware« til »pas på«." },
      sourceIds: [S.ott.id, S.dutt.id, S.allocation.id],
    },
    {
      id: "psy-fear-transfer", title: "Tilbage i ambulancen",
      body: ["Både ordvalg, deltagere og procedurer varierede. En usikker forskel beviser ikke, at ordene er ligegyldige. Begge forsøg målte smerte, mens Sara taler om kontrol."],
      diagram: { kind: "comparison", title: "Hvilket spørgsmål vil du besvare?", items: [
        { label: "Virkning af ordvalg", detail: "Vælg et forsøg, der måler det relevante udfald hos lignende patienter." },
        { label: "Saras oplevelse", detail: "Spørg hende, hvad hun frygter, og hvad hun gerne vil have forklaret." },
      ] },
      sourceIds: [S.ott.id, S.dutt.id, S.transfer.id, S.appraisal.id],
    },
  ],
  assessment: [
    {
      id: "theory-psy-fear-theory", kind: "match", prompt: "Kobl hver forklaring til den teori, den især bygger på.",
      left: [{ id: "options", text: "Hun tvivler på, om hun kan få en pause" }, { id: "sound", text: "Lyden har været koblet til smerte" }],
      right: [{ id: "learning", text: "Klassisk betingning" }, { id: "appraisal", text: "Kognitiv vurdering" }],
      correct: { options: "appraisal", sound: "learning" }, explanation: "Den første forklaring handler om oplevede handlemuligheder. Den anden handler om en lært forbindelse mellem lyd og smerte. Begge kan bidrage.",
      concept: "To forklaringer på samme reaktion", revisitStepId: "psy-fear-meaning", sourceIds: [S.learning.id, S.appraisal.id],
    },
    {
      id: "theory-psy-fear-method", kind: "choice", prompt: "Hvilken undersøgelse belyser mest direkte, om ordvalg ændrer oplevet kontrol i ambulancen?",
      options: [{ id: "recall", text: "Interview studerende om deres første stik" }, { id: "pain", text: "Sammenlign smertetal efter to formuleringer" }, { id: "measure", text: "Fordel to formuleringer ved lodtrækning i ambulancen, og spørg til oplevet kontrol" }],
      correct: "measure", explanation: "Lodtrækning styrker sammenligningen. Når spørgsmålet handler om kontrol, skal netop den oplevelse undersøges. Et smertetal svarer på et andet spørgsmål.",
      concept: "Metode og udfald", revisitStepId: "psy-fear-transfer", sourceIds: [S.transfer.id, S.allocation.id, S.recall.id],
    },
    {
      id: "theory-psy-fear-limits", kind: "multi", prompt: "Hvorfor bør du være forsigtig med at overføre resultaterne fra de to stikforsøg til Sara? Vælg to grunde.",
      options: [{ id: "group", text: "Raske og planlagte operationspatienter kan adskille sig fra Sara" }, { id: "random", text: "Lodtrækning forhindrer en sammenligning" }, { id: "outcome", text: "Smerte og oplevet kontrol er forskellige udfald" }, { id: "equal", text: "En usikker forskel viser, at ordvalg er uden virkning" }],
      correct: ["group", "outcome"], explanation: "Se på deltagere, situation og udfald. Manglende påvisning af en forskel er ikke bevis for, at virkningen er nul.",
      concept: "Overførbarhed", revisitStepId: "psy-fear-transfer", sourceIds: [S.ott.id, S.dutt.id, S.transfer.id, S.allocation.id],
    },
    {
      id: "theory-psy-fear-oral", kind: "oral", prompt: "En anden patient bliver urolig ved lyden af blodtryksmanchetten. Forklar to muligheder for din makker, og foreslå, hvordan I undersøger dem.",
      points: ["Kobl lyden til tidligere ubehag med begrebet klassisk betingning.", "Forklar kognitiv vurdering ud fra oplevet trussel og kontrol. Begrund, hvilket spor du vil spørge ind til først.", "Giv et åbent spørgsmål. Forklar, hvorfor et forsøg om smerte ved stik ikke afgør personens reaktion."],
      explanation: "En teori kan hjælpe med at vælge et spørgsmål. Patientens svar kan ændre, hvilken forklaring der passer bedst.",
      concept: "Anvendelse i en ny situation", revisitStepId: "psy-fear-cue", sourceIds: [S.learning.id, S.appraisal.id, S.transfer.id],
    },
  ],
  sources: Object.values(S),
  review: { status: "independent-review-required", notes: ["Vurdér eksempler på betingning og stressvurdering samt overførbarhed af de rapporterede smertemål. Ingen psykiatrisk diagnose eller anbefaling om at tilbageholde information."] },
};
