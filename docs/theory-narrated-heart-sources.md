# Fortællepilot om hjertets impuls: kilder og faglige valg

Kilder kontrolleret **15. december 2026**. Dette er AI-assisteret kilde- og konsistenskontrol, ikke uafhængig klinisk, professionsfaglig eller didaktisk godkendelse. Piloten er beskyttet udviklingsindhold under den eksisterende offentlige release hold.

## Omfang

Én original dansk fortælling til Elev: [THEORY_NARRATED_HEART_SCRIPT.md](THEORY_NARRATED_HEART_SCRIPT.md). Den omfatter normal impulsdannelse og ledning, AV-knudens korte forsinkelse og forskellen mellem elektrisk aktivering og mekanisk sammentrækning. Den bruger et originalt, lagdelt FlashMedic-skema i SVG og er knyttet til det eksisterende emne `cardiac-cycle`. Den eksisterende Servier-rasterfigur genbruges eller aftegnes ikke i pilotens diagram.

Eksisterende grundlag, gennemlæst for sammenhæng: `AGENTS.md`, `DESIGN.md`, `docs/theory-pilot-heart-sources.md`, det relevante emne i `src/features/theory/learning/heartContent.ts` samt illustrationens metadata i `src/features/theory/learning/illustrations.ts` og `docs/THEORY_ILLUSTRATIONS.md`.

## Direkte kontrollerede kilder

De anvendte sider er institutionens eller udgiverens egne primære publiceringssteder. NHLBI er en offentlig faglig formidlingskilde; OpenStax er en lærebog, ikke et originalt forskningsforsøg. Kildekontrol her betyder derfor kontrol af grundlæggende fysiologi hos de direkte udgivere, ikke en ny systematisk evidensgennemgang. Ingen tredjepartsreferater er brugt som fagligt grundlag.

| Eksisterende kilde-ID | Direkte kilde | Understøtter i denne pilot |
| --- | --- | --- |
| `heart-nhlbi-beats` | [NHLBI / NIH: How the Heart Beats](https://www.nhlbi.nih.gov/health/heart/heart-beats). Siden angiver seneste opdatering 25. juni 2025. | Normal start i sinusknuden i højre atrium, udbredelse gennem atrierne, langsommere ledning ved AV-knuden og relationen til kontraktion. Bruges til `overview`, `sinus`, `atria`, `av` og det afsluttende facit. |
| `heart-electrical` | [OpenStax, Anatomy and Physiology 2e, 19.2: Cardiac Muscle and Electrical Activity](https://openstax.org/books/anatomy-and-physiology-2e/pages/19-2-cardiac-muscle-and-electrical-activity). De relevante afsnit om ledningssystemet er læst på udgiverens side. | His’ bundt, højre og venstre ledningsgren og Purkinjefibrenes fordeling til ventrikelmuskulaturen. Understøtter `his`, `branches` og `purkinje` samt rækkefølgen. |
| `heart-cycle` | [OpenStax, Anatomy and Physiology 2e, 19.3: Cardiac Cycle](https://openstax.org/books/anatomy-and-physiology-2e/pages/19-3-cardiac-cycle). Afsnittene om atrie- og ventrikelsystole er læst. | Elektrisk depolarisering efterfølges af musklens sammentrækning. Bruges til `contraction`. Den mekaniske fase omfatter trykudvikling; uddrivning begynder ikke nødvendigvis i samme øjeblik som elektrisk aktivering. |

Fortælling, hovedpointer og feedback er skrevet selvstændigt på dansk. Der kopieres ingen kapitler, kildefigurer, videoer, animationer eller opgaver fra disse undervisningskilder. OpenStax-sidernes viste licens må ikke bruges som grundlag for automatisk kommercielt genbrug af deres figurer; NHLBI-sidens indlejrede animationer har tredjepartsophavsret. Kilderne kontrollerer fysiologien bag FlashMedics egen skematiske figur.

## Faglige og didaktiske valg

- **Normal fysiologi:** Ordet “normalt” knytter impulsstarten til sinusknuden uden at gøre udsagnet til en regel for alle rytmer. Fortællingen går ikke ind i erstatningsrytmer eller arytmibehandling.
- **Forkamre før hjertekamre:** “Forkamre” kobles mundtligt til “atrierne”. “Hjertekamre” bruges derefter som den lette betegnelse for ventriklerne. Atriernes udbredelse vises som en oversigt, ikke som et præcist kort over isolerede ledningsbaner.
- **Forsinkelse ved AV-knuden:** Den fysiologiske påstand er langsommere ledning. Den viste pause er et undervisningsgreb. Hverken fortælling, undertekster eller model skal angive, at animationens varighed svarer til fysiologiske millisekunder.
- **Hurtig fordeling:** De to ledningsgrene og Purkinjefibrene fører frem til hjertekamrenes elektriske aktivering. Illustrationen er ikke en måling af ledningshastighed, og de markerede forløb skal ikke omtales som perifere nerver.
- **Elektrisk og mekanisk hændelse:** Det sidste trin skelner signalet fra sammentrækningen. En eventuel bevægelse skal introduceres efter den elektriske fremhævning. Der indsættes ikke et EKG som mål for pumpekraft, slagvolumen eller perfusion.

Undervisningens otte trin følger begreberne i fortællingen. De fastsætter ikke hjertets reelle tidsforhold og udelukker ikke overlap mellem processer i et virkeligt hjerteslag. Ingen animationsvarighed, fremhævning, pause eller afspilningshastighed er et mål for fysiologisk timing. Både fortællingen og den faste figurtekst gør den skematiske tid synlig for eleven.

## Facit og gentagelse

Til “Hvor bremses impulsledningen kort?” er facit **AV-knuden**. NHLBI beskriver den langsommere passage her; den eksisterende pilot har samme relation og samme facit i `theory-heart-conduction-location`. Det nye tjek indfører ikke et nyt klinisk svarprincip.

Forkert svar følges af en konkret henvisning til overgangen mellem atriernes aktivering og His’ bundt samt mulighed for gentagelse. Rigtigt svar forklares med AV-knudens funktion. Der er ingen diagnose, behandlingsanvisning, fysiologisk tidsmåling eller kompetencegodkendelse i opgaven.

## Pilotens originale figur

**Ophav:** original FlashMedic-illustration, tegnet som en kodebaseret SVG-model til denne pilot. Kamre, knuder, His’ bundt, ledningsgrene, Purkinje-forløb, elektrisk fremhævning og mekanisk markering kan vises i særskilte lag. Det gør det muligt at følge fortællingen uden at flytte eller skalere et samlet rasterbillede som erstatning for fysiologiske hændelser.

Modellen viser et skematisk hjerte med patientens højre side til betragterens venstre. Sinusknuden placeres højt i højre atrium. AV-knuden placeres lavere i højre atrium, før forløbet gennem His’ bundt mod ventrikelseptum. Højre og venstre ledningsgren forbindes med hver sin ventrikel. De konkrete konturer og baner er redaktionelle forenklinger, ikke opmålte anatomiske koordinater. Disse relationer følger de fysiologiske kilder ovenfor; figuren reproducerer ikke deres illustrationer.

Den eksisterende Servier-raster er ikke lagdelt og er derfor ikke valgt til denne funktion. Pilotens SVG hverken genbruger rasterens pixels eller aftegner dens konturer. **Servier-licensen er ikke pilotfigurens licensgrundlag**, og pilotfiguren skal ikke krediteres til Servier. Figurens synlige ophavsnote kan være: **“Original skematisk illustration: FlashMedic.”** Der tildeles ikke en ny ekstern billedlicens i denne kildenote.

Den tilsvarende native-visning skal bevare de samme navne, sider og begrebsrækkefølge med tydelige danske labels, selv om animationen ikke er tilgængelig. Både native, reduceret bevægelse og visning uden lyd skal gøre trinnets hovedpointe og den skematiske tidsbegrænsning tilgængelig.

## Eksisterende lektionsillustration: reference og attribution

Følgende er en del af det eksisterende lektionsinventar, **ikke den nye pilotfigurs ophav eller licens**:

- **Registreret figur:** `heart-conduction`, fil `assets/theory/heart-conduction.png`, registreret som 383 × 460 pixels.
- **Direkte ophavskilde:** [Heart conduction – Servier Medical Art / Les Laboratoires Servier](https://smart.servier.com/smart_image/heart-conduction/). Den individuelle side blev åbnet og viser [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- **Oprindelig billedadresse i projektets register:** [coeur_13.png](https://smart.servier.com/wp-content/uploads/2016/10/coeur_13.png).
- **Attribution, hvor denne eksisterende raster faktisk bruges:** “Heart conduction — Servier Medical Art / Les Laboratoires Servier, CC BY 4.0. Danske markeringer og forklaringer tilføjet i FlashMedic.” Titlen linker til billedsiden; licensen linker til licenssiden.

Den eksisterende raster og dens regions-ID'er bevares til de lektioner, der allerede bruger den. De er ikke den nye SVG-models geometriske grundlag.

## Kontrolstatus og resterende arbejde

Gennemført: direkte kildekontrol, sammenhold med eksisterende indhold og facit, manuskript på 139 ord, otte hovedpointer og 21 ordrette undertekstfraser. En yderligere selvstændig gennemlæsning af ordlyden fandt ingen meningsbærende faglig fejl, der krævede ændring af manuskriptet. Dette er stadig AI-kontrol, ikke en uafhængig fagpersons review. Ingen eksisterende QBank-opgaver eller acceptregler er redigeret som del af dette manuskriptarbejde.

Endelig lydfil mangler. Der er derfor ingen kontrolleret varighed, ingen endelige cue-tider og ingen påstand om synkroniseret lyd. Der er ikke bestilt eller fremstillet en stemme, anvendt en ekstern taletjeneste eller udgivet lyd.

Uafhængigt fagligt/didaktisk review og elevafprøvning er ikke gennemført. Særlige reviewpunkter er AV-forsinkelsens visning, placeringen af markeringer, forståelsen af højre/venstre og om eleven tydeligt skelner elektrisk aktivering fra mekanisk sammentrækning. Kildekontrol og automatiske skærm- eller indholdstjek er ikke faglig sign-off.
