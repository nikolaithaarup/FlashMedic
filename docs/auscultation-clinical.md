# Auskultationstrænerens faglige grundlag

Kilder, danske fagudtryk og facit er gennemgået den 25. december 2026. **Uafhængig klinisk godkendelse af indhold og lydklip udestår.** Træningen er til undervisning. Følg lokale instrukser og egne kompetencer i praksis. En patient med tegn på truet luftvej eller svigtende respiration skal vurderes og behandles straks. En komplet runde med stetoskopet kan vente.

## Lektioner og facit

De seks lektioner i [lessons.ts](../src/features/auscultation/lessons.ts) har 29 trin med seks indbyggede opgaver. Brug infoikonet i afspilleren til at åbne kilderne for den enkelte lektion.

| Lektion | Trin | Hvad kræver et korrekt svar? | Fagligt grundlag |
| --- | ---: | --- | --- |
| Sådan lytter du på lungerne | 4 | Tjek hudkontakt og undgå friktion. Sammenlign samme niveau på begge sider. | [Open RN, kap. 10](https://www.ncbi.nlm.nih.gov/sites/books/NBK596716/), [SSI om flergangsudstyr](https://hygiejne.ssi.dk/-/media/arkiv/subsites/infektionshygiejne/formidling/infektionshygiejnisk-inspirationsboks/infektionshygiejniske-forholdsregler-overordnet/sprgsmlskort---generelle-forholdsregler---quiz.pdf#page=6) |
| Normal respiration, pibelyde og stridor | 5 | Prioritér straks luftvejen ved hæshed og akut inspiratorisk stridor. | [ERS om terminologi](https://publications.ersnet.org/content/erj/47/3/724), [MSD Manual om stridor](https://www.msdmanuals.com/professional/pulmonary-disorders/symptoms-of-pulmonary-disorders/stridor), [Lægehåndbogen om åndedrætsbesvær](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/generelt/symptomer-og-tegn/vejrtraekningsproblemer-og-aandedraetsbesvaer/) |
| Knitren, gnidning og svækkede lyde | 6 | Genkend tegn på respirationssvigt ved tiltagende sløvhed, overfladisk respiration og aftagende pibelyde. | [Sarkar m.fl. om lungelyde](https://pmc.ncbi.nlm.nih.gov/articles/PMC4518345/), [Lægehåndbogen om akut astma](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/lunger/tilstande-og-sygdomme/obstruktive-lungesygdomme/astma-akut-hos-unge-og-voksne/) |
| Hjertets lytteområder og toner | 5 | Placér S1, systole, S2 og diastole i rækkefølge. | [Open RN, kap. 9](https://www.ncbi.nlm.nih.gov/sites/books/NBK596723/), [Patienthåndbogen om hjertelyde](https://www.sundhed.dk/borger/patienthaandbogen/hjerte-og-blodkar/symptomer/mislyd-hos-voksne/), [MSD Manual om hjertestetoskopi](https://www.msdmanuals.com/professional/cardiovascular-disorders/approach-to-the-cardiac-patient/cardiac-auscultation) |
| Systoliske og diastoliske mislyde | 5 | Placér de to lyde mellem S1 og S2 i systolen og lyden mellem S2 og næste S1 i diastolen. | Lægehåndbogen om [aortastenose](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/hjerte-kar/tilstande-og-sygdomme/klapsygdomme/aortastenose/), [mitralinsufficiens](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/hjerte-kar/tilstande-og-sygdomme/klapsygdomme/mitralinsufficiens/) og [aortainsufficiens](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/hjerte-kar/tilstande-og-sygdomme/klapsygdomme/aortainsufficiens/) |
| Fra fund til overlevering | 4 | Genkend mulig utilstrækkelig ventilation trods en SpO₂ på 97 % med ilt. | [Resuscitation Council UK om ABCDE, især afsnit B](https://www.resus.org.uk/library/abcde-approach) |

## Faglige valg og forbehold

- **Pibelyde og rhonchi.** I dansk klinisk sprogbrug kan rhonchi være både sibilerende og sonore. Her svarer *wheeze* til den lyse, vedvarende pibelyd. *Rhonchi* i lydøvelsen betegner den dybe, snorkende variant. Begge kan høres i flere respirationsfaser. Beskriv lyd og fase ved tvivl.
- **Stridor.** Inspiratorisk stridor er typisk, men både eksspiratorisk og bifasisk stridor forekommer. Akut stridor kræver øjeblikkelig vurdering. En isoleret lyd uden oplysninger om fase og lokalisation kan være svær at skelne fra en pibelyd.
- **Krepitationer.** Et klip mærket *crackles* uden undertype understøtter kun den brede kategori. Forskellen på fine og grove krepitationer er gradvis. Dybe rhonchi og grove krepitationer kan være vanskelige at skelne, især ved sekret. Luftvejslyde, der ændrer sig efter hoste, er beskrevet i [Cough](https://pmc.ncbi.nlm.nih.gov/articles/PMC7152259/).
- **Fravær af lyd.** En lydløs fil kan lige så vel afspejle fejl i afspilning eller optageteknik. Vurdér relativ styrke ved sammenlignelige lyttefelter, og inddrag thoraxbevægelser og øvrige fund. Normale lyde udelukker ikke [lungeemboli](https://www.msdmanuals.com/professional/pulmonary-disorders/pulmonary-embolism/pulmonary-embolism-pe).
- **Hjertelyde.** S3 og S4 er korte toner henholdsvis tidligt og sent i diastolen. Fysiologisk spaltning af S2 kan høres under inspiration. Mislyde kan strække sig over mere end én fase. Sikker fasebestemmelse kan være vanskelig ved takykardi og uden et tidsmæssigt holdepunkt. En ekkokardiografisk diagnose beviser ikke, at en bestemt mislyd kan høres i hvert klip.
- **Illustrationer.** [LessonFigure.tsx](../src/features/auscultation/LessonFigure.tsx) indeholder originale skitser af kontakt med brystvæggen, respirationsfaser og hjertets cyklus samt en fiktiv måleserie. De gule markeringer viser princippet i de valgte eksempler. Kurvernes form og varighed er skematiske og følger ingen lydfil. Tomme felter markerer en fase uden fremhævelse.

## Tre præhospitale simulationer

[Scenarierne](../src/features/auscultation/scenarios.ts) har opdigtede sygehistorier og vitalparametre. Placeringen af eksempellyde er et undervisningsvalg. Klippene dokumenterer ikke én sammenhængende undersøgelse. Puls og respirationsfrekvens i klippene kan afvige fra de viste tal og indgår ikke i bedømmelsen.

| Scenarie | Lytteopgave og begrænsning | Yderligere kilde |
| --- | --- | --- |
| Åndenød efter oprydning | Bilaterale pibelyde kan støtte mistanke om obstruktion. Taledyspnø og lav SpO₂ kræver hurtig vurdering. | [Lægehåndbogen om akut astma](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/lunger/tilstande-og-sygdomme/obstruktive-lungesygdomme/astma-akut-hos-unge-og-voksne/) |
| Vågnet med åndenød | Sammenlign også de nedre laterale felter. Bilaterale basale krepitationer, ortopnø og ankelødemer gør stase mulig. Grove knitrelyde er uspecifikke. | [Lægehåndbogen om hjertesvigt](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/hjerte-kar/tilstande-og-sygdomme/hjertesvigt/hjertesvigt/) |
| Besvimelse på trappen | Systolisk mislyd over aortaområdet og anstrengelsesudløst synkope giver mistanke om kardiel årsag. Overvej også arytmi. | [Lægehåndbogen om synkope](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/generelt/symptomer-og-tegn/synkope/) |

Ved faglig gennemgang bør en kliniker lytte blindt til hvert klip og sammenholde egne fund med [lydmanifestet](../src/features/auscultation/manifest.json). Tjek især undertype, blandede lyde, respirationsfase, mislydens placering i hjertecyklus og om lydkvaliteten kan bære en bedømt opgave. Gennemgå også de valgte lyttefelter og alle svarmuligheder i de tre simulationer.
