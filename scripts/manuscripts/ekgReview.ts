// Spoken walkthroughs only. Strip lengths, calibration and estimates refer to
// the specific rasters credited in ekgIntroVisuals and ekgRhythmVisuals.
// https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/hjerte-kar/undersoegelser/ekg-hjerterytmer/
// https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/hjerte-kar/undersoegelser/ekg-ledningsforstyrrelser/
// https://genoplivning.dk/wp-content/uploads/2026/01/ALS_folder_voksen_2025.pdf
// https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/adult-advanced-life-support-guidelines
export const ekgReview: Record<string, string> = {
  "ekg-grundlaeggende/p-wave":
    "Se på de ensartede, positive P-takker i afledning to. Det passer med en impuls fra sinusknuden. I afledningen A V R er sinusudløste P-takker typisk negative. Undersøg også, om hver P-tak efterfølges af ét QRS. Det fortæller dig, om impulserne overledes én til én.",
  "ekg-grundlaeggende/clinical":
    "Sinusrytme fortæller, hvor impulsen starter. En patient med brystsmerter kan godt have både sinusrytme og akut iskæmi. Vurder symptomer, puls, blodtryk og perfusion. Gennemgå hele dit 12-aflednings-EKG, også ST-segmenter, T-takker og QT-interval.",
  "ekg-grundlaeggende/outro":
    "Vurder altid patienten først. Når du læser en ny strimmel, så kontrollér signalet og papirhastigheden. Sammenhold rytmen med patientens symptomer og kredsløb.",

  "ekg-sinus-rhythm/qrs":
    "QRS fylder cirka to og et halvt lille tern. Ved 25 mm/s svarer det til cirka 100 ms. Det er et smalt kompleks og passer med hurtig aktivering af ventriklerne.",
  "ekg-sinus-tachycardia/qrs":
    "Her er QRS-komplekserne smalle. Mål altid bredden for sig. Hos nogle patienter kan en høj frekvens få den ene gren af ledningssystemet til at blokere midlertidigt, så QRS bliver bredere.",
  "ekg-sinus-bradycardia/p":
    "Følg de positive P-takker. Hver af dem efterfølges af et QRS, også selv om der er langt mellem slagene.",
  "ekg-sinus-bradycardia/clinical":
    "En lav sinusfrekvens kan være normal. Her har patienten været svimmel. Undersøg, om svimmelheden falder sammen med den langsomme rytme, og vurder blodtryk og perfusion. Besvimelse eller tegn på shock kræver akut handling efter lokal instruks.",

  // https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/hjerte-kar/tilstande-og-sygdomme/arytmier/atrieflimren-og-flagren/
  "ekg-atrial-fibrillation/qrs":
    "Fra start til slut fylder QRS omkring tre små tern. Det er tæt på grænsen på 120 ms. Den tykke streg gør målingen usikker. Atrieflimren kan ses med både smalle og brede komplekser.",
  "ekg-atrial-fibrillation/rhythm":
    "Afstanden mellem slagene varierer uden et fast mønster, og vi ser ingen tydelige, ensartede P-takker. Det passer med atrieflimren. Tre sekunder i én afledning er for lidt til at stille en sikker diagnose.",
  "ekg-atrial-fibrillation/clinical":
    "Vurder patientens kredsløb. Spørg, hvornår hjertebanken begyndte, og om patienten har kendt atrieflimren. Optag et 12-aflednings-EKG, mens symptomerne står på, hvis det er muligt.",
  "ekg-svt/clinical":
    "Vurder straks kredsløbet. Se efter tegn på shock, besvimelse, myokardieiskæmi eller svært hjertesvigt. Ved faresignaler skal du handle akut efter lokal instruks, også selv om du endnu ikke kender den præcise rytme.",
  "ekg-wide-complex-tachycardia/intro":
    "En voksen patient er pludselig blevet svimmel og utilpas. Vurder straks bevidsthed, vejrtrækning, puls og kredsløb. I denne øvelse gennemgår vi bagefter, hvad strimlen viser.",
  "ekg-wide-complex-tachycardia/rate":
    "Følg de dybe udsving. Mønstret gentager sig cirka tolv gange på tre sekunder. Det svarer til en ventrikelfrekvens på omkring 240 i minuttet. Strimlen fortæller ikke, om der er puls.",
  "ekg-wide-complex-tachycardia/clinical":
    "Pulsløs ventrikulær takykardi er en stødbar hjertestoprytme. Start HLR straks og defibrillér hurtigst muligt efter lokal instruks. Har patienten puls, skal du hurtigt vurdere tegn på kredsløbssvigt og følge den lokale instruks for takykardi med puls.",
  "ekg-asystole/intro":
    "En voksen patient er bevidstløs og trækker ikke vejret normalt. Gå ud fra, at der er hjertestop. Tilkald hjælp, start HLR straks og tilslut defibrillatoren hurtigst muligt. Vent aldrig på en fuld rytmeanalyse.",
  "ekg-asystole/regularity":
    "Uden QRS-komplekser er der ingen RR-intervaller at sammenligne.",
  "ekg-asystole/rhythm":
    "Den næsten flade linje passer med asystoli, hvis signalet er pålideligt. Kontrollér elektroder, kabler og afledning. Vær opmærksom på, at selv fin ventrikelflimren er en stødbar rytme.",
  "ekg-asystole/clinical":
    "Ved bekræftet asystoli skal du ikke give stød. Genoptag straks HLR efter rytmeanalysen, og følg den lokale hjertestopinstruks. Lad en kollega kontrollere signalet uden at forlænge pausen i brystkompressionerne.",

  "ekg-first-degree-av-block/rate":
    "Tre QRS på tre sekunder giver et groft skøn på 60 i minuttet. Mellem to R-takker er der cirka 24 små tern. Ved 25 mm/s er det knap ét sekund, svarende til cirka 63 i minuttet.",
  "ekg-first-degree-av-block/p":
    "Se på de tre hele slag. Hvert QRS har en P-tak foran sig, og alle tre impulser overledes til ventriklerne.",
  "ekg-first-degree-av-block/clinical":
    "Ved førstegrads AV-blok er overledningen forsinket. Her når hver impuls fra atrierne frem til ventriklerne. Vurder symptomerne og resten af patientens EKG.",

  // https://pmc.ncbi.nlm.nih.gov/articles/PMC11390567/
  "ekg-av-block/rhythm":
    "Enkelte P-takker efterfølges ikke af et QRS. Det passer med andengrads AV-blok. For at kalde det Mobitz to skal sinusfrekvensen være stabil, og PR skal være uændret før og efter et udfald. Mønstret her giver mistanke om Mobitz to. Undersøg det på en længere, kalibreret optagelse.",
  "ekg-av-block/clinical":
    "Patienten har været tæt på at besvime. Ved mistanke om Mobitz to er der risiko for asystoli. Overvåg patienten kontinuerligt, tilkald relevant hjælp tidligt, og følg den lokale instruks for bradykardi.",

  // https://academic.oup.com/eurheartj/article/44/38/3720/7243210 (section 3.2.1)
  "ekg-lbbb/rhythm":
    "P-takkerne og deres forhold til QRS passer med sinusrytme. De brede, overvejende negative komplekser i V1 og de dominerende R-takker i afledning et og V6 taler for venstresidigt grenblok.",
  "ekg-lbbb/clinical":
    "Venstresidigt grenblok kan gøre det svært at vurdere ST-segmenterne. Ved mistanke om akut iskæmi skal du reagere hurtigt efter lokal instruks, også hvis patientens grenblok er kendt i forvejen.",
  "ekg-rbbb/qrs":
    "Kilden angiver en QRS-bredde over 120 ms. Se på den sidste del af komplekset. I V1 peger den opad. I afledning et og V6 ser du en bred S-tak. Det passer med højresidigt grenblok.",
  "ekg-rbbb/rhythm":
    "Her ser vi sinusrytme med højresidigt grenblok. Læg også mærke til, at QRS overvejende vender nedad i afledning to og tre. Kilden beskriver en udtalt venstredrejning af aksen og et samtidigt venstre anteriort fascikelblok.",
  "ekg-rbbb/clinical":
    "Beskriv begge ledningsforstyrrelser ved overleveringen. Fortæl om patientens symptomer, især eventuel besvimelse, og om fundene er kendt fra et tidligere EKG.",
  "ekg-rbbb/outro":
    "Gennemgå både QRS-formen og hjertets elektriske akse. Så er der mindre risiko for at overse det samtidige fascikelblok.",
};
