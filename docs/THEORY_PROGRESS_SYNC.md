# Synkronisering af guidede forløb

## Status pr. 15. december 2026

Funktionen er implementeret og afprøvet med syntetiske konti i Firestore-emulatoren. Ved den ejer-godkendte teoriudgivelse 17. december 2026 forbliver den offentlige synkronisering deaktiveret: en offentlig webbuild gemmer lokalt pr. ejer og opretter ingen forbindelse til denne samling. Der er ikke udrullet Firebase-regler eller flyttet elevdata som led i arbejdet.

En beskyttet webbuild kan først synkronisere mod en rigtig database, når det pågældende Firebase-projekt har reglerne for `guidedLearning`. Indtil da gemmes fremgangen på enheden. Ved manglende adgang viser teorioversigten, at synkronisering ikke er tilgængelig. En Vercel-udrulning ændrer ikke Firestore-regler.

## Ejerskab og indhold

- Den eksisterende lokale nøgle er `flashmedic:theory-course:v1:<encoded-owner>`. En gæsts data bliver på gæstens nøgle. Når brugeren logger ind, læses den tilhørende kontos nøgle. Der foretages ingen automatisk sammenlægning af en gæst og en konto.
- En gemt profil kan bruges til at læse lokal fremgang offline. Den giver i sig selv ingen adgang til Firestore. Klienten afviser gæster og kræver en aktiv Firebase-bruger med samme UID, `synapse_email_verified == true` og `synapse_portal_user_id == uid`. Reglerne håndhæver ejer og verificeret identitet ved hver læsning og skrivning og afviser anonyme sessioner.
- Stien er `flashmedic_users/{uid}/guidedLearning/{key}`. Ét dokument pr. emne indeholder viste og gennemførte trin, bogmærke og seneste position. Ét dokument pr. testforsøg indeholder tidspunkter og resultat pr. spørgsmål med fagbegreb og henvisning til repetition. Rå svar, fritekst, personlige profilfelter, ukendte lokale udvidelser og lyd indgår ikke.
- Arkivets læsemarkeringer, spørgsmålstræning, konkurrencer, statistik og fortællepiloten har ingen andel i disse data. En elev kan skrive til egne øvelsesdata. De må ikke bruges til kompetencegodkendelse, karakterer eller ranglister.

## Når flere enheder ændrer det samme emne

1. Appen gemmer først handlingen i en atomisk lokal opdatering. Hele den gemte fremgang fungerer som kø. En lukket app skal derfor ikke gemme endnu en separat liste for at kunne genoptage afventende ændringer.
2. Ved login, genforbindelse og efter lokale ændringer sammenholdes den aktuelle lokale værdi med et serverbekræftet øjebliksbillede. Et svar fra Firestores cache kan ikke udløse en sammenlægning alene. Der skrives kun ændrede dokumenter, i transaktioner på højst 30 ad gangen. Hvis en anden enhed i mellemtiden har ændret et dokument, indlæses data på ny.
3. Visninger og gennemførte trin samles uden dubletter. Bogmærke og position har hvert sit tidsstempel. En senere visning kan derfor ikke gendanne et fjernet bogmærke. Ved præcis samme tidspunkt vinder fjernelse af bogmærket, og trin med det alfabetisk sidste id vælges. Seneste emne følger aktivitetstidspunktet. Enheder med forkert ur kan vise forkert seneste position. Oprindelige poster mangler separate tidsstempler, så deres aktivitetstid bruges for gemte bogmærker og positioner. Et oprindeligt fravær af bogmærke kan ikke skelnes fra et tidligere fravalg.
4. Et testforsøg kan kun udvides, hvis tidligere svar bevares i samme rækkefølge. Afsluttede forsøg kan ikke ændres eller slettes af klienten. Ved forskellige svar i samme genoptagne forsøg gemmes begge forløb som hver sit forsøg. Hvis kun det ene er afsluttet, kan det andet fortsættes. Et usendt svar på en anden enhed vises aldrig som begrundelse for resultatet fra den første.
5. Under et kontoskift afbrydes lytteren og planlagte forsøg. Forsinkede svar kontrolleres mod den aktuelle session, før lokal sammenlægning, visning og skrivning. En allerede påbegyndt lokal besvarelse tilhører fortsat sin oprindelige ejer.

## Fejl og afgrænsning

Reglerne begrænser version, felter, typer og størrelse, tillader kun voksende mængder af trin og beskytter tidligere testsvar. Klienten validerer desuden bl.a. svarenes unikke spørgsmåls-id'er og sammenhængen mellem emne og forsøg. En ugyldig eller fremmed version af et serverdokument springes over uden overskrivning. Andre gyldige data kan stadig synkroniseres. Ved ulæselige lokale data bevares originalen.

Klienten forsøger igen ved midlertidige fejl efter 1, 2, 4 og 8 sekunder. Fejl i adgangsrettigheder eller data starter ingen gentagen forespørgsel. Et nyt login, et fornyet token, en genåbning eller genetableret netforbindelse på web kan starte en ny session. Den underliggende Firestore-lytter genopretter selv forbindelsen efter netudfald.

Version 1 understøtter op til 32 trin pr. emne og otte svar pr. testforsøg. Hvis et senere forløb overskrider grænserne, skal format og regler gennemgås først. Den første indlæsning omfatter hele kontoens historik. Mål antallet af læsninger og størrelsen på den lokale historik ved en større pilot. En særskilt aftale om opbevaring og sletning af kontodata er nødvendig inden bred brug.

## Verifikation

- `npx tsx scripts/testTheoryCatalogueSync.ts` afprøver alle emner med lokale data fra version 1. På en tom enhed skal eleven kunne se tidligere fejl, fortsætte et nyt forsøg fra det sidste ubesvarede spørgsmål og afslutte det uden at miste det første resultat. Lokale kladder må ikke følge med.
- `npm run test:firestore-rules` anvender `demo-flashmedic`. Testen følger to enheder, to konti og gæster. Den dækker bl.a. frakobling og genforbindelse, forskellige svar på samme spørgsmål, kontoskift midt i en forsinket opdatering, uautoriseret adgang, ødelagte serverdata og beskyttelse af afsluttede testsvar.
- `npx tsx scripts/testAtomicStorage.ts` bruger testdatabasen fra `fake-indexeddb`. Browserkontrollen i `scripts/testTheoryLearningStorage.mjs` bruger den rigtige React-hook og Chromiums IndexedDB, herunder forsinkede kald, genindlæsning, flere faner og tilbagevenden til samme konto.
- Emulatoren tester regler og klient med syntetiske identiteter. Kontologin på to fysiske enheder med den beskyttede udgave og de tilsvarende serverregler er endnu ikke efterprøvet.

## Firebase-kilder

[Ejerskab i regler](https://firebase.google.com/docs/firestore/security/rules-conditions), [felter og typer](https://firebase.google.com/docs/firestore/security/rules-fields), [verificerede tokenfelter](https://firebase.google.com/docs/auth/admin/custom-claims), [transaktioner og konflikter](https://firebase.google.com/docs/firestore/manage-data/transactions) og [serverdata kontra cache](https://firebase.google.com/docs/firestore/manage-data/enable-offline).
