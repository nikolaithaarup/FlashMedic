# Traumatologi: kilder og faglig afgrænsning

Status: implementeret til beskyttet review, **ikke uafhængigt klinisk godkendt**. Kilder kontrolleret 14. december 2026. Registreret i `src/features/theory/learning/traumaContent.ts` med kilde-ID på hvert trin og spørgsmål.

## Dækning

| Emne | Niveau | Eksisterende kobling | Mekanisme og anvendelse |
| --- | --- | --- | --- |
| Fra hændelse til mulig skade | Elev | `clinical-trauma-pattern` | Energi, vævspåvirkning, eksplosion, sårbarhed og hændelse før fald |
| Blødning og truet perfusion | Elev | `clinical-haemorrhage` | Fyldning, kompensation, skjulte blødningssteder, saturationens begrænsning og udvikling |
| Thoraxtraumer | Elev | `clinical-thorax-trauma` | Pleura, luft/blod, trykpåvirkning, kontusion og samtidige respiratoriske/kredsløbsmæssige problemer |
| Hovedtraume | Elev | `clinical-trauma-pattern` | Primær og sekundær skade, neurologisk udvikling, antikoagulation og risikohistorie |
| Fordybelse: rygmarv, respiration og kredsløb | Behandler | `clinical-head-spine` | Skadeniveau, motorik/sensibilitet, neurogent versus spinalt shock og tilpasset stabilisering |
| Frakturer, kar og nerver | Elev | `clinical-trauma-pattern`, `move-injury` | Åben fraktur, proksimal femur, distal funktion og kompartmentsyndrom |
| Abdomen og bækken: de skjulte skader | Elev | `clinical-trauma-pattern`, `clinical-haemorrhage` | Parenkymorgan, hulorgan, retroperitoneum, bækken og begrænsninger ved tidlige normale fund |

Det nye forløb omfatter 35 trin og 35 forskellige spørgsmål: syv formative opgaver og 28 opgaver i emnetest. De syv mundtlige opgaver er eksplicit selvvurdering. Gennemført teori er ikke dokumentation for praktisk traumekompetence. LUP-forbindelsen følger den eksisterende U/NORD-kortlægning, sider 31, 39, 42, 44 og 45; legacy-ID'er og tidligere progression er bevaret.

## Kildekontrol

| Kilde | Kontrolleret indhold | Version og begrænsning |
| --- | --- | --- |
| [OpenStax University Physics 7.2](https://openstax.org/books/university-physics-volume-1/pages/7-2-kinetic-energy) | E = ½mv²; fordobling af hastighed ved samme masse giver fire gange energi | Fysisk model. Ingen slutning om præcis skadesrisiko, kraft eller patientprognose. |
| [NICE NG39](https://www.nice.org.uk/guidance/ng39/chapter/Recommendations) | Systematisk traumevurdering, ydre blødningskontrol, skjult blødning og tidlig relevant indsats | Aktuel offentlig anbefalingsside. Britiske doser, transportkrav og lokale organisationer er ikke overført. |
| [CDC, Blast Injuries: Fact Sheets for Professionals](https://stacks.cdc.gov/view/cdc/21571) | Trykbølge, fragment og kast som forskellige mekanismer | Arkivpost fra 2012 med ældre faktablade. Kun stabile skademekanismer anvendes; ingen historiske behandlingsråd. [Original PDF](https://stacks.cdc.gov/view/cdc/21571/cdc_21571_DS1.pdf). |
| [Lægehåndbogen: Shock](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/akut-og-foerstehjaelp/tilstande-og-sygdomme/hjerte-kar/shock/) | Organperfusion, kliniske fund og mulighed for blandede årsager | Opdateret 28. oktober 2024. Behandlingstekst er ikke omsat til selvstændig regional instruks. |
| [OpenStax 19.4](https://openstax.org/books/anatomy-and-physiology-2e/pages/19-4-cardiac-physiology) | Venøst tilbageløb, fyldning, slagvolumen og minutvolumen | Normal fysiologi; forenklet kausal model med tydelige forbehold. |
| [OpenStax 20.2](https://openstax.org/books/anatomy-and-physiology-2e/pages/20-2-blood-flow-blood-pressure-and-resistance) | Blodflow, tryk, karmodstand og kompensation | Normal fysiologi. Et enkelt blodtryk bliver ikke en udelukkelsesregel. |
| [OpenStax 22.5](https://openstax.org/books/anatomy-and-physiology-2e/pages/22-5-transport-of-gases) | Hæmoglobin som iltbærer og mætning versus samlet transport | Understøtter adskillelsen af SpO₂, Hb-mængde og perfusion. Der tilføjes ingen klinisk måldosis eller iltgrænse. |
| [Lægehåndbogen: Thoraxtraume](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/kirurgi/symptomer-og-tegn/traumatologi/thoraxtraume/) | Pneumothorax, hæmothorax, kontusion og risiko trods beskedne ydre fund | Opdateret 19. juni 2025. Behandlingsprocedurer er ikke gengivet. |
| [Lægehåndbogen: Trykpneumothorax](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/akut-og-foerstehjaelp/tilstande-og-sygdomme/foerstehjaelp/skader/trykpneumothorax/) | Pleural trykstigning og påvirket venøst tilbageløb | Opdateret 28. oktober 2024. Ingen dekompressionsteknik eller indstiksmarkering. |
| [OpenStax 22.2](https://openstax.org/books/anatomy-and-physiology-2e/pages/22-2-the-lungs) | Normal pleura og forbindelse mellem thoraxbevægelse og lungeudvidelse | Eksisterende anatomifigur suppleres med original principskitse; skitsen er ikke et klinisk tværsnit. |
| [Lægehåndbogen: Hovedtraume](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/akut-og-foerstehjaelp/tilstande-og-sygdomme/traumatologi/hovedtraume/) | Gentagen neurologisk vurdering, sekundær påvirkning og relevante risikofaktorer | Opdateret 7. april 2026. Ingen hyperventilations-, CT- eller hjemsendelsesregel. |
| [NICE NG232](https://www.nice.org.uk/guidance/NG232/chapter/recommendations) | Fokale udfald, bevidsthedsændring, hændelsesforløb og antikoagulation | Anvendes til risikoforståelse. Antikoagulation omtales særskilt fra andre antitrombotika; ingen universel regel for alle præparater. |
| [Lægehåndbogen: Spinaltraume](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/kirurgi/symptomer-og-tegn/traumatologi/spinaltraume/) | Columna versus medulla, inkomplette udfald, spinalt shock, respiration og samtidig blødningsmistanke | Opdateret 13. april 2026. Siden beskriver risici ved rutinemæssigt stiv halskrave/spineboard; kursus kræver individuel og lokal praksis. |
| [NICE NG41](https://www.nice.org.uk/guidance/ng41/chapter/recommendations) | Tilpasning til patienten, luftvejsprioritet, ikke-forsinket livreddende indsats og gentagen dokumentation | Anbefalinger 1.1.1, 1.1.11–15 og 1.9 kontrolleret på NICE's indekserede anbefalingsside. Direkte PDF-hentning gav teknisk fejl. Britisk rutinebrug af halskrave og clearancekriterier er ikke indført. |
| [OpenStax 6.5](https://openstax.org/books/anatomy-and-physiology-2e/pages/6-5-fractures-bone-repair) | Frakturer, vævsskade og normale knoglestrukturer | Normal anatomi og generel skademekanisme. |
| [NICE NG37](https://www.nice.org.uk/guidance/ng37/chapter/recommendations) | Komplekse frakturer, neurovaskulær vurdering og gentagen tidsfæstet dokumentation | Ingen regional immobiliserings-, repositions- eller analgetikainstruks. |
| [NICE CG124, fuld vejledning](https://www.nice.org.uk/guidance/cg124/evidence/full-guidance-183081997) | Typiske tegn ved hoftefraktur kan mangle; kliniske fund kan ikke sikkert udelukke brud | Officiel PDF, klinisk præsentation og billeddiagnostik, side 51. Ingen billeddiagnostisk beslutningsregel overført til præhospital brug. |
| [Lægehåndbogen: Kompartmentsyndrom](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/ortopaedi/tilstande-og-sygdomme/oevrige-sygdomme/kompartmentsyndrom/) | Logetryk, vævsperfusion, smerte/sensibilitet og at bevaret puls ikke udelukker tilstanden | Opdateret 14. januar 2025. Ingen invasiv trykmåling eller kirurgisk algoritme. |
| [Lægehåndbogen: Abdominaltraume](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/kirurgi/symptomer-og-tegn/traumatologi/abdominaltraume/) | Parenkym-, hulorgan- og retroperitoneale skader; udvikling over tid | Opdateret 2. september 2025. Normal tidlig undersøgelse og normalt tryk bruges ikke til at udelukke skade. |

## Kontrol og udestående review

`scripts/testTheoryTraumaEnvironmentContent.ts` har selvstændigt angivne svar og misforståelser, som ikke hentes fra implementeringens facit. Testen kontrollerer alle 52 objektivt bedømte spørgsmål i de to fag, 13 mundtlige selvvurderinger, kilde-ID'er, revisionsmål, legacy-koblinger og korte trin. Den er en indholdsregressionstest skrevet under samme AI-assisterede udvikling, ikke en uvildig klinisk bedømmelse.

Før offentlig teorifrigivelse skal en relevant fagperson kontrollere kliniske scenarier og facit, den danske traumepraksis, stabiliseringsbegreber og sammenhængen til lokale instrukser. Illustrationernes medicinske begrænsninger skal kontrolleres sammen med billedet. Automatisk kontrol må ikke ændre status til fagligt godkendt. Release-holdet forbliver aktivt.
