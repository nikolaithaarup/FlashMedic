# Billedøvelser i teori

Åbn **Billedøvelser** fra et emne, og prøv tre opgaver uden point. Eleven kan lukke øvelserne når som helst. Svarene tilhører kun det åbne vindue. Den almindelige prøve, gennemførsel, lokal lagring og synkronisering ændres ikke.

## Hvad eleven ser

| Trin | Handling | Feedback |
| --- | --- | --- |
| Find området | Sæt en nål med mus eller finger. Brug **Vælg med bogstaver** ved behov. Små eller tvetydige områder har kun bogstaver. | En åben ring viser dit tryk. Spidsen ved A viser et eksempel på en korrekt placering. |
| Genkend strukturen | Vælg navnet på den struktur, som spidsen fra A rammer. Skift mellem udsnit og hele figuren. | Det valgte og det rigtige svar vises med en kort forklaring. |
| Forbind tre punkter | Vælg et bogstav og derefter et navn eller en funktion. Det næste ledige bogstav vælges automatisk. Ret ved at vælge et bogstav igen. | Alle tre svar vises med rettelser. Tryk på et svar for at læse forklaringen. |

Eleven trykker selv på **Tjek svar**, derefter **Næste** eller **Tilbage til teori**. Bogstaverne blandes uafhængigt af svarmulighederne. Der er tekstalternativer til markørerne, og beskrivelsen af placeringen adskilles fra facit.

## Omfang og genbrug

Kør `npx tsx scripts/testVisualPractice.ts` fra projektets rod. Ved gennemgangen omfattede øvelserne 89 emner med 267 opgaveplaceringer. Der var 125 forskellige kombinationer af opgavetype, figur, mål, distraktorer og navne eller funktioner. Beslægtede emner genbruger opgaver. 87 af 89 sæt anvender mindst to forskellige figurer. Hjerteanatomi og appendicitis bruger hver én gennemgående figur med skiftende fokus.

53 opgaver tilbyder fri placering på 17 mål. I 28 af de afsluttende opgaver skal eleven forbinde strukturer med deres funktion. Øvelserne er valgt til emner, hvor genkendelse af en struktur eller dens funktion er fagligt relevant. Samtaleteknik og jura har eksempelvis ingen anatomiske opgaver.

### Kilder

For de 28 eksisterende illustrationer deler øvelserne koordinater, danske beskrivelser, forklaringer og kildeoplysninger med teorilektionerne. Ophav er Servier Medical Art / Les Laboratoires Servier (CC BY 4.0) og Ryan Kissinger / NIAID Visual & Medical Arts (public domain). Originalerne er uændrede. Udsnit og markeringer er midlertidige lag. Originaladresser, ophav, licenser og filkontrol findes i [illustrationsregisteret](THEORY_ILLUSTRATIONS.md), [grundfag](THEORY_FOUNDATION_ILLUSTRATIONS.md), [mor og barn](THEORY_MATERNAL_CHILD_ILLUSTRATIONS.md) og [eksterne illustrationer](THEORY_EXTERNAL_ILLUSTRATIONS.md). Opgaver afviser figurer mærket `exploration-only`.

[Mikroskopifoto af Wright-farvet blodudstryg](https://commons.wikimedia.org/wiki/File:WBC_%28neutrophil%29_at_centre%2C_numerous_erythrocytes_and_platelets_%28dot_like_bodies%29_in_Wright%27s_stained_peripheral_blood_smear_%28PBS%29_microscopy.jpg) af Ajay Kumar Chaurasiya er hentet fra Wikimedia Commons under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). [Den lokale original](../assets/images/theory-medical/practice/blood-smear.jpg) måler 3264 × 2448 pixel. Fotoet er uændret. Visningen med udsnit og markeringer deles under samme licens.

Bogstaverne viser eksempler på en erytrocyt, en neutrofil granulocyt og en trombocyt i samme synsfelt. Der er adskillige røde blodceller og blodplader på billedet. Derfor vælger eleven mellem tre markeringer i stedet for at skulle gætte, hvilken celle et frit tryk ville godkende. Med **Skjul markeringer** kan eleven undersøge cellerne uden bogstaver og streger. **Vis hele** viser hele fotoet.

### Faglig baggrund

- [American Society of Hematology, Blood Basics](https://www.hematology.org/resources/patients/blood-basics) beskriver blodets bestanddele og funktioner.
- [Genesee Community College, Anatomy and Physiology II Histology, Neutrophil](https://faculty.genesee.edu/gwglaser/AP2/Neutrophil--.htm) viser kendetegn i et farvet blodudstryg.

## Kontrol og forbehold

Den automatiske test indlæser de faktiske emner og billeddata. Den kontrollerer svar, omvalg, bogstaver, blodfotoets kontrolsum og plads til adskilte knapper på mindst 44 punkter ved fem vinduesstørrelser. To korrekte og tre forkerte tryk er udpeget på originalbilledet for hvert af de 17 øvefelter. Testen gennemgår desuden alle pixelcentre på billeder med flere felter for at fange overlap.

Ved den manuelle gennemgang blev øvefelterne tilpasset de synlige strukturer. Særlige kontrolpunkter er foden ved placenta, tænderne ved tungen, fedtvævet under dermis og grænsen mellem stor- og lillehjernen. På billeder med flere felter er der plads mellem eksempelvis leveren og galdeblæren. En separat komponentprøve i Chromium og WebKit ved 320 × 568, 390 × 844 og 1280 × 800 dækkede alle tre trin i ni emner, inklusive bedømmelse af de tidligere fejlagtigt accepterede tryk på fod, tænder og fedtvæv.

Felterne for fri placering er omtrentlige øvefelter på bestemte tegninger. Et tryk ved kanten kan være anatomisk rimeligt og stadig ligge uden for feltet. Derfor beder opgaven om feltets midte, giver mulighed for bogstavvalg og indgår ikke i bedømmelsen. Underviseren bør efterse felternes grænser, de korte funktionsbeskrivelser og placeringen af markeringerne på blodfotoet. Kontroller også med skærmlæser på fysiske telefoner.
