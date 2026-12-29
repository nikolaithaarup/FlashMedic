# Danske indtalingsmanuskripter

[Indtalingskøen](THEORY_NARRATION_QUEUE.md) viser titel, stabilt ID, antal klip og tegn for hver lektion. Den skelner mellem de oprindelige 36 lektioner med revideret tekst og den nye lektion om krystalloider. Der er ikke bestilt lyd. Se også [den kliniske kildegennemgang](THEORY_CLINICAL_REVIEW_2026-12-21.md).

## Sådan dannes manuskripterne

Kør `npm run manuscripts -- artifacts/queue --queue` for at få de 37 lektioner, der mangler en optagelse. Vælg et nyt mappenavn ved hver eksport. Uden `--queue` følger de 12 allerede indtalte EKG-gennemgange med som særskilt læsemateriale. De skal ikke genbestilles.

- Åbn `Laes-mig.md` og derefter lektionens læseudgave for at følge billedskift og stop. Hver nummereret tekstfil er ét klip. Brug kun den rene tekst uden afsluttende linjeskift. Indlæg en kort pause før første ord i den færdige lyd.
- Brug `manifest.json` til at koble hvert klip til lektion og trin. `segmentId` er lektionens ID efterfulgt af trinnets eller opgavens ID. Filnummeret angiver kun rækkefølgen. Hver tekstdel har desuden et lokalt nummer og en liste over markeringer. Et tomt felt betyder, at der ikke skal fremhæves noget i denne del.
- I teori peger `frame:1` på modellens andet billede og `item:0` på diagrammets første punkt. Tal alene er lokale billedmarkører. Navngivne områder er anatomiske pejlemærker. På QT-trinnet vælger eleven selv QRS og T på kurven.
- I VGAS angiver `row:ph` rækken med pH på den viste prøve. I regneeksemplerne følger `field:goal`, `field:units`, `field:math` og `field:check` spørgsmål, enheder, regnestykke og kontrol. Felterne beskriver de ønskede fremhævninger ved senere lydintegration. De to specialmoduler har endnu ingen tilsluttet lydafspiller.
- Ved `question` skal afspilleren vente på elevens svar og manuelle skift. Ved `scenario` fortsætter eleven selv i casen. Indtal kun den fælles indledning. Opgaveklip indeholder spørgsmålet uden svar, feedback eller markering af den rigtige mulighed.
- Gennemgå fagudtryk, tal, enheder og lokale afgrænsninger før optagelse. Mål start, slut og billedskift i de færdige filer. Knyt punkttekster og ordrette undertekster til den målte lyd. Test pause, gentagelse, spoling og stop før næste opgave. Eksporten genererer hverken lyd eller gættede tidskoder.

## Kontrol af udgivne optagelser den 28. december 2026

[Kontrol pr. teorilektion](theory-audio-audit.json) bygger på medieudgaven `20261219-heart-wording-v2`. Den indeholder den målte varighed af hele MP3-filen i sekunder, inklusive intro og afsnit som springes over. `stepIds` viser, hvor en optagelse styrer et undervisningstrin. `questionIds` omfatter kun selvstændige opgaveoplæg med kontrolleret ordlyd og klipgrænser. Tallene er et øjebliksbillede. Aktuel afspilning kræver en webudgave med adgang til medierne og en netforbindelse.

| Område | Kontrolleret | Afgrænsning |
| --- | --- | --- |
| Guidet teori | 184 MP3-filer med matchende SHA-256, varighed og trin. Alle har visuelle markeringer. 3.052 punkter på 840 trin. | Der er 1.084 markeringer fordelt på 634 trin. 127 er tidskodet direkte og 957 følger godkendte punkter. 159 interaktive trin har ingen selvstændig tidskode. |
| Opgaver | 38 særskilte oplæg svarer til opgaveteksten og ligger uden for undervisningsdelen. | En markeret lektion har ikke nødvendigvis lyd på hvert spørgsmål. Opgaver afventer elevens handling. |
| Fra impuls til hjerteslag | Én særskilt MP3-fil med intro, 8 faser, 19 punkter og 27 undertekster i den lokale tidsplan. | Lydsporet dækker ledningssystemet på de to første trin i `cardiac-cycle`. De efterfølgende tre faglige trin og en opgave er tilgængelige i læseforløbet. |
| EKG | 12 særskilte MP3-filer med matchende SHA-256 og varighed. 246 punkter på faglige trin. | Introduktion og afslutning har ingen punkter. Gennemgangene forklarer svar og er et frivilligt tilvalg. |
| Uden lyd | 17 af 202 teorilektioner samt 7 VGAS- og 13 regnelektioner. | Manuskripter og visuelle stikord er klar til gennemgang. |

Alle 197 filer blev afkodet fra start til slut med FFmpeg. Største forskel mellem målt og angivet varighed var 0,052 sekunder. Hjerteoptagelsen med intro har en særskilt filsignatur og bruger den oprindelige tidsplan med et tillæg på 4,41 sekunder.

**Undertekster mangler på de 184 almindelige teorispor og alle 12 EKG-spor.** Ingen af de to eksterne tidsplaner indeholder ordrette undertekster. Appen har synkroniserede stikord og læringstekster. Arkivet indeholder ikke komplette, ordret kontrollerede manuskripter til de 184 spor. En tekstning kræver sammenligning med optagelserne, herunder rettelser i de afspillede intervaller. Den tekniske gennemgang omfatter hverken ordret aflytning af alle spor eller uafhængig klinisk godkendelse.

## Mulig fortsættelse til den oprindelige hjerteoptagelse

Følgende tre korte oplæg ligger uden for optagelseskøen. Bevar den eksisterende stemme og tidsplan. Afklar særskilt, om ejeren ønsker at indtale en fortsættelse. Fagligt grundlag og figurer er de samme som i [hjertets lektion](../src/features/theory/learning/heartContent.ts).

| Trin | Billedskift | Forslag til indtaling |
| --- | --- | --- |
| `cardiac-cycle-ecg` | `sinus-components` med P, QRS og T i den rækkefølge | Find først P-takken. Den viser forkamrenes elektriske aktivering. Se så på QRS-komplekset. Nu aktiveres hjertekamrene. T-takken viser, hvordan hjertekamrenes muskelceller vender tilbage mod deres elektriske hviletilstand. Hvor meget blod hjertet pumper ud, kan du ikke aflæse på kurven. |
| `cardiac-cycle-filling` | `heart-internal` med `tricuspid` og `mitral` | Se på de to klapper mellem forkamre og hjertekamre. Når trykket i hjertekamrene bliver lavere end i forkamrene, åbner klapperne. Blodet strømmer ind. Til sidst bidrager forkamrene med en sammentrækning. Når hjertekamrene begynder at trække sig sammen, lukker klapperne igen. Et kort øjeblik er alle fire klapper lukkede. |
| `cardiac-cycle-ejection` | `@body-2104` med aortaklap og pulmonalklap, markør 0 og 1 | Her ser du aortaklappen og pulmonalklappen. Når trykket i et hjertekammer overstiger trykket i karret foran det, åbner udløbsklappen, og blodet strømmer ud. Når trykket falder igen, lukker klappen. Den første hjertelyd hænger sammen med lukningen af klapperne mellem forkamre og hjertekamre. Den anden hænger sammen med lukningen af udløbsklapperne. |

Stop før `cardiac-cycle-patient`, så eleven selv kan besvare opgaven.

## Vedligeholdelse

Kør `node --import tsx scripts/testManuscripts.ts` efter en ændring. Ved ændret tekst skal `Indtalingskoe.md` fra en ny eksport gennemgås og kopieres til `docs/THEORY_NARRATION_QUEUE.md`. Udtale, taletekst og markeringer vedligeholdes i `scripts/manuscripts/`.

Kør disse kontroller med én uændret medieudgave lokalt i `.narration-private/release`. Mappen skal indeholde begge JSON-tidsplaner og de tilhørende MP3-filer. Filerne må ikke tilføjes i Git.

```sh
npm run test:narration
node --import tsx scripts/testBatchNarration.ts
node --import tsx scripts/testRegionTiming.ts .narration-private/release/timelines.json
node --import tsx scripts/auditNarrationMedia.ts .narration-private/release
node scripts/testNarrationMediaBrowser.mjs
```

Mediekontrollen bruger FFmpeg og FFprobe. Tilføj kun `--write` for at opdatere kontrolfilen efter gennemgang af en ny udgave. Den særskilte browsertest nedenfor bruger et lokalt serveret webudtræk med offentlig teori og versionsbestemt medieadresse. Playwright leverer de lokale filer og simulerer fejl i tidsplan og varighed. Kør den med både Chromium og WebKit. Kontrollen ændrer ingen udgivelsesflag.

```sh
node scripts/testNarratedReleaseBrowser.mjs http://127.0.0.1:4173 .narration-private/release chromium
node scripts/testNarratedReleaseBrowser.mjs http://127.0.0.1:4173 .narration-private/release webkit
```
