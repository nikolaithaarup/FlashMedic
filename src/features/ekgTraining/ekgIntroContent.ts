/** Original Danish foundation exercises; adult rhythm interpretation, not a treatment protocol. */
export const ekgIntroSources = [
  { title: "Lægehåndbogen · EKG, tjekliste", url: "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/hjerte-kar/undersoegelser/ekg-tjekliste/" },
  { title: "Lægehåndbogen · EKG, hjerterytmer", url: "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/hjerte-kar/undersoegelser/ekg-hjerterytmer/" },
  { title: "Lægehåndbogen · EKG, optagelse", url: "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/hjerte-kar/undersoegelser/ekg-optagelse/" },
  { title: "Patienthåndbogen · EKG, hastighed", url: "https://www.sundhed.dk/borger/patienthaandbogen/hjerte-og-blodkar/illustrationer/ekg/ekg-hastighed/" },
  { title: "Patienthåndbogen · Hjertets ledningssystem", url: "https://www.sundhed.dk/borger/patienthaandbogen/hjerte-og-blodkar/illustrationer/animationer/hjertets-ledningssystem/" },
  { title: "OpenStax · Cardiac Muscle and Electrical Activity", url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/19-2-cardiac-muscle-and-electrical-activity" },
] as const;

export type IntroVisual = "conduction" | "waves" | "twelve" | "detail" | "strip" | "leadII";
export type IntroCheck = { prompt: string; options: readonly { label: string; feedback: string; correct?: true }[] };
export type IntroStep = { id: string; title: string; body: string; visual: IntroVisual; check?: IntroCheck };
export const ekgIntroSteps: readonly IntroStep[] = [
  {
    id: "conduction", title: "Fra impuls til hjerteslag", visual: "conduction",
    body: "Hjertet har sit eget elektriske ledningssystem. Følg impulsen fra sinusknuden til hjertekamrenes muskelceller. Elektrisk aktivering kommer før sammentrækningen.",
  },
  {
    id: "waves", title: "Hvad viser P, QRS og T?", visual: "waves",
    body: "EKG registrerer spændingsforskelle på kroppens overflade. Vælg de tre dele af kurven, og forbind dem med hjertets elektriske aktivitet. Atriernes repolarisering skjules ofte af QRS.",
  },
  {
    id: "leads", title: "Én rytme, flere synsvinkler", visual: "twelve",
    body: "En afledning viser hjertets elektriske aktivitet fra én retning. Afledning II er ofte god til rytmeanalyse. Et 12-aflednings-EKG bruger 10 elektroder og viser også blandt andet ST-T-forandringer. Kontrollér elektrodeplacering, signal og kalibrering.",
  },
  {
    id: "grid", title: "Læs ternene først", visual: "detail",
    body: "Ved 25 mm/s svarer ét lille tern vandret til 40 ms og ét stort tern til 200 ms. Ved 10 mm/mV svarer et lille tern lodret til 0,1 mV. Ved 50 mm/s halveres tidsværdien pr. tern.",
    check: { prompt: "Hvor lang tid svarer fire små tern til ved 25 mm/s?", options: [
      { label: "80 ms", feedback: "Det ville være fire tern ved 50 mm/s." },
      { label: "160 ms", correct: true, feedback: "4 × 40 ms = 160 ms." },
      { label: "800 ms", feedback: "Du har regnet med store tern i stedet for små." },
    ] },
  },
  {
    id: "rate", title: "1. Bestem frekvensen", visual: "strip",
    body: "Ved regelmæssig rytme kan du dividere 300 med antallet af store tern mellem to R-takker (25 mm/s). På en strimmel med seks kendte sekunder kan du tælle QRS og gange med 10 for et skøn.",
    check: { prompt: "Tæl QRS mellem de yderste tidsmarkeringer. Hvad er frekvensen cirka?", options: [
      { label: "60/min", feedback: "Tæl alle de høje R-takker, ikke kun dem i midten." },
      { label: "80/min", correct: true, feedback: "Otte QRS på seks sekunder giver cirka 80/min." },
      { label: "120/min", feedback: "Hver P- og T-tak er ikke et nyt ventrikelslag." },
    ] },
  },
  {
    id: "regularity", title: "2. Er rytmen regelmæssig?", visual: "strip",
    body: "Sammenlign flere RR-intervaller. Ved uregelmæssig rytme er et gennemsnit over en kendt tid bedre end frekvensen fra ét RR-interval. Sinusarytmi kan give cyklisk variation, fx ved respiration.",
    check: { prompt: "Hvordan ligger R-takkerne i denne strimmel?", options: [
      { label: "Uregelmæssigt uden mønster", feedback: "Afstandene mellem R-takkerne er ens i dette eksempel." },
      { label: "Med næsten ens afstand", correct: true, feedback: "RR-intervallerne er regelmæssige. Det støtter, men beviser ikke, sinusrytme." },
      { label: "Hver anden falder ud", feedback: "Der er ingen skiftende lange pauser i strimlen." },
    ] },
  },
  {
    id: "p-wave", title: "3. Undersøg P-takkerne", visual: "detail",
    body: "Normal sinusudløst atrieaktivitet giver ensartede P-takker, typisk positive i afledning II og negative i aVR. Se efter én P-tak før hvert QRS og ét QRS efter hver P-tak. Det vurderer også 1:1-overledning.",
    check: { prompt: "Hvorfor er regelmæssige, smalle QRS ikke nok til at kalde rytmen sinus?", options: [
      { label: "P-takker og deres relation mangler i vurderingen", correct: true, feedback: "Andre supraventrikulære rytmer kan også være regelmæssige og smalkompleksede." },
      { label: "Sinusrytme har altid brede QRS", feedback: "QRS er normalt smalt, men kan være bredt ved fx samtidig grenblok." },
      { label: "Det er kun T-takken, der viser impulsens oprindelse", feedback: "T-takken er ventriklernes repolarisering. P-takkens form og retning hjælper med at vurdere atriernes impuls." },
    ] },
  },
  {
    id: "pr", title: "4. Mål PR-intervallet (PQ)", visual: "detail",
    body: "Mål fra starten af P til starten af QRS, også hvis der ikke er en Q-tak. Et almindeligt referenceområde hos voksne er 120–200 ms (3–5 små tern ved 25 mm/s). PR omfatter både atrieaktivering og overledning, ikke kun AV-knudens forsinkelse.",
    check: { prompt: "En P-tak før hvert QRS har et konstant PR på 280 ms. Hvad betyder det?", options: [
      { label: "Normal PR-tid", feedback: "280 ms er længere end den almindelige referencegrænse." },
      { label: "Sinusrytme kan forekomme med 1.-grads AV-blok", correct: true, feedback: "Ved 1:1-overledning og PR over 200 ms taler fundet for 1.-grads AV-blok. Sinusoprindelsen udelukkes ikke." },
      { label: "Komplet AV-blok er bevist", feedback: "Komplet AV-blok har ikke en fast overledt P-QRS-relation." },
    ] },
  },
  {
    id: "qrs", title: "5. Vurder QRS-bredden", visual: "detail",
    body: "Mål hele komplekset fra første afvigelse til slutningen af QRS. Under 120 ms kaldes QRS smalt i rytmeanalyse. Et bredt QRS kan blandt andet skyldes grenblok eller ventrikulær aktivering uden om den normale ledningsvej.",
    check: { prompt: "Hvor bredt er et QRS på 2½ små tern ved 25 mm/s?", options: [
      { label: "100 ms · smalt", correct: true, feedback: "2,5 × 40 ms = 100 ms. Den elektriske ventrikelaktivering er relativt hurtig." },
      { label: "200 ms · bredt", feedback: "200 ms svarer til fem små tern ved denne hastighed." },
      { label: "50 ms · smalt", feedback: "50 ms ville passe til 2½ små tern ved 50 mm/s." },
    ] },
  },
  {
    id: "normal", title: "6. Saml fundene: sinusrytme", visual: "leadII",
    body: "Se på denne optagne afledning II. Målingerne på det oprindelige EKG er frekvens 96/min, PR 126 ms og QRS 102 ms. Normal sinusrytme hos en voksen i hvile er typisk 60–100/min, med sinus-P, 1:1-overledning og stabil PR samt smalt QRS uden samtidig ledningsforstyrrelse.",
    check: { prompt: "Hvilken rytmebeskrivelse passer bedst til dette udsnit?", options: [
      { label: "Atrieflimren", feedback: "Udsnittet har synlige P-takker i relation til regelmæssige QRS." },
      { label: "Sinustakykardi", feedback: "96/min er under den almindelige grænse for sinustakykardi hos voksne." },
      { label: "Sinusrytme", correct: true, feedback: "Frekvens, regelmæssighed, ensartede P-takker og 1:1-overledning taler for sinusrytme. Det er ikke en samlet fortolkning af 12-aflednings-EKG’et." },
    ] },
  },
  {
    id: "clinical", title: "7. Patienten før kurven", visual: "twelve",
    body: "Sinusrytme siger noget om impulsens oprindelse, ikke om patientens samlede tilstand. Sinustakykardi og sinusbradykardi kan stadig være sinusudløste. Vurder altid klinik, perfusion, symptomer og øvrige EKG-fund, herunder ST-T og QT ved relevant 12-aflednings-EKG.",
    check: { prompt: "En patient med brystsmerter har sinusrytme. Hvad kan du slutte?", options: [
      { label: "Akut hjertesygdom er udelukket", feedback: "En sinusrytme udelukker hverken iskæmi eller anden alvorlig sygdom." },
      { label: "Rytmens oprindelse er vurderet; patienten kræver stadig klinisk vurdering", correct: true, feedback: "Rytmen er kun ét fund. Fortsæt helhedsvurderingen og relevant EKG-undersøgelse." },
      { label: "Slagvolumen er normalt", feedback: "Elektrisk aktivitet viser ikke direkte mekanisk pumpefunktion." },
    ] },
  },
];
