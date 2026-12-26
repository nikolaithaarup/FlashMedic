# Brystkassens lyttepunkter

De tre illustrationer er tilpasset FlashMedic med udgangspunkt i to anatomiske vektortegninger fra DataBase Center for Life Science (DBCLS). Lyttepunkterne viser, hvor stetoskopet placeres på brystvæggen. De angiver hverken hjerteklappernes anatomiske placering eller en bestemt patients anatomi.

## Kilder og licens

Kontrolleret 26. december 2026. Begge originaler er © 2022 DBCLS TogoTV, tegnet af erico og redigeret af Hiromasa Ono. [Udgiverens licensvilkår](https://togotv.dbcls.jp/en/faq.html) bekræfter, at [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) tillader bearbejdning og videreudgivelse, også kommercielt. Bevar kreditering, kilde- og licenslink samt oplysning om ændringer. DBCLS har ikke godkendt lyttepunkterne. Appen viser kreditering og links i kildeoversigten.

| Original | Udgiver og hentet SVG | SHA-256 for SVG |
| --- | --- | --- |
| Anterior view of thoracic skelton | [TogoTV 2022.076](https://togotv.dbcls.jp/en/togopic.2022.076.html) · [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:202204_Anterior_view_of_thoracic_skelton.svg) · [fil](https://upload.wikimedia.org/wikipedia/commons/4/43/202204_Anterior_view_of_thoracic_skelton.svg) | `6e8613515d5b7df6fb658c1cc12629069daf69ffd24d9ff5a88b4067138e3e4f` |
| Posterior view of thoracic skelton | [TogoTV 2022.075](https://togotv.dbcls.jp/en/togopic.2022.075.html) · [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:202204_Posterior_view_of_thoracic_skelton.svg) · [fil](https://upload.wikimedia.org/wikipedia/commons/f/f7/202204_Posterior_view_of_thoracic_skelton.svg) | `f6eb781a1d338eec28e260d02825f153def685fd7c04caaec023e83950608ceb` |

De nye illustrationer i [public/auscultation/anatomy](../public/auscultation/anatomy/) er eksporteret som WebP i 1080 × 900 px. Farver, gennemsigtighed og beskæring er tilpasset. Kroppens omrids, luftveje, lungefelter, hjerte, kraveben og skulderblade er tilføjede, skematiske lag. Lyttepunkter og sideangivelser ligger oven på figurerne og skalerer med dem.

| Fil | Grundlag og tilpasning | SHA-256 for WebP |
| --- | --- | --- |
| front.webp | TogoTV 2022.076 · brystkassen forfra med kraveben og lungefelter | `6bd8179c7222a03b92859471db124e4295de4bc150dbbb3e9e9a9d626047a6b8` |
| back.webp | TogoTV 2022.075 · brystkassen bagfra med skulderblade og lungefelter | `5b9463ac779eb794f09d0af87d8e33e09348ec4e1a5048a6f8ffc66a2b60293b` |
| heart.webp | TogoTV 2022.076 · forstørret udsnit med hjertet fremhævet og stiplet markering af venstre medioklavikulærlinje | `3f63d51ed506e6af64077fc98a29e7d23de5ef1aa7c0241845ceb01229b0e67e` |

## Faglig afgrænsning

- **Lunger.** Tre par punkter fortil og tre par bagtil illustrerer sammenligning fra side til side i samme højde. Fortil begynder man under kravebenene. Bagtil ligger de øverste punkter mellem skulderbladene og rygsøjlen, de nederste under skulderbladene. Undgå at lytte direkte på knogle. Øvelsen viser et udvalg af lyttefelter. Se [OpenStax, Clinical Nursing Skills, afsnit 23.3, figur 23.14](https://openstax.org/books/clinical-nursing-skills/pages/23-3-breath-sounds-and-lung-assessment). Punkt 1–2 og 3–4 bagtil er par fra hver sit barn. De eksakte højder er illustrative. Fortil er punkt 1–2 fra brystet, mens punkt 3–6 viser rækkefølgen med lyde fra ryggen. Kildens optagelsessted vises ved valg af punkt.
- **Hjerte.** A og P ligger i andet interkostalrum ved henholdsvis højre og venstre brystbenskant. T ligger i fjerde interkostalrum ved venstre brystbenskant. M ligger i femte interkostalrum under midten af venstre kraveben. Se [Open RN, Nursing Skills, kapitel 9, figur 9.8](https://www.ncbi.nlm.nih.gov/books/NBK593199/?report=reader). Den forstørrede visning adskiller de to øverste trykfelter på små skærme. H04–H07 er optaget i de fire områder hos én voksen. Lydstyrken er justeret særskilt for hvert punkt.

Tværsnittet i [første lektion](../src/features/auscultation/LessonFigure.tsx) er en original vektortegning af stetoskopets membran, hud, ribben, mellemribsmuskler og lunge. Det viser kontaktfladen skematisk. Lagene er ikke gengivet i målestoksforhold.

## Visuel og teknisk kontrol

[Koordinaterne](../src/features/auscultation/listening.ts) og [trykfelterne](../src/features/auscultation/Torso.tsx) følger en fælles flade på 360 × 300 enheder. Centrum af hvert punkt er kontrolleret mod mellemrum i ribbenslaget. Højre og venstre følger patienten. I en separat komponenttest i Chromium og WebKit kunne alle 16 punkter vælges ved tryk og med Enter ved 320, 390 og 1280 px. Hvis en illustration mangler, erstattes den af en liste med de samme lyttepunkter. Uafhængig klinisk godkendelse udestår.
