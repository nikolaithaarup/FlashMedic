# Farmakologi – kilde- og reviewgrundlag

Kontrolleret 14. december 2026. Indhold: `src/features/theory/learning/pharmacologyContent.ts`.

Dette er et dokumenteret undervisningsudkast, ikke en uafhængig klinisk godkendelse. Alle seks emner har fortsat `independent-review-required`. Kilder er gennemgået via deres officielle publikationer og søgbare fuldtekst; automatisk validering kontrollerer sammenhænge og facit, ikke faglig autorisation.

## Omfang og curriculum

| Emne | Niveau | Læringstrin | Spørgsmål | Bevaret integration |
| --- | --- | ---: | ---: | --- |
| Lægemidlets vej gennem kroppen | Elev | 6 | 5 | `clinical-drug-journey` |
| Receptorer, virkning og bivirkning | Elev | 6 | 5 | `clinical-drug-receptors` |
| Halveringstid og gentagne doser | Elev | 6 | 5 | `clinical-drug-journey` |
| Administration, interaktioner og opfølgning | Elev | 6 | 5 | `clinical-drug-safety` |
| Lægemiddelgrupper: mål og observation | Elev | 8 | 5 | `clinical-drug-receptors`, `clinical-drug-safety` |
| Fordybelse: clearance og fordelingsvolumen | Paramediciner | 6 | 5 | `clinical-clearance` |
| **I alt** | | **38** | **30** | **Alle fire eksisterende lektioner dækket** |

Forløbet bruger repositoryets U/NORD LUP-mapping til Farmakologi 1–4, sider 29, 33, 37, 40 og 41. De eksisterende lektions-ID'er og niveauer er uændrede. Præparatgrupperne omfatter opioider, NSAID, paracetamol, beta-2-agonister, adrenalin, nitrater, trombocythæmmere, antikoagulantia, trombolyse, benzodiazepiner, glukose og glukagon. Det er en mekanismeoversigt, ikke en udtømmende regional lægemiddelliste.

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

## Modeller, figurer og offlinefunktion

Den nye halveringstidsmodel genbruger den allerede eksisterende formel i `patientCases/visualModels.ts`. Den ændrer ikke lægemiddelregning eller tidligere patientcases. Grafens akser er altid 0–12 timer og 0–100 %, så en ny halveringstid ikke automatisk omtegnes til samme kurveform. Tekst og kontroller viser samme resultat som kurven. Forudsætningerne er første orden, én allerede fordelt dosis, konstant clearance/Vd og intet nyt indtag. Modellen forudsiger ingen patientdosis, observationstid eller klinisk effekt.

Syv originale tekstdiagrammer forklarer førstepassage, agonist/antagonist, potens/maksimal effekt, gentagen tilførsel, mængde/koncentration/volumen, antitrombotiske principper og clearance/halveringstid. Anatomiske illustrationer genbruges fra den licensregistrerede lokale samling med forskellige fokusmarkører. Ingen nye eksterne billeder kopieres; OpenStax' aktuelle billedlicenser bruges ikke som grundlag for ny billedimport. Figurer og model virker uden eksterne tjenester.

## Facit og resterende review

`scripts/testTheoryPharmacologyPoisoningContent.ts` har selvstændigt angivne forventede svar og fejlopfattelser til alle automatisk bedømte spørgsmål. Mundtlige svar forbliver eksplicit selvvurdering. `scripts/testTheoryHalfLifeModel.ts` kontrollerer blandt andet 50 %, 25 %, 12,5 %, faste akser, halveringskryds og ugyldige input.

Fagpersoner skal fortsat gennemgå receptoreksempler, farmakokinetiske forudsætninger, interaktioner, præparatgrupper og dansk medicinhåndtering. En teknisk godkendt test er ikke klinisk eller juridisk godkendelse. Praktisk kompetence, ordination, regional instruks og patientens konkrete tilstand ligger uden for disse teoretiske facitter.
