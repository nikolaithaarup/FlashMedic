# Fremgang på flere enheder

## Status på reviewgrenen

VGAS & CRP og Lægemiddelregning gemmer fortsat fremgang på enheden som standard. Synkronisering af de to forløb har sit eget tilvalg, `EXPO_PUBLIC_GUIDED_MODULE_SYNC=true`, ved build. Flaget for Faglig teori står uændret. Der er ikke udgivet regler eller overført elevdata.

For at afprøve synkronisering i et testmiljø skal miljøet have de nye [Firestore-regler](../firestore.rules) og et build med tilvalget slået til. Uden de tilsvarende regler bliver fremgangen på enheden. Ved senere aktivering læser appen den eksisterende fremgang på samme brugers nøgle, næste gang vedkommende åbner modulet.

## Hvilke data følger med?

- Hvert modul har sin egen lokale nøgle `flashmedic:guided-module:v1:<modul>:<bruger>` og en privat samling `flashmedic_users/{uid}/guidedModules/{modul}/evidence`. De to moduler hedder `vgas` og `drug`. Synkronisering sker, mens brugeren har modulets oversigt, lektion eller øvelsesrunde åben.
- En gæsts fremgang forbliver lokal, også når en anden bruger logger ind på samme enhed. Klienten og reglerne kræver en aktiv, ikke-anonym Firebase-konto, samme UID, `synapse_portal_user_id == uid` og `synapse_email_verified == true`. Et lokalt profilnavn eller en administratorrolle giver ingen adgang til andres forløb.
- Et dokument pr. lektion rummer id’er for de viste og gennemførte trin og tidspunkter. Hvert forsøg får sit eget dokument med opgavernes id’er, resultat og tidspunkt. Det gælder også korte teorispørgsmål, repetition og begge afsluttende simulationer. Eleven kan se, om en opgave var rigtig, men indtastede tal og øvrige rå svar overføres ikke.
- Oplysningerne ligger adskilt fra Faglig teori, frie øvelsers tællere og ugens konkurrence. Resultaterne er til elevens egen træning. De kan ikke bruges til bedømmelse eller adgangskontrol.

## Genoptagelse og fejl

Alle ændringer gemmes først lokalt. Når netværket er tilbage, sammenholder appen de lokale data med en serverbekræftet version og samler gennemførte trin fra begge enheder. Ved kontoskift lukker appen den tidligere brugers forbindelse. En forsinket opdatering bliver på den oprindelige ejers nøgle.

Hvis to enheder besvarer samme øvelse forskelligt offline, bevares begge forsøg. Id'et for en øvelsesrunde indeholder både variationen og de valgte opgaver. Dermed kan en delvis repetition fortsætte med samme spørgsmål. Et afsluttet forsøg kan ikke omskrives eller slettes af klienten.

Hvert forsøg kan indeholde op til otte svar, og hver lektion kan rumme op til 32 trin. Ugyldige eller fremmede serverdokumenter springes over. Oversigten viser, om fremgangen er gemt lokalt, afventer synkronisering, er synkroniseret eller kræver opmærksomhed. Modulet læser hele sin egen historik ved genåbning. Før en bred udrulning bør antallet af læsninger og praksis for opbevaring og sletning afklares.

## Kontrol

`npm run test:firestore-rules` kører mod `demo-flashmedic`. [Modultesten](../scripts/testModuleSync.ts) bruger syntetiske identiteter og det rigtige opgavekatalog. Den afprøver bl.a. to enheder, to konti, gæster, kontoskift, samtidige svar under netudfald, afsluttede forsøg og ugyldige dokumenter. En prøvekørsel med de relevante regler og to fysiske testenheder udestår.

Se [den fælles synkroniseringsmodel](THEORY_PROGRESS_SYNC.md) og Firebase om [ejerskab](https://firebase.google.com/docs/firestore/security/rules-conditions), [felter i regler](https://firebase.google.com/docs/firestore/security/rules-fields), [transaktioner](https://firebase.google.com/docs/firestore/manage-data/transactions) og [offlineadgang](https://firebase.google.com/docs/firestore/manage-data/enable-offline).
