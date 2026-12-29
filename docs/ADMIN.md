# FlashMedic · Administration

Den godkendte ejer kan åbne **Administration** fra skjoldet på forsiden eller under **Indstillinger → Konto**. På computer står der **Admin** ved skjoldet. Alle fire faner er skrivebeskyttede.

- **Overblik** viser konti, ugens deltagelse og nye supportbeskeder.
- **Brugere** søger i navn og e-mail. Tryk på en bruger for at se kontodetaljer.
- **Aktivitet** viser synkroniserede svar og fire ugers deltagelse.
- **Historik** viser afsluttede udfordringer fra og med uge 1 i 2026, nyeste uge først. Hver række viser uge og ISO-år. På telefonen står tallene under hver titel. På større skærme står de i kolonner.

Pilene skifter side med op til seks brugere eller uger ad gangen. Søgning og sidetal bevares, når du skifter fane. Knappen **Opdater oplysninger** henter den viste side igen. Når appen går i baggrunden, fjernes rækkerne fra visningen. Ved retur kontrollerer serveren adgangen igen.

## Adgang ved en godkendt udgivelse

1. Vælg ejerens eksisterende FlashMedic-konto i Firebase Authentication. Brug som udgangspunkt **én** servervariabel, `FLASHMEDIC_ADMIN_UID`, med kontoens nøjagtige UID. Portal opretter samme UID i FlashMedic efter godkendt e-mail-login.
2. Hvis UID ikke er tilgængeligt, kan serveren i stedet bruge `FLASHMEDIC_ADMIN_EMAIL` med én verificeret adresse. Denne mulighed gælder kun, når UID ikke er angivet. Adressen skal passe både i den verificerede token og i en frisk, aktiveret Firebase-konto med verificeret e-mail. Sammenligningen ignorerer store og små bogstaver samt omgivende mellemrum. Den udvider ingen aliaser.
3. Begræns konfigurationen til det godkendte servermiljø. Hold identiteten ude af kildekode, webpakken og alle `EXPO_PUBLIC_*`-variabler. Uden konfiguration er adgangen lukket. Brug kun syntetiske konti og isolerede data til test.
4. Kontrollér den eksisterende serveridentitets læserettigheder. Den skal kunne læse Firebase-brugere med [`firebaseauth.users.get`](https://firebase.google.com/docs/projects/iam/permissions) og hente Firestore-aggregater med [`datastore.entities.get` og `datastore.entities.list`](https://docs.cloud.google.com/firestore/native/docs/security/iam). Adminfunktionen har hverken behov for adgang til adgangskodehash eller ret til at ændre brugere. Ingen klientregler til administration er nødvendige.

[`POST /api/admin`](../api/admin.ts) validerer Firebase ID-tokenen og [kontrollerer tilbagekaldelse](https://firebase.google.com/docs/auth/admin/manage-sessions) for hvert kald, inklusive `capability`. Den kræver Portal-login med `custom`, `synapse_email_verified` og samme bruger-id i `synapse_portal_user_id` og tokenens UID. En lokal profil, et kaldenavn eller en selvvalgt rolle giver ingen adgang. Browserkald med fremmed oprindelse afvises. Alle API-svar har `Cache-Control: no-store`. Anmodningskroppen rummer kun operation og eventuelt side og søgetekst. API-koden logger hverken token, søgninger eller brugerdata.

Fjern begge servervariabler i den relevante udgivelse for at lukke adgang. Ved en kompromitteret konto kan en projektadministrator også tilbagekalde Firebase-sessionerne. Adgang kontrolleres på ny ved næste kald.

## Læs tallene korrekt

| Visning | Kilde og afgrænsning |
| --- | --- |
| Tilmeldte | [Firebase Auth](https://firebase.google.com/docs/auth/admin/manage-users) med e-mail, telefon, tilknyttet loginudbyder eller verificeret Portal-identitet. Listen viser op til seks tilmeldte pr. side med navn, e-mail, oprettelsesdato, seneste login og kontostatus. Kun felter, der findes i Firebase, kan vises. Et lokalt kaldenavn indgår ikke. |
| Anonyme | Et estimat. [Admin SDK's UserRecord](https://firebase.google.com/docs/reference/admin/node/firebase-admin.auth.userrecord) mangler klientens `isAnonymous`. Konti med loginhistorik og uden identitetsoplysninger eller særlige attributter tælles som sandsynlige gæster. Tvivlstilfælde vises separat. FlashMedic kan oprette en anonym forbindelse inden valg af login. En person kan derfor have flere registreringer. Gæster, som kun findes lokalt, kan ikke tælles. |
| Seneste 30 dage | Antal tilmeldte med oprettelse eller seneste login inden for 30 døgn. En gemt session kan bruges uden nyt login. Deaktiverede konti tælles i deres respektive gruppe og vises også særskilt. |
| Aktivitet | Summen af `total` på tværs af synkroniserede `moduleDevices` for lægemiddelregning, VGAS, EKG og patientcases. Flashcards tæller `progressEvents` af typen `attempt`. Importerede startsaldi, nulstillinger og markerede fejl bidrager ikke til flashcardtallet. Der registreres ingen nye besøg eller klik. En case kan give flere svar. Ubesvarede læsetrin, rent lokale øvelser og afventende synkronisering indgår ikke. |
| Ugentlige udfordringer | Deltagere tæller brugerposter i `weekly_leaderboards/{uge}/users`. Indsendelser tæller accepterede spil i `weekly_score_submissions` for det kanoniske uge-id. En person kan spille flere spil. Ældre resultater uden for disse samlinger indgår ikke. Kalenderen følger dansk tid. |
| Historik | Ugen flytter til arkivet mandag kl. 00.00 dansk tid. Titlen hentes fra `weekly_index/{uge}`. Mangler titlen, bruges den præcise ugenøgle i [den indbyggede kalender](weekly-2027.md) for uge 53 i 2026 og uge 1–52 i 2027. Ældre resultater tæller brugerposter i `weekly_results/{uge}/users` og vises særskilt for at undgå dobbelttælling. Nøgler uden årstal som `week_06` udelades. Historikken hentes først ved åbning af fanen. |
| Support | Antal dokumenter med `status == new` i `support_messages`. Beskeder og afsenderoplysninger bliver i den [private supportindbakke](SUPPORT.md). |

## Hvilke uger kan genbruges?

Se efter lave deltagerantal og kontrollér også kolonnen med ældre resultater. **0 deltagere** kræver, at ugen findes i indekset eller i den indbyggede kalender, og at alle tre optællinger lykkes og giver nul. En godkendt indsendelse med 0 point tæller stadig som et spil. Tallene siger intet om lokale spil eller antallet af personer, der så opgaven.

- **Kun ældre resultater** viser antallet af ældre brugerposter, når der mangler nyere registreringer.
- **Mangler i arkivet** betyder, at der hverken findes en ugepost, en indbygget udfordring eller registrerede resultater for ugen.
- **Tal kan ikke bekræftes** betyder, at en kilde ikke kunne læses, eller at optællingerne ikke stemmer overens.

Undlad at tælle de tre sidste grupper som ubesvarede. Historikken ændrer hverken opgaver, kalender eller resultater.

## Drift og kontrol

- Oversigt og brugersøgning læser højst ti sider à 1.000 Firebase-konti pr. kald. Hvis der findes flere, markeres både søgning og optælling som ufuldstændig. Hvis en datakilde fejler, vises en streg i stedet for nul.
- Firestore beregner [summer og antal](https://firebase.google.com/docs/firestore/query-data/aggregation-queries) på serveren. Kontrollér ved udgivelse [enkeltfeltsindekser med samlingsgruppens rækkevidde](https://firebase.google.com/docs/firestore/query-data/index-overview) i stigende retning for `progressEvents.type` og felterne `drug.total`, `vgas.total`, `ekg.total` og `cases.total` i gruppen `moduleDevices`. Førstnævnte er gruppen `progressEvents` med feltet `type`. Bevar andre eksisterende indeksindstillinger.
- Mangler et modulindeks, kan serveren læse udelukkende de manglende tællerfelter fra op til 201 enhedsdokumenter. Summen vises kun ved højst 200 dokumenter. Mangler indekset til flashcards, forbliver tallet utilgængeligt. Emulatortest dokumenterer ikke et produktionsprojekts indeksstatus.
- Kør `npx tsx scripts/testAdmin.ts` med de syntetiske identiteter. Kør `npx tsx scripts/testAdminStore.ts` i projektets isolerede Firestore-emulator med `demo-flashmedic` på `127.0.0.1:8087`. Testene kræver ingen rigtige brugeroplysninger.
- Kør `node scripts/testAdminBrowser.mjs` med Playwright og Chromium. Den lokale visning erstatter Firebase og API med syntetiske svar og kontrollerer alle fire faner, sideskift, opdatering, kontoskift og tilbagekaldt adgang. Funktionen `assertAdminBrowser` kan også køres med WebKit.
