# Miljøskader: kilder og faglig afgrænsning

Status: implementeret til beskyttet review, **ikke uafhængigt klinisk godkendt**. Kilder kontrolleret 14. december 2026. Hvert trin og spørgsmål har kilde-ID'er i `src/features/theory/learning/environmentContent.ts`.

## Dækning og progression

| Emne | Niveau | Legacy-kobling | Indhold |
| --- | --- | --- | --- |
| Forbrænding og røg | Elev | `clinical-burns` | Hudbarriere, dybde, følesans, udbredelse, funktion, cirkulær skade, inhalation og varmebalance |
| Når kroppen taber varme | Elev | `clinical-temperature` | Varmebalance, kompensation, svigtende rystelser, egnet måling, skånsom håndtering og sygdom som årsag |
| Overophedning og hedeslag | Elev | `clinical-temperature` | Varmeproduktion/afgivelse, sved, væsketab, CNS-faresignaler og tidlig afkøling |
| Drukning: respirationen svigter | Elev | `clinical-drowning` | WHO-definition, iltmangel, sikker redning, ventilation, forløb efter bjærgning og årsag før hændelsen |
| Elektriske skader | Behandler | `clinical-electrical` | Strømvej, kontaktforhold, dyb skade, sikker adgang, rytme og sekundært traume |
| Crush-skade og rabdomyolyse | Behandler | `clinical-electrical` | Muskelcellers skade, kalium, myoglobin, væskeforskydning, kompartmentsyndrom og koordineret frigørelse |

Forløbet har 31 trin og 30 forskellige spørgsmål. Forbrænding har seks trin; de øvrige emner har fem. Hvert emne har en formativ opgave og fire emnetestopgaver, heraf én mundtlig selvvurdering. Elektriske skader/crush bevarer den eksisterende Behandler-kobling. Prerequisites forbinder emnerne med hud, lungefysiologi, nervesignaler, frakturer og nyre-/elektrolytfysiologi. LUP-dækning følger den eksisterende kobling til sider 42, 44 og 45.

## Verificerede kilder

| Kilde | Brug og kontrol | Afgrænsning |
| --- | --- | --- |
| [OpenStax 24.6](https://openstax.org/books/anatomy-and-physiology-2e/pages/24-6-energy-and-heat-balance) | Normal varmeproduktion, fordampning, varmeledning og regulering | Ingen patientberegning fra den kvalitative balancefigur. |
| [OpenStax 5.4](https://openstax.org/books/anatomy-and-physiology-2e/pages/5-4-diseases-disorders-and-injuries-of-the-integumentary-system) | Tab af hudbarriere og væskebalance efter forbrænding | Generelle mekanismer, ikke bogens behandlingsafsnit eller procentillustration. |
| [Lægehåndbogen: Håndforbrændinger](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/akut-og-foerstehjaelp/tilstande-og-sygdomme/brandskader/haandforbraendinger/) | Opdateret 29. juni 2026. Varierende dybde, følesans, hævelse, cirkulære skader og nedkølingshensyn | Siden gælder især hænder. Dens konkrete skylletider, sårrevision, medicin og opfølgning er ikke generaliseret til alle brandsår. |
| [American Burn Association: referral guidelines](https://www.ameriburn.org/burn-care-team/resources/guidelines-for-burn-patient-referral) | Dybdebeskrivelser, udbredelse og særlige lokalisationer. Simpel overfladisk rødme medregnes ikke i forbrændt kropsareal | Amerikanske visitationsgrænser er ikke danske behandlingsbeføjelser. Intet visitationsskema er kopieret. |
| [Lægehåndbogen: Inhalation af lokalirriterende gasser](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/akut-og-foerstehjaelp/tilstande-og-sygdomme/foerstehjaelp/forgiftninger/inhalation-lokalirriterende-gasser/) | Opdateret 4. marts 2025. Øvre luftvej, nedre luftveje, røg og forgiftning | Ingen intubations- eller antidotalgoritme. Forgiftningsforløbet kan uddybe CO særskilt. |
| [Lægehåndbogen: Hypotermi](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/akut-og-foerstehjaelp/tilstande-og-sygdomme/termiske-skader/hypotermi/) | Opdateret 4. juli 2026. Kernetemperatur under 35 °C, ændrede fund, sekundære årsager og egnet termometer | Ingen ECLS-kriterier, medicinintervaller eller beslutning om ophør af genoplivning. |
| [Lægehåndbogen: Overophedning og hedeslag](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/akut-og-foerstehjaelp/tilstande-og-sygdomme/termiske-skader/overophedning-og-hedeslag/) | Opdateret 1. juli 2026. Varmebalance og alvorlig neurologisk/organpåvirkning | Tør hud gøres ikke til et nødvendigt diagnostisk krav. Usikker temperaturmåling må ikke skabe en fast adgangsgrænse til hjælp. |
| [CDC NIOSH: Heat-related illnesses](https://www.cdc.gov/niosh/heat-stress/about/illnesses.html) | Hedeslag kan forekomme med tør hud **eller kraftig sved**; CNS-symptomer, væsketab og varmeudløst muskelskade | Bruges til at kontrollere den almindelige misforståelse om, at sved udelukker hedeslag. |
| [ERC/RCUK 2025: special circumstances](https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/special-circumstances-guidelines) | 2025-vejledning, offentliggjort 27. oktober 2025. Drukning, ventilation, redningssikkerhed, hypotermi og hedeslag | RCUK's officielle fremstilling af ERC 2025. Britiske telefonnumre og organisation samt detaljerede algoritmetrin overføres ikke. |
| [ERC/RCUK 2025: first aid](https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/first-aid-guidelines) | Sikker vandredning, tidlig ventilation, kuldebeskyttelse og hurtig relevant afkøling ved hedeslag | Konkrete kølemetoder, grænsetemperaturer og transportaftaler afgøres gennem dansk instruktion og uddannelse. |
| [WHO: Drowning](https://www.who.int/news-room/fact-sheets/detail/drowning) | Opdateret 1. maj 2026. Respiratorisk påvirkning ved nedsænkning med fatalt eller ikke-fatalt udfald | »Nærdrukning« bruges ikke som alternativ diagnose. Ingen prognose ud fra en enkelt oplysning. |
| [OpenStax 22.4](https://openstax.org/books/anatomy-and-physiology-2e/pages/22-4-gas-exchange) | Ventilation og diffusion mellem alveole og kapillær | Normal anatomi bruges med tydelig tekst om, at billedet ikke viser en bestemt skade. |
| [Lægehåndbogen: Elulykke, arbejdsrelateret](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/arbejdsmedicin/arbejdsrelaterede-sygdomme/stroemstoed-og-arbejde/) | Opdateret 11. august 2025. Varighed, type, vej, fugtighed, rytme, dybt væv og sekundære skader | Siden omtaler disposition efter normalt EKG. Forløbet indfører ingen selvstændig observations- eller hjemsendelsesregel. |
| [Patienthåndbogen: Elektrisk shock](https://www.sundhed.dk/borger/patienthaandbogen/akutte-sygdomme/foerstehjaelp/varme-og-kulde/elektrisk-shock/) | Opdateret 13. marts 2025. Sikring af strømkilden før berøring og højspændingsrisiko | Anvendt alene til el-sikkerhed. Ældre formuleringer om øvrig førstehjælp er ikke gengivet. |
| [Lægehåndbogen: Rabdomyolyse og myoglobinuri](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/nyrer-og-urinveje/tilstande-og-sygdomme/rabdomyolyse-og-myoglobinuri/) | Opdateret 10. marts 2025. Muskelmembranskade, kalium, myoglobin, hypovolæmi, nyreskade, immobilitet og variabel præsentation | Ingen væskedoser, mannitol-, bikarbonat- eller hyperkaliæmibehandling. Normal urinfarve bruges ikke til udelukkelse. |
| [CDC: Crush injury and crush syndrome](https://stacks.cdc.gov/view/cdc/21571) | Arkivsamling 2012, PDF side 7–8: lokale versus systemiske følger og ændringer ved frigørelse | Kun stabil mekanisme. Faktabladets historiske behandlinger og tal er bevidst ikke anvendt: ingen forebyggende tourniquet, fast klemmetid eller standarddosis. |
| [Lægehåndbogen: Kompartmentsyndrom](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/ortopaedi/tilstande-og-sygdomme/oevrige-sygdomme/kompartmentsyndrom/) | Opdateret 14. januar 2025. Lokalt logetryk versus systemisk crush-syndrom | Emnet knyttes til frakturforløbet. Begreberne gøres ikke synonyme. |

## Kvalitet og udestående kontrol

Den fælles test `scripts/testTheoryTraumaEnvironmentContent.ts` inkluderer samtlige almindeligt bedømte miljøskadespørgsmål, plausible fejl og den eksplicitte mundtlige selvvurdering. Sources og revisionslinks kontrolleres strukturelt; dette validerer ikke en medicinsk anbefaling.

En fagperson skal gennemgå scenarier, facit, dansk drukne-/hypotermipraksis, termisk behandling, sikker el-adgang og koordinering ved fastklemning. Kursusfraværet af doser eller tekniske manøvrer er ikke en erstatning for denne gennemgang. Praktisk vandredning, el-sikkerhed, avanceret behandling og lokale beføjelser vurderes særskilt. Det offentlige release-hold skal fortsat være aktivt.
