# Øveprøver i FlashMedic

Dette er en øvefordeling til appen. U/NORD har ikke fastlagt denne vægtning. Se [målene i undervisningsplanen](LUP_OBJECTIVES.md) og [spørgsmålsbankens fag og sidetal](../src/features/questionBank/lupSubjects.ts).

## Mundtlig prøve i Flashcards

Sig svaret højt, vend kortet og angiv, om du kunne svaret. Resultatet er selvvurderet genkaldelse. Det dokumenterer hverken praktiske færdigheder eller behandlingskompetence. Hver prøve trækker på ny fra kort med versionsnummer 2, status `reviewed`, gyldig dato, mål og kilde. Denne status beskriver redaktionel gennemgang. Uafhængig klinisk godkendelse skal vurderes separat.

| Fag | Let | Mellem | Svær | I alt |
| --- | ---: | ---: | ---: | ---: |
| Akutte tilstande | 1 | 1 | 1 | 3 |
| Anatomi og fysiologi | 1 | 1 | 1 | 3 |
| Sygdomslære | 1 | 2 | 0 | 3 |
| Traumatologi og ITLS | 0 | 1 | 1 | 2 |
| Farmakologi | 0 | 1 | 1 | 2 |
| EKG | 0 | 1 | 1 | 2 |
| Kliniske parametre | 1 | 1 | 0 | 2 |
| Mikrobiologi | 1 | 0 | 0 | 1 |
| Psykologi | 0 | 1 | 0 | 1 |
| Kørekort | 0 | 1 | 0 | 1 |
| **I alt** | **5** | **10** | **5** | **20** |

De tre største grupper afspejler den brede vægt på sundheds- og sygdomslære og akut vurdering. Specialfagene får egne pladser, så tidligere fejl ikke fortrænger et helt fag. Inden for hvert valg prioriteres spredning på emner, tidligere fejl, svage emner med faktiske fejl og kort, der er set sjældent. Ved lighed trækkes lod. Ved delvise datasæt bruges først et andet niveau i samme fag, dernæst et underrepræsenteret fag. Ved færre end 20 egnede kort bliver prøven kortere. Hverken kladder eller gengangere fylder huller ud.

## Eksamen i Spørgsmålsbank

En prøve med 20 spørgsmål og alle fag og niveauer valgt dækker alle 19 kategorier. Den sidste plads trækkes blandt de tilbageværende spørgsmål. Niveauerne følger målet 60 % Elev, 30 % Behandler og 10 % Paramediciner i [redaktionsstandarden](QUESTION_BANK_EDITORIAL_STANDARD.md). Niveau er sværhedsgrad. Filtre, faktisk udbud og bredde har forrang ved mere snævre valg. Hver kategori får ét spørgsmål, før en anden får sit næste, så længe den har spørgsmål tilbage. Facit og gennemgang vises efter prøven.

Automatiske stikprøver med 30 forskellige startværdier i `scripts/validateLearning.ts` og `scripts/validateQuestionBank.ts` kontrollerer fordeling og unikke id'er. Korte og delvise kataloger testes særskilt.

## Kontrol af kladder 31. december 2026

Alle 543 kladder er udelukket fra både prøveudtræk og registrering af prøvesvar. Det gælder også, hvis et nyere serverkort får status som gennemgået, eller et andet id bruger et af de foreløbige billeder. En nyere version kan stadig rette teksten til almindelig træning. Et tilbagetrukket kort skal forblive skjult. [Fire billedkort med uafklarede oplysninger](FLASHCARD_MANUAL_REVIEW_EKG.md) er også skjult i træning, så den lokale startpulje er 1.990 kort. Alle 1.994 id'er er bevaret i kildedata.

| Kladder | Antal | Kræver især kontrol af |
| --- | ---: | --- |
| Kørekort | 140 | Ikrafttræden, køretøjstype og undtagelser ved udrykning |
| Akutte tilstande | 124 | Aldersgrupper, algoritmer, lokale behandlingsmuligheder og visitation |
| Traumatologi og ITLS | 77 | Udstyr, prioritering og regionale instrukser |
| EKG | 67 | Den konkrete optagelse, billedrettigheder og hver enkelt fortolkning |
| Sygdomslære | 51 | Fund, differentialdiagnoser og afgrænsning af sygdomsbeskrivelser |
| Farmakologi | 47 | Præparat, indikation, dosis og delegation |
| Kliniske parametre | 24 | Enheder, målemetode og population for grænseværdier |
| Mikrobiologi | 13 | Gældende nationale retningslinjer og lokal hygiejnepraksis |

Alle kladder har hver sin begrundelse og et HTTPS-link. Kontrollen af antal, ordlydssignaler, links og prøvestatus er gennemført på det medfølgende kortsæt. Hvert udsagn kræver stadig faglig kontrol mod en aktuel kilde. [Rapporten pr. id](LEARNING_EDITORIAL_REVIEW.md) viser, hvilke kort der omtaler grænser, procedurer eller kategoriske udsagn.

**Release containment:** all 67 legacy ECG recording IDs are now withheld from ordinary practice and exports (1,927 active bundled cards; 1,994 canonical IDs). The 543 drafts remain excluded from exams. Direct exam scoring also refuses a held recording alias even if its server metadata claims review. The previous four-card hold is superseded by this complete legacy-recording hold.
