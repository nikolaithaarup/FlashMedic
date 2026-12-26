# Auskultationstræner · 26. december 2026

Til faglig gennemgang i FlashMedic PWA. Åbn **Specialiseret træning → Auskultationstræner** eller `/#/auskultation`. Vercel kræver login til forhåndsvisningen. Derefter kan man bruge FlashMedic som gæst. GitHub-projektet og de 50 lyduddrag på grenen er offentligt tilgængelige. Denne version omfatter hverken udgivelse på main, ændringer i Firestore eller en ny app til App Store.

**Afvent offentlig udgivelse.** Kildeannotationerne er kontrolleret for alle 50 klip. Forskerne angiver CC BY 4.0, men vi har ikke fundet dokumentation for retten til at videreudgive træningsdukkens indbyggede lydprogrammer. Få skriftlig afklaring for de 36 simulationer før frigivelse, også ved gratis brug. Se [lydrettigheder og kontrol af kildedata](auscultation-audio-review.md).

## Gennemgang på fem minutter

1. **Teori** · Åbn første lektion. Tryk på punkterne fortil og bagtil. Sammenlign samme niveau på patientens højre og venstre side. Gå videre, mens et klip spiller. Lyden skal stoppe. Vælg **Øv lyttepunkter** efter lektionen. I fjerde lektion kan man afprøve de fire lytteområder på hjertet og sammenligne S3 med S4.
2. **Lydeksempler** · Vælg en lyd, og skift mellem A og B. Brug pilene til at vælge et andet eksempel på A. A kan fx være fin krepitation og B grov krepitation. Infoikonet på trænerens forside viser kilder og licenser.
3. **Lydtræning** · Vælg **Blandet → Udvidet**. Et kort tryk på afspilning åbner ikke svarene. [Lyttetiden](auscultation-listening.md) tilpasses hvert klip. Prøv at svare forkert, og skift mellem opgavens optagelse og et eksempel på dit svar. **Ny runde** bevarer niveau og lydvalg. Hver runde har seks forskellige klip.

Stetoskopet kan bruges direkte på trænerens forside. Vælg **Øv lyttepunkter med stetoskopet** i teorien eller før en runde for at åbne de tre valgfrie øvelser *Åndenød efter oprydning*, *Vågnet med åndenød* og *Besvimelse på trappen*. Det er undervisningssimulationer med selvstændige optagelser fra en træningsdukke. På ryggen genbruges lydklip fra tilsvarende niveauer fortil. Respirationsfrekvens og puls i klippene kan afvige fra de fiktive patienters tal. Se [illustrationer, lyttepunkter, licenser og tilpasninger](auscultation-anatomy.md).

## Seks lektioner

I alt 29 trin med interaktive figurer, korte lyduddrag og seks opgaver med enkeltvalg, flervalg, rækkefølge og klassifikation. Se [fagligt grundlag, facit, afgrænsninger og kliniske kilder](auscultation-clinical.md).

1. Sådan lytter du på lungerne
2. Normal respiration, pibelyde og stridor
3. Knitren, gnidning og svækkede lyde
4. Hjertets lytteområder og toner
5. Systoliske og diastoliske mislyde
6. Fra fund til overlevering

## Lydudvalg til forhåndsvisning

[Manifest pr. klip](../src/features/auscultation/manifest.json) · [MP3-filer](../public/auscultation/v1/). Sidste kolonne er en delmængde af de tre foregående. Et klip i en bedømt øvelse er udvalgt til afprøvning, og udvalget afventer uafhængig klinisk godkendelse.

| Kildens fund | Voksne patienter | Børn | Træningsdukke | Til lydquiz |
| --- | ---: | ---: | ---: | ---: |
| Normal respirationslyd | 2 | 0 | 6 | 4 |
| Pibelyde | 2 | 1 | 6 | 5 |
| Dybe rhonchi | 0 | 0 | 2 | 2 |
| Krepitation uden undertype | 2 | 0 | 0 | 2 |
| Fin krepitation | 0 | 2 | 2 | 3 |
| Grov krepitation | 0 | 0 | 2 | 1 |
| Pibelyde og krepitation i forskellige dele af klippet | 0 | 1 | 0 | 1 |
| Stridor | 0 | 1 | 0 | 0 |
| Pleural gnidningslyd | 0 | 0 | 2 | 0 |
| Svækket eller ophævet respirationslyd | 0 | 0 | 0 | 0 |
| S1 og S2 | 3 | 0 | 4 | 4 |
| S3 | 0 | 0 | 2 | 2 |
| S4 | 0 | 0 | 2 | 1 |
| Systolisk mislyd | 0 | 0 | 6 | 1 |
| Diastolisk mislyd | 0 | 0 | 2 | 0 |
| **I alt** | **9** | **5** | **36** | **26** |

**Kliniske begrænsninger.** Ingen patientmislyde bestod gennemgangen med sikker sammenhæng mellem lyd, timing og annotation. Klapdiagnoser bruges som teori. Vi fravalgte klip med tale, udtalt håndteringsstøj, usikker timing eller uoverensstemmende fund. Stridor hos barnet er optaget på ryggen uden sikker faseangivelse. Simuleret pleural gnidningslyd og sene diastoliske mislyde er diskrete. De tre fund demonstreres med forbehold og indgår ikke som facit i lydquizzen. Svækket eller ophævet respirationslyd gennemgås uden en kunstigt dæmpet eller tavs fil. Flere positioner på dukken kan gengive samme lydprogram. Forskellige optagelser er derfor ikke nødvendigvis uafhængige kliniske eksempler.

**Før offentlig lancering.** Få en kliniker til at sammenligne egne blinde lyttefund med manifestet, især ved S3/S4, tidlige systoliske mislyde, grove og fine krepitationer, dybe rhonchi og kombinerede børnefund. Tjek samtykkegrundlag for den planlagte anvendelse. Test på fysisk iPhone med hovedtelefoner, højttaler, låst skærm, opkald og skift af lydudgang. Den aktuelle afprøvning dækker browsermotorer.

## Proveniens og afgrænsning

Alle fire udgivelser angiver [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). For materiale, som licensgiveren har rettighederne til, tillader licensen også kommerciel deling og bearbejdning med kreditering, kilde- og licenslink samt angivelse af ændringer. Ingen støtte fra ophavspersonerne er underforstået. Bevar krediteringen ved viderebrug, og pålæg ingen yderligere begrænsninger på genbrug af klippene. Ophavsretslicensen afgør ikke alle spørgsmål om privatliv. Forfatterne beskriver samtykke og godkendelser. De underliggende samtykkeerklæringer er ikke gennemgået individuelt. Der er ikke hørt identificerbar tale i udvalget.

- **Lunger hos voksne.** Mohammad Fraiwan, Luay Fraiwan, Basheer Khassawneh og Ali Ibnian. [Mendeley Data, v3](https://data.mendeley.com/datasets/jwyy9np4gv/3). [Metodeartiklen](https://doi.org/10.1016/j.dib.2021.106913) beskriver skriftligt samtykke til deling og godkendelse 91/136/2020. De seks optagelser stammer fra stetoskopets membranindstilling. `annotationRow` følger Data annotation.xlsx med overskrifter i række 1.
- **Lunger hos børn.** Q. Zhang m.fl. [SPRSound](https://doi.org/10.1109/TBCAS.2022.3204910) og Grand Challenge on Respiratory Sound Classification, IEEE BioCAS 2022. [Udgivelse](https://github.com/SJTU-YONGFU-RESEARCH-GRP/SPRSound/tree/bca1e51422a42a042441010081519610ef3845d0/BioCAS2022) og [licens](https://github.com/SJTU-YONGFU-RESEARCH-GRP/SPRSound/blob/bca1e51422a42a042441010081519610ef3845d0/LICENSE). Forældres eller værgers samtykke og godkendelse SCMCIRB-K2019056-1 er beskrevet i metodeartiklen. `eventsMs` angiver perioder i den oprindelige fil. `annotationBlob` henviser til den tilhørende JSON. Kildens WAV-filer angiver en afvigende blokstørrelse. Lyddata er aflæst som beskrevet i kilden, mono 16-bit PCM 8 kHz, efter kontrol mod bytehastighed, længde og annoterede tider.
- **Hjerte hos voksne.** Mohammad Fraiwan, Ali Ibnian og Nishi Haider. [Mendeley Data, v1](https://data.mendeley.com/datasets/jfbdvjw6sf/1). [Metodeartikel](https://doi.org/10.1016/j.dib.2025.112081) om informeret samtykke og godkendelse 91/136/2020. Steth og Echo er begge N ved det valgte punkt i Heart Data_Annotation.xlsx. Det siger alene noget om det lokale fund.
- **Simulationer.** Yasaman Torabi, Shahram Shirani og James P. Reilly. [HLS-CMDS, Mendeley Data, v2](https://data.mendeley.com/datasets/8972jxbpmp/2), [datasætbeskrivelse](https://doi.org/10.1109/IEEEDATA.2025.3566012) og [tidlig udgave](https://doi.org/10.48550/arXiv.2410.03280). Optagelser af en træningsdukke, filtreret i kilden. HS.csv, LS.csv og Mix.csv knytter ID til position og lyd. LS.csv bruger G for grove og C for fine krepitationer, mens filnavnene bruger CC og FC. Betegnelserne følger v2. Der er ingen AI-genererede lyde.

Originale patientfilnavne kan indeholde køn, alder, diagnose eller deltagerkode. I stedet angiver manifestet et entydigt filnummer i ZIP-arkivet (fra 1 i arkivets rækkefølge) eller et optagelsesnummer i den fastlåste Git-udgave samt SHA-256 for både WAV og MP3. `start` og `end` er sekunder i kildefilen. Hver fil indeholder ét sammenhængende uddrag. Fast niveauændring, omsampling til 16 kHz og MP3 mono 48 eller 64 kbit/s fremgår pr. fil. Ingen støjreduktion, ekstra klangfiltrering eller ændret hastighed. `peaks` er 72 visuelle udslag beregnet af det afkodede klip. Diagrammerne i teorien er skematiske.

## Drift og kontrol

- 50 filer, 2.717.424 byte i alt. Afspilles efter tryk fra en versioneret sti på samme domæne som forhåndsvisningen. Ingen lyd i service workerens cache. MP3 kræver forbindelse. Der er ingen oplæsning, betalt lydtjeneste eller ændring i de eksisterende lydspor.
- Fremgang og rigtige svar gemmes lokalt pr. bruger eller gæst via den fælles atomiske lagerfunktion. Lydquiz og scenarier optælles hver for sig. Fejl ved indlæsning eller oversprungne klip giver ingen point. Ingen synkronisering til en anden enhed i denne version.
- Kør `npm run test:auscultation` for elleve sæt kontrolprøver, herunder facit, placeringer, 120 tilfældige runder med faste startværdier, to konti og gæst, forsinkede hændelser og afbrudt afspilning.
- Kør `npm run build:web` og derefter `npm run test:auscultation-browser` med Playwright og browserne installeret separat. Testen bruger kun en lokal webserver, afprøver alle 50 filer og afbryder eksterne kald. Brug Playwright 1.62.1 til WebKit. Den ældre WebKit-udgave fra Playwright 1.56.1 lukkede under en genindlæsning i Linux. WebKit 26.5 gennemførte samme forløb.
- Kontrol 26. december · 11 testgrupper, TypeScript, `npm run release:check`, webeksport, PWA-valideringer, lagring og indholdsvalideringer bestod. ESLint fandt 18 eksisterende advarsler og ingen fejl. Oplæsningens tidsstyring, afspilning og fejlhåndtering bestod også i Chromium og WebKit. De guidede modulers 20 lektioner og tilknyttede øvelser blev afprøvet ved 390 og 1280 px. EKG-introduktion, guidet rytmeanalyse og den eksisterende oplæsningsgrænseflade blev afprøvet i Chromium ved otte skærmstørrelser. Skrivebordstesten bestod ved gentagelse efter et enkelt udfald ved måling af SynapseStudio-logoet under et skift i skærmbredde.
- Browserkontrol af træneren · Chromium ved 320 × 640 og 1280 × 800 samt WebKit 26.5 ved 390 × 844. Alle 50 filer blev afkodet med forventet varighed. De 29 trin, seks facit, A/B-lytning, en hel runde, ny runde, de tre øvelser, gemt fremgang, skift af lyttepunkt, afbrydelser, langsom forbindelse og manglende medier blev afprøvet.
- Kontrollen var målrettet denne ændring. Hele CI-matricen for de tre konfigurationer af teorien blev ikke kørt igen. Test på en fysisk iPhone med Safari og uafhængig klinisk gennemlytning udestår.
