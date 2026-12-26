# Auskultationstræner · 26. december 2026

Åbn **Specialiseret træning → Auskultationstræner** eller `/#/auskultation`. Vercel kræver login til forhåndsvisningen. Inde i FlashMedic kan du vælge **Fortsæt som gæst**. Start med hovedtelefoner og lav lydstyrke.

**50 optagelser** fordelt på 31 lungelyde og 19 hjertelyde. Der er 38 patientklip, heraf 17 fra børn, og 12 undervisningsklip fra University of Michigan. Der er ingen simulatoroptagelser eller genererede lyde. De tre korte scenarier er fiktive.

## Lyttekontrol på fem minutter

1. Åbn **Lydeksempler → Lunger**. Brug pilene ved lyd A. Sammenlign pibelyde med dybe rhonchi. Gå til F01 og F02 under rhonchi for at høre samme åndedrag fra højre og venstre side. Kan du skelne den regelmæssige baggrundstone fra det respiratoriske fund?
2. Lyt til **Krepitation** og derefter P03 under **Fin krepitation**. Er de adskilte knæk tydelige? Tjek, at man kan høre begge fund i P04. P05 og P18 har særlige forbehold.
3. Vælg **Hjerte**. Sammenlign S3 efter S2 med S4 før S1. Lyt til mislyden i U09 fra S1 til S2 og det mere diskrete sus lige efter S2 i U16.
4. Åbn stetoskopet fra **Teori**. Skift mellem de fire hjertepunkter. Lyden skal skifte med markøren og stoppe, når du går tilbage. Prøv også et par punkter på ryggen.
5. Vælg **Lydtræning → Blandet → Udvidet**. Prøv et forkert svar og sammenlign facit med dit valg. Notér klipnummer og tidspunkt ved tvivl om lyd eller facit. Se også [den kliniske gennemgang](auscultation-clinical.md).

## Hvilke klip kan man øve?

**6, 12 eller alle** gælder en enkelt runde. Hvert klip optræder højst én gang pr. runde. Næste runde prioriterer klip, som ikke lige er hørt. Blandet træning fordeler korte runder ligeligt mellem hjerte og lunger. *Alle* bruger hele puljen på det valgte niveau.

| Niveau | Lunger | Hjerte | Blandet |
| --- | ---: | ---: | ---: |
| Introduktion | 19 | 14 | 33 |
| Udvidet | 21 | 15 | 36 |
| Lydeksempler inkl. klip uden point | 31 | 19 | 50 |

| Lydfund | Introduktion og udvidet | Kun udvidet | Kun eksempel |
| --- | --- | --- | --- |
| Normal respirationslyd | L01, L02, L10–L12, P06–P08 | | L07, P09 |
| Pibelyde | L03, P01, P10–P12 | | L09 |
| Dybe rhonchi | P13, P14 | | F01, F02 |
| Krepitation uden undertype | L05, L06, L13, L14 | | |
| Fin krepitation | | P03 som krepitation | P02, P16, P17 |
| Grov krepitation | | | P18 |
| Pibelyde og krepitation | | P04 | |
| Stridor | | | P05 |
| S1 og S2 | H01, H02, H04–H07, U01, U14 | | H03 |
| S3 og S4 | U05 og U03 | | |
| Systolisk mislyd | U06–U09 | | U15 |
| Diastolisk mislyd | | U16 | U13 med åbningsklik |
| Spaltet S2 | | | U19 |

Klippene er forskellige optagelser, men nogle stammer fra samme person. De fire hjertelyde H04–H07 kommer fra samme voksne. P06–P07 og P08–P09 er to par fra hver sit barn. P01 og P10–P12 er fra samme barn, P13–P14 fra et andet. F01–F02 er optaget samtidigt. De andre par er optaget hver for sig. Højderne på figuren er vejledende. Brug ikke forskelle i lydstyrke som mål for luftskifte eller udstråling.

**Afgrænsning.** Rytme og uregelmæssighed, pleural gnidningslyd og svækket eller ophævet respirationslyd gennemgås uden en selvstændig lydprøve. Der er ingen sikkert rytmemærket serie og ingen sikker optagelse af pleural gnidningslyd. Stridor vises med forbehold for fase og placering. Der gives ingen point for at skelne fin fra grov krepitation eller for at gætte en klapdiagnose.

## Seks lektioner

1. Sådan lytter du på lungerne
2. Normal respiration, pibelyde og stridor
3. Knitren, gnidning og svækkede lyde
4. Hjertets lytteområder og toner
5. Systoliske og diastoliske mislyde
6. Fra fund til overlevering

## Filer og kontrol

- [Lydmanifest](../src/features/auscultation/manifest.json) og [kildekontrol](auscultation-audio-review.md). Patientklip under CC BY 4.0. [Michigan-klip](auscultation-michigan.md) under CC BY-SA 3.0. [Anatomiske illustrationer](auscultation-anatomy.md) under CC BY 4.0.
- [Lyttegrænser](auscultation-listening.md) på 2,4–6,1 sekunder. MP3-filerne fylder tilsammen 2.776.104 byte og hentes enkeltvis fra samme websted. De kræver forbindelse. Fejl kan forsøges igen eller springes over uden point.
- Kør `npm run test:auscultation`, `npm run release:check`, `npm run build:web` og `npm run test:auscultation-browser` med Playwright som i PWA-kontrollen. Browserprøven bruger syntetisk gæsteadgang og lokale mediefiler. Den fordeler fuld afspilning af alle lydklip på tre skærmstørrelser. WebKit på Linux er ikke en fysisk iPhone.
- Webudgave med samme lokale nøgle for hver bruger eller gæst. Ingen migrering, nye Firebase-regler, nye fortællerstemmer eller ændringer af den native app. Den faglige gennemgang bygger på kilder og AI-assisteret gennemlytning. Der foreligger ingen uafhængig klinisk godkendelse.
