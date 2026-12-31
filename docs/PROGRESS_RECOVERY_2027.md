# Fremgang, kontoskift og backup

## Hvad følger med?

| Indhold | På enheden | På andre enheder |
| --- | --- | --- |
| Flashcards og fejlliste | Svar gemmes sammen med ændringen i fejllisten. Gæsten har sit eget lokale lager. | En konto med bekræftet synkronisering henter samme svarhistorik fra Firestore. |
| Resultater fra EKG, VGAS, lægemiddelregning og patientcases | Enhedens tællere bevares. Nye patientcases gemmer en score pr. forsøgs-id sammen med fremgangen. | Statistik viser, om de samlede tællere kunne hentes fra serveren. Detaljer om det enkelte patientforløb følger kun med backup. |
| Ugens spil | Det lokale forsøg bruges ved start, også ved afbrydelse. Et færdigt resultat kan vente i kø. | Ranglisten er autoritativ for indsendte resultater. Gæster har kun et lokalt forsøg. |
| Teori og guidede forløb | Læsestatus, bogmærker, trin, forsøg og svar indgår i backup. | Brug status i det enkelte forløb. En loginbekræftelse alene dokumenterer ingen synkronisering af disse data. |
| Spørgsmålsbank, auskultation og gemte pauser | Findes i lokalt lager og backup. | Overfør med backup. Gemte pauser omfatter flashcards og patientcases. |
| Skillsstationer | Den beskyttede udgave kan gemme og indlæse øvelser og lodtrækning. | Brug samme godkendte testudgave ved import. En udgave uden stationerne afviser sådanne filer. |

En backup indeholder hverken loginoplysninger, profilindstillinger eller mediefiler. Ventende ugeresultater indeholder det kaldenavn, der følger med indsendelsen. Lyd, som ikke allerede er tilgængelig på enheden, kræver forbindelse.

## Gendan på samme konto

1. Vælg **Indstillinger → Eksportér backup**. Gem filen privat. Den er læsbar JSON og indeholder dit konto-id og din læringshistorik.
2. Åbn webappen med samme konto, og vælg **Importér backup**. En gæstefil er knyttet til samme lokale gæsteprofil og samme browserlager. Rydning af browserdata fjerner denne tilknytning.
3. Efter genindlæsning kan du fortsætte fra din gemte pause. Kontrollér status under **Konto** og i **Statistik**, når forbindelsen er tilbage.

En tidligere fil (version 1) kan have blandet data fra flere personer. Kun forsøg i resultatkøen med det rigtige konto-id og forsøgs-id kan indlæses. Ældre fælles summer, fejllister og låse uden sikker ejer overføres ikke. Den oprindelige fil og de gamle lagerværdier bevares.

## Kontrol ved gendannelse

- Version 2 kontrollerer filens ejer, gæstestatus, tilladte nøgler, felter og datatyper. Importen afviser ukendte versioner og beskadigede data. De validerede ændringer skrives i én IndexedDB-transaktion. Skift af konto før skrivning afbryder importen.
- En fil er hverken krypteret eller signeret. Indlæs kun egne filer. Kontrol af felter og konto-id beskytter mod fejl og forveksling, men kan ikke fastslå, hvem der har redigeret en fil uden for appen.
- Et flashcardsvar har ét uforanderligt hændelses-id. Ventende svar bevarer deres id ved genforsøg. Historik fra en tidligere serverforbindelse kan læses offline og kontrolleres mod serveren ved næste fulde synkronisering. Historiske summer sendes aldrig som nye svar.
- Tællere for øvelser beholder deres oprindelige enheds-id. En nyere tæller erstatter den tidligere, hvis både rigtige og forkerte svar er bevaret. Modstridende tællere fra samme enhed afvises.
- Forskellige svar på samme guidede forsøg bevares som separate forløb. Patientcases samles efter forsøgs-id. En gammel samlet tæller uden forsøgs-id kan kun sammenlignes med en anden samlet tæller. For spørgebanken og gæstens kort beholdes den højeste dokumenterede forsøgstæller pr. spørgsmål. To uafhængige historikker uden id kan derfor ikke altid summeres sikkert.
- Gamle låse uden ejer kan ikke bevise et forsøg. Appen bruger egen resultatkø og egen historik fra den relevante uge, også ved nul point. To faner i samme browser kan ikke begge reservere forsøget. To frakoblede enheder kan starte før de kender hinandens historik. Serveren håndhæver én accepteret indsendelse pr. konto, uge og spil.

## Hvornår er en case gemt?

“Case afsluttet” kræver, at enhedens lager har bekræftet både forsøget og den tilhørende score. Først derefter ryddes pausen, hvis den stadig tilhører samme forsøg. Ved afbrydelse kan eleven vælge **Prøv at gemme igen**. Hvis browseren lukkes før bekræftelsen, kan sidste svar skulle gives igen. En anden fanes nyere pause må ikke overskrives. En elev kan bevidst fjerne eller erstatte en pause.

En synkroniseret konto bruger det eksisterende private modulformat. Hvert nyt caseforsøg får en særskilt tæller med et id afledt af case-id og forsøgs-id. Den indeholder antal rigtige og samlede svar. Detaljer om trinene bliver på enheden og i backup. Ved samme pause på to enheder tælles et ens resultat kun én gang. Forskellige scorer for samme forsøg må ikke erstatte hinanden. Ved konflikt viser Statistik den lokale, afventende status. Uafhængige forsøg synkroniseres fortsat. Import afbrydes også, hvis samme forsøgs-id er talt i en ældre enhedssum og i en nyere særskilt score. Bevar begge sikkerhedskopier. To gamle pauser uden forsøgs-id for samme case og måned kan være umulige at skelne fra én kopieret pause. Åbn Statistik efter genforbindelse for at genprøve synkroniseringen. Ved stor historik læser Statistik flere dokumenter end tidligere.

Ældre scorer ligger fortsat i enhedens hidtidige tæller. Appen gætter ikke på manglende bidrag, og den opretter ingen nye point fra de gamle summer. Brug samme eller en nyere testudgave til import af nye backupfiler. Tidligere udgaver kan afvise det nye felt med scorer pr. forsøg.

En ny casepause kan bruges efter rettelser i titel, kilder eller forklaring. Ændringer i scenarie, spørgsmål, måleenheder, svar eller rækkefølge kræver ny start. Gamle pauser uden separat svarversion kan kun fortsætte, når den oprindelige version matcher. Ved genoptagelse af en træningsrunde i spørgebanken kontrolleres allerede valgte svar mod den gemte version. Tidligere registrerede resultater ændres ikke. En redigeret overskrift eller et nyt repetitionslink opretter ikke endnu et guidet forsøg.

## Isoleret test

Kør i projektmappen med installerede projektafhængigheder, Playwright Chromium, Firebase CLI og Java. Testen accepterer kun lokale emulatoradresser. Den bruger to syntetiske konti, anonyme gæster, flere faner og uafhængige browserkontekster. Der ændres ingen regler i produktion.

```sh
firebase emulators:exec --project demo-flashmedic --only auth,firestore "node scripts/testProgressAccounts.mjs"
node scripts/testWeeklyPending.mjs
node --import tsx scripts/validateWeeklySafety.ts
node --import tsx scripts/testAtomicStorage.ts
node --import tsx scripts/testCaseAtomic.ts
node --import tsx scripts/validateProgressSync.ts
```

`assertProgressSettings` i `scripts/testProgressSettings.mjs` tester webappens filvælger, gendannelse og fortsættelse på et lokalt eksportbuild. Den blokerer alle eksterne forespørgsler. En fysisk mobilprøve skal fortsat kontrollere systemets filvælger, afbrydelse, rydning af browserlager og genoptagelse i en installeret PWA.

**ECG recording hold.** The new case-checkpoint variant retains all case and step IDs, with a `contained-v1` image policy and nullable step result: null means an unavailable recording, not an incorrect answer. Eight web image-dependent and 23 native image-dependent positions can be explicitly skipped; the remaining questions and existing schematic web monitors are unchanged. The score, receipt and missed-step list exclude skipped positions. On an exact older checkpoint revision, already answered recording steps are not counted because the displayed source is unproven; all remaining answers and the original attempt ID are retained. Earlier completed records and totals are not altered. Older application versions may not read the nullable checkpoint; use the same or newer build for backup restoration.
