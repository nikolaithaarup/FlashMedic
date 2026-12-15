# Farmakologi – kilde- og reviewgrundlag

Grundforløbets kilder kontrolleret 14. december 2026; nye kilder i Elev-udvidelsen kontrolleret 15. december 2026. De oprindelige kilders datoer er bevaret. Indhold: `src/features/theory/learning/pharmacologyContent.ts`.

Dette er et dokumenteret undervisningsudkast, ikke en uafhængig klinisk godkendelse. Alle ni emner har fortsat `independent-review-required`. Kilder er gennemgået via deres officielle publikationer og søgbare fuldtekst; automatisk validering kontrollerer sammenhænge og facit, ikke faglig autorisation.

## Omfang og curriculum

| Emne | Niveau | Læringstrin | Spørgsmål | Bevaret integration |
| --- | --- | ---: | ---: | --- |
| Lægemidlets vej gennem kroppen | Elev | 6 | 5 | `clinical-drug-journey` |
| Receptorer, virkning og bivirkning | Elev | 6 | 5 | `clinical-drug-receptors` |
| Halveringstid og gentagne doser | Elev | 6 | 5 | `clinical-drug-journey` |
| Administration, interaktioner og opfølgning | Elev | 6 | 5 | `clinical-drug-safety` |
| Lægemiddelgrupper: mål og observation | Elev | 8 | 5 | `clinical-drug-receptors`, `clinical-drug-safety` |
| Fordybelse: clearance og fordelingsvolumen | Paramediciner | 6 | 5 | `clinical-clearance` |
| Hjertemedicin: bremsen, knuden og kanalerne | Elev | 6 | 5 | `clinical-drug-receptors`, `clinical-drug-safety` |
| Fibrin: dannelse, nedbrydning og tranexamsyre | Elev | 6 | 5 | `clinical-drug-receptors`, `clinical-drug-safety` |
| Smerte, sedation og dissociation | Elev | 6 | 5 | `clinical-drug-receptors`, `clinical-drug-safety` |
| **I alt** | | **56** | **45** | **Alle fire eksisterende lektioner dækket** |

Forløbet bruger repositoryets U/NORD LUP-mapping til Farmakologi 1–4, sider 29, 33, 37, 40 og 41. De eksisterende lektions-ID'er og niveauer er uændrede. Præparatgrupperne omfatter opioider, NSAID, paracetamol, beta-2-agonister, adrenalin, nitrater, trombocythæmmere, antikoagulantia, trombolyse, benzodiazepiner, glukose og glukagon. Det er en mekanismeoversigt, ikke en udtømmende regional lægemiddelliste.

Udvidelsen 15. december tilføjer atropin, adenosin, amiodaron, tranexamsyre og ketamin som mekanismeeksempler samt en mere præcis adskillelse af analgesi, sedation og dissociation. Den gentager ikke ADME-kurset eller den kliniske rytmevurdering i Kardiologi: fokus er lægemidlets mål, begrænsning og observation. Nye emner er tilføjet efter de eksisterende emner; gamle emne-, trin- og spørgsmåls-ID'er er bevaret.

## Kilder og præcis anvendelse

Hvert læringstrin og spørgsmål henviser til relevante `sourceIds`. Tabellen angiver kildernes afgrænsede bidrag; ingen af deres dosisoversigter er overført til forløbet.

| Kilde | Påstande anvendt i forløbet |
| --- | --- |
| [OpenStax, Pharmacology 2.2](https://openstax.org/books/pharmacology/pages/2-2-pharmacokinetics-and-pharmacodynamics) | ADME, biotilgængelighed, førstepassage, administrationsvej og forskellen mellem kinetik og dynamik. |
| [Merck Manual, Overview of Pharmacokinetics](https://www.merckmanuals.com/professional/clinical-pharmacology/pharmacokinetics/overview-of-pharmacokinetics) | Definitioner og enheder for clearance/Vd, lineær elimination og relationen t½ = 0,693 × Vd/Cl. |
| [NCBI Bookshelf, Drug Distribution](https://www.ncbi.nlm.nih.gov/books/NBK567736/) | Fri/bundet fraktion, vævsfordeling, organpåvirkning og hvorfor Vd ikke er et anatomisk væskerum. |
| [NCBI Bookshelf, Elimination Half-Life of Drugs](https://www.ncbi.nlm.nih.gov/books/NBK554498/) | Førsteordenselimination, gentagen dosering, accumulation og begrænsninger ved ændret kinetik. |
| [Merck Manual, Drug–Receptor Interactions](https://www.merckmanuals.com/professional/clinical-pharmacology/pharmacodynamics/drug-receptor-interactions) | Agonisme, antagonisme, partiel agonisme og forskellen mellem potens og maksimal effekt. |
| [MSD Manual, Overview of Pharmacodynamics](https://www.msdmanuals.com/professional/clinical-pharmacology/pharmacodynamics/overview-of-pharmacodynamics) | Virkningsmål, koncentration og biologisk respons; koncentrationsfald er ikke det samme som klinisk virkningsophør. |
| [OpenStax A&P 15.1](https://openstax.org/books/anatomy-and-physiology-2e/pages/15-1-divisions-of-the-autonomic-nervous-system) | Autonom signalering og typiske alfa-1-, beta-1- og beta-2-virkninger. |
| [Styrelsen for Patientsikkerhed, Administration af medicin](https://stps.dk/sundhedsfaglig/ansvar-og-retningslinjer/sundhedsfaglig-vejledning/haandtering-af-medicin/administration-af-medicin) | Kontrol før administration, afklaring ved uoverensstemmelse og observation/dokumentation efter medicingivning. |
| [Styrelsen for Patientsikkerhed, Ordination og journalføring](https://stps.dk/sundhedsfaglig/ansvar-og-retningslinjer/sundhedsfaglig-vejledning/haandtering-af-medicin/ordination-af-medicin-og-journalfoering) | Ordinationens oplysninger, medicinlisten og dokumentation af faktisk administration. |
| [OpenStax, Dosage Calculations 2.4](https://openstax.org/books/pharmacology/pages/2-4-dosage-calculations) | Dimensioner, enheder og volumen = stofmængde/koncentration. Alle eksempler er uden patient og præparat. |
| [EMA, Nyxoid produktinformation](https://www.ema.europa.eu/en/documents/product-information/nyxoid-epar-product-information_en.pdf) | Naloxons specifikke opioidantagonisme, respirationsdepression, fortsat støtte og mulighed for tilbagevendende påvirkning. |
| [EMA, Buccolam](https://www.ema.europa.eu/en/medicines/human/EPAR/buccolam) | Midazolams forstærkning af GABA-medieret hæmning; antikonvulsiv virkning og sedation. |
| [FDA, benzodiazepiners risici](https://www.fda.gov/drugs/drug-safety-and-availability/fda-requiring-boxed-warning-updated-improve-safe-use-benzodiazepine-drug-class) | Forstærket CNS-/respirationsdepression ved kombination med opioider og andre CNS-depressiva. |
| [DailyMed, Ventolin HFA produktinformation](https://dailymed.nlm.nih.gov/dailymed/fda/fdaDrugXsl.cfm?setid=d92c5d6b-ff10-4087-36a2-1cfc464cb967&type=display) | Beta-2-agonisme, bronkodilatation, tremor og hjertebanken. USA-produktinformation bruges til mekanismer, ikke dansk præparatvalg. |
| [DailyMed, Nitrostat produktinformation](https://dailymed.nlm.nih.gov/dailymed/fda/fdaDrugXsl.cfm?setid=5265648f-3062-48a2-a4e3-fea1207807a8&type=display) | Nitrater, venøs dilatation, fyldningstryk og hypotensionsrisiko sammen med PDE-5-hæmmere. Ingen tidsgrænse eller dosering anvendes. |
| [OpenStax, Antiplatelets 20.3](https://openstax.org/books/pharmacology/pages/20-3-antiplatelets) | Trombocytaktivering og acetylsalicylsyres hæmning af tromboxandannelse. |
| [OpenStax, Clotting and Coagulation 20.1](https://openstax.org/books/pharmacology/pages/20-1-introduction-to-clotting-and-coagulation) | Trombocytter, koagulationssystem og fibrin som forskellige mål. |
| [OpenStax, Thrombolytics 20.4](https://openstax.org/books/pharmacology/pages/20-4-thrombolytics) | Fibrinnedbrydning adskilt fra trombocythæmning/antikoagulation. Doser, indikationslister og amerikansk godkendelsesstatus er ikke genbrugt. |
| [Medicin.dk, Håndtering af tabletter og kapsler](https://pro.medicin.dk/Specielleemner/Emner/318794) | Formuleringens betydning og behov for præparatspecifik afklaring, før en depotform ændres. |
| [OpenStax, Anti-inflammatory Drugs 6.4](https://openstax.org/books/pharmacology/pages/6-4-introduction-to-the-inflammatory-response-and-anti-inflammatory-drugs) | NSAID, prostaglandindannelse, blødning og nyrepåvirkning. |
| [EMA, Baqsimi risikostyringsplan](https://www.ema.europa.eu/en/documents/rmp/baqsimi-epar-risk-management-plan_en.pdf) | Glukagon mobiliserer leverglykogen; effekten afhænger af tilgængelige lagre. Ingen produkt-, alders- eller dosisvalg gives. |
| [Lægehåndbogen, Paracetamolforgiftning](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/akut-og-foerstehjaelp/tilstande-og-sygdomme/forgiftninger/paracetamolforgiftning/) | Paracetamol er ikke et opioid; overdosering kan give toksisk leverskade. |

### Nye kildekontroller 15. december 2026

| Kilde | Præcis anvendelse og grænse |
| --- | --- |
| [OpenStax A&P 19.2](https://openstax.org/books/anatomy-and-physiology-2e/pages/19-2-cardiac-muscle-and-electrical-activity) | Impulsdannelse, AV-knude, ionstrømme og refraktærtid; EKG viser elektrisk aktivitet og måler ikke direkte pumpefunktion. Sidens behandlingsbeskrivelser og rytmeeksempler er ikke overført. |
| [OpenStax A&P 19.4](https://openstax.org/books/anatomy-and-physiology-2e/pages/19-4-cardiac-physiology) | Vagal hæmning, frekvens/slagvolumen og minutvolumen som baggrund for patientobservation. |
| [DailyMed, Atropine Sulfate](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=80a31286-a741-4440-b200-290c08925d06) | Afsnit 12: muskarin antagonisme, vagal påvirkning og årsagsafhængig respons. En antagonist kan mindske hæmning og dermed øge frekvensen. Ingen bradykardialgoritme eller dosis. |
| [DailyMed, Adenosine](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=1809fc7e-f5d8-18d8-e063-6394a90a7713) | Kortvarig AV-overledningshæmning, afgrænset rytmemekanisme og antagonisme fra methylxanthiner. Ikke en generel anbefaling ved hurtig rytme eller en dansk indikationstekst. |
| [DailyMed, Amiodarone Hydrochloride](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=9772ab48-2ef1-4b9f-9a27-794f3e7e5c7a) | Afsnit 12.1–12.2: flere ionkanaler og antisympatisk virkning; akut IV-virkning er ikke lig den samlede virkning efter længerevarende oral behandling. Bradykardi/hypotension kræver observation. Ingen rytmespecifik ordination. |
| [OpenStax A&P 18.5](https://openstax.org/books/anatomy-and-physiology-2e/pages/18-5-hemostasis) | Trombocytprop, trombin/fibrinogen/fibrin samt plasminogen/plasmin/fibrinolyse. Kun fysiologien bruges; sidens behandlingsvinduer og præparatråd er udeladt. |
| [DailyMed, Tranexamic Acid](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=ee5aeb09-40fb-40f9-b655-97c50652a05e) | Produkttekst revideret 7/2026, afsnit 12: binding til plasminogen/plasmin, hæmmet fibrinbinding/nedbrydning og overvejende uændret renal udskillelse. Ingen overførsel af amerikanske indikationer, kontraindikationsalgoritmer eller doser. |
| [OpenStax A&P 14.1](https://openstax.org/books/anatomy-and-physiology-2e/pages/14-1-sensory-perception) | Nociceptorer og sensorisk signalering; sammenholdt med IASP for at undgå at ligestille neural aktivitet med patientens smerteoplevelse. |
| [IASP, Terminology](https://www.iasp-pain.org/resources/terminology/?ItemNumber=1698-Pain) | Nociception adskilt fra smerte; manglende kommunikation udelukker ikke smerte. Definitioner er forklaret med egen dansk formulering. |
| [DailyMed, Ketamine Hydrochloride](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=f8b01c77-620d-4734-a771-b8524b65bcca) | Produkttekst revideret 2/2026: NMDA-antagonisme, dissociation, mulige bevægelser, respirationsdepression, laryngospasme/luftvejsobstruktion og kombination med CNS-depressiva. Bevarede reflekser fremstilles ikke som sikkerhedsgaranti. |
| [FDA, Fentanyl Citrate Injection, 2026](https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/019101s074lbl.pdf) | Opioidagonisme, analgesi, sedation og direkte påvirkning af respirationscentrene. Ingen styrkeækvivalenser, doser eller amerikanske kompetencekrav overføres. |

DailyMed/FDA-teksterne dokumenterer de afgrænsede stofmekanismer. Dansk præparatvalg, ordination, administrationsvej og kompetence kræver fortsat gældende dansk produktinformation og lokal instruks. Nye kliniske kilder er genfundet i en primærkildesøgning; kilde-ID'er begynder med `pharm-depth-` og har kontroltidspunkt `2026-12-15`.

## Modeller, figurer og offlinefunktion

Den nye halveringstidsmodel genbruger den allerede eksisterende formel i `patientCases/visualModels.ts`. Den ændrer ikke lægemiddelregning eller tidligere patientcases. Grafens akser er altid 0–12 timer og 0–100 %, så en ny halveringstid ikke automatisk omtegnes til samme kurveform. Tekst og kontroller viser samme resultat som kurven. Forudsætningerne er første orden, én allerede fordelt dosis, konstant clearance/Vd og intet nyt indtag. Modellen forudsiger ingen patientdosis, observationstid eller klinisk effekt.

Syv originale tekstdiagrammer forklarer førstepassage, agonist/antagonist, potens/maksimal effekt, gentagen tilførsel, mængde/koncentration/volumen, antitrombotiske principper og clearance/halveringstid. Anatomiske illustrationer genbruges fra den licensregistrerede lokale samling med forskellige fokusmarkører. Ingen nye eksterne billeder kopieres; OpenStax' aktuelle billedlicenser bruges ikke som grundlag for ny billedimport. Figurer og model virker uden eksterne tjenester.

Elev-udvidelsen tilføjer ni forskellige, originale proces- og sammenligningsdiagrammer: vagal hæmning, AV-mål, amiodarons flere mål, fibrindannelse, fibrinolyse, anti-/profibrinolytisk princip, analgesi/sedation, opioid/GABA og separate observationsfunktioner. Seks forskellige eksisterende lokale illustrationer bruges med relevante fokus: ledningssystem, hjertekamre, blodtabsmodel, nefron, hudens nerveender og neuron. Der tilføjes ingen billedimport, licensændring eller ekstern tjeneste. Originale diagrammer er tekstbaserede og fungerer med den eksisterende tilgængelige renderer og offlinepakke.

## Facit og resterende review

`scripts/testTheoryPharmacologyPoisoningContent.ts` har selvstændigt angivne forventede svar og fejlopfattelser til grundforløbets automatisk bedømte spørgsmål. `scripts/testTheoryPharmacologyDepth.ts` tilføjer 20 særskilt angivne facitter på tværs af de fem nye farmakologi-/forgiftningsemner, heraf 12 i Farmakologi. Prøverne tester også komplette fejlsvar, ufuldstændig matching/klassifikation, revisionslinks og nye kildedatoer. Mundtlige svar forbliver eksplicit selvvurdering. `scripts/testTheoryHalfLifeModel.ts` kontrollerer blandt andet 50 %, 25 %, 12,5 %, faste akser, halveringskryds og ugyldige input.

Fagpersoner skal fortsat gennemgå receptoreksempler, farmakokinetiske forudsætninger, interaktioner, præparatgrupper og dansk medicinhåndtering. En teknisk godkendt test er ikke klinisk eller juridisk godkendelse. Praktisk kompetence, ordination, regional instruks og patientens konkrete tilstand ligger uden for disse teoretiske facitter.
