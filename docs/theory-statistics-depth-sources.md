# Beskrivende statistik og usikkerhed · kildelog

Kontrolleret **15. december 2026**. Dette er kildekontrol og implementeringsdokumentation, ikke uafhængig faglig godkendelse.

## Afgrænsning

Tre Elev-emner føjes til det eksisterende fag `research` uden at ændre tidligere emne-, trin- eller spørgsmåls-ID'er:

| Emne-ID | Indhold | Trin | Spørgsmål inklusive tjek |
| --- | --- | ---: | ---: |
| `research-descriptive-centre` | Observationer, enheder, gennemsnit, median, afvigende observationer | 6 | 5 |
| `research-descriptive-spread` | Variationsbredde, kvartiler/IQR, SD og samme midte med forskellig spredning | 6 | 5 |
| `research-sampling-uncertainty` | Population/stikprøve, præcision, konfidensinterval, fortegn og p-værdier | 6 | 5 |

I alt **18 læringstrin og 15 forskellige spørgsmål**: 12 automatisk rettede spørgsmål og 3 mundtlige opgaver. Formaterne er tal, matchning, klassifikation, enkeltvalg, flervalg og mundtlig forklaring. Den eksisterende motor bruges; ingen ny svartype eller ændring af scoring er nødvendig.

De seks tidligere research-emner bevares. Absolut/relativ risiko, NNT, testegenskaber og studiedesign gentages ikke som nye kurser. Det nye usikkerhedsemne kræver `research-appraisal` og forklarer de grundbegreber, det emne kun introducerer.

## Primærkilder og anvendelse

| Kilde | Direkte URL | Anvendelse og kontrol |
| --- | --- | --- |
| OpenStax, *Introductory Statistics 2e*, 1.1 | <https://openstax.org/books/introductory-statistics-2e/pages/1-1-definitions-of-statistics-probability-and-key-terms> | Population, stikprøve, variable og statistik som estimat. Definitionsafsnittet læst. |
| OpenStax, 1.2 | <https://openstax.org/books/introductory-statistics-2e/pages/1-2-data-sampling-and-variation-in-data-and-sampling> | Sammenlignelige data, udvælgelse og variation. Kontrolleret mod bogens kapitler om stikprøver. |
| OpenStax, 2.5 | <https://openstax.org/books/introductory-statistics-2e/pages/2-5-measures-of-the-center-of-the-data> | Definitioner af gennemsnit og median samt følsomhed for ekstreme værdier. Alle øvelsesdatasæt er nye, ikke hentet fra bogens eksempler. |
| OpenStax, 2.3 | <https://openstax.org/books/introductory-statistics-2e/pages/2-3-measures-of-the-location-of-the-data> | Q1/Q3 og IQR. Median-af-halvdele er gjort eksplicit i undervisningen og koden. |
| OpenStax, 2.7 | <https://openstax.org/books/introductory-statistics-2e/pages/2-7-measures-of-the-spread-of-the-data> | Spredning, SD i samme enhed som data, stikprøve-SD med n − 1 og forskel fra standardfejl. Ingen normalfordeling antages for de små datasæt. |
| NIST/SEMATECH, *Measures of Scale* | <https://www.itl.nist.gov/div898/handbook/eda/section3/eda356.htm> | Definition af variationsbredde som største minus mindste værdi og begrænsningen ved kun at bruge yderpunkterne. |
| NIST/SEMATECH, *What are outliers in the data?* | <https://www.itl.nist.gov/div898/handbook/prc/section1/prc16.htm> | En afvigende observation undersøges før eventuel udeladelse. NIST viser også en anden kvartilberegning; dette er grund til at deklarere konventionen frem for at hævde én universel algoritme. |
| NIST/SEMATECH, *Confidence Limits for the Mean* | <https://www.itl.nist.gov/div898/handbook/eda/section3/eda352.htm> | Hyppighedsbaseret 95 %-fortolkning, stikprøvestørrelse og intervallets præcision. Ikke 95 % sandsynlighed for en fast sand værdi i et allerede beregnet interval. |
| OpenStax, 8.1 | <https://openstax.org/books/introductory-statistics-2e/pages/8-1-a-single-population-mean-using-the-normal-distribution> | Gentagne stikprøver og konfidensniveau. Emnet bruger oplyste intervaller og kræver ikke anvendelse af dette kapitels normalfordelingsformel. |
| American Statistical Association, statement release, 2016 | <https://www.amstat.org/asa/files/pdfs/P-ValueStatement.pdf> | De seks principper: p-værdi er ikke sandsynligheden for hypotesen, effektstørrelse eller faglig betydning. Den officielle PDF blev læst; ingen oversættelse af lange citater. |
| Cochrane Handbook, kapitel 15, afsnit 15.3 | <https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-15> | Fortolkning af effektens størrelse og interval; et interval med nul beviser ikke lighed. P-værdiens definition læses med ASA's eksplicitte afgrænsning. |

Den publicerede ASA-statement har DOI [10.1080/00031305.2016.1154108](https://doi.org/10.1080/00031305.2016.1154108). Forlagets fuldtekst kunne ikke åbnes direkte i læseværktøjet; den tilgængelige officielle ASA-PDF understøtter principperne. Ingen påstand om læsning af en utilgængelig fuldtekst.

## Den interaktive figur

`DistributionModel.tsx` viser **syv fiktive øvelsestider**, ikke patientdata. Udgangspunktet er 4, 5, 6, 7, 8, 9 og 10 minutter. Kun observation 7 kan ændres, fra 10 til 38 minutter i hele minutter. Den faste lodrette skala er 0–40 minutter; figuren skifter ikke automatisk skala.

Ved 10 minutter er gennemsnit og median begge 7 minutter. Ved 38 minutter er gennemsnittet 11 minutter, mens medianen fortsat er 7. Kontrollen ændrer en måling, ikke antallet af observationer. Den sidste søjle har ramme og nummer og identificeres også i teksten, så farve ikke bærer betydningen alene.

Figuren er skrevet af projektet med almindelige React Native-visninger og eksisterende kontrolkomponenter. Der er **ingen kopierede billeder, nye billedlicenser, netværkskald eller eksternt diagram-bibliotek**. Tekstlige etiketter og figurens tilgængelige beskrivelse gengiver data. Webkontrollen er det eksisterende native range-input med tastaturbetjening; native bruger eksisterende plus/minus-knapper. Nulstilling er særskilt og har mindst 44 px højde. Ingen animation er nødvendig, så reduceret bevægelse ændrer ikke indholdet.

## Beregninger og begrænsninger

- `descriptiveStatistics.ts` beregner gennemsnit, median, variationsbredde, kvartiler, IQR og stikprøve-SD uden at ændre det oprindelige array.
- Ved ulige antal udelades den fælles median, når nedre og øvre halvdel dannes. Kvartilerne er medianen i hver halvdel. Andre softwaremetoder kan give andre kvartiler, især i små stikprøver. Numeriske IQR-spørgsmål oplyser derfor Q1 og Q3.
- SD bruger summen af kvadrerede afvigelser divideret med **n − 1**, derefter kvadratroden. De to undervisningseksempler giver cirka 1,6 og 5,1 minutter; afrunding sker først ved visning.
- Det generelle regnestykke accepterer negative endelige observationer. Det er testet med negative data. Den synlige varighedsmodel begrænser derimod input til 10–38 minutter. Tomme, enkeltstående, ikke-endelige eller beregningsmæssigt overflydende datasæt afvises.
- Konfidensintervallerne 6–8 og −1 til +5 minutter er **oplyste, konstruerede eksempler**. De er ikke beregnet fra figurens syv observationer og hævder ingen faktisk undervisningseffekt.
- Mere data kan forbedre tilfældig præcision under passende antagelser; det reparerer ikke skæv udvælgelse. Der er ingen beregning af p-værdier, power, individuel prognose eller behandlingstærskler.
- Emnerne ændrer ikke behandlingsbeføjelser, lokale instrukser, historiske progressions-ID'er eller kontolagring. Fagligt/statistisk og didaktisk review er fortsat påkrævet før offentlig frigivelse.

## Kontrolgrundlag

`scripts/testTheoryStatisticsDepth.ts` indeholder 12 uafhængigt skrevne korrekte/forkerte svarpar. Forventningerne kopieres ikke fra svarnøglerne. Matematiske fixtures omfatter skæve fordelinger, store observationer, negative værdier, lige og ulige antal, identiske observationer og alle 29 tilladte modelpositioner. Testen kontrollerer også faste grafgrænser og afvisning af ugyldige input.

En særskilt udviklergennemlæsning ændrede medianopgaven til et asymmetrisk datasæt: 4, 5, 10 og 12. Her er medianen 7,5, gennemsnittet 7,75 og midten mellem yderpunkterne 8. Testen afviser begge alternative beregninger, så en forkert metode ikke tilfældigt giver det rette svar. Gennemlæsningen er ikke uafhængig professionel godkendelse.

Browser-, zoom- og berøringskontrol af den faktiske app dokumenteres i batchens fælles testlog. Denne kildelog er ikke dokumentation for en udført iPhone-test eller uafhængig faglig godkendelse.

Udført 15. december 2026: den nye statistiktest bestod alle 12 svarpar og 29 modelpositioner. Den bevarede research-test bestod sine 24 oprindelige svarpar og eksisterende risiko-/testmodeller. ESLint bestod for de nye statistikfiler og den ændrede research-tilknytning. Fælles TypeScript-, browser-, progressions- og PWA-kontrol udføres ved batchintegration.
