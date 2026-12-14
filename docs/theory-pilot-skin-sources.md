# Faglig teori · pilot: Hud og væv

Kildekontrol og redaktionel gennemgang: **14. december 2026**. Indholdet er skrevet særskilt til FlashMedic på dansk. Dette er udviklingsmateriale; uafhængig klinisk og didaktisk godkendelse udestår.

## Omfang og læringsmål

`src/features/theory/learning/skinContent.ts` indeholder fire emner med 18 læringstrin, fire korte øvelser undervejs og 16 afsluttende spørgsmål. Emnerne bruger forskellige kombinationer af billedudpegning, rækkefølge, sammenkobling, kort tekstsvar, valg af flere fund, minicaser, klassifikation og mundtlig selvevaluering.

| Emne | Trin | Hvad eleven skal kunne forklare | Vigtig misforståelse, som øvelserne afprøver |
| --- | ---: | --- | --- |
| Hudens lag og væv | 5 | Placering, vævstyper, hudbarriere og blodforsyning | At epidermis har egne kar, eller at subcutis er det samme som dermis |
| Sansning, blodforsyning og varme | 4 | Nerveender, blodets varmetransport og fordampning af sved | At kølige hænder nødvendigvis betyder lav kernetemperatur, eller at våd hud altid køler effektivt |
| Når væv bliver skadet | 4 | Blødning, inflammation, hævelse, funktion og heling | At rødme umiddelbart efter skade beviser infektion, eller at et lille sår kun rammer huden |
| Forbrænding: fra lag til fund | 5 | Skadedybde, følesans, kapillærlækage, areal og risikofyldt placering | At mindre smerte betyder mindre skade, eller at ødem udelukker nedsat cirkulerende volumen |

Alle brødtekster er højst 70 ord fordelt på en eller to korte afsnit. Øvelser, som kræver flere kontroller, har deres eget trin. Tegninger gentages kun med et nyt fagligt fokus: eksempelvis cellelag, dermis' indhold eller svedens vej. Det er en bevidst kobling mellem struktur og funktion, ikke ekstra illustrationer som pynt.

## Eksisterende indhold bevares

Pilotens stabile emne-ID'er er `skin-layers`, `skin-sensation`, `skin-injury` og `skin-burns`. Læringstrin og spørgsmål har egne ID'er og ændrer ikke tidligere læsestatus eller QBank-resultater.

Følgende eksisterende lektioner bruges som relationer til indhold og målrettet QBank-træning:

- `found-tissue-skin`
- `clinical-temperature`
- `clinical-trauma-pattern`
- `clinical-burns`

De oprindelige lektioner, spørgsmål, facit og fremskridts-ID'er er ikke omskrevet eller slettet. En tidligere læsemarkering skal ikke konverteres til bestået vurdering af de nye emner.

## Uddannelsesmæssig kobling

Udgangspunktet er den eksisterende kortlægning af **U/NORD · LUP Ambulancebehandler, 01.08.2024, version 1.0**. PDF-sider 25 og 31 knytter an til kroppens grundprincipper og undersøgelse; sider 39, 42, 44 og 45 til traumatologi og skadesforståelse. Koblingen er tematisk. Den dokumenterer ikke, at praktisk undersøgelse, sårbehandling, traumetræning eller uddannelsens prøver kan erstattes af appen.

## Kilder og anvendelse

Hvert læringstrin og spørgsmål refererer til kilde-ID'er fra emnets kildeliste. Det gør det muligt at revurdere en bestemt forklaring og dens tilhørende facit uden at ændre resten af forløbet.

| Kilde | Kontrolleret anvendelse | Afgrænsning |
| --- | --- | --- |
| [OpenStax · 4.1 Types of Tissues](https://openstax.org/books/anatomy-and-physiology-2e/pages/4-1-types-of-tissues) | Epitel-, binde-, muskel- og nervevæv; flere væv i samme organ | Egne formuleringer og øvelser; ingen tekstblokke eller illustrationer kopieret |
| [OpenStax · 5.1 Layers of the Skin](https://openstax.org/books/anatomy-and-physiology-2e/pages/5-1-layers-of-the-skin) | Epidermis uden egne blodkar; dermis, kollagen, elastiske fibre og subcutis | Subcutis beskrives som væv under selve huden. Papillær/retikulær dermis omtales uden falsk præcis opdeling på billedet |
| [NCI/SEER · Layers of the Skin](https://training.seer.cancer.gov/melanoma/anatomy/layers.html) | Keratinocytter, dermale strukturer, sansefunktion, kar og underhud | Anatomiske oplysninger er sammenholdt med lærebogen. Sidens varierende brug af »tre hudlag« er ikke overtaget ukritisk |
| [OpenStax · 5.2 Accessory Structures of the Skin](https://openstax.org/books/anatomy-and-physiology-2e/pages/5-2-accessory-structures-of-the-skin) | Ekkrin svedkirtel, udførselsgang og overflade | Ingen behandlingsanvisning eller kosmetiske råd |
| [OpenStax · 5.3 Functions of the Integumentary System](https://openstax.org/books/anatomy-and-physiology-2e/pages/5-3-functions-of-the-integumentary-system) | Sansemodtagelse, ændring af hudgennemblødning og fordampning | Der bruges ikke en fast normalværdi for svedproduktion eller hudtemperatur |
| [CDC Yellow Book · Heat and Cold Illness in Travelers](https://www.cdc.gov/yellow-book/hcp/environmental-hazards-risks/heat-and-cold-illness-in-travelers.html) | Varmeflytning fra krop til hud og luftfugtighedens betydning for fordampning | Ingen amerikanske behandlings- eller eksponeringsgrænser overført |
| [OpenStax · 4.6 Tissue Injury and Aging](https://openstax.org/books/anatomy-and-physiology-2e/pages/4-6-tissue-injury-and-aging) | Lokal inflammation, øget gennemtrængelighed, ødem, koagel og reparation | Processerne fremstilles som overlappende. Ingen skematisk tidsgrænse bruges til diagnose |
| [Lægehåndbogen · Sår som ikke heler](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/hud/symptomer-og-tegn/saar-som-ikke-heler/) | Perfusion, tryk, sensibilitet og faktorer, som påvirker heling | Opdateret 19.05.2026. Diagnostik, biopsi og behandling er ikke overført som ambulanceprocedure |
| [Lægehåndbogen · Sårinfektioner](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/kirurgi/tilstande-og-sygdomme/infektioner/saarinfektioner/) | Tiltagende lokale fund, pus og almen påvirkning; infektion er ikke lig med ethvert fund af bakterier | Opdateret 24.04.2024. Ingen antibiotikavalg, doser eller mikrobiologiske tærskler |
| [Lægehåndbogen · Håndskader](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/ortopaedi/symptomer-og-tegn/haandskader/) | Små snitsår kan have ledsagende kar-, nerve- eller senepåvirkning; betydningen af bevægelse og sensibilitet | Opdateret 28.01.2024. Ingen instruktion i sårlukning, invasive tests eller kirurgiske procedurer |
| [Lægehåndbogen · Håndforbrændinger](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/akut-og-foerstehjaelp/tilstande-og-sygdomme/brandskader/haandforbraendinger/) | Blandet dybde, nedsat følesans ved dyb skade og risiko for distal iskæmi ved cirkulære skader | Opdateret 29.06.2026. Køletider, sårrevision, forbindinger og henvisningsveje er ikke overført |
| [American Burn Association · Burn Patient Referral](https://www.ameriburn.org/burn-care-team/resources/guidelines-for-burn-patient-referral) | Typiske fund ved forskellige dybder; simpel epidermal rødme indgår ikke i TBSA; placering og inhalationsmistanke betyder noget ud over arealet | Ingen amerikanske visitationsgrænser eller alders-/vægtgrænser i undervisningens facit |
| [NSW ACI · Burn assessment](https://aci.health.nsw.gov.au/ecat/adult/assessment/burn) | Dybde kan udvikle sig; voksenregler kan ikke overføres ukritisk til børn | Den viste vurderingstabel henviser til ANZBA EMSB-manual, 19. udgave 2024. Australske procedurer er ikke gjort til danske instrukser |
| [American Burn Association Clinical Practice Guidelines on Burn Shock Resuscitation](https://academic.oup.com/jbcr/article/45/3/565/7458089) | Den indledende fysiologiske beskrivelse af samtidig intravaskulært volumentab og ødem ved øget mikrovaskulær permeabilitet | *Journal of Burn Care & Research* 45(3), 2024, 565–589, DOI 10.1093/jbcr/irad125. Indledningen kunne kontrolleres i det indekserede forlagsresultat; fuldtekstvisningen var blokeret. Der er ikke udledt behandlingsanbefalinger, væskedoser eller thresholds |

De aktuelle OpenStax-sider angiver CC BY-NC-SA og særlige vilkår for viderebrug. De bruges her som faglig reference. Ingen af deres illustrationer, tekster eller spørgsmål er importeret i applikationen. Pilotens billeder har særskilt verificerede rettigheder.

## Illustrationer og anatomiske begrænsninger

De to hudillustrationer er registreret med ophav, individuel licens, original URL og filhash i [illustrationsregisteret](THEORY_ILLUSTRATIONS.md):

- `skin-servier`: Servier Medical Art, *Skin*, CC BY 4.0. Det detaljerede tværsnit bruges til lag, kar, svedgang og nerver.
- `skin-epidermis`: Ryan Kissinger / NIAID Visual & Medical Arts, *Skin Cross-Section*, BIOART-000677, public domain. Det bruges til cellernes opbygning og den epidermale barriere.

Billederne er normalanatomi med didaktiske farver. De skal ikke fungere som fotografier, tykkelsesskala eller brandsårsdiagnostik. Der tegnes ikke vilkårlige skadegrænser oven på dem. De manglende nerver i NIH-billedet er ikke udtryk for, at epidermis eller dermis er uden nerveforsyning.

## Redaktionsvalg og klinisk afgrænsning

- Epidermis mangler **blodkar**, ikke nødvendigvis nerveender. Det skel fastholdes i tekst, billedforklaring og facit.
- Underhud og dermis er ikke synonymer. De to dele har forskellige mekaniske og fysiologiske opgaver.
- Et hudfund kobles til en mekanisme, men gøres ikke til en sikker diagnose alene. Kølige hænder er eksempelvis ikke en måling af kernetemperatur.
- Inflammation kan være steril. Det kliniske forløb og ledsagende fund adskiller mistanke om infektion fra en forventelig tidlig skadesreaktion.
- Smerteintensitet afgør ikke forbrændingsdybde. Klassifikationsøvelsen spørger til typiske beskrivelser og gør blandede eller skiftende fund synlige.
- Kapillærlækage beskrives ved **omfattende** forbrænding uden en kunstig procentgrænse. Hævelse og lavt cirkulerende volumen kan eksistere samtidig.
- Minicaser handler om forklaring og observation. De autoriserer ikke en behandling og indeholder ingen regional visitation, lægemiddeldosis, væskeformel eller instruks i aflastende incision.
- Mundtlige svar bedømmes af eleven mod synlige punkter. De skal registreres som selvevaluering og må ikke præsenteres som automatisk forståelse eller klinisk kompetence.

## Kontrol og uafhængig gennemgang

- [x] Emner, læringstrin og spørgsmål har stabile, entydige ID'er.
- [x] Alle spørgsmål peger på en konkret mekanisme og et læringstrin, der kan genbesøges.
- [x] Kilde-ID'er og eksisterende lektionsrelationer er kontrolleret.
- [x] Anatomiske regioner og billed-ID'er matcher det fælles illustrationsregister.
- [x] De 13 almindelige deterministiske spørgsmål er kørt gennem den eksisterende `ready`/`grade`-logik med rigtige og forkerte svar. Relevante stavevarianter til kortsvaret er kontrolleret.
- [x] Trintekster er kontrolleret for længde og unødig gentagelse; ingen brødtekst overstiger 70 ord.
- [ ] Uafhængig anatomiunderviser gennemgår udpegninger, terminologi og læringsrækkefølge.
- [ ] Klinisk reviewer gennemgår sår- og brandsårsminicaser, især cirkulær skade, inhalationsmistanke og fortolkning på forskellige hudtoner.
- [ ] En elev afprøver emnerne uden at kende facit og beskriver, om billeder og feedback hjælper med at forstå mekanismen.
- [ ] Samlet browserkontrol af mobil, desktop, zoom, tastatur, offline billeder og gemt fremgang gennemføres ved integrationen.

Uafhængig reviewer: **ikke udpeget**. Klinisk godkendelsesdato: **ingen**. Ingen kildekontrol eller automatiseret test ændrer denne status.
