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

Appen og API'et vælger indhold for hvert spil for sig i `weekly_mcq_packs`, `weekly_match_packs` og `weekly_word_packs`.

1. Et gyldigt `overrideWeekKey` i `weekly_index/current` har førsteprioritet. Mellemrum i starten og slutningen fjernes. Hvis eksempelvis kun quizzen findes under denne nøgle, fortsætter de to andre spil til den aktuelle ISO-uge.
2. En udgivet pakke for ISO-ugen går forud for det indbyggede spil. Ugyldige dokumenter og dokumenter med `isActive: false` springes over. De oprindelige pakker til `2026-W01` til `2026-W52` kan stadig bruges i deres egen uge, fordi det gamle importscript satte dem inaktive som standard.
3. En indbygget kalenderpakke kan også vælges direkte med en ISO-nøgle i `overrideWeekKey`. Almindelige pegere som `weekKey` og `weekId` samt ældre nøgleformater bruges først, hvis den aktuelle uge mangler indhold. En gammel almindelig peger kan derfor blive stående ved årsskiftet.

## Point og synkronisering

Forsøg og point følger altid den aktuelle ISO-uge ved indlæsning af spillet. Den samme særudgave kan bruges i flere uger uden at blande resultaterne. En spiller kan få op til 1.000 ranglistepoint pr. spil. En quiz med tre spørgsmål giver eksempelvis 1.000 ranglistepoint for 3.000 af 3.000 mulige spilpoint.

Når en spiller med konto åbner en særudgave, bekræfter API'et pakken før start og gemmer én fælles kopi pr. uge, spil og version i `weekly_score_packs`. Kopien indeholder ingen spillerdata. Hvis bekræftelsen fejler, kan spilleren prøve igen uden at bruge sit forsøg. Offline bruger appen den indbyggede udgave, når den findes. API'et kan dermed kontrollere både den indbyggede udgave og en tidligere bekræftet særudgave efter et ugeskift. Undgå at ændre selve den indbyggede kalender under en igangværende konkurrence.

Fra `2026-W53` kræver ranglisten en opdateret app. API'et genberegner point ud fra pakkeversion, svarindeks og tidsforbrug. Enheden oplyser tiderne og valget af ord fra ældre ordlister. Fritekst fra ordspillet sendes ikke. Serveren gemmer hverken svarene eller tidsforbruget med resultatet. Upload er mulig i spilleugen og de tre følgende ISO-uger. Ældre ventende resultater fra før sæsonen kan fortsat sendes uden svar inden for denne frist. En sikkerhedskopi kan kun gendanne ventende resultater for samme konto.

## Kontrol ved årsskiftet

- Kontrollér `overrideWeekKey` samt eventuelle dokumenter med nøglerne `2026-W53` og `2027-W01` i de tre samlinger. Kalenderen kræver ingen import, nulstilling af point eller ændring af ugepegeren.
- Brug samme version på klient og server. Genåbn den opdaterede webapp før første forsøg. Installerede native apps kræver en separat opdatering for at sende de nye resultater.
- Kør `npm run validate:weekly-safety` for kalender, valg af udgaver, point, gæster og lokale køer. Kør `npm run test:weekly-server` med Firebase CLI og Firestore-emulatoren for bl.a. udskiftning af særudgaver, forsinket upload og dubletter.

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
