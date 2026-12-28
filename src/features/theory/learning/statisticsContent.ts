import type { LearningTopic, Source } from "./types";

const source = (id: string, title: string, url: string): Source => ({ id, title, url, scope: "methodology", checked: "2026-12-15" });
const openStax = "https://openstax.org/books/introductory-statistics-2e/pages/";
const S = {
  population: source("statistics-openstax-population", "OpenStax · Statistics 2e, 1.1: population, stikprøve og variable", openStax + "1-1-definitions-of-statistics-probability-and-key-terms"),
  sampling: source("statistics-openstax-sampling", "OpenStax · Statistics 2e, 1.2: data og udvælgelse", openStax + "1-2-data-sampling-and-variation-in-data-and-sampling"),
  centre: source("statistics-openstax-centre", "OpenStax · Statistics 2e, 2.5: gennemsnit og median", openStax + "2-5-measures-of-the-center-of-the-data"),
  quartiles: source("statistics-openstax-quartiles", "OpenStax · Statistics 2e, 2.3: kvartiler og IQR", openStax + "2-3-measures-of-the-location-of-the-data"),
  spread: source("statistics-openstax-spread", "OpenStax · Statistics 2e, 2.7: spredning og standardafvigelse", openStax + "2-7-measures-of-the-spread-of-the-data"),
  scale: source("statistics-nist-scale", "NIST · Variationsbredde og andre spredningsmål", "https://www.itl.nist.gov/div898/handbook/eda/section3/eda356.htm"),
  outliers: source("statistics-nist-outliers", "NIST · Undersøgelse af afvigende observationer", "https://www.itl.nist.gov/div898/handbook/prc/section1/prc16.htm"),
  confidence: source("statistics-nist-confidence", "NIST · Confidence limits for the mean", "https://www.itl.nist.gov/div898/handbook/eda/section3/eda352.htm"),
  intervals: source("statistics-openstax-intervals", "OpenStax · Statistics 2e, 8.1: konfidensniveau og stikprøvestørrelse", openStax + "8-1-a-single-population-mean-using-the-normal-distribution"),
  pvalue: source("statistics-asa-pvalue", "American Statistical Association · Principper for p-værdier", "https://www.amstat.org/asa/files/pdfs/P-ValueStatement.pdf"),
  interpretation: source("statistics-cochrane-interpretation", "Cochrane Handbook · Kapitel 15: effekt, usikkerhed og fortolkning", "https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-15"),
};
const sources = (...keys: (keyof typeof S)[]) => keys.map(key => S[key]);

export const statisticsTopics: readonly LearningTopic[] = [
  {
    id: "research-descriptive-centre", title: "Gennemsnit, median og de enkelte målinger",
    objective: "Forklar, hvorfor gennemsnit og median kan give forskellige billeder af de samme observationer.",
    minutes: 6, level: "Elev", legacyLessonIds: ["learning-and-sources"], prerequisites: ["research-question"],
    steps: [
      {
        id: "research-centre-observation", title: "Hvad er det, vi måler?",
        body: ["En observation er en registreret værdi, fx tiden for én øvelse. Sammenlignelige tider kræver samme start, samme slut og samme enhed.", "Et tal kan også være en kode. Hold 1 og hold 2 er kategorier; deres gennemsnit er ikke en meningsfuld holdbetegnelse."],
        sourceIds: [S.population.id, S.sampling.id],
        diagram: { kind: "comparison", title: "To forskellige slags data", items: [{ label: "Øvelsestid", detail: "6 minutter · en målt størrelse" }, { label: "Holdnummer", detail: "Hold 2 · en kategori" }], caption: "Alle øvelsestal i emnet er fiktive." },
      },
      {
        id: "research-centre-mean", title: "Gennemsnittet fordeler summen ligeligt",
        body: ["Fem fiktive øvelser tager 4, 5, 6, 7 og 18 minutter. Tilsammen tager de 40 minutter. Fordelt ligeligt på fem øvelser bliver det 8 minutter pr. øvelse.", "Alle værdier bidrager til gennemsnittet. Derfor trækker den lange øvelse tallet op, selv om ingen øvelse tog præcis 8 minutter."],
        sourceIds: [S.centre.id],
        diagram: { kind: "sequence", title: "Sådan findes gennemsnittet", items: [{ label: "Læg sammen", detail: "4 + 5 + 6 + 7 + 18 = 40 min" }, { label: "Del med antallet", detail: "40 min ÷ 5 = 8 min" }] },
      },
      {
        id: "research-centre-median", title: "Medianen findes i den sorterede række",
        body: ["Sæt værdierne i rækkefølge. Medianen er den midterste værdi: 6 minutter i rækken 4, 5, 6, 7, 18.", "Ved et lige antal observationer findes medianen som gennemsnittet af de to midterste. Medianen behøver derfor heller ikke være en målt værdi."],
        sourceIds: [S.centre.id],
        diagram: { kind: "comparison", title: "Find midten efter sortering", items: [{ label: "Fem værdier", detail: "4 · 5 · [6] · 7 · 18 → median 6" }, { label: "Fire værdier", detail: "4 · [6 · 10] · 12 → median (6 + 10) ÷ 2 = 8" }] },
      },
      {
        id: "research-centre-model", title: "Lad én øvelse tage længere tid",
        body: ["Kun den sidste af syv fiktive øvelser ændres. Se, hvilket mål der følger den lange observation, og hvilket der bliver ved den sorterede rækkes midte."],
        sourceIds: [S.centre.id, S.outliers.id],
        model: { kind: "distribution", task: "Øg øvelse 7 fra 10 til 38 minutter. Hvad sker der med de to mål?" },
      },
      {
        id: "research-centre-outlier", title: "En afvigende værdi skal forklares",
        body: ["En usædvanligt lang tid kan være en registreringsfejl eller et reelt forløb, fx en afbrudt øvelse. Undersøg årsagen, før en observation eventuelt udelades.", "Medianen er mindre følsom for ekstreme værdier. Gennemsnittet er stadig nyttigt, fx når samlet tidsforbrug skal forstås. Vis også variationen; ét tal kan ikke fortælle hele forløbet."],
        sourceIds: [S.centre.id, S.outliers.id],
        illustration: { id: "research-mean-median", caption: "I de viste fordelinger trækker den lange hale gennemsnittet mod sig; medianen er mindre følsom. Undersøg først, om en ekstrem observation er reel eller en fejl. Figuren illustrerer typiske fordelinger, ikke øvelsernes tider." },
      },
      {
        id: "research-centre-check", title: "Find den midterste værdi",
        body: [], sourceIds: [S.centre.id],
        check: { id: "theory-statistics-median-even", kind: "number", prompt: "Fire fiktive øvelsestider er 12, 4, 10 og 5 minutter. Hvad er medianen?", answer: 7.5, tolerance: 0, unit: "min", explanation: "Sortér først: 4, 5, 10, 12. De to midterste er 5 og 10; deres gennemsnit er 7,5 minutter. Gennemsnittet af alle fire er 7,75. Midten mellem mindste og største er 8; det er ikke medianreglen.", concept: "Median ved et lige antal", revisitStepId: "research-centre-median", sourceIds: [S.centre.id] },
      },
    ],
    assessment: [
      { id: "theory-statistics-mean-number", kind: "number", prompt: "Fem fiktive øvelser varer 3, 4, 5, 6 og 12 minutter. Hvad er gennemsnittet?", answer: 6, tolerance: 0, unit: "min", explanation: "Summen er 30 minutter, og 30 ÷ 5 = 6. Medianen er 5 minutter; det er et andet mål for midten.", concept: "Gennemsnit fra sum og antal", revisitStepId: "research-centre-mean", sourceIds: [S.centre.id] },
      { id: "theory-statistics-centre-match", kind: "match", prompt: "Match beskrivelsen til det, der beregnes.", left: [{ id: "sum", text: "Alle værdier lægges sammen og deles med antallet" }, { id: "middle", text: "Den midterste værdi i den sorterede række" }, { id: "long", text: "En enkelt usædvanligt lang øvelse" }], right: [{ id: "outlier", text: "En afvigende observation, som skal undersøges" }, { id: "mean", text: "Gennemsnit" }, { id: "median", text: "Median ved et ulige antal" }], correct: { sum: "mean", middle: "median", long: "outlier" }, explanation: "Gennemsnittet bruger alle værdiernes størrelse. Medianen bruger deres placering. En afvigende observation er ikke automatisk en fejl.", concept: "Midte og afvigende observationer", revisitStepId: "research-centre-outlier", sourceIds: [S.centre.id, S.outliers.id] },
      { id: "theory-statistics-outlier-choice", kind: "choice", prompt: "Seks øvelsestider er 4, 5, 6, 7, 8 og 9 minutter. Den syvende ændres fra 10 til 38. Hvad sker der?", options: [{ id: "mean-only", text: "Gennemsnittet stiger; medianen er fortsat 7 minutter" }, { id: "both", text: "Både gennemsnit og median stiger med 28 minutter" }, { id: "remove", text: "38 skal slettes, før de to mål kan beregnes" }], correct: "mean-only", explanation: "Den samlede tid stiger med 28 minutter. Fordelt på syv observationer stiger gennemsnittet fra 7 til 11 minutter. Den fjerde værdi i rækken er stadig 7.", concept: "Én lang observations betydning", revisitStepId: "research-centre-model", sourceIds: [S.centre.id, S.outliers.id] },
      { id: "theory-statistics-centre-oral", kind: "oral", prompt: "En underviser vil beskrive øvelsestiden med ét tal, men én øvelse blev afbrudt. Hvad vil du fortælle?", points: ["Gennemsnit og median beskriver midten på forskellige måder; en lang observation påvirker især gennemsnittet.", "Undersøg afbrydelsen og registreringen. En afvigende værdi må ikke bare fjernes for at få pænere tal.", "Angiv antal og enhed, og beskriv også spredningen og det usædvanlige forløb."], explanation: "Valget af mål afhænger af spørgsmålet. Et gennemsnit kan være korrekt beregnet og samtidig skjule, hvordan de fleste øvelser forløb.", concept: "Forklaring af et datasæt", revisitStepId: "research-centre-outlier", sourceIds: [S.centre.id, S.outliers.id] },
    ],
    sources: sources("population", "sampling", "centre", "outliers"),
    review: { status: "independent-review-required", notes: ["Alle observationer er konstruerede øvelsestider. Model og svarnøgler har matematiske fixtures; de kræver fortsat fagligt og didaktisk review. Ingen tider er kliniske mål eller faktiske forskningsresultater."] },
  },
  {
    id: "research-descriptive-spread", title: "Spredning: hvad gemmer sig bag midten?",
    objective: "Skeln mellem variationsbredde, kvartilafstand og standardafvigelse, og forklar, hvorfor midten ikke er nok.",
    minutes: 6, level: "Elev", legacyLessonIds: ["learning-and-sources"], prerequisites: ["research-descriptive-centre"],
    steps: [
      {
        id: "research-spread-same-centre", title: "Samme gennemsnit, forskellige forløb",
        body: ["Begge fiktive rækker har gennemsnit og median på 7 minutter. I række A ligger tiderne tæt. I række B varierer de meget mere.", "Hvis du kun får oplyst midten, kan du ikke se, hvor forskellige øvelserne var."],
        sourceIds: [S.spread.id],
        diagram: { kind: "comparison", title: "Fem fiktive øvelser i hver række", items: [{ label: "A · tæt samlet", detail: "5 · 6 · 7 · 8 · 9 minutter" }, { label: "B · mere spredt", detail: "1 · 3 · 7 · 11 · 13 minutter" }] },
      },
      {
        id: "research-spread-range", title: "Variationsbredden bruger yderpunkterne",
        body: ["Variationsbredden er den største værdi minus den mindste. Den er let at forstå, men fortæller intet om værdierne mellem yderpunkterne.", "Én meget høj eller lav observation kan derfor ændre variationsbredden kraftigt."],
        sourceIds: [S.scale.id, S.outliers.id],
        diagram: { kind: "comparison", title: "De samme to rækker", items: [{ label: "Række A", detail: "9 − 5 = 4 minutter" }, { label: "Række B", detail: "13 − 1 = 12 minutter" }] },
      },
      {
        id: "research-spread-iqr", title: "Kvartilafstanden beskriver den midterste halvdel",
        body: ["Nedre kvartil Q1 og øvre kvartil Q3 afgrænser den midterste halvdel. Afstanden mellem dem kaldes IQR: Q3 minus Q1.", "Her findes kvartilerne som medianen i hver halvdel, uden den fælles median. Andre beregningsmetoder kan give lidt andre kvartiler."],
        sourceIds: [S.quartiles.id, S.outliers.id],
        diagram: { kind: "comparison", title: "4 · 5 · 6 | 7 | 8 · 9 · 38 minutter", items: [{ label: "Nedre halvdel", detail: "4 · [5] · 6 → Q1 = 5" }, { label: "Øvre halvdel", detail: "8 · [9] · 38 → Q3 = 9" }], caption: "IQR = 9 − 5 = 4 minutter. Den lange observation vises stadig i datasættet." },
      },
      {
        id: "research-spread-sd", title: "Standardafvigelsen bruger afstanden til gennemsnittet",
        body: ["Standardafvigelse, SD, beskriver spredningen omkring gennemsnittet. Beregningen bruger kvadrerede afvigelser og en kvadratrod; store afvigelser bidrager derfor meget.", "SD har samme enhed som målingerne. SD på 0 betyder ens værdier. Den er et mål for observationernes spredning, ikke usikkerheden på det beregnede gennemsnit."],
        sourceIds: [S.spread.id],
        diagram: { kind: "comparison", title: "De to fiktive stikprøver", items: [{ label: "A · 5, 6, 7, 8, 9", detail: "Stikprøve-SD ≈ 1,6 min" }, { label: "B · 1, 3, 7, 11, 13", detail: "Stikprøve-SD ≈ 5,1 min" }], caption: "Stikprøve-SD beregnes med n − 1. Du skal kunne fortolke målet; software kan udføre regningen." },
      },
      {
        id: "research-spread-choice", title: "Vælg mål efter spørgsmålet",
        body: ["Gennemsnit med SD kan beskrive midte og spredning. Ved skæve data kan median og IQR være en nyttig supplerende beskrivelse.", "Ingen kombination viser alle detaljer. Undersøg yderpunkterne og de enkelte forløb, især når et fåtal adskiller sig meget. En statistisk beskrivelse er ikke en grænse for, hvad et patientforløb bør tage."],
        sourceIds: [S.centre.id, S.spread.id, S.quartiles.id, S.outliers.id],
        illustration: { id: "research-boxplot", caption: "Boksen går fra nedre til øvre kvartil, og stregen i boksen er medianen. Punkterne under endestregen er mulige afvigende observationer. Figuren viser andre eksempeldata end øvelsestiderne." },
      },
      {
        id: "research-spread-check", title: "Midte eller spredning?", body: [], sourceIds: [S.centre.id, S.spread.id],
        check: { id: "theory-statistics-spread-classify", kind: "classify", prompt: "Hvad beskriver de forskellige mål?", items: [{ id: "mean", text: "Gennemsnit" }, { id: "median", text: "Median" }, { id: "range", text: "Variationsbredde" }, { id: "sd", text: "Standardafvigelse" }], categories: [{ id: "centre", text: "Midte" }, { id: "spread", text: "Spredning" }], correct: { mean: "centre", median: "centre", range: "spread", sd: "spread" }, explanation: "To datasæt kan have samme midte og meget forskellig spredning. Derfor skal målene forstås sammen.", concept: "Midte og spredning", revisitStepId: "research-spread-same-centre", sourceIds: [S.centre.id, S.spread.id] },
      },
    ],
    assessment: [
      { id: "theory-statistics-range-number", kind: "number", prompt: "Fem fiktive øvelsestider er 2, 3, 4, 6 og 15 minutter. Hvor stor er variationsbredden?", answer: 13, tolerance: 0, unit: "min", explanation: "Største minus mindste er 15 − 2 = 13 minutter. 15 minutter er den største observation, ikke variationsbredden.", concept: "Variationsbredde", revisitStepId: "research-spread-range", sourceIds: [S.scale.id] },
      { id: "theory-statistics-iqr-number", kind: "number", prompt: "En fiktiv række har nedre kvartil Q1 = 5 minutter og øvre kvartil Q3 = 9 minutter. Hvad er IQR?", answer: 4, tolerance: 0, unit: "min", explanation: "IQR er afstanden Q3 − Q1: 9 − 5 = 4 minutter. Den bruger kvartilerne, ikke datasættets mindste og største værdi.", concept: "Kvartilafstand", revisitStepId: "research-spread-iqr", sourceIds: [S.quartiles.id] },
      { id: "theory-statistics-sd-multi", kind: "multi", prompt: "Hvilke to udsagn om standardafvigelse er korrekte?", options: [{ id: "units", text: "SD har samme enhed som de målte værdier" }, { id: "variation", text: "SD beskriver observationernes spredning omkring gennemsnittet" }, { id: "certain", text: "En lav SD beviser, at stikprøven repræsenterer alle relevante forløb" }, { id: "limit", text: "Gennemsnit plus SD er en øvre grænse for alle observationer" }], correct: ["units", "variation"], explanation: "SD beskriver variationen i tallene. Den afgør hverken, om udvælgelsen er skæv, eller hvor en absolut øvre grænse ligger.", concept: "Fortolkning af SD", revisitStepId: "research-spread-sd", sourceIds: [S.spread.id, S.sampling.id] },
      { id: "theory-statistics-spread-oral", kind: "oral", prompt: "To hold har samme gennemsnitlige øvelsestid. Forklar, hvad du vil undersøge, før du siger, at deres forløb ligner hinanden.", points: ["Undersøg spredning og yderpunkter; samme gennemsnit kan skjule meget forskellige tider.", "Kontrollér, at opgave, start, slut og enhed er sammenlignelige.", "Se på de enkelte forløb og årsager til afvigelser. Kort tid alene dokumenterer ikke god kvalitet."], explanation: "Et enkelt gennemsnit beskriver ikke variationen eller kvaliteten af det, der blev udført.", concept: "Anvendelse af spredning", revisitStepId: "research-spread-choice", sourceIds: [S.spread.id, S.sampling.id, S.outliers.id] },
    ],
    sources: sources("centre", "spread", "scale", "quartiles", "outliers", "sampling"),
    review: { status: "independent-review-required", notes: ["Kvartilerne bruger median-af-halvdele med fælles median udeladt ved ulige n. Andre softwarekonventioner kan afvige. SD-eksempler bruger n − 1 og afrundes først ved visning. Normalfordeling og 68/95-regler udledes ikke af de små fiktive datasæt."] },
  },
  {
    id: "research-sampling-uncertainty", title: "Fra stikprøve til et usikkert estimat",
    objective: "Skeln mellem observationernes spredning og usikkerheden på et estimat, og læs konfidensintervaller og p-værdier uden at overfortolke dem.",
    minutes: 7, level: "Elev", legacyLessonIds: ["learning-and-sources"], prerequisites: ["research-descriptive-spread", "research-appraisal"],
    steps: [
      {
        id: "research-sampling-population", title: "Hvem vil du sige noget om?",
        body: ["Populationen er hele den gruppe eller samling forløb, spørgsmålet handler om. Stikprøven er den del, du faktisk undersøger.", "Gennemsnittet fra 20 udvalgte simulationer kan bruges som et estimat for en større gruppe sammenlignelige simulationer. En ny stikprøve kan give et andet gennemsnit."],
        sourceIds: [S.population.id, S.sampling.id],
        diagram: { kind: "sequence", title: "Et tænkt undervisningsprojekt", items: [{ label: "Population", detail: "Alle relevante simulationer på uddannelsen" }, { label: "Stikprøve", detail: "20 udvalgte simulationer" }, { label: "Estimat", detail: "Stikprøvens gennemsnitlige tid" }] },
      },
      {
        id: "research-sampling-precision", title: "Flere målinger løser kun nogle problemer",
        body: ["Flere uafhængige, sammenligneligt udvalgte observationer kan mindske den tilfældige usikkerhed på gennemsnittet. Det gør ikke nødvendigvis de enkelte øvelsestider mere ens.", "Hvis kun de letteste øvelser udvælges, kan en stor stikprøve stadig give et skævt billede. Antallet erstatter ikke en relevant udvælgelse."],
        sourceIds: [S.sampling.id, S.confidence.id],
        diagram: { kind: "comparison", title: "Hold spørgsmålene adskilt", items: [{ label: "Spredning · fx SD", detail: "Hvor forskellige er de enkelte tider?" }, { label: "Estimatets usikkerhed", detail: "Hvor præcist har vi anslået gennemsnittet?" }] },
      },
      {
        id: "research-sampling-ci", title: "Et konfidensinterval beskriver en metode",
        body: ["Et 95 % konfidensinterval viser statistisk usikkerhed på et estimat under analysens antagelser. Ved mange tilsvarende stikprøver vil metoden give intervaller, der omfatter den sande værdi i cirka 95 % af tilfældene.", "Det er ikke et interval for 95 % af de enkelte observationer. Det betyder heller ikke, at den faste, sande værdi har 95 % sandsynlighed for at ligge i netop dette beregnede interval."],
        sourceIds: [S.confidence.id, S.intervals.id],
        illustration: { id: "research-interval", caption: "De røde streger viser konfidensintervaller omkring søjlernes estimater, ikke grænser for enkelttider. Figuren har andre eksempeldata end det fiktive gennemsnit på 7 min og det oplyste interval på 6–8 min." },
      },
      {
        id: "research-sampling-effect", title: "Se på hele intervallet for forskellen",
        body: ["En fiktiv sammenligning viser 2 minutter kortere øvelsestid med en ny metode. Et oplyst 95 % konfidensinterval går fra 1 minut længere til 5 minutter kortere.", "Intervallet rummer både længere tid, ingen forskel og kortere tid. Det beviser ikke, at metoderne er ens. Betydningen afhænger også af kvaliteten af den udførte opgave."],
        sourceIds: [S.interpretation.id],
        diagram: { kind: "comparison", title: "Forskel = gammel tid minus ny tid", items: [{ label: "−1 min", detail: "Ny metode tager længere tid" }, { label: "0 min", detail: "Ingen forskel i tid" }, { label: "+5 min", detail: "Ny metode tager kortere tid" }], caption: "Konstrueret interval: −1 til +5 minutter. Punktestimat: +2 minutter." },
      },
      {
        id: "research-sampling-pvalue", title: "P-værdien måler ikke, hvor vigtig forskellen er",
        body: ["En p-værdi beregnes under en bestemt model, ofte med antagelsen om ingen forskel. Den angiver sandsynligheden for et testresultat mindst lige så ekstremt som det observerede, hvis modellens antagelser holder.", "P = 0,03 betyder hverken 3 % sandsynlighed for ingen effekt eller 97 % sandsynlighed for en vigtig effekt. Vurdér forskellens størrelse, interval, metode og betydning for patienten."],
        sourceIds: [S.pvalue.id, S.interpretation.id],
        diagram: { kind: "comparison", title: "To forskellige spørgsmål", items: [{ label: "Statistisk test", detail: "Hvor forenelige er data med den angivne model?" }, { label: "Faglig betydning", detail: "Er forskellen stor og relevant nok i den konkrete sammenhæng?" }] },
      },
      {
        id: "research-sampling-check", title: "Hvad fortæller intervallet?", body: [], sourceIds: [S.confidence.id, S.intervals.id],
        check: { id: "theory-statistics-ci-choice", kind: "choice", prompt: "Et gennemsnit på 7 minutter har et 95 % konfidensinterval på 6–8 minutter. Hvad beskriver intervallet?", options: [{ id: "estimate", text: "Statistisk usikkerhed på populationens gennemsnit under analysens antagelser" }, { id: "observations", text: "Det tidsrum, som 95 % af alle enkelte øvelser ligger i" }, { id: "certain", text: "Sikre grænser, som det sande gennemsnit ikke kan ligge udenfor" }], correct: "estimate", explanation: "Konfidensintervallet handler om estimatets præcision. Det er hverken et interval for enkeltobservationer eller sikre ydergrænser for den sande værdi.", concept: "Konfidensintervallets genstand", revisitStepId: "research-sampling-ci", sourceIds: [S.confidence.id, S.intervals.id] },
      },
    ],
    assessment: [
      { id: "theory-statistics-sampling-match", kind: "match", prompt: "Match begrebet til beskrivelsen i det fiktive undervisningsprojekt.", left: [{ id: "population", text: "Population" }, { id: "sample", text: "Stikprøve" }, { id: "estimate", text: "Estimat" }], right: [{ id: "mean", text: "Det beregnede gennemsnit fra de udvalgte forløb" }, { id: "all", text: "Alle relevante simulationer, spørgsmålet handler om" }, { id: "selected", text: "De 20 simulationer, som undersøges" }], correct: { population: "all", sample: "selected", estimate: "mean" }, explanation: "Stikprøven giver et estimat for populationen. Hvor godt det kan overføres, afhænger også af, hvordan forløbene er udvalgt.", concept: "Population, stikprøve og estimat", revisitStepId: "research-sampling-population", sourceIds: [S.population.id, S.sampling.id] },
      { id: "theory-statistics-precision-multi", kind: "multi", prompt: "I udvider stikprøven med flere øvelsestider. Hvilke to udsagn om resultaterne er korrekte?", options: [{ id: "more", text: "Flere uafhængige observationer kan give et mere præcist estimat" }, { id: "bias", text: "En stor stikprøve kan stadig være skævt udvalgt" }, { id: "sd", text: "Flere observationer får nødvendigvis de enkelte tider til at ligge tættere" }, { id: "pvalue", text: "P = 0,03 viser, at effekten har 97 % sandsynlighed for at være vigtig" }], correct: ["more", "bias"], explanation: "Præcision kan forbedres med flere relevante observationer. Det ophæver hverken skæv udvælgelse eller forskelle mellem de enkelte forløb. En p-værdi er ikke sandsynligheden for en vigtig effekt.", concept: "Præcision og skævhed", revisitStepId: "research-sampling-precision", sourceIds: [S.sampling.id, S.confidence.id, S.pvalue.id] },
      { id: "theory-statistics-interval-choice", kind: "choice", prompt: "Forskel i øvelsestid er defineret som gammel minus ny. Estimatet er +2 minutter; 95 % KI er −1 til +5 minutter. Hvilken konklusion passer?", options: [{ id: "uncertain", text: "Intervallet rummer både længere tid, ingen forskel og kortere tid med den nye metode" }, { id: "equal", text: "Metoderne er bevist lige hurtige, fordi intervallet omfatter nul" }, { id: "everyone", text: "Alle deltagere sparer mellem 1 og 5 minutter med den nye metode" }], correct: "uncertain", explanation: "Minustegnet betyder her længere tid med den nye metode. Nul i intervallet beviser ikke lighed, og intervallet beskriver ikke hver deltagers ændring.", concept: "Fortegn og usikker forskel", revisitStepId: "research-sampling-effect", sourceIds: [S.interpretation.id] },
      { id: "theory-statistics-uncertainty-oral", kind: "oral", prompt: "En overskrift siger: 'Ny metode virker: p = 0,03.' Hvad mangler du, før du kan vurdere betydningen?", points: ["Hvad der er målt, hvilken gruppe der indgår, og hvilken sammenligning der er lavet.", "Forskellens størrelse og konfidensinterval samt metode og mulige systematiske fejl.", "Om gevinsten betyder noget for patienten, og om der er skadevirkninger. P-værdien er ikke sandsynligheden for, at konklusionen er sand."], explanation: "P-værdien er ét resultat under bestemte antagelser. Den kan ikke alene afgøre effektens størrelse, faglige betydning eller behandlingsbeføjelse.", concept: "Fra testresultat til faglig vurdering", revisitStepId: "research-sampling-pvalue", sourceIds: [S.pvalue.id, S.interpretation.id] },
    ],
    sources: sources("population", "sampling", "confidence", "intervals", "pvalue", "interpretation"),
    review: { status: "independent-review-required", notes: ["Hyppighedsbaseret fortolkning af konfidensintervaller. De oplyste intervaller er konstruerede og beregnes ikke fra modeldata. Der undervises ikke i valg af statistisk test, powerberegning, analyse af afhængige data eller kliniske beslutningstærskler. Metodisk og didaktisk review er fortsat påkrævet."] },
  },
];
