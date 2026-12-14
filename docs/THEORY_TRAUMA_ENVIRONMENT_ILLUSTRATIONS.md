# Originale figurer til traumatologi og miljøskader

Oprettet 14. december 2026. Seks lokale figurer supplerer de allerede registrerede Servier-, OpenStax- og NIAID-illustrationer. Figurerne er præcise, programmatisk tegnede **principskitser**, ikke patientfotos, kliniske målinger eller genererede anatomiske billeder. De kan bruges offline sammen med resten af teoriens assets.

## Ophav, licens og reproduktion

- Ophav: **FlashMedic · original undervisningsgrafik**.
- Licens for de seks originale figurer: [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/).
- Kildekode: [`scripts/buildTheoryTraumaEnvironmentFigures.py`](../scripts/buildTheoryTraumaEnvironmentFigures.py).
- Register, fulde danske alt-tekster og integritet: [`src/features/theory/learning/traumaEnvironmentIllustrations.ts`](../src/features/theory/learning/traumaEnvironmentIllustrations.ts).
- Kørsel: `python scripts/buildTheoryTraumaEnvironmentFigures.py`, Python 3, Pillow 13.0.0, lokalt installeret DejaVu Sans. Ingen netværksadgang eller patientdata bruges. Reproducerbarhed kræver samme fontversion og renderingsbibliotek.

Den geometriske opbygning og teksterne er originale. Tredjeparts anatomiske billeder, screenshots, kliniske fotos eller retningslinjefigurer er ikke genbrugt inde i de nye PNG'er. Referencerne nedenfor begrunder mekanismerne, ikke en afledt grafisk licens. Hvert aktiv er `exploration-only`: teksten ligger i billedet og må ikke bruges til en identifikationsopgave, hvor svaret dermed afsløres.

## Indhold og begrænsninger

| Asset-ID | Læringsformål | Kildegrundlag og begrænsning |
| --- | --- | --- |
| `trauma-energy-graph` | Samme masse, hastighed v/2v/3v og energiforhold 1/4/9 | [OpenStax fysik 7.2](https://openstax.org/books/university-physics-volume-1/pages/7-2-kinetic-energy). Søjlehøjder beregnes som 38/152/342 pixels, præcist 1:4:9. Dette er ikke skadesrisiko, kraft eller energi overført til et bestemt organ. |
| `trauma-bleeding-flow` | Mindre volumen kan reducere fyldning og slagvolumen | [OpenStax 19.4](https://openstax.org/books/anatomy-and-physiology-2e/pages/19-4-cardiac-physiology). Venøst tilbageløb, kompensation og kontraktilitet forklares i teksten; figuren viser ikke alle faktorer eller målte tal. |
| `trauma-pleural-comparison` | Adskiller luft i pleurarummet fra blod i pleurarummet | [Lægehåndbogen: thoraxtraume](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/kirurgi/symptomer-og-tegn/traumatologi/thoraxtraume/). To separate abstrakte udsnit, ikke højre/venstre thorax hos samme patient. Former, rum og væskeniveau er ikke anatomisk målfast; den lyse plads over blodet betyder ikke en samtidig luftansamling. Ingen trykpneumothoraxdiagnose, mediastinalforskydning eller indstikssted vises. Normal pleura læres i den eksisterende licenserede figur. |
| `environment-heat-balance` | Varmeproduktion/optag sammenholdt med afgivelse | [OpenStax 24.6](https://openstax.org/books/anatomy-and-physiology-2e/pages/24-6-energy-and-heat-balance). Balanceanalogi med kvalitative overskud/underskud. Ingen grader, joule, køletid eller patientprognose. |
| `environment-drowning-flow` | Respiratorisk påvirkning kan føre til utilstrækkelig iltning og organpåvirkning | [WHO](https://www.who.int/news-room/fact-sheets/detail/drowning), [ERC/RCUK 2025](https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/special-circumstances-guidelines). Et muligt forløb, som hjælp kan afbryde; ingen fast varighed, prognose eller fuld genoplivningsalgoritme. |
| `environment-crush-flow` | Frigivet kalium kan påvirke rytme, og myoglobin kan bidrage til nyreskade | [Lægehåndbogen: rabdomyolyse](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/nyrer-og-urinveje/tilstande-og-sygdomme/rabdomyolyse-og-myoglobinuri/). Væskeforskydning, perfusion og øvrige mekanismer beskrives i læringstrinnene. Ingen skade er uundgåelig, og figuren angiver ingen behandlingssekvens. |

De to originale, tekstbaserede UI-diagrammer i miljøforløbet viser desuden samtidige hensyn ved hedeslag og sikker rækkefølge før patientkontakt ved elfare. De har rigtig tekst, som kan læses og skaleres af hjælpemidler. De er ikke billedfiler og tælles ikke som licenserede anatomiske billeder.

## Integritet

Alle seks filer er RGB PNG, 1000 × 600 pixels. Samlet størrelse: **158.172 bytes**. Ved ændring skal script, alt-tekst, begrænsninger og hashregister gennemgås samlet.

| Fil under `assets/theory/` | Bytes | SHA-256 |
| --- | ---: | --- |
| `trauma-energy-graph.png` | 18447 | `0272bb67b9ec19d2d0b25e2fda8fde61c64627b805d133b3f2925cb14540b657` |
| `trauma-bleeding-flow.png` | 24015 | `e1bbd3325977087a6796cce184d3f4e794a7f27d01f9ef881233020d400e1a71` |
| `trauma-pleural-comparison.png` | 25341 | `2dcfd6795b50edcc67bffcda3f2acfcb11f93976bb0cb8cfa49f4f5c28832c1b` |
| `environment-heat-balance.png` | 32614 | `05788da541e2591090488767e44d323428f139f5f4f0d8c2356810ee460cf831` |
| `environment-drowning-flow.png` | 26136 | `ce02d3caf5ca93cf0381bbce52d72145aa779518f46d28747e7c54c99a626f12` |
| `environment-crush-flow.png` | 31619 | `2fb189cb03410ce30858a511bbd81ed93eeb4c0d12917ba120541bc528e25060` |

## Visuel og faglig kontrol

De renderede filer er gennemset for tekstoverlap, retning og diagramindhold. Farver suppleres af ord, former og pile. Store labels og komplet alternativ tekst gør princippet forståeligt uden farvesyn. Eksisterende forstørrelsesfunktion bevares, og de nye figurer har ingen falske anatomiske hitområder.

Kontrollen er AI-assisteret udviklingskontrol. **Uafhængig medicinsk gennemgang mangler**, særligt vurdering af pleuraskitsens pædagogiske begrænsning. Browserkontrol ved flere skærmbredder og offline-kontrol udføres af den samlede releasevalidering; dette dokument hævder ikke, at en asset-hash alene validerer layout eller medicinsk korrekthed.
