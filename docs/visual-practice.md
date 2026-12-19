# Billedøvelser i teori

Åbn **Billedøvelser** fra et emne, og prøv tre opgaver uden point. Eleven kan lukke øvelserne når som helst. Svarene tilhører kun det åbne vindue. Den almindelige prøve, gennemførsel, lokal lagring og synkronisering ændres ikke.

## Hvad eleven ser

| Trin | Handling | Feedback |
| --- | --- | --- |
| Find området | Sæt en nål med mus eller finger. Brug **Vælg med bogstaver** ved behov. Små eller tvetydige områder har kun bogstaver. | Elevens nål bliver stående, og en markør viser et eksempel på en korrekt placering. |
| Genkend strukturen | Vælg navnet på den struktur, som spidsen fra A rammer. Skift mellem udsnit og hele figuren. | Det valgte og det rigtige svar vises med en kort forklaring. |
| Forbind tre punkter | Vælg et bogstav og derefter et navn eller en funktion. Det næste ledige bogstav vælges automatisk. Ret ved at vælge et bogstav igen. | Alle tre svar vises med rettelser. Tryk på et svar for at læse forklaringen. |

Eleven trykker selv på **Tjek svar**, derefter **Næste** eller **Tilbage til teori**. Bogstaverne blandes uafhængigt af svarmulighederne. Der er tekstalternativer til markørerne, og beskrivelsen af placeringen adskilles fra facit.

## Omfang og genbrug

Kør `npx tsx scripts/testVisualPractice.ts` fra projektets rod. Ved gennemgangen omfattede øvelserne 89 emner med 267 opgaveplaceringer. Der var 125 forskellige kombinationer af opgavetype, figur, mål, distraktorer og navne eller funktioner. Beslægtede emner genbruger opgaver. 87 af 89 sæt anvender mindst to forskellige figurer. Hjerteanatomi og appendicitis bruger hver én gennemgående figur med skiftende fokus.

53 opgaver tilbyder fri placering på 17 mål. I 28 af de afsluttende opgaver skal eleven forbinde strukturer med deres funktion. Øvelserne er valgt til emner, hvor genkendelse af en struktur eller dens funktion er fagligt relevant. Samtaleteknik og jura har eksempelvis ingen anatomiske opgaver.

### Kilder

De 28 eksisterende lokale illustrationer benytter deres oprindelige koordinater, danske beskrivelser, forklaringer og kildeoplysninger. Ophav er Servier Medical Art / Les Laboratoires Servier (CC BY 4.0) og Ryan Kissinger / NIAID Visual & Medical Arts (public domain). Originalerne er uændrede. Udsnit og markeringer er midlertidige lag. Originaladresser, ophav, licenser og filkontrol findes i [illustrationsregisteret](THEORY_ILLUSTRATIONS.md), [grundfag](THEORY_FOUNDATION_ILLUSTRATIONS.md), [mor og barn](THEORY_MATERNAL_CHILD_ILLUSTRATIONS.md) og [eksterne illustrationer](THEORY_EXTERNAL_ILLUSTRATIONS.md). Opgaver afviser figurer mærket `exploration-only`.

Blodskitsen er tegnet til FlashMedic med skalerbare React Native-elementer. Den viser karakteristiske træk ved en moden erytrocyt, en neutrofil granulocyt og en trombocyt. Den har ingen fast målestok. Der er ikke genbrugt billeder fra nedenstående faglige kilder.

- [American Society of Hematology, Blood Basics](https://www.hematology.org/resources/patients/blood-basics) beskriver blodets bestanddele og funktioner.
- [Genesee Community College, Anatomy and Physiology II Histology, Neutrophil](https://faculty.genesee.edu/gwglaser/AP2/Neutrophil--.htm) viser kendetegn i et farvet blodudstryg.

## Kontrol og forbehold

Den automatiske test indlæser de faktiske figurer og emne-id'er. Den kontrollerer svar, omvalg, bogstaver, forbud mod mærkede billeder, punkter i øvefelterne og plads til adskilte markørknapper på mindst 44 punkter i fem vinduesstørrelser. En separat komponentprøve i Chromium ved 320 × 568 og 1280 × 800 dækkede alle tre trin på syv emner om hjerte, blod, hjerne, hud, nyrer og respiration.

Felterne for fri placering er omtrentlige øvefelter på bestemte tegninger. Et tryk ved kanten kan være anatomisk rimeligt og stadig ligge uden for feltet. Derfor beder opgaven om feltets midte, giver mulighed for bogstavvalg og indgår ikke i bedømmelsen. Underviseren bør efterse felternes grænser, de danske korte funktionsbeskrivelser og blodskitsen. Kontroller også med skærmlæser på fysiske telefoner.
