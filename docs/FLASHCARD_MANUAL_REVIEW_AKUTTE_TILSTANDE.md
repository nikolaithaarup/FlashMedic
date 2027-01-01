# Manuel gennemgang: Akutte tilstande

Dato: 2026-07-13

Rapporten indeholder kun kort med et reelt, uafklaret behov for afstemning mod gældende regional eller national instruks. `reviewStatus: draft` er et internt redaktionelt workflowfelt og siger ikke noget om klinisk godkendelse eller certificering.

| Emne | Kort-id'er | Uafklaret forhold | Nødvendig kontrol |
| --- | --- | --- | --- |
| Akut abdomen | `akutabdo_011`, `akutabdo_019`, `akutabdo_020` | Lejring, præhospital væske-/smertestrategi og visitation er instruksafhængig. | Aktuel regional instruks for vurdering, behandling og visitation. |
| Akut binyrebarkinsufficiens | `akutbinyre_002`, `_011`, `_014`, `_015`, `_018`, `_020` | Steroidindikation, præparat, dosis, væske/glukose og visitation. | Aktuel lægemiddel- og behandlingsinstruks samt kompetenceniveau. |
| Akut cerebral apopleksi | `apop_012`, `_014`, `_020` | Blodtrykshåndtering, strokevisitation og præhospital melding. | Aktuel regional apopleksi-/visitationsinstruks. |
| Akut koronart syndrom | `akutkoro_006`, `_012`, `_013`, `_018`, `_019`, `_020` | Ilt-, trombocythæmmer-, analgesi-, arytmi- og PCI-visitationsalgoritme. | Aktuel AKS- og lægemiddelinstruks. |
| Akutte obstetriske tilstande | `obstetrisk_004`, `_008`, `_009`, `_013`, `_016`, `_020` | Behandlingsgrænser, lejring, fødsels-/blødningshåndtering og resuscitativ hysterotomi. | Aktuel obstetrisk akut- og hjertestopinstruks. |
| Anafylaksi | `anafy_009`, `_011`, `_013`, `_014`, `_016`, `_018`, `_020` | Adrenalinadministration, gentagelsesinterval, supplerende behandling, ilt/væske og observation. | Aktuel anafylaksi- og lægemiddelinstruks. |
| Aortaaneurisme | `aorta_009`, `_011`, `_013`, `_014`, `_020` | Væske-/blodtryksstrategi, lejring, transport og visitation. | Aktuel kredsløbs- og visitationsinstruks. |
| Diabetes mellitus | `akutdia_012`, `_013`, `_018` | Glukoseadministration, koncentration/vej og behandling af DKA/HHS-komplikationer. | Aktuel diabetes-, bevidstheds- og lægemiddelinstruks. |
| Ebola og blødningsfebervirus | `ebola_003`, `_007`, `_009`, `_011`, `_013`, `_014`, `_017`, `_018`, `_020` | Eksponeringsdefinition, værnemidler, procedurer, dekontamination og beredskabskontakt kan ændres. | Aktuel national og regional infektionshygiejnisk beredskabsinstruks. |
| Forgiftninger | `forgift_005`, `_008`, `_010`, `_017` | Dekontamination, antidot, dosis og responder-sikkerhedsprocedure. | Aktuel forgiftnings-, lægemiddel- og sikkerhedsinstruks samt Giftlinjen. |
| Grovreponering | `grovrep_001`, `_002`, `_003`, `_004`, `_006`, `_007`, `_008`, `_009`, `_010`, `_011`, `_012`, `_013`, `_014`, `_015`, `_018` | Indikationer, kontraindikationer, teknik, analgesi og håndtering af specifikke led/frakturer. | Aktuel grovreponerings- og smertebehandlingsinstruks; praktisk fagreview. |
| Hjertestop | `hjst_001`–`hjst_020` | Algoritmer, kompressions-/ventilationsmål, energiniveauer, lægemidler, luftvej, post-ROSC og ophørskriterier er versions- og kompetenceafhængige. | Samlet afstemning mod aktuel dansk/ERC-algoritme og regionale instrukser. |
| Hovedtraume | `htraume_004`–`htraume_011`, `htraume_015`, `_018`, `_019` | GCS-/ventilations-/blodtryksmål, osmoterapi, RSI, visitation og særlige procedurer. | Aktuel hovedtraume-, luftvejs-, lægemiddel- og visitationsinstruks. |
| Kramper | `krampe_002`, `_006`, `_009` | Definition/tidstærskel for status, glukosegrænse samt antikonvulsiv dosis og administrationsvej. | Aktuel krampe- og lægemiddelinstruks. |
| Meningitis og meningokoksyndrom | `meningo_007`–`meningo_020` | Risikokriterier, antibiotika/dosis, luftvej/kredsløb, isolation, eksponering og profylakse. | Aktuel sepsis-/meningitis-, lægemiddel- og infektionshygiejnisk instruks. |
| Tonsillektomi efterblødning | `tonsil_001`, `_006`, `_008`, `_009`, `_012`, `_014`, `_015`, `_016`, `_020` | Tidsvindue, lejring, sug, adgang/væske/lægemidler, luftvej og visitation. | Aktuel ØNH-, luftvejs-, lægemiddel- og visitationsinstruks. |

Kort uden for tabellen har gennemført repositoryets interne redaktionelle workflow. Det indebærer ikke menneskelig klinisk verifikation, medicinsk godkendelse, guideline-endorsement eller formel kvalitetscertificering.

## 30. december 2026 · Hjertestop

Alle 20 kort i denne gruppe har nu egne forklaringer, øvelsespointer og direkte kilder. De står fortsat som kladder. Hverken dette arbejde eller en angivelse af en national algoritme erstatter en regional instruks eller en lægefaglig godkendelse.

- `hjst_012` havde en udokumenteret tilskrivning til Region H og én ventilationsfrekvens til alle børn efter intubation. [Dansk Råd for Genoplivnings børnealgoritme 2025](https://genoplivning.dk/wp-content/uploads/2026/01/ALS_folder_born_2025.pdf#page=2) skelner mellem aldersgrupper. `hjst_013` tester den vægtbaserede faktor frem for en generel grænse på 200 J. `hjst_014` præciserer enheder og maksimal enkeltdosis fra samme kilde. Ingen omregning til administrationsvolumen uden styrke.
- `hjst_004` adskiller kompressionskvalitet hos voksne fra avanceret luftvej. `hjst_005` afgrænser [den britiske særregel om flere stød](https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/adult-advanced-life-support-guidelines) fra den danske standardalgoritme. `hjst_006` fjerner den generelle 200 J-indstilling. Tjek apparat og regional vejledning med instruktør.
- `hjst_007`–`hjst_011` og `hjst_018` følger [den danske voksenoversigt 2025](https://genoplivning.dk/wp-content/uploads/2026/01/ALS_folder_voksen_2025.pdf). Kortene om reversible årsager omfatter også hypertermi og koronar trombose. `hjst_015` fraråder at standse kompressioner alene på grund af EtCO₂. `hjst_019` angiver ingen selvstændig beslutningsret eller grænse for ophør.
- Kontrol før frigivelse bør omfatte regional algoritme, apparat, lægemidler og kompetenceramme, især børnebehandling og beslutninger om ophør. Ingen lyd- eller lektionsændring indgår i kortrettelserne.
