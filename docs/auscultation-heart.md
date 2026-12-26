# Hjertelyde fra voksne

Mohammad Fraiwan, Ali Ibnian og Nishi Haider (2025). [A Dataset of Heart Sound Regurgitation of Patients with Heart Valve Disorders, version 1](https://data.mendeley.com/datasets/jfbdvjw6sf/1), DOI 10.17632/jfbdvjw6sf.1. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) tillader deling og bearbejdning, også kommercielt. Angiv ophav, kilde, licens og ændringer. [Artiklen](https://doi.org/10.1016/j.dib.2025.112081) oplyser, at deltagerne gav informeret samtykke, og angiver etisk godkendelse 91/136/2020. De individuelle samtykkeerklæringer er ikke tilgængelige for kontrol.

| Klip | Område | Række i regnearket | Nr. i ZIP | Steth | Echo |
|---|---|---:|---:|---|---|
| h01 | Aorta | 154 | 178 | N | N |
| h02 | Pulmonal | 91 | 140 | N | N |
| h03 | Trikuspidal | 64 | 121 | N | N |
| h04 | Aorta | 70 | 127 | N | N |
| h05 | Pulmonal | 71 | 126 | N | N |
| h06 | Trikuspidal | 72 | 326 | N | TR grad 0 |
| h07 | Mitral | 73 | 26 | N | MR grad 0 |

h01–h03 kommer fra tre forskellige voksne. h04–h07 er fire separate optagelser fra samme voksne. Lyt til toneparrene og pauserne. Lydstyrken er justeret særskilt for hvert klip. Sammenlign derfor klang og timing. Klippene kan ikke bruges til at vurdere absolut lydstyrke eller udstråling. Punkterne på figuren viser de sædvanlige lytteområder. Kilden angiver kun området.

## Kildekontrol

- [Det officielle ZIP-arkiv](https://data.mendeley.com/public-api/zip/jfbdvjw6sf/download/1) indeholder 400 WAV-filer. Artiklen opregner 399 og omtaler tre områder. Vi har brugt filernes egne områdekoder og sammenholdt hver optagelse med deltageren og området i `Heart Data_Annotation.xlsx`. Regnearket angiver udtrykkeligt P som pulmonalområdet. Tabellen tæller fra 1 med overskriftsrækken og regnearket som henholdsvis første række og første fil i ZIP-arkivet.
- Alle syv optagelser har et normalt lokalt fund ved stetoskopi (Steth N). Grad 0 ved ekkokardiografi betyder et minimalt fund (trace). Det giver ikke i sig selv belæg for en hørbar mislyd. Undgå at konkludere, at patienten har et normalt hjerte. De undersøgte mislyde havde enten støj eller utilstrækkeligt tydelig timing. Der er heller ikke tildelt rytmediagnoser.
- Kildens Extended-filter er bevaret. Klippene er beskåret, niveaujusteret med fast forstærkning og konverteret fra 4 til 16 kHz, MP3 mono. Tidsrum, forstærkning, bithastighed og SHA-256 for hver fil fremgår af manifestet. Ingen efterfølgende støjreduktion. Der kunne ikke høres tale i de udvalgte udsnit. h03 har hørbar vejrtrækning og anbefales kun som reference.
- Regnearkets SHA-256 er `3ccd977db66cb3edcd25b5998a0e0c8eec05d2f2cc9a47e60cb5f42f9d021d00`. Afspilleren viser hverken deltager-id, køn eller præcis alder.

## Klinisk lyttekontrol

Lyt med hovedtelefoner og lav startlydstyrke. Kan S1 og S2 genkendes over flere cyklusser i hvert klip, også den svagere anden tone i h01 og h06? Er forskellene mellem h04–h07 forståelige som separate optagelser? Er der tale, kontaktstøj eller andre forstyrrende lyde? Kontrollen af lyd og annotering er ikke en selvstændig klinisk godkendelse.
