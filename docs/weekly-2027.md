# Ugens udfordring i 2027

[Kalenderen](../src/features/weekly/calendar2027.ts) giver ét tema til alle tre spil i hver ISO-uge. Ugen skifter mandag kl. 00.00 i `Europe/Copenhagen`, også når vi går over til sommer- eller vintertid.

| Periode | Nøgler | Eksempler |
| --- | --- | --- |
| 28. december 2026 – 3. januar 2027 | `2026-W53` | Vagtskifte og ISBAR |
| 4. januar – 4. april 2027 | `2027-W01` – `W13` | Kulde, målefejl, dosis og styrke, EKG, venøs blodgas |
| 5. april – 4. juli | `2027-W14` – `W26` | Skjulte skader, børn, graviditet, varme, drukning, skadested |
| 5. juli – 3. oktober | `2027-W27` – `W39` | Modificeret Parkland, HLR, samtykke, syre-base, forgiftning |
| 4. oktober 2027 – 2. januar 2028 | `2027-W40` – `W52` | Infektion, kulilte, journalføring, evidens, palliation, transport |

Den næste ISO-uge begynder 3. januar 2028 og kræver en ny pakke. Der er ingen automatisk kopi af uge 1.

## Hvad får deltagerne?

| Spil | Pr. uge | 52 uger i 2027 | Med uge 53 i 2026 |
| --- | --- | ---: | ---: |
| Quiz | 6 spørgsmål med fire svarmuligheder, forklaring og kilde | 312 | 318 |
| Match parrene | 2 runder med 4 par | 416 | 424 |
| Ugens ord | 3 ledetråde med ét ord hver | 156 | 159 |

Kalenderen genbruger 317 spørgsmål fra [spørgsmålsbanken](../src/features/questionBank/questions.ts) via deres id. [Sæsonen](../src/services/weeklySeason.ts) tilføjer én regneopgave i uge 27. I alt indgår 19 fagkategorier. Parrene og ledetrådene er skrevet til kalenderen. Hver deltager får de samme tre løsningsord, og spillet blander bogstaverne. En ledetråd eller en ugeoverskrift må ikke indeholde sit eget svar.

Udvalget bygger på faglig sammenhæng og variation. Der er ingen verificerede deltagertal fra 2026 i grundlaget. Derfor er ingen pakker klassificeret som ubrugte eller sjældent spillede. En manglende registrering kan også skyldes lokalt spil eller manglende synkronisering.

## Sådan vælger appen indhold

- Et udtrykkeligt `overrideWeekKey` i `weekly_index/current` går forud for kalenderen. Kontrollér en eventuel gammel overstyring ved årsskiftet.
- Et udgivet dokument for den præcise ugenøgle går forud for det tilsvarende indbyggede spil. Det gælder separat for `weekly_mcq_packs`, `weekly_match_packs` og `weekly_word_packs`. De øvrige spil kan fortsat bruge kalenderen. En gammel almindelig ugepeger vinder ikke over den aktuelle kalenderuge.
- Kalenderen følger appen og scorekontrollen i API'et. Den skriver ingen pakker til Firestore. Brug samme version på klient og server, og undgå at skifte indhold eller pointloft midt i en konkurrenceuge. Ved manglende forbindelse kan klienten spille den indbyggede pakke, mens serveren kan have en særudgave.
- Kontrollér ændringer med `npx tsx scripts/testWeekly2027.ts`. Testen gennemgår datoer, spilformater, bogstaver, gentagelser, synlige svar, regnepar, pointlofter og prioriteringen af særudgaver med simulerede læsninger.

## Faglige stikprøver den 19. december 2026

Alle cases er undervisningseksempler. De enkelte quizspørgsmål har egne kildehenvisninger. Her er de supplerende kontroller af formuleringer og regneopgaver.

| Uge | Grundlag |
| --- | --- |
| 53 og 33 | [Dansk Selskab for Patientsikkerhed om ISBAR](https://patientsikkerhed.dk/wp/wp-content/uploads/2023/04/isbar-a6blokke-patientsikkerhed-2020.pdf) og [Styrelsen for Patientsikkerhed om informeret samtykke](https://stps.dk/sundhedsfaglig/ansvar-og-retningslinjer/patienters-retsstilling/informeret-samtykke). |
| 5, 11, 36 og 52 | [Kilder til de guidede forløb](guided-module-sources.md) om enheder, prøvetype og beregnet iltforbrug. [AACB, s. 6](https://aacb.asn.au/common/Uploaded%20files/aacb/guidelines%20and%20position%20statements/guidelines/AACB-endorsed%20Harmonisation%20Guidelines/202604%20GD01%20Harmonised%20Arterial%20and%20Venous%20Blood%20Gas%20RIs.pdf#page=6) forklarer begrænsningen ved venøs pO₂. [Lægehåndbogen](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/undersoegelser-og-proever/klinisk-biokemi/blodproever/syrebase-status/) beskriver de primære forskydninger. |
| 7 og 29 | [University Hospitals Coventry and Warwickshire, s. 37](https://uhmeded.uhcw.nhs.uk/Portals/0/Handbook%20of%20Peri-operative%20Medicine.pdf#page=37). Ved 25 mm/s svarer 1 mm til 40 ms. Frekvensøvelsen forudsætter regelmæssig rytme. |
| 19 og 46 | [American Heart Association, s. 20](https://www.heart.org/-/media/Files/Professional/Quality%20Improvement/Pain%20Management/Pathophysiology%20of%20Hypertension%20and%20Pain%20Management#page=20). Ved 120/75 mmHg er pulstrykket 45 mmHg. Ved normal puls anslås middeltrykket til 75 + 45/3 = 90 mmHg. |
| 25 og 40 | WHO om [drukning](https://www.who.int/news-room/fact-sheets/detail/drowning) og [sepsis](https://www.who.int/news-room/fact-sheets/detail/sepsis). |
| 27 | [Rigshospitalet, ITA 4131, s. 5](https://vip.regionh.dk/VIP/Redaktoer/1301X6.nsf/vLookupUpload/ATTACH-RHAP-CX6CD9/%24FILE/Brands%C3%A5rsvip%20sygeplejeinstruks%20161023.pdf#page=5), [intensivvejledning, s. 7](https://vip.regionh.dk/VIP/Redaktoer/1301X6.nsf/vLookupUpload/ATTACH-RHAP-DNBATS/%24FILE/Sv%C3%A6rt%20Forbr%C3%A6ndte%204131.pdf#page=7) og [tværregional vejledning om arealet, s. 2](https://vip.regionh.dk/VIP/Redaktoer/RH.nsf/vLookupUpload/ATTACH-RHAP-D52ECV/%24FILE/Bilag%207%20Brands%C3%A5r.pdf#page=2). Modificeret Parkland giver i øvelsen 3 × 70 × 20 = 4200 mL som overslag for første døgn fra skaden. Procenttallet omfatter forbrændinger af 2. og 3. grad. Modellen fastlægger ingen klinisk infusionshastighed. |
| 28 | [Resuscitation Council UK, 2025, basal genoplivning af voksne](https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/adult-basic-life-support-guidelines) om kompressionsdybde, frekvens, aflastning og pauser. |
| 37 og 42 | [Lægehåndbogen om paracetamol](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/akut-og-foerstehjaelp/tilstande-og-sygdomme/forgiftninger/paracetamolforgiftning/), [Royal Children's Hospital om indtagsmønstre](https://www.rch.org.au/clinicalguide/guideline_index/Paracetamol_poisoning/) og [CDC om begrænsninger ved pulsoximetri efter kulilteeksponering](https://www.cdc.gov/carbon-monoxide/hcp/clinical-guidance/index.html). |
| 49 | Aniongabet beregnes i øvelsen [uden kalium](https://www.cypdiabetesnetwork.nhs.uk/yorkshire-and-Humber/wp-content/uploads/sites/13/2020/02/new-dka-guideline-v6-final.pdf#page=21). [Andre laboratorier medregner kalium](https://pathology.uhsussex.nhs.uk/pug/biochemistry-immunology/biochemistry-tests/126-anion-gap). |

Inden frigivelse bør en underviser gennemgå lokale procedurer, laboratoriets enheder og den præhospitale afgrænsning af uge 27. Stikprøverne er ikke en individuel klinisk godkendelse af alle spørgsmål, svarmuligheder og forklaringer.


## Spil som gæst

Et gennemført gæstespil viser point og bruger ugens forsøg på enheden. Spillet opretter ingen ny konto ved afslutning. Kun en spiller med samme aktive registrerede konto ved start og slut kan få et resultat sendt til ranglisten. Genforsøg af afventende uploads foregår i baggrunden for den aktive konto.

Efter en lokal webeksport kan `node scripts/testBrowserAudit.mjs --admin-weekly` kontrollere både den isolerede administrationsside og gæstespil ved årsskiftet i Chromium. Browseren har ingen adgang til rigtige konti i denne test.
