# U/NORD · Hvad træner FlashMedic på hvert læringsmål?

**28. december 2026 · Beskyttet gennemgang.** Vi har sammenholdt de guidede emner med den lokale undervisningsplan for ambulancebehandler, 1570-10, august 2024, version 1.0. [U/NORDs oversigt](https://unord.dk/om-unord/lokale-uddannelsesplaner-lup) henviser til [denne udgave](https://unord.dk/files/media/document/LUP%20Ambulancebehandler%20af%2001.08.2024%20vers%201.0.pdf). Sidetallene følger den udleverede 62-siders kopi. Vi har også åbnet skolens PDF og efterkontrolleret hovedforløbets nummerering og udvalgte mål på side 29–51.

## Resultat

| Forløb | Grundlag | Delvist | Mangler | Praksis | Eksternt | I alt |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [Hovedforløb](#hovedforløb) | 27 | 89 | 0 | 39 | 13 | 168 |
| [GF2](#grundforløb) | 19 | 35 | 44 | 57 | 16 | 171 |

Hovedforløbet har 168 nummererede lokale mål i 47 fagafsnit, også valgfag og prøver. [Merit](#meritmodel-1-og-2) har 58 målpunkter med betydeligt overlap. De tælles særskilt. GF2 har punktlister med forskellige detaljeringsgrader. De 171 rækker samler målene fra 12- og 20-ugersforløbet. Tallene kan derfor hverken summeres til unikke mål eller bruges som en procent for gennemført uddannelse.

**Sådan læses vurderingen**

- **Grundlag** betyder, at et Elev-emne forklarer det centrale begreb og giver mulighed for at arbejde med det i en opgave. Den sidste kolonne foreslår, hvad eleven skal kunne vise.
- **Delvist** betyder, at der er relevant stof, men at fx en del af målet, en anvendelsesøvelse, det rette niveau eller lokal forankring mangler.
- **Mangler** betyder, at vi ikke fandt målrettet guidet undervisning om det centrale indhold. En tilfældig omtale, et kort eller et beslægtet emne tæller ikke.
- **Praksis** betyder, at den afgørende præstation skal ses i en konkret øvelse. Angivet teori kan forberede eleven. En streg betyder, at vi heller ikke har identificeret et direkte forberedende emne.
- **Eksternt** er fx en skoleaftale, en prøve eller et kørekort. En quiz i appen kan ikke opfylde kravet.

Hver række har én primær vurdering. Hvis der både mangler væsentlig teori og kræves praksis, beskriver vi hullet i den sidste kolonne. Vi har læst læringsmål og trin i [det guidede katalog](../src/features/theory/learning/catalogue.ts), sammenholdt tvivlspunkter med konkrete trin og opgaver og brugt de stabile emne-id'er som henvisninger. **B** betyder Behandler og **PM** Paramediciner. Umærkede emner er til Elev. [Kursusoversigten](THEORY_COURSE_COVERAGE.md) viser titler, formater og illustrationer. EKG, Lægemiddelregning, QBank, flashcards og ældre lektioner kan supplere. De giver ingen automatisk opgradering i denne vurdering.

Dette er en redaktionel gennemgang med AI. Klinisk, juridisk og didaktisk godkendelse fra fagpersoner udestår. LUP'en afgrænser undervisningen. Vi har selv valgt sygdomseksemplerne, og skolens mål fastlægger hverken doser, aktuelle lokale instrukser eller elevens beføjelser.

## Hvad tilfører de nye Elev-emner?

| Mål | Tidligere begrænsning | Ny træning på Elev-niveau |
| --- | --- | --- |
| BA.3 og BA.5 | Den praktiske forflytning fyldte mere end den kliniske vurdering. | Følg en traumepatient, genkend en usikker måling og forklar, hvordan undersøgelsen kan tilpasses med respekt for patienten. |
| PD.2 og PC.2 | Det var svært at sammenligne forskellige forklaringer på patientens reaktion. | Brug to teorier om frygt, og sammenlign interview med randomiserede undersøgelser af ordvalg ved stik. |
| T1.2 og T5.1 | Læsning af figurer gav ingen øvelse i selv at fremlægge dem. | Flyt én observation i en figur, og forklar resultat og begrænsninger på et minut. |
| S1.2–3 | Normalfunktion forklarede ikke forskellen mellem diagnose og oplevet sygdom. | Forklar, hvorfor hverdagsfunktion, relationer og trivsel er relevante, og undersøg, om forklaringen blev forstået. |
| SA2.1, SA3.2, V4.2, PD.5 og PC.5 | Socialisering og ønsker ved livets afslutning manglede konkrete eksempler. | Sammenlign to patienters adgang til lindring, undersøg egne normer, og afklar ønsker om afsked direkte med patienten. |
| S2.1, S2.7, S3.2 og S3.7 | Ilttransport, sepsis og neurologiske udfald havde hver sit fokus. | Sammenhold anæmi, blodtab og iltbæring, sammenlign blødningsmønstre, vurder sygdom efter kemoterapi og genkend tegn på meningitis med og uden udslæt. |
| S2.5–6, S3.6 og V3.1 | Ved en enkelt måling er det let at overse udviklingen. | Følg en virtuel monitor, sammenhold tal med kliniske ændringer og adskil iltning fra ventilation. |
| S3.4, S4.8 og S5.4 | Basal hormon- og nyrefysiologi stod stærkere end den akutte anvendelse. | Vurder binyrekrise, stofskiftekriser, hyperosmolær hyperglykæmi, dialyseproblemer, afløbshindring, infektion og akutte skrotalsmerter. |
| F3.2, F4.2 og TR3.2 | Der manglede patientforløb om flere lægemiddelgrupper. | Følg en patient efter hovedtraume, vurder diabetesmidler på tværs af alder, og skeln mellem interaktioner, kontraindikationer og bivirkninger ved psykofarmaka. |
| B3.4, TR3.1 og V6.4 | Et princip om revurdering kunne gengives uden at prioritere flere patienter. | Vælg mellem to tilskadekomne, begrund et skift i prioritet og giv ændringen videre. |

B3.2 og B3.3 på side 48 er delvist dækket af `operations-police-cooperation`. Konkrete uddannelseskrav, taktisk træning og praktisk samarbejde om sporbevaring hører fortsat til hos skolen, arbejdsgiveren og myndighederne.

### Fordybelse efter elevstoffet

- S3.4 og S5.4 kobler de nye forløb til Behandler-emnerne om ketoacidose, hormonel regulering og akut nyrepåvirkning. Bed eleven forklare den akutte ændring, før mekanismerne sammenlignes.
- S2.2 og F2.3 bruger Paramediciner-emner om iltlevering og clearance til at undersøge, hvornår en beregningsmodel bryder sammen. PR.1 kan udvides med testegenskaber og sandsynlighed. Ingen af de tre emner er en forudsætning for at starte på Elev.

## Gennemgang af de eksisterende forløb

Ved sammenlægningen af de to beskyttede grene (`040e63c`) havde alle 163 eksisterende emner mindst tre opgaveformater på tværs af læringstrin og afsluttende opgaver. Alle havde visuel støtte. I 39 emner var den begrænset til sekvens- og sammenligningsdiagrammer. Det gjaldt alle ni emner om patientrettigheder og alle fire om psykiatri. Optællingen bruger de forskellige opgavetypers `kind` og ser efter illustration, model, kurve, scenarie og diagram i læringstrinnene. Variation i format viser ikke, om eleven kan handle selvstændigt.

- **Psykiatri (S4.1).** I det oprindelige katalog startede kun symptomlæren på Elev. Den nye øvelse om frygt giver en indgang til psykologiske forklaringer og metoder. Somatisk afklaring, kontakt og selvmordstanker ligger på Behandler. Bevar fordybelsen. Indfør en kort samtale på Elev, hvor patienten siger, at åndenøden føles anderledes end ved tidligere angst. Lad eleven skelne egne antagelser fra patientens ord, beskrive nye fund og vælge, hvad der straks skal meldes videre.
- **Samtykke og journal (SA1.2, SA3.1, SA4.1).** Afslag, fortrolighed og fejl i standardtekst trænes hver for sig. Vis én fiktiv tidslinje, hvor patientens valg ændrer sig. Lad eleven rette et journaludkast og forklare, hvad der må overleveres, til hvem og på hvilket grundlag. Indhent juridisk vurdering af facit inden anvendelse.
- **Sprog og bedømmelse.** Ved en mundtlig opgave bør eleven først give sin egen forklaring og derefter se støttepunkterne. Bed om et konkret tegn, en begrundelse og et næste skridt. I eksemplet om ændret adfærd kan eleven begynde med, hvad personen plejer at kunne, frem for blot at betegne adfærden som atypisk. Et selvvurderet svar kræver stadig feedback, hvis målet er praktisk formidling.

## Næste undervisningsopgaver

1. **Først de kliniske beslutninger.** Sammenlign ukendte respirationsmønstre over tid (S2.6), øv børnemedicin med vægt og præparatstyrke (F3.2) og kombiner traume med graviditet, barnealder eller svær overvægt (TR2.4, BA.3). Bed både om begrundelse og om det næste fund, der ville ændre prioriteringen.
2. **Udbyg psykologi og samfundslære.** Lad eleven overføre erfaringerne fra de palliative forløb til en ny situation. Bed om to psykologiske forklaringer, en begrundet vurdering af de bagvedliggende undersøgelser og en drøftelse af barrierer i organiseringen (SA2.1, SA3.2, PD.2, PC.2, PC.5).
3. **Forankr lokale opgaver hos fagpersoner.** Få valideret eksempler på journal og UTH (SA4.1), medikamentvalg (F4.1–2), roller og samarbejde (B3.2–3) og procedurer ved dødsfald (V4.3). Knyt praktiske mål til konkrete øvelser med instruktør.
4. **Øv kildebrug og formidling.** Lad eleven vælge og begrunde en figur, forklare et resultat og få feedback på en kort fremlæggelse (T1.2 og T5.1–2).

## Hovedforløb

Sidetal og nummer efter punktum følger den lokale målliste i hvert fag. Koderne før punktummet er interne. Samme fagnummer kan optræde i flere perioder. Vi skelner fx K2 fra K3 efter skoleperiode. Overskrifternes henvisninger til nationale kompetencenumre er ikke nye lokale mål.

Gå til skoleperiode [1](#1-skoleperiode), [2](#2-skoleperiode), [3](#3-skoleperiode), [4](#4-skoleperiode), [5](#5-skoleperiode), [6 og praktik](#6-skoleperiode-og-efterfølgende-praktik), [7](#7-skoleperiode) eller [8](#8-skoleperiode).

Fire overordnede fagmål står også anført særskilt før de lokale mål. På s. 32 svarer Beredskabet 1 nr. 1 til B1.1 og nr. 2 til B1.2–3. På s. 39 svarer Traumatologi 1 nr. 1 til TR1.1–4, og på s. 44 svarer Traumatologi 3 nr. 1 til TR3.1. De vurderes gennem de tilhørende rækker.

### 1. skoleperiode

#### Køreuddannelse C · 11151

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| KC.1 | 29 | Føre kategori C sikkert og opnå kørekort | Eksternt | — | Banetræning og prøver hos køreskolen. |

#### Køreuddannelse B · 11145

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| KB.1 | 29 | Beherske kategori B i praksis | Eksternt | — | Teori og køreprøve hos køreskolen. |

#### Farmakologi 1 · 17797

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| F1.1 | 29 | Forklare medicinens rolle i arbejdet | Grundlag | `pharm-drug-groups`, `pharm-safe-administration`, `pharm-adrenaline`, `pharm-inhalers`, `pharm-glucose-glucagon` | Kobl virkning til det, der skal observeres efter indgift. |
| F1.2 | 29 | Kende lovgrundlag og instrukser | Delvist | `pharm-safe-administration`, `law-delegation` B | Øv opslag i dateret lokal instruks og afklaring af egen opgave. |
| F1.3 | 29 | Skelne administrationsveje | Grundlag | `pharm-drug-journey`, `pharm-safe-administration`, `pharm-benzodiazepines` | Forklar forskel på optagelse og valg af formulering. |
| F1.4 | 29 | Forebygge fejl og forurening ved håndtering | Delvist | `infection-control`, `pharm-safe-administration` | Mangler samlet øvelse i ren teknik fra klargøring til bortskaffelse. |

#### Kommunikation 1 · 17789

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| K1.1 | 30 | Kende principper for sikker kommunikation | Grundlag | `com-dialogue`, `com-crm` B | Vælg mellem patientens gengivelse og kollegaens kvittering. |
| K1.2 | 30 | Reflektere over metoder | Delvist | `com-dialogue`, `com-handover` B | Sammenlign to modeller og begrund et skift under samtalen. |
| K1.3 | 30 | Skabe relation på tværs af sprog og kultur | Delvist | `com-development`, `com-individual-communication`, `com-access-culture`, `ger-rituals` | Egne antagelser indgår. Tilføj et konkret forløb med tolk. |

#### Præhospitalt virke 1 · 17290

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| V1.1 | 30 | Kende ambulancens udstyr | Delvist | `transport-equipment` | Målekæde og fejlhåndtering findes. Tilføj overblik over standardudrustning. |
| V1.2 | 30 | Flytte patient og udstyr ergonomisk | Praksis | `transport-safe-movement`, `transport-ergonomics` | Planlæg rute, demonstrér løft og få feedback på belastning. |
| V1.3 | 30 | Udføre basal HLR under vejledning | Praksis | `resuscitation-recognition`, `resuscitation-cpr-quality` | Mål kvalitet på dukke og bedøm luftvej og sikkerhed. |
| V1.4 | 30 | Forebygge arbejdsskader | Delvist | `operations-scene-safety`, `infection-control` | Værnemidler indgår. Arbejdsmiljøregler og anmeldelsesvej mangler. |
| V1.5 | 30 | Rengøre og vedligeholde udstyr | Praksis | `infection-control`, `transport-equipment` | Afprøv håndhygiejne, opdeling og lokalt godkendt procedure. |
| V1.6 | 30 | Vurdere sikkerhed og behov for hjælp ved ankomst | Grundlag | `operations-scene-safety` | Angiv en observeret risiko og hvornår vurderingen skal gentages. |

#### Sundheds- og sygdomslære 1 · 17298

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| S1.1 | 31 | Forklare normal struktur og funktion | Grundlag | `body-directions`, `body-cells`, `body-transport`, `body-homeostasis`, `skin-layers`, `skin-sensation` | Gå fra celle til organ og forklar kompensation med et eksempel. |
| S1.2 | 31 | Skelne sygdom fra oplevelsen af at være syg | Grundlag | `com-health-illness` | Sammenlign symptomer uden sikker diagnose med sygdom uden mærkbare symptomer. |
| S1.3 | 31 | Formidle det brede sundhedsbegreb til en patient | Grundlag | `com-health-illness`, `com-dialogue` | Lad patienten gengive forklaringen med egne ord og relatér den til hverdagen. |
| S1.4 | 31 | Vælge undersøgelse uden tekniske hjælpemidler | Praksis | `assessment-abcde`, `assessment-history` | Øv observation og manuel undersøgelse før måleudstyr. |
| S1.5 | 31 | Koble knogle, led, muskel og sene til funktion | Grundlag | `move-living-bone`, `move-joint-structure`, `move-muscle-force` | Følg kraften fra aktiveret muskel til bevægelse. |
| S1.6 | 31 | Assistere ved bevægeapparatskade | Delvist | `move-injured-limb`, `trauma-extremities` | Distale fund findes. Sammenlign stabilisering, lejring og anden lindring uden medicin i praksis. |

#### Samfundslære 1 · 17786

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| SA1.1 | 31 | Placere egen rolle i det præhospitale system | Delvist | `operations-command` B, `law-delegation` B | Kortlæg også ansvar før ankomst og ved sektorovergang. |
| SA1.2 | 31 | Kende centrale patient- og autorisationsregler | Delvist | `law-consent`, `law-children`, `law-confidentiality`, `law-records` | Tilføj ligsyn, databeskyttelse og øvelse i at finde gyldig lovtekst. |
| SA1.3 | 31 | Kende kvalitetssystemer og UTH | Grundlag | `research-safety`, `research-improvement` | Skeln mellem straksindsats, journal og læringsrapport. |

#### Beredskabet 1 · 17788

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| B1.1 | 32 | Forstå beredskabsplaner og lovansvar | Delvist | `operations-command` B | Indsatsroller findes. Inddrag et konkret planuddrag og dets hjemmel. |
| B1.2 | 32 | Bruge SINE med korrekt fagsprog | Delvist | `operations-radio` | Mangler fonetisk alfabet og bedømt radiodialog. |
| B1.3 | 32 | Redegøre for kommunikationsudstyr | Delvist | `operations-radio`, `transport-equipment` | Træn valg af udstyr med en lokal øvelsesradio. |

#### Teori og metode 1 · 17787

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| T1.1 | 32 | Søge kritisk til en rapport og lære systematisk | Delvist | `research-question`, `research-appraisal` | Øv reproducerbar søgning, noter og kildehenvisning. |
| T1.2 | 32 | Kende præsentationsteknik | Grundlag | `research-presentation` | Fremlæg et hovedbudskab med et konkret eksempel og en begrænsning. |

### 2. skoleperiode

#### Persontransport i mindre køretøj · 48652

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| KP.1 | 32 | Opnå den krævede kvalifikation | Eksternt | — | Uddannelse og prøve uden for appen. |

#### Farmakologi 2 · 17797

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| F2.1 | 33 | Kende grundlæggende farmakologi | Grundlag | `pharm-drug-journey`, `pharm-receptors`, `pharm-adrenergic`, `pharm-cardiac-effects`, `pharm-half-life` | Sammenhold koncentration, receptor og effekt over tid. |
| F2.2 | 33 | Anvende beregninger sikkert og selvstændigt | Delvist | `pharm-safe-administration`, `pharm-crystalloids` B | Beregn volumen ved kendt hastighed og tid. Fortsæt i Lægemiddelregning med enhedstjek, styrke og fejl i inddata. Selvstændighed skal vurderes separat. |
| F2.3 | 33 | Forklare farmakokinetik og dynamik ud fra kroppen | Grundlag | `pharm-drug-journey`, `pharm-receptors`, `pharm-ace-arb`, `pharm-kidney-perfusion`, `pharm-clearance` PM, `pharm-methylprednisolone`, `pharm-thiamin`, `pharm-platelet-therapy` | Følg stoffet fra indgift til mål og udskillelse. Clearance giver fordybelse. |

#### Kommunikation · 17789

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| K2.1 | 33 | Bruge sikker kommunikation | Praksis | `com-dialogue`, `com-crm` B | Gennemfør et rollespil, hvor en besked høres forkert. |
| K2.2 | 33 | Afslutte konflikter konstruktivt | Delvist | `psy-contact` B, `com-dialogue` | Øv også kollegakonflikt og aftale om næste skridt. |

#### Præhospitalt virke 2 · 17291

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| V2.1 | 34 | Monitorere under vejledning | Praksis | `assessment-monitoring`, `acute-resp-failure` | Monitorværdier skal følges op med reel placering og signalkontrol. |
| V2.2 | 34 | Bruge defibrillator under vejledning | Praksis | `resuscitation-rhythms` | Bedøm udstyrsbrug og teamsikkerhed på simulator. |
| V2.3 | 34 | Finde, kontrollere og klargøre udstyr | Praksis | `transport-equipment` | Gennemfør kontrol i den lokale ambulance. |
| V2.4 | 34 | Køre udrykning og håndtere køredynamik, placering og eskorte | Praksis | — | Køreteori, risikovurdering og obligatorisk træning på anlæg. |
| V2.5 | 34 | Transportere skånsomt i samarbejde med bårerummet | Praksis | `transport-journey` | Øv ændret kørsel efter en ny melding fra kollegaen. |
| V2.6 | 34 | Opdage hverdagsrisici for alle involverede | Praksis | `operations-scene-safety` | Gentag risikovurdering under skiftende forhold i feltøvelse. |
| V2.7 | 34 | Afbryde smitte under selvstændig rengøring | Praksis | `infection-control`, `transport-equipment` | Bedøm affaldshåndtering og vedligeholdelse efter brug. |
| V2.8 | 34 | Vurdere vanskelige forflytninger | Praksis | `transport-safe-movement`, `transport-ergonomics`, `transport-bariatric` B | Afprøv hjælpemidler og justér efter plads, funktion og kapacitet. |

#### Sundheds- og sygdomslære 2 · 17299

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| S2.1 | 34 | Forklare kredsløb og blodets sammensætning | Grundlag | `heart-anatomy`, `blood-flow`, `cardiac-cycle`, `cardiac-output`, `blood`, `blood-marrow`, `blood-haemostasis`, `blood-anaemia` | Forbind pumpen med blodets bestanddele, iltbæring og hæmostase. |
| S2.2 | 34 | Assistere ved akut hjerte- og kredsløbssygdom | Delvist | `cardiology-acs`, `cardiology-heart-failure`, `cardiology-pulmonary-embolism`, `cardiology-aortic-syndromes`, `perfusion`, `assessment-oxygen-delivery` PM | Øv arbejdsdeling og overlevering ved overlappende symptomer. |
| S2.3 | 34 | Genkende normal sinusrytme og skelne stødbare fra ikke-stødbare rytmer ved hjertestop | Delvist | `cardiac-cycle`, `cardiology-rhythm`, `resuscitation-rhythms` | Supplér med ukendte strimler i EKG-modulet og en patientbeskrivelse. |
| S2.4 | 35 | Forklare luftveje og lungefunktion | Grundlag | `resp-airway-structure`, `resp-breathing-mechanics`, `resp-effective-ventilation`, `resp-gas-exchange` | Følg luftens vej og vis, hvad ændret dødt rum betyder. |
| S2.5 | 35 | Assistere ved lungesygdom og allergi | Delvist | `acute-resp-airway`, `acute-resp-asthma-copd`, `acute-resp-anaphylaxis`, `acute-resp-failure` | Øv overgang fra faresignal til konkret assistance efter lokal instruks. |
| S2.6 | 35 | Genkende respirationsmønstre | Delvist | `resp-breathing-mechanics`, `resp-oxygen-carbon-dioxide`, `resuscitation-recognition`, `acute-resp-failure` | Tilføj observation over tid af dybde, rytme og pauser med ukendte eksempler. |
| S2.7 | 35 | Assistere ved infektion | Delvist | `infection-sepsis`, `child-fever`, `infection-meningitis` | Træn hurtig kommunikation af mistanke og valg af forholdsregler i teamet. |
| S2.8 | 35 | Relatere mikrobiologi til hygiejne | Grundlag | `infection-microbes`, `infection-control` | Følg smitte fra uren opgave til rent udstyr og forklar bruddet. |

#### Samfundslære 2 · 17786

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| SA2.1 | 35 | Forklare social struktur, organisering og etiske konsekvenser | Delvist | `com-access-culture` | To patienter har forskellig digital adgang. Udvid til forskelle i tilbud mellem sektorer og geografiske områder. |
| SA2.2 | 35 | Vurdere etiske dilemmaer mellem sektorer | Delvist | `com-handover` B, `law-confidentiality`, `com-access-culture` | Lad eleven begrunde deling eller tilbageholdelse ved modstridende ønsker. |

#### Beredskabet 2 · 17788

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| B2.1 | 35 | Kende skadestedets opbygning og ansvar | Grundlag | `operations-command` B, `operations-cooperation` | Placér en opgave hos den rette aktør og forklar samarbejdet. |
| B2.2 | 35 | Vurdere omfang, sikring og beskyttelsesmidler | Delvist | `operations-scene-safety`, `infection-control` | Lokalt udstyrsvalg ved forskellige farer skal afprøves. |
| B2.3 | 35 | Samarbejde selvstændigt ved små og store hændelser | Praksis | `operations-cooperation`, `preparedness-triage-practice` | Gennemfør et planspil med skiftende ressourcer og rollefordeling. |

#### Teori og metode 2 · 17787

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| T2.1 | 36 | Skelne videnskabssyn og evidens | Delvist | `research-question`, `research-appraisal` | Sammenlign en naturvidenskabelig og en humanistisk undersøgelse. |
| T2.2 | 36 | Vælge metode til indsamling og bearbejdning | Grundlag | `research-question`, `research-descriptive-centre`, `research-descriptive-spread`, `research-sampling-uncertainty` | Begrund stikprøve, median eller gennemsnit og beskrivelse af usikkerhed. |
| T2.3 | 36 | Introduceres til skolens projekt | Eksternt | `research-question` | Afgræns spørgsmålet med vejleder. |

#### Psykologi E · 10821

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| PE.1 | 36 | Kende individ, udvikling og gruppe | Delvist | `com-development`, `com-child-regulation` | Udvid med identitet, social tænkning og gruppedynamik. |
| PE.2 | 36 | Beskrive et enkelt fagligt psykologisk problem | Grundlag | `com-crisis`, `com-individual-communication` | Sæt ord på en belastningsreaktion eller en barriere i kontakten. |
| PE.3 | 36 | Beskrive betydningen af samspil | Grundlag | `com-dialogue`, `com-crm` B | Forklar, hvordan en fejl i kommunikationen opdages. |
| PE.4 | 36 | Analysere sprog og nonverbale tegn | Delvist | `com-crisis`, `com-individual-communication` | Sammenlign ord, tone og kropssprog i en observerbar samtale. |
| PE.5 | 36 | Skelne kommunikation efter situation og baggrund | Delvist | `com-development`, `com-understanding-participation`, `com-access-culture` | Familieroller indgår. Tilføj køn og sociale positioner uden stereotyper. |

### 3. skoleperiode

#### Farmakologi 3 · 17797

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| F3.1 | 37 | Koble specialfarmakologi og rusmidler til observation og behandling | Delvist | `tox-systematic-assessment`, `tox-opioid-breathing`, `tox-carbon-monoxide`, `tox-toxidromes`, `tox-alcohol-withdrawal`, `tox-antidotes-delayed` B | Udvid med blandingspåvirkning og superviseret valg af handling. |
| F3.2 | 37 | Forklare medicinrisiko hos børn og ældre | Delvist | `child-physiology`, `ger-medication` B, `pharm-kidney-perfusion`, `pharm-diabetes-medicines` | Risikoen ved diabetesmidler indgår i begge aldersgrupper. Barnets omsætning, præparatstyrke og vægtbaseret kontrol mangler som samlet case. |

#### Kommunikation · 17789

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| K3.1 | 37 | Tilpasse dialogen selvstændigt under pres | Praksis | `com-crisis`, `psy-contact` B, `com-individual-communication` | Observer en samtale med krise, forstyrrelser og skiftende behov. |
| K3.2 | 37 | Bruge anerkendte metoder og termer | Praksis | `com-crm` B, `com-handover` B | Gennemfør struktureret overlevering med uventet spørgsmål. |

#### Præhospitalt virke 3 · 17292

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| V3.1 | 38 | Monitorere, bedømme afvigelser og forberede pacing | Delvist | `assessment-monitoring`, `cardiology-rhythm`, `acute-resp-failure` | Fortolkning findes. Klargøring til pacing mangler og kræver udstyrstræning. |
| V3.2 | 38 | Indgå i HLR-team med kendskab til ALS | Praksis | `resuscitation-cpr-quality`, `resuscitation-rhythms`, `resuscitation-rosc` B | Afprøv opgaveskift med eget udstyr og gældende retningslinjer. |
| V3.3 | 38 | Tilpasse udstyr og arbejdsgang efter kliniske ændringer | Praksis | `transport-equipment`, `assessment-monitoring` | Simulation med svigtende signal og samtidig ændret patient. |
| V3.4 | 38 | Bedømme rengøringsbehov og udføre vedligehold | Praksis | `infection-control`, `transport-equipment` | Vis valg og udførelse ved forskellig forureningsgrad. |
| V3.5 | 38 | Vælge værnemidler og vejlede om smitte | Delvist | `infection-control`, `com-dialogue` | Mangler samlet pårørendesamtale om konkret risiko og forholdsregler. |
| V3.6 | 38 | Etablere karadgang og give intramuskulær injektion | Praksis | — | Færdighedsstation og superviseret oplæring. |
| V3.7 | 38 | Bestå basal HLR | Eksternt | `resuscitation-cpr-quality` | Skolens teoretiske og praktiske prøve. |

#### Sundheds- og sygdomslære 3 · 17300

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| S3.1 | 38 | Forklare nervesystemets struktur og funktion | Grundlag | `neuro-structure`, `neuro-nerve-signals`, `neuro-autonomic-control` | Følg sanseinput, signal og autonom regulering. |
| S3.2 | 38 | Assistere ved neurologisk sygdom | Delvist | `neuro-consciousness`, `neuro-focal-deficits`, `neuro-seizures`, `infection-meningitis` | Øv tidslinje, ændret kontakt og akut overlevering med kollega. |
| S3.3 | 38 | Forklare fordøjelse og urinveje | Grundlag | `digest-food-route`, `digest-accessory-organs`, `endo-hormones`, `endo-thyroid-adrenal`, `renal-urine-formation`, `renal-water-balance`, `renal-urology` | Følg fødens vej og adskil urinproduktion, oplagring og tømning. |
| S3.4 | 38 | Assistere ved abdominal, endokrin og urologisk sygdom | Delvist | `digest-abdominal-assessment`, `digest-bleeding-signs`, `digest-appendicitis-peritoneum`, `endo-glucose`, `endo-hypoglycaemia`, `endo-ketoacidosis` B, `endo-adrenal-crisis`, `endo-hyperosmolar`, `renal-flank-pain` | Øv den konkrete elevrolle i et forløb med flere plausible forklaringer. |
| S3.5 | 39 | Vurdere og håndtere hjerte- og kredsløbssygdom | Delvist | `cardiology-acs`, `cardiology-shock` B, `cardiology-pulmonary-embolism`, `cardiology-aortic-syndromes`, `pharm-antithrombotics`, `pharm-nitrates` | Afprøv begrundet prioritering og behandlingsrespons ved kredsløbssvigt. |
| S3.6 | 39 | Vurdere og håndtere respirationssygdom og allergi | Delvist | `acute-resp-asthma-copd`, `acute-resp-differentials` B, `acute-resp-anaphylaxis`, `acute-resp-failure` | Monitorcase indgår. Kombinér kliniske ændringer og assistance i en praktisk allergiøvelse. |
| S3.7 | 39 | Vurdere infektion og bryde smitte under behandling | Delvist | `infection-microbes`, `infection-control`, `infection-sepsis`, `infection-meningitis` | Øv skift mellem ren og uren opgave under tidspres. |

#### Traumatologi 1 · 17300

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| TR1.1 | 39 | Koble mekanismer til mulige følger | Grundlag | `trauma-mechanisms`, `trauma-thorax`, `trauma-abdomen-pelvis` | Brug kontaktpunkter og energi til at formulere begrundede mistanker. |
| TR1.2 | 39 | Prioritere og undersøge traumer systematisk | Delvist | `assessment-abcde`, `trauma-haemorrhage`, `assessment-clinical-reasoning` | Udbyg fra enkeltbeslutninger til fuldt traumeforløb med gentaget ABCDE. |
| TR1.3 | 39 | Anvende viden om luftvej, thorax og penetration | Delvist | `acute-resp-airway`, `trauma-thorax`, `trauma-mechanisms` | Forbind penetration og skiftende fund i samme luftvejscase. |
| TR1.4 | 39 | Forklare eksplosionsskader, shock og blødning | Delvist | `trauma-mechanisms`, `trauma-haemorrhage`, `cardiology-shock` B, `pharm-fibrin-balance` | Afprøv kombineret skade med skjult blodtab og respiratoriske fund. |

#### Samfundslære 3 · 17786

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| SA3.1 | 40 | Løse komplekse lovspørgsmål | Delvist | `law-urgent-care` B, `law-psychiatric-coercion` B, `law-emergency-force` B, `law-records` | Øv samtidige pligter, afslag og dokumentation. Supplér med afklaring ved dødsfald. |
| SA3.2 | 40 | Koble samfundsudvikling, socialisering og kultur til handling | Delvist | `com-access-culture` | Digitalisering og familienormer indgår. Afprøv forklaringerne på en ny patient og en anden samfundsændring. |

#### Teori og metode 3 · 17787

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| T3.1 | 40 | Arbejde på projektet | Eksternt | `research-question` | Eleven skal anvende sit eget materiale på skolen. |
| T3.2 | 40 | Bruge innovation og kvalitet i eget projekt | Delvist | `research-improvement` | PDSA findes. Kræv begrundet valg mellem løsninger og målbar opfølgning. |

### 4. skoleperiode

#### Farmakologi 4 · 17797

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| F4.1 | 40 | Begrunde valg ud fra symptomer | Delvist | `pharm-drug-groups`, `pharm-cardiac-targets`, `pharm-pain-sedation`, `pharm-airway-inflammation`, `pharm-diabetes-medicines`, `pharm-fentanyl-naloxone`, `pharm-ketorolac-paracetamol`, `pharm-nitrates`, `pharm-ondansetron`, `pharm-crystalloids` B | Afprøv flere rimelige muligheder, fravalg og kompetencegrænser mod lokal instruks. |
| F4.2 | 40 | Sammenholde effekt, bivirkning, interaktion, formulering og kontraindikation | Delvist | `pharm-safe-administration`, `pharm-psychotropics`, `pharm-antithrombotics`, `pharm-diabetes-medicines`, `pharm-beta-blockers`, `pharm-calcium-blockers`, `pharm-nitrates`, `pharm-benzodiazepines`, `pharm-ketorolac-paracetamol`, `pharm-platelet-therapy`, `pharm-ondansetron`, `pharm-crystalloids` B | Vurdér langsom puls ved kombinationen metoprolol og verapamil. Kontrollér bredde mod gældende sortiment og øv ny kombination uden svarmuligheder. |
| F4.3 | 41 | Bestå skriftlig klinisk opgave | Eksternt | `pharm-safe-administration` | Skolens prøve med hjælpemidler. |

#### Præhospitalt virke 4 · 17293

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| V4.1 | 41 | Kende regler og dokumentation ved palliativ transport | Delvist | `ger-palliation`, `law-records`, `transport-journey` | Tilføj et gennemgående eksempel med behandlingsplan og overlevering. |
| V4.2 | 41 | Kende egne og andres ritualer ved livets afslutning | Grundlag | `ger-rituals` | Afklar ønsker til afsked, når patienten og familien foreslår forskellige ting. |
| V4.3 | 41 | Håndtere dødsfald, genoplivningsfravalg og myndighedskontakt | Delvist | `ger-palliation` | Et fravalg drøftes. Transport af afdøde, dokumentation og kontaktveje kræver juridisk og lokal gennemgang. |

#### Sundheds- og sygdomslære 4 · 17301

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| S4.1 | 41 | Forstå og håndtere psykisk sygdom | Delvist | `psy-symptoms`, `psy-somatic` B, `psy-contact` B, `psy-suicide` B, `law-psychiatric-coercion` B | Supplér symptomlære med superviseret samtale om akut risiko og frivillighed. |
| S4.2 | 41 | Forklare gynækologisk og obstetrisk normalfunktion | Delvist | `obs-maternal`, `obs-placenta-fetus` | Graviditet er beskrevet. Cyklus og bækkenanatomi uden graviditet kræver mere plads. |
| S4.3 | 41 | Vurdere gynækologisk og obstetrisk sygdom | Delvist | `obs-complications`, `obs-preterm-membranes`, `obs-venous-thrombosis` | Udbyg forløb om akutte smerter og blødning hos patienter, der ikke er gravide. |
| S4.4 | 41 | Håndtere fødsel og komplikationer | Praksis | `obs-labour`, `obs-postpartum`, `obs-newborn` B | Gennemfør fødselssimulation med samtidige behov hos mor og barn. |
| S4.5 | 41 | Forklare barnets særlige fysiologi og anatomi | Grundlag | `child-physiology`, `child-perfusion-shock` | Kobl luftvejenes størrelse, reserver og cirkulation til observationer. |
| S4.6 | 41 | Assistere ved sygdom og bekymring for et barn | Delvist | `child-assessment`, `child-fever`, `child-seizures`, `child-dehydration`, `law-safeguarding` | Saml undersøgelse, forældrekontakt og konkret bekymring i én case. |
| S4.7 | 41 | Vurdere og håndtere neurologiske sygdomme | Delvist | `neuro-stroke-networks`, `neuro-seizures`, `neuro-transient-consciousness`, `infection-meningitis` | Afprøv ukendt case med ændrede udfald og ny beslutning efter revurdering. |
| S4.8 | 42 | Vurdere abdominale, endokrine og urologiske sygdomme, også i mandlige kønsorganer | Delvist | `digest-ileus`, `digest-biliary-obstruction`, `digest-acute-pancreatitis`, `endo-thyroid-emergencies`, `endo-adrenal-crisis`, `renal-chronic-dialysis`, `renal-flank-pain`, `renal-urology` | Akut skrotum og urinretention er med. Øv samlet undersøgelse, prioritering og behandling i simulation. |

#### Traumatologi 2 · 17301

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| TR2.1 | 42 | Forklare traumepåvirkning af CNS | Grundlag | `trauma-head`, `trauma-spine` B | Skeln mellem direkte skade og sekundær påvirkning. |
| TR2.2 | 42 | Anvende national anbefaling om spinal stabilisering hos voksne | Delvist | `trauma-spine` B | Kræver kontrol af den aktuelle danske anbefaling og superviseret metodevalg. |
| TR2.3 | 42 | Forstå hypotermi efter traume | Grundlag | `trauma-haemorrhage`, `environment-hypothermia` | Forklar samspillet mellem varmetab og blødning. |
| TR2.4 | 42 | Vurdere traumer hos børn og gravide | Delvist | `trauma-mechanisms`, `obs-maternal`, `child-physiology` | Mangler særskilte forløb med ændret fysiologi og skjulte skader. |

#### Psykologi D · 10821

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| PD.1 | 42 | Forklare udvalgte normale psykologiske reaktioner | Delvist | `com-crisis`, `com-child-regulation` | Tilføj selvbillede og mestring ved funktionstab. |
| PD.2 | 42 | Diskutere og bruge psykologiske teorier | Delvist | `psy-fear-methods` | Sammenlign to forklaringer på frygt. Overfør dem til en ny situation uden svarmuligheder. |
| PD.3 | 42 | Udvælge psykologisk viden til en konkret opgave | Delvist | `com-development`, `com-individual-communication` | Begrund tilvalg og fravalg af forklaringer på patientens adfærd. |
| PD.4 | 42 | Bruge psykologisk viden i praksis | Delvist | `com-crisis`, `com-individual-communication` | Observér effekten af egen kommunikation i et rollespil. |
| PD.5 | 43 | Drøfte kulturens betydning for egen og andres adfærd | Grundlag | `com-access-culture`, `ger-rituals` | Sammenhold familiens normer med egne vaner, og giv plads til patientens svar. |
| PD.6 | 43 | Formidle psykologisk viden præcist | Delvist | `com-crisis`, `com-child-regulation` | Tilføj vurderingskriterier for en kort forklaring til kollega og pårørende. |

### 5. skoleperiode

#### Kommunikation og præhospitalt virke 5 · 17789

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| V5.1 | 43 | Gennemføre transport mellem hospitaler med og uden ledsager | Praksis | `transport-journey`, `transport-equipment` | Afprøv samlet klargøring med iltforbrug, udstyr og forsinkelser. |
| V5.2 | 43 | Samarbejde og udveksle data mellem sektorer | Delvist | `com-crm` B, `com-handover` B, `law-confidentiality`, `law-records` | Følg patienten fra afsendelse til modtagelse og afklar manglende oplysninger i en øvelsesjournal. |

#### Sundheds- og sygdomslære 5–6 · 17794

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| S5.1 | 44 | Vurdere og behandle det syge barn | Delvist | `child-assessment`, `child-respiratory` B, `child-perfusion-shock`, `child-arrest-physiology` | Afprøv selvstændig vurdering og revurdering med alderssvarende udstyr. |
| S5.2 | 44 | Forklare fysiologisk aldring | Delvist | `ger-reserves`, `ger-medication` B | Funktionelle reserver findes. Sammenlign normal aldring i flere organsystemer med ny sygdom. |
| S5.3 | 44 | Vurdere og behandle geriatriske patienter | Delvist | `ger-atypical`, `ger-delirium`, `ger-medication` B | Lad eleven prioritere mellem faldskade og udløsende sygdom i simulation. |
| S5.4 | 44 | Håndtere kompleks akut og kronisk sygdom | Delvist | `renal-electrolyte-balance`, `renal-hormonal-control` B, `renal-injury` B, `pharm-kidney-perfusion`, `renal-chronic-dialysis`, `endo-hyperosmolar`, `ger-palliation` | Udbyg medicincasen med samtidige behandlingshensyn og patientens mål. |

#### Traumatologi 3 · 17302

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| TR3.1 | 44 | Triagere og behandle traumer, brandsår, kulde-, ætse- og elskader | Delvist | `skin-burns`, `environment-burns`, `environment-hypothermia`, `environment-hyperthermia`, `environment-electrical` B, `tox-corrosive-aspiration`, `preparedness-triage-practice` | Mangler samlet træning i hud- og øjenætsning samt praktisk håndtering. |
| TR3.2 | 44 | Håndtere særlige traumegrupper, især ældre | Delvist | `trauma-mechanisms`, `ger-atypical`, `pharm-antithrombotics` | Udvid hovedtraumecasen med skrøbelighed, faldårsag og valg af hjælp. |
| TR3.3 | 44 | Lede team ved både akut og ikke-akut traume | Praksis | `com-crm` B, `assessment-clinical-reasoning` | Bedøm overblik, rollefordeling og ændring af plan i to simulationer. |
| TR3.4 | 44 | Anvende aktuelle anbefalinger skriftligt, mundtligt og praktisk | Delvist | `assessment-abcde`, `trauma-haemorrhage`, `trauma-head` | Kræver versionskontrol og vurdering af elevens sammenhængende handlinger. |
| TR3.5 | 44 | Bestå traumaprøven | Eksternt | `trauma-mechanisms` | Skolens afsluttende prøve. |

#### Samfundslære 4 · 17786

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| SA4.1 | 45 | Dokumentere, rapportere UTH og forbedre kvalitet | Delvist | `law-records`, `research-safety`, `research-improvement` | Mangler udfyldning af fiktiv journal og separat rapport med feedback. |

#### Psykologi C · 10821

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| PC.1 | 45 | Forklare et bredt udsnit af almen psykologi | Delvist | `com-development`, `com-crisis`, `com-child-regulation` | Kognition, autoritet, gruppepres og identitet bør fylde mere. |
| PC.2 | 45 | Vælge psykologisk teori og undersøgelse kritisk | Delvist | `psy-fear-methods` | Sammenlign effektmål og metoder. Bed eleven selv vælge og kritisere en undersøgelse. |
| PC.3 | 45 | Analysere faglige problemer metodisk | Delvist | `com-individual-communication`, `com-crisis` | Tilføj en analyseramme for hændelse, observation, hypotese og alternativ. |
| PC.4 | 45 | Forklare en kompleks situation fra flere perspektiver | Delvist | `psy-somatic` B, `com-individual-communication` | Kræv særskilt argumentation for flere psykologiske fortolkninger. |
| PC.5 | 45 | Analysere kulturens indvirkning selvstændigt | Delvist | `com-access-culture`, `ger-rituals` | Øvelsen giver flere perspektiver. Afprøv selvstændig analyse af et nyt møde uden hjælpesvar med feedback fra underviser. |
| PC.6 | 45 | Præsentere en fagligt præcis psykologisk analyse | Delvist | `com-crisis`, `com-understanding-participation` | Tilføj mundtlig opgave med fagbegreber og vurderingskriterier. |

#### Den bariatriske patient · 17338 · valgfag

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| BA.1 | 46 | Koble omsorg til respiration og kredsløb | Delvist | `transport-bariatric` B, `resp-breathing-mechanics` | Udvid respirationsforklaring med hæmodynamik og individuelle hensyn. |
| BA.2 | 46 | Vurdere sygdom ved svær overvægt | Delvist | `transport-bariatric` B | Mangler sygdomscase med risiko for at overse en anden årsag. |
| BA.3 | 46 | Vurdere og behandle traume ved svær overvægt | Delvist | `trauma-bariatric`, `transport-bariatric` B | Casen dækker undersøgelse, fejlkilder og skjult skade. Afprøv behandling, udstyr og transport under vejledning. |
| BA.4 | 46 | Mobilisere med relevante hjælpemidler | Praksis | `transport-bariatric` B, `transport-safe-movement` | Afprøv plads, kapacitet og pasform i hele transporten. |
| BA.5 | 46 | Kommunikere værdigt og undersøge egen forforståelse | Delvist | `trauma-bariatric`, `transport-bariatric` B, `com-dialogue` | Lad patienten reagere på forskellige formuleringer og få eleven til at reflektere. |

### 6. skoleperiode og efterfølgende praktik

#### Præhospitalt virke 6 · 17296

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| V6.1 | 47 | Lede team ved ikke-akut sygdom eller skade | Praksis | `com-crm` B, `transport-journey` | Øv planlægning og opgavefordeling i et roligt forløb. |
| V6.2 | 47 | Lede team ved akut sygdom eller skade | Praksis | `com-crm` B, `assessment-clinical-reasoning` | Bedøm, om teamet får samme opdaterede plan under forværring. |
| V6.3 | 47 | Lede basal genoplivning | Praksis | `resuscitation-cpr-quality`, `com-crm` B | Træn ledelse, rollebytte og kvalitetsfeedback i et hold. |
| V6.4 | 47 | Arbejde ud fra hypotese og løbende revurdering | Praksis | `assessment-clinical-reasoning`, `acute-resp-failure`, `endo-adrenal-crisis` | Cases giver feedback. Bedøm handling og ny vurdering i realtid. |
| V6.5 | 47 | Anvende udvalgte ALS-principper inden for egen kompetence | Delvist | `resuscitation-rhythms`, `resuscitation-rosc` B | Øv godkendte dele af den aktuelle algoritme under vejledning. |

#### Sundheds- og sygdomslære 5–6 · 17794

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| S6.1 | 47 | Arbejde selvstændigt med almindelige patientgrupper | Praksis | `assessment-clinical-reasoning`, `child-assessment`, `ger-atypical` | Vurder hele forløb med varieret patientalder og opgavetype. |
| S6.2 | 47 | Bestå medicinsk kompetenceprøve | Eksternt | `assessment-clinical-reasoning` | Skolens case og mundtlige prøve med ekstern censur. |

#### Beredskabet 3 · 17788

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| B3.1 | 48 | Varetage ambulanceledelse efter REFIL | Praksis | `operations-command` B, `operations-radio` | Gennemfør planspil med funktionsskift og bedømt skadestedsrapport. |
| B3.2 | 48 | Kende rammer og uddannelseskrav for taktisk medicin | Delvist | `operations-police-cooperation` | Grundlæggende begreb, uddannelses- og kompetencegrænser. Aktuelle konkrete krav, koncept og praktisk træning afklares hos skole og arbejdsgiver. |
| B3.3 | 48 | Forstå politiets rolle ved mulige gerningssteder | Delvist | `operations-police-cooperation` | Rollefordeling, livreddende indsats, sporbevaringens formål og tavshedspligt er trænede principper. Samarbejde og konkret håndtering kræver vejledt øvelse. |
| B3.4 | 48 | Triagere og rådgive andre om prioritering og frigørelse | Delvist | `operations-triage`, `operations-cooperation`, `preparedness-triage-practice`, `environment-crush` B | Prioritering og revurdering trænes. Afprøv kommunikationen med redningspersonel i praksis. |

#### Teori og metode 4 · 17787

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| T4.1 | 48 | Introduceres til projektets gennemførelse | Eksternt | `research-question` | Gennemgå lokalt oplæg og vejledningsplan. |

#### Frigørelsesteknik · 17339 · valgfag

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| FR.1 | 48 | Dimensionere og deltage på tværs af transportmidler | Praksis | — | Specialuddannelse med relevant udstyr. |
| FR.2 | 48 | Samarbejde om patienthensyn ved udtagning | Praksis | `operations-cooperation`, `environment-crush` B | Fælles øvelse med redningshold og faglig vejleder. |
| FR.3 | 49 | Revurdere effekt, sikkerhed og ressourcer samt melde status | Praksis | `operations-scene-safety`, `operations-radio`, `operations-cooperation` | Indbyg ændret tilstand og ny rapport i en praktisk øvelse. |
| FR.4 | 49 | Anvende lovgrundlag ved frigørelse af fastklemte eller indespærrede | Praksis | — | Instruktørvurdering efter gennemført uddannelse. |

#### Projektopgave · 17340 · praktikperiode 7

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| PR.1 | 49 | Søge kritisk til egen opgave | Delvist | `research-question`, `research-appraisal`, `research-tests` PM | Tilføj søgelog med fravalg og begrundelser. |
| PR.2 | 49 | Vælge metode til dataindsamling selvstændigt | Delvist | `research-question`, `research-sampling-uncertainty` | Begrund stikprøve, registrering og fejlkilder i eget materiale. |
| PR.3 | 49 | Vælge emne med skolen inden praktikken | Eksternt | `research-question` | Afgræns et relevant emne med vejleder. |
| PR.4 | 49 | Indsamle egen empiri og skrive rapport | Eksternt | `research-descriptive-centre`, `research-descriptive-spread` | Skolen og praktikstedet aftaler datahåndtering og vejledning. |

### 7. skoleperiode

#### Præhospitalt virke 7 · 17297

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| V7.1 | 49 | Håndtere forskellig kompleksitet på skadested og i hjem | Praksis | `assessment-clinical-reasoning`, `environment-drowning`, `preparedness-triage-practice`, `pharm-kidney-perfusion` | Vurder selvstændige helhedsforløb i varierede omgivelser. |

#### Teori og metode 5 · 17787

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| T5.1 | 50 | Bruge præsentationsmidler hensigtsmæssigt | Delvist | `research-presentation` | Afprøv egne hjælpemidler foran en gruppe og få feedback fra tilhørerne. |
| T5.2 | 50 | Formidle egne undersøgelsesresultater | Delvist | `research-presentation`, `research-numbers`, `research-descriptive-centre`, `research-sampling-uncertainty` | Øv forklaring af egne tal og usikkerhed uden forberedte svar. |
| T5.3 | 50 | Fremlægge projekt | Eksternt | — | Skolen bedømmer fremlæggelsen. |

#### Faglig fordybelse · 17341 · valgfag

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| FD7.1 | 50 | Kombinere skole og praktik individuelt og i hold | Praksis | `assessment-clinical-reasoning`, `com-crm` B | Drøft et forløb med praktikvejleder og afprøv i gruppe. |
| FD7.2 | 50 | Ændre arbejdsproces på fagligt grundlag | Delvist | `research-improvement` | Prøv en ændring og vurder også uønskede følger i gruppen. |

### 8. skoleperiode

#### Faglig fordybelse · 17341 · valgfag

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| FD8.1 | 51 | Sammenholde egne og holdets kompetencer fra uddannelsen | Praksis | `assessment-clinical-reasoning`, `com-crm` B | Gentag et ukendt forløb med ny rolle og kollegial feedback. |
| FD8.2 | 51 | Revurdere metoder og tilpasse arbejdsgange | Delvist | `research-improvement` | Vis, hvad en ændring forbedrede i anden afprøvning. |

#### Faglig specialisering · 17335

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| FS.1 | 51 | Finde og dokumentere opdaterede regler | Delvist | `research-question`, `law-delegation` B | Kræv kilde, ikrafttræden, geografisk gyldighed og egen rolle. |
| FS.2 | 51 | Vælge og udføre løsninger i komplekse opgaver | Praksis | `assessment-clinical-reasoning`, `pharm-kidney-perfusion`, `preparedness-triage-practice` | Begrund en prioritering og gennemfør den på en færdighedsstation. |
| FS.3 | 51 | Kombinere specialets kompetencer alene og i team | Praksis | `com-crm` B, `com-handover` B, `assessment-clinical-reasoning` | Tværgående simulation og svendeprøve på skolen. |

## Meritmodel 1 og 2

Hver henvisning går fra det trykte målnummer i meritafsnittet til vurdering, emner og udviklingsopgave i hovedforløbet. Følg sidetallet, når et fag optræder flere gange.

| Side | Fag | Nummer i meritplan → række ovenfor |
| --- | --- | --- |
| 52–53 | Farmakologi 4 | 1 → F4.1 (Delvist), 2 → F4.2 (Delvist), 3 → F4.3 (Eksternt) |
| 53 | Sundheds- og sygdomslære 1 | 1 → S1.2 (Grundlag), 2 → S1.3 (Grundlag) |
| 53 | Sundheds- og sygdomslære 4 | 1 → S4.3 (Delvist), 2 → S4.4 (Praksis) |
| 54 | Sundheds- og sygdomslære 5 | 1 → S5.4 (Delvist) |
| 54 | Sundheds- og sygdomslære 6 | 1 → S6.1 (Praksis), 2 → S6.2 (Eksternt) |
| 54 | Teori og metode 1 | 1 → T1.1 (Delvist), 2 → T1.2 (Grundlag) |
| 55 | Teori og metode 2 | 1 → T2.1 (Delvist), 2 → T2.2 (Grundlag), 3 → T2.3 (Eksternt) |
| 55 | Teori og metode 3 | 1 → T3.2 (Delvist) |
| 55 | Teori og metode 4 | 1 → T4.1 (Eksternt) |
| 56 | Samfundslære 2 | 1 → SA2.1 (Delvist), 2 → SA2.2 (Delvist) |
| 56 | Præhospitalt virke 4 | 1 → V4.1 (Delvist) |
| 56 | Præhospitalt virke 5 | 1 → V5.1 (Praksis), 2 → V5.2 (Delvist) |
| 57 | Præhospitalt virke 6 | 1 → V6.3 (Praksis), 2 → V6.5 (Delvist), 3 → V3.6 (Praksis) |
| 57 | Beredskabet 3 | 1 → B3.1 (Praksis) |
| 57–58 | Traumatologi 1–3 | 1 → TR1.1 (Grundlag), 2 → TR1.2 (Delvist), 3 → TR1.3 (Delvist), 4 → TR1.4 (Delvist), 5 → TR2.1 (Grundlag), 6 → TR2.2 (Delvist), 7 → TR2.3 (Delvist), 8 → TR2.4 (Delvist), 9 → TR3.1 (Delvist), 10 → TR3.2 (Delvist), 11 → TR3.3 (Praksis), 12 → TR3.4 (Delvist) |
| 58–59 | Projektopgave | 1 → PR.1 (Delvist), 2 → PR.2 (Delvist), 3 → PR.3 (Eksternt), 4 → PR.4 (Eksternt) |
| 59 | Samfundslære 4 | 5 → SA4.1 (Delvist) |
| 59 | Præhospitalt virke 6 | 1 → V6.1 (Praksis), 2 → V6.2 (Praksis), 3 → V6.4 (Praksis), 4 → V6.5 (Delvist) |
| 60 | Beredskabet 3 | 1 → B3.2 (Delvist) |
| 60 | Teori og metode 5 | 1 → T5.1 (Delvist), 2 → T5.2 (Delvist), 3 → T5.3 (Eksternt) |
| 60 | Kommunikation 3 | 1 → K3.1 (Praksis), 2 → K3.2 (Praksis) |
| 61 | Samfundslære 3 | 1 → SA3.1 (Delvist), 2 → SA3.2 (Delvist) |
| 61 | Præhospitalt virke 7 | 1 → V7.1 (Praksis), 2 → MV7.2 (Eksternt) |
| 62 | Faglig specialisering | 1 → FS.3 (Praksis) |

Særlige forhold i meritplanen

- På s. 55 står tal under indhold, metode og bedømmelse. Kun nr. 1 står under læringsmål i Teori og metode 4. På s. 59 er Samfundslære 4 faktisk nummereret 5.
- Traumatologi nr. 5 på s. 58 kræver kendskab til CNS-skade, hvor TR2.1 går videre til anvendelse. Nr. 7 tilføjer hypertermi. `environment-hyperthermia` forklarer varmebelastning, men kombinationen med traume er kun **delvist** behandlet. Nr. 9 nævner også eksplosioner, hvor `trauma-mechanisms` giver grundlaget. Nr. 12 nævner skriftlig og praktisk anvendelse. Den afsluttende prøve står under indhold, ikke som et trettende mål.
- MV7.2 på s. 61 er en særskilt ekstern bedømmelse af projektets faglige indhold. Appen bedømmer ikke projektopgaven.

## Grundforløb

Sider vises som **20 uger / 12 uger**. En streg i et af felterne betyder, at punktet kun fremgår direkte af den anden plan. Vi har givet punkterne løbenumre inden for afsnittet, samlet gentagelser mellem planerne og bevaret forskellene. I branchekendskab er transportens underpunkter delt ud, og virksomhedsbesøg og orientering tæller som én aktivitet. I redning står bemanding for sig i den korte plan. I vejfaget er de fem praktiske delhandlinger samlet under anvendelsen af vejreglerne.

Gå til [grundfag](#introduktion-og-grundfag), [branchekendskab](#branchekendskab), [certifikatfag](#certifikatfag-og-øvrige-aktiviteter), [ambulanceteknik](#ambulanceteknik) eller [redning](#redning).

På s. 21 og 27 findes også aktiviteter uden selvstændige fagmål. Ergonomi og forflytning kan forberedes med V1.2, cases med V6.4 og grundforløbsprojektet med T1.1. Fagleksikon, kontaktlærersamtaler, gruppeprodukt, formalia og afsluttende prøve hører til skoleforløbet. Generelle skole-, vejlednings- og prøvebeskrivelser på s. 1–11 og indledningen på s. 28 er ikke talt som fagmål.

### Introduktion og grundfag

#### Introduktion

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| GI.1 | 12/22 | Lære uddannelsen at kende | Eksternt | — | Gennemgang med skole og hold. |
| GI.2 | 12/22 | Udarbejde personlig plan | Eksternt | — | Aftales med kontaktlærer. |
| GI.3 | 12/22 | Afklare styrker og udviklingsbehov | Eksternt | — | Kræver samtale om elevens forudsætninger. |
| GI.4 | 12/22 | Afprøve almene færdigheder | Eksternt | — | Det korte forløb nævner også fysisk formåen. |
| GI.5 | 12/22 | Træne samarbejde og sociale kompetencer | Praksis | `com-crm` B | Deltag i holdøvelse og modtag feedback. |

#### Matematik F

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| GM.1 | 12/– | Modellere og forklare faglige beregninger | Delvist | `cardiac-output`, `resp-effective-ventilation`, `renal-water-balance`, `pharm-safe-administration` | Tilføj egen model med enhedstjek og afgrænsning. |
| GM.2 | 12/– | Udvikle kompetencer svarende til kernestoffet | Eksternt | `research-numbers` | Skolen fastsætter stofkombinationer og bedømmer niveau. |

#### Dansk E · kommunikation 1–3, læsning 4–6, fortolkning 7–8, fremstilling 9–12

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| GD.1 | 13/– | Bruge digitale medier til søgning og formidling | Delvist | `research-question` | Multimodal produktion mangler. |
| GD.2 | 13/– | Skelne intern og ekstern kommunikation | Mangler | — | Sammenlign samme hændelse som intern og offentlig tekst. |
| GD.3 | 13/– | Tilpasse sprog til sammenhæng | Delvist | `com-dialogue`, `com-handover` B | Sammenlign journal, fagblad og patientforklaring. |
| GD.4 | 14/– | Vælge læsestrategi efter formål | Mangler | — | Mangler demonstreret strategi for flere teksttyper. |
| GD.5 | 14/– | Søge faglig information kritisk | Delvist | `research-question`, `research-appraisal` | Selvstændig søgning og dokumenteret kildevalg mangler. |
| GD.6 | 14/– | Forberede og læse relevante tekster | Mangler | — | Mangler opgave med selvvalgt fagtekst. |
| GD.7 | 14/– | Drøfte kultur og sprog ud fra tekster | Mangler | — | Mangler tekstanalyse med flere perspektiver. |
| GD.8 | 14/– | Analysere faglige og almene tekster | Mangler | — | Mangler eksempel og egne fortolkninger. |
| GD.9 | 14/– | Formulere sig i flere medier | Delvist | `law-records` | Journal og mundtlige opgaver indgår. Lyd- og billedproduktion mangler. |
| GD.10 | 14/– | Planlægge skriftlig og mundtlig fremstilling | Delvist | `com-handover` B, `law-records` | Udvid med selvvalgt genre og modtager. |
| GD.11 | 14/– | Give og modtage tekstkritik | Mangler | — | Kræver respons på elevens egen tekst. |
| GD.12 | 14/– | Fremstille stof i flere repræsentationsformer | Mangler | — | At se en figur træner ikke selvstændig fremstilling. |

#### Psykologi F

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| GP.1 | 14/22 | Iagttage psykologiske forhold i udvikling og grupper | Delvist | `com-development`, `com-child-regulation` | Udbyg samspil mellem individ og gruppe. |
| GP.2 | 14/22 | Beskrive et enkelt psykologisk problem | Grundlag | `com-crisis` | Forklar forskellige reaktioner på tab. |
| GP.3 | 14/22 | Forstå samarbejde og kommunikation | Grundlag | `com-dialogue`, `com-crm` B | Genkend en misforståelse i en teambesked. |
| GP.4 | 14/22 | Analysere ord og nonverbale tegn under vejledning | Delvist | `com-crisis`, `com-individual-communication` | Mangler observerbar samtale med feedback. |
| GP.5 | 14/22 | Kende alders-, rolle- og kulturbestemt kommunikation | Delvist | `com-development`, `com-understanding-participation`, `com-access-culture` | Kobl også til køn og situation uden at generalisere. |

### Branchekendskab

#### Viden

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| GBV.1 | 15/23 | Kende faggrupper og ansvar | Delvist | `operations-command` B, `law-delegation` B | Tilføj organisation og opgavefordeling i hverdagen. |
| GBV.2 | 15/23 | Kende arbejdsfunktioner og vilkår | Delvist | `transport-ergonomics`, `operations-cooperation` | Tilføj vagter og arbejdsforhold. |
| GBV.3 | 15/– | Kende trafiknet, kort og GPS | Mangler | — | Mangler dansk geografi og navigationsøvelse. |
| GBV.4 | 15/– | Kende færdselsregler, kørekort og helbredskrav | Mangler | — | Kræver særskilt køreteori med opdateret regelgrundlag. |
| GBV.5 | 15/23 | Forstå ansattes pligter og rettigheder | Mangler | — | Mangler ansættelsesvilkår og arbejdsmarkedets parter. |
| GBV.6 | 15/23 | Bruge faglig IT | Delvist | `research-question`, `law-records` | Afprøv informationssøgning og dokumentation i øvelsesmiljø. |

#### Færdigheder

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| GBF.1 | 15/– | Navigere med kort, tabeller og GPS | Praksis | — | Praktisk ruteopgave. |
| GBF.2 | 15/– | Færdes sikkert med blik for hastighed og standsning | Praksis | — | Praktisk og teoretisk bedømmelse. |
| GBF.3 | 15/– | Bedømme trafikrisiko efter forhold og årstid | Praksis | — | Øvelse med skiftende vejr og trafik. |

#### Lokale mål · underpunkter om transport og virksomhedsbesøg er skilt ud

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| GBM.1 | 15/– | Kende landsdele, byer, knudepunkter og rutenet | Mangler | — | Tilføj et kortgrundlag. |
| GBM.2 | 15/– | Angive rute, form og transporttid | Mangler | — | Mangler sammenligning af realistiske muligheder. |
| GBM.3 | 15/– | Planlægge med og uden GPS | Praksis | — | Øv samme rute med to metoder. |
| GBM.4 | 15/– | Møde repræsentanter fra virksomheder | Eksternt | — | Besøg og spørgerunde om dagligdagen. |
| GBM.5 | 15/– | Afklare mulighed for erhvervskørsel B | Eksternt | — | Vurderes individuelt af skolen. |
| GBM.6 | 15/– | Afklare teoretiske forudsætninger for B-erhverv | Eksternt | — | Særskilt teoriøvelse. |
| GBM.7 | 15/– | Kende praktiske prøvekrav til B-erhverv | Eksternt | — | Køreskole og afprøvning. |
| GBM.8 | 15/– | Vurdere egne praktiske B-forudsætninger | Eksternt | — | Individuel kørsel. |
| GBM.9 | 15/– | Afklare mulighed for C/E | Eksternt | — | Køreskolens vurdering. |
| GBM.10 | 15/– | Kende praktiske krav til D-erhverv | Eksternt | — | Køreskolens gennemgang. |
| GBM.11 | 15/– | Afprøve forudsætninger for C, C/E og D | Eksternt | — | Individuel afprøvning. |
| GBM.12 | 15/23 | Kende organisationer på arbejdsmarkedet | Mangler | — | Mangler aktøroversigt. |
| GBM.13 | 15/23 | Forklare fagforbund og arbejdsgiverforeninger | Mangler | — | Mangler opbygning og roller. |
| GBM.14 | 15/23 | Bruge arbejdsmarkedsviden i uddannelsesplan | Eksternt | — | Individuel vejledning. |
| GBM.15 | 15–16/23 | Beskrive forhandling og interessemodsætninger | Mangler | — | Mangler et eksempel på forhandlingsforløb. |
| GBM.16 | 16/23 | Kende det fagretlige system | Mangler | — | Mangler relevant tvist og behandlingsvej. |
| GBM.17 | 16/23 | Bruge branchens overenskomster | Mangler | — | Øv opslag i dateret aftale. |
| GBM.18 | 16/23 | Kende branchevilkår | Mangler | — | Mangler arbejdsmarkedsperspektiv. |
| GBM.19 | 16/23 | Kende uddannelsesmuligheder | Mangler | — | Mangler oversigt over veje i branchen. |
| GBM.20 | 16/23 | Kende arbejdsmiljøregler og tilsyn | Mangler | — | Tilføj ansvar og opgaver. |
| GBM.21 | 16/23 | Kende sikkerhedsudstyr og anvisninger | Delvist | `infection-control`, `transport-equipment` | Inddrag konkret arbejdspladsbrugsanvisning. |
| GBM.22 | 16/23 | Udarbejde APV og forstå trivselsmåling | Mangler | — | Mangler eksempel og skabelon. |
| GBM.23 | 16/23 | Redegøre for arbejdsmiljøfaktorer | Delvist | `transport-ergonomics`, `com-crisis` | Kobl fysisk belastning til organisatoriske forhold. |
| GBM.24 | 16/23 | Deltage i APV og forbedre arbejdsmiljø | Praksis | — | Kræver konkret arbejdsplads og opfølgning. |
| GBM.25 | 16/– | Forstå køretøjets opbygning | Mangler | — | Mangler køretøjsteknik. |
| GBM.26 | 16/– | Udføre starthjælp ved forskellige spændinger | Praksis | — | Værkstedsøvelse. |
| GBM.27 | 16/– | Skelne motor- og drivtyper | Mangler | — | Tekniske eksempler mangler. |
| GBM.28 | 16/– | Genkende almindelige driftsvæsker | Mangler | — | Mangler køretøjsspecifik gennemgang. |
| GBM.29 | 16/– | Forklare arbejdssituationer med fysik | Delvist | `trauma-mechanisms`, `transport-ergonomics` | Kraft og bevægelse indgår. Udvid med transporteksempel. |

### Certifikatfag og øvrige aktiviteter

#### Elementær brandbekæmpelse

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| GBR.1 | 16/23 | Kende brandteori og indsatsens trin | Mangler | — | Certifikatundervisning. |
| GBR.2 | 16/23 | Kende redning af mennesker og dyr | Mangler | — | Skolens redningsfaglige undervisning. |
| GBR.3 | 16/23 | Kende alarmering ved brand | Mangler | — | Mangler gennemgang i brandkontekst. |
| GBR.4 | 16/23 | Kende slukningsprincipper og særlige farer | Mangler | — | Certifikatundervisning og instruktørøvelse. |

#### Førstehjælp

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| GFH.1 | 16/23 | Forstå overlevelseskæden og demonstrere HLR | Praksis | `resuscitation-recognition`, `resuscitation-cpr-quality` | Inddrag førstehjælpens hovedpunkter i en øvelse. |
| GFH.2 | 16/23–24 | Betjene hjertestarter sikkert | Praksis | `resuscitation-rhythms` | Afprøv med træningsudstyr. |
| GFH.3 | 16/24 | Udføre HLR ved unormal vejrtrækning | Praksis | `resuscitation-recognition`, `resuscitation-cpr-quality` | Praktisk bedømmelse på dukke. |
| GFH.4 | 16/24 | Kombinere HLR og hjertestarter | Praksis | `resuscitation-recognition`, `resuscitation-rhythms` | Afprøv rollefordeling. |
| GFH.5 | 16/24 | Placere elektroder og følge talebesked | Praksis | — | Afprøv placering på træningsdukke. |
| GFH.6 | 16/24 | Håndtere luftvejsstop med alarmering og psykisk støtte | Praksis | `acute-resp-airway`, `com-crisis` | Øv ABC, tilkald og kontakt. |
| GFH.7 | 16–17/24 | Genkende og håndtere kredsløbssvigt efter ulykke | Praksis | `trauma-haemorrhage`, `com-crisis` | Demonstrér samlet indsats med alarmering. |
| GFH.8 | 17/24 | Yde førstehjælp ved større ulykke | Praksis | `operations-triage`, `assessment-abcde`, `com-crisis` | Øv prioritering, shock og støtte i samme scenarie. |
| GFH.9 | 17/24 | Genkende alvorlige skader og forgiftning | Praksis | `skin-injury`, `trauma-head`, `trauma-abdomen-pelvis`, `environment-burns`, `tox-corrosive-aspiration`, `environment-electrical` B | Øv hoved, ryg, bækken, forbrænding, ætsning, el og forgiftning. |
| GFH.10 | 17/24 | Yde livreddende hjælp ved svigt i ABC | Praksis | `assessment-abcde`, `acute-resp-airway`, `trauma-haemorrhage` | Afprøv skiftende skadesbilleder. |
| GFH.11 | 17/24 | Lejre og støtte den akut syge | Praksis | `com-crisis`, `transport-safe-movement` | Førstehjælpsspecifik lejring ved kredsløbspåvirkning skal vises. |
| GFH.12 | 17/24 | Reagere på bryst- og mavesmerter | Praksis | `cardiology-acs`, `digest-abdominal-assessment` | Demonstrér handling i ukendt case. |
| GFH.13 | 17/24 | Kende bryst- og bugorganers placering | Grundlag | `heart-anatomy`, `resp-airway-structure`, `digest-food-route`, `digest-accessory-organs` | Følg blodets, luftens og fødens vej. |
| GFH.14 | 17/24 | Reagere på kramper og åndenød | Praksis | `neuro-seizures`, `acute-resp-asthma-copd` | Øv begge scenarier under vejledning. |
| GFH.15 | 17/24 | Reagere på infektion, diabetes og anden akut sygdom | Praksis | `infection-sepsis`, `endo-hypoglycaemia`, `endo-hyperosmolar` | Træn førstehjælp ud fra synlige tegn og kendt historie. |

#### Vejen som arbejdsplads · viden, færdighed og syv lokale mål

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| GV.1 | 17/24 | Kende regler for arbejde på vej | Delvist | `operations-scene-safety` | Generel sikkerhed er med. Afmærkningskrav mangler. |
| GV.2 | 17/24 | Anvende afmærkning ved bevægeligt og stationært arbejde | Praksis | — | Praktisk certifikatfag. |
| GV.3 | 17/24 | Etablere sikkert arbejdssted efter reglerne | Praksis | — | Afprøv med instruktør. |
| GV.4 | 17/24 | Bruge overblik og sikring | Delvist | `operations-scene-safety` | Kobl til den konkrete vejopgave. |
| GV.5 | 17/24 | Forklare baggrund for afmærkningsregler | Mangler | — | Mangler trafiksikkerhedsteori. |
| GV.6 | 17/24 | Planlægge en afmærkningsopgave | Mangler | — | Mangler planeksempel. |
| GV.7 | 17/24–25 | Anvende vejregler ved afmærkning | Praksis | — | Vis rækkefølge, fjernelse, tavler, kanter, begrænsningslinje, afspærring og vedligehold. |
| GV.8 | 17/25 | Udføre afmærkning i begge situationer | Praksis | — | Instruktøren bedømmer udførelsen. |
| GV.9 | 17/25 | Begrænse følger og tilkalde hjælp | Praksis | `operations-scene-safety`, `operations-radio` | Øv med realistisk trafikmiljø. |

#### Idræt

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| GID.1 | 18/– | Forstå egen sundhed og kroppens funktion | Delvist | `move-muscle-force`, `body-homeostasis` | Kobl til egen belastning og formåen. |
| GID.2 | 18/– | Forklare træningsprincipper | Mangler | — | Mangler træningslære. |
| GID.3 | 18/– | Deltage i aktivitet, program og fysisk test | Praksis | — | Skolens træning. |
| GID.4 | 18/– | Koble egen motion til sundhed og kropsbevidsthed | Mangler | — | Tilføj refleksion over egen træning. |
| GID.5 | 18/– | Forklare skadeforebyggelse ved arbejde og træning | Delvist | `transport-ergonomics` | Udbyg ergonomi med idrætsbelastning. |
| GID.6 | 18/– | Arbejde målrettet med skadeforebyggelse | Praksis | `transport-ergonomics` | Afprøv under fysisk aktivitet. |
| GID.7 | 18/– | Kende egen fysik | Eksternt | — | Individuel afklaring. |

#### Virksomhedsophold

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| GO.1 | 18/– | Forstå inkluderende arbejdspladskultur | Mangler | — | Mangler arbejdspladseksempel om inklusion. |
| GO.2 | 18/– | Forstå betydning af samarbejde | Delvist | `com-crm` B | Kobl teamet i ambulancen til arbejdspladsen. |
| GO.3 | 18/– | Planlægge en enkel arbejdsgang | Praksis | `transport-safe-movement` | Afprøv under opholdet. |
| GO.4 | 18/– | Diskutere arbejdspsykologi og kultur | Mangler | — | Mangler analyse af en arbejdspladssituation. |
| GO.5 | 18/– | Reflektere over egen rolle i teamet | Praksis | `com-crm` B | Få feedback efter opgaven. |
| GO.6 | 18/– | Forholde sig til medarbejder og virksomhed | Eksternt | — | Drøft egen oplevelse med vejleder. |

### Ambulanceteknik

#### Viden

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| GAV.1 | 18/25 | Beskrive sundhedsvæsenets opbygning | Delvist | `operations-command` B, `com-handover` B | Mangler samlet overblik fra alarm til opfølgning. |
| GAV.2 | 18/25 | Kende basal funktion og hyppige sygdomme | Grundlag | `body-homeostasis`, `heart-anatomy`, `resp-breathing-mechanics`, `cardiology-acs` | Forbind struktur med ændret organfunktion. |
| GAV.3 | 18/25 | Kende køretøjer, udstyr og redskaber | Delvist | `transport-equipment` | Køretøjernes forskelle mangler. |
| GAV.4 | 18/25 | Kende faglig IT | Delvist | `research-question`, `law-records` | Afprøv dokumentation i øvelsesmiljø. |

#### Færdigheder

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| GAF.1 | 19/25 | Samarbejde efter regler med sikkerhed for øje | Praksis | `com-crm` B, `operations-scene-safety` | Holdøvelse med ny risiko. |
| GAF.2 | 19/25 | Bruge, efterse og vedligeholde udstyr | Praksis | `transport-equipment` | Udfør praktisk kontrol. |
| GAF.3 | 19/25 | Bruge professionelt sprog med blik for helheden | Praksis | `com-dialogue`, `com-handover` B | Gennemfør patientdialog og kollegial overlevering. |
| GAF.4 | 19/25 | Kombinere sikkerhed, ergonomi og hygiejne i arbejdet | Praksis | `transport-ergonomics`, `infection-control` | Observer alle tre i samme opgave. |

#### Kompetencer

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| GAK.1 | 19/25 | Forklare præhospital ansvarsfordeling i Danmark | Delvist | `operations-command` B | Supplér roller på skadestedet med den daglige kæde. |
| GAK.2 | 19/25 | Vurdere behandlings- og plejemetoder | Delvist | `assessment-abcde`, `ger-palliation` | Tilføj konkret plejeopgave med alternativer. |
| GAK.3 | 19/25 | Vælge og begrunde teknologi og metode i praksis | Praksis | `transport-equipment` | Afprøv måleudstyr i en ukendt situation. |
| GAK.4 | 19/25 | Begrunde arbejdsmetode og foreslå ændring | Delvist | `research-improvement` | Afprøv forslaget i egen arbejdsproces. |
| GAK.5 | 19/25 | Tilrettelægge hele opgaven med materiel | Praksis | `transport-safe-movement`, `transport-journey` | Holdøvelse fra start til aflevering. |
| GAK.6 | 19/25 | Samarbejde efter skadestedsregler | Praksis | `operations-cooperation` | Afprøv meldinger og rollefordeling. |
| GAK.7 | 19/25 | Møde patient og pårørende respektfuldt og forebygge konflikt | Praksis | `com-dialogue`, `psy-contact` B | Rollespil med uenighed. |
| GAK.8 | 19/25 | Arbejde sikkert, hygiejnisk og ergonomisk | Praksis | `operations-scene-safety`, `transport-ergonomics`, `infection-control` | Bedøm samlet udførelse. |

#### Lokale mål

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| GAM.1 | 19/25 | Skelne de to kredsløb | Grundlag | `blood-flow` | Følg blodets vej mellem lunger og væv. |
| GAM.2 | 19/25 | Beskrive hjertet | Grundlag | `heart-anatomy`, `cardiac-cycle` | Kobl kamre og klapper til blodets vej. |
| GAM.3 | 19/25 | Skelne arterier og vener | Grundlag | `blood-flow` | Forklar retning uafhængigt af iltning. |
| GAM.4 | 19/25 | Kende øvre og nedre luftveje | Grundlag | `resp-airway-structure` | Følg luften til alveolen. |
| GAM.5 | 19/25 | Forklare vejrtrækning | Grundlag | `resp-breathing-mechanics` | Kobl trykforskelle til luftbevægelse. |
| GAM.6 | 19/25 | Kende iltoptagelsen | Grundlag | `resp-gas-exchange`, `blood` | Skeln mellem gasudveksling og transport. |
| GAM.7 | 19/25 | Beskrive CNS | Grundlag | `neuro-structure` | Adskil centrale og perifere strukturer. |
| GAM.8 | 19/25 | Kende hjernen | Grundlag | `neuro-structure`, `neuro-stroke-networks` | Find hoveddele og forbind dem med funktion. |
| GAM.9 | 19/25 | Forklare perifere nerver | Grundlag | `neuro-structure`, `neuro-nerve-signals` | Følg et signal fra sanseorgan til respons. |
| GAM.10 | 19/25 | Skelne somatisk og autonom funktion | Grundlag | `neuro-nerve-signals`, `neuro-autonomic-control`, `move-muscle-force` | Sammenlign skeletmuskel og organregulering. |
| GAM.11 | 19/25 | Kende bevægeapparatet | Grundlag | `move-living-bone`, `move-joint-structure`, `move-muscle-force` | Kobl struktur, støtte og bevægelse. |
| GAM.12 | 19/25 | Beskrive fordøjelsesorganer | Grundlag | `digest-food-route`, `digest-accessory-organs` | Skeln fødens vej fra tilførslen af fordøjelsesvæsker. |
| GAM.13 | 19/25 | Kende nyrer, blære og urinveje | Grundlag | `renal-urine-formation`, `renal-flank-pain`, `renal-urology` | Følg dannelse og afløb af urin. |
| GAM.14 | 19/26 | Kende skadestedsledelse og opgaver | Grundlag | `operations-command` B, `operations-cooperation` | Placér en opgave hos den rette funktion. |
| GAM.15 | 19/26 | Genkende ventepladslog og skadesteds- og prioriteringskort | Mangler | — | Mangler genkendelsesøvelse med aktuelle lokale materialer. |
| GAM.16 | 19/26 | Kende ABCDE og OSATTT | Delvist | `assessment-abcde`, `operations-scene-safety` | ABCDE indgår. OSATTT mangler som særskilt struktur. |
| GAM.17 | 19/26 | Kende akutudstyr | Delvist | `transport-equipment`, `assessment-monitoring` | Supplér principper med genkendelse af konkret udstyr. |
| GAM.18 | 19/26 | Kende opbygning af ambulance og båre | Mangler | — | Kræver lokalt materiel. |
| GAM.19 | 19/26 | Kende immobiliseringsmateriel og sikkerhed | Delvist | `trauma-spine` B, `trauma-extremities` | Udstyrsgennemgang og brugsanvisninger mangler. |
| GAM.20 | 19–20/26 | Kende svigt i vitale systemer, også shock | Grundlag | `assessment-abcde`, `trauma-haemorrhage`, `neuro-consciousness`, `acute-resp-failure` | Sammenhold fund på tværs af respiration, kredsløb og bevidsthed. |
| GAM.21 | 20/26 | Træne udstyr alene og i hold | Praksis | `transport-equipment` | Gentagen praktisk træning. |
| GAM.22 | 20/26 | Vurdere og drøfte løsningsforslag | Praksis | `com-crm` B, `research-improvement` | Eftergennemgang med holdet. |
| GAM.23 | 20/26 | Kende rengøring, vedligeholdelse og produktsikkerhed | Delvist | `infection-control`, `transport-equipment` | Mangler lokal anvisning for rengøringsmidler. |

### Redning

#### Viden

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| GRV.1 | 20/26 | Kende relevante redskaber og køretøjer | Delvist | `operations-cooperation`, `transport-equipment` | Redningsmateriel mangler som selvstændigt område. |
| GRV.2 | 20/26 | Kende redningsfaglig IT | Delvist | `operations-radio`, `law-records` | Træn registrering og melding på øvelsesudstyr. |

#### Færdigheder

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| GRF.1 | 20/26 | Løse opgaven sammen efter reglerne | Praksis | `operations-scene-safety`, `operations-cooperation` | Vurder sikkerhed i en fælles redningsøvelse. |
| GRF.2 | 20/26 | Bruge og vedligeholde redningsmateriel | Praksis | — | Udstyrsstation. |
| GRF.3 | 20/26 | Kommunikere fagligt i en typisk opgave | Praksis | `operations-radio` | Øv meldinger i hold. |
| GRF.4 | 20/26 | Arbejde sikkert og ergonomisk med god hygiejne | Praksis | `infection-control`, `transport-ergonomics` | Direkte observation i feltøvelse. |

#### Kompetencer

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| GRK.1 | 20/26 | Vælge og anvende metoder og teknologi | Praksis | `operations-cooperation` | Praktisk metodevalg med instruktør. |
| GRK.2 | 20/26 | Begrunde metode og foreslå alternativer | Praksis | `research-improvement` | Drøft to veje til samme opgave efter øvelse. |
| GRK.3 | 20/26 | Planlægge og gennemføre en redningsopgave | Praksis | `operations-cooperation` | Inddrag køretøj, materiel og mandskab. |
| GRK.4 | 20/26 | Samarbejde på skadested efter reglerne | Praksis | `operations-command` B, `operations-cooperation` | Bedøm rolleforståelse i praksis. |
| GRK.5 | 20/26 | Fastholde sikre arbejdsprincipper | Praksis | `operations-scene-safety`, `transport-ergonomics`, `infection-control` | Vurder udførelse gennem hele indsatsen. |

#### Lokale mål

| Mål | Side | Eleven skal kunne | Vurdering | Emne-id | Kontrol eller næste skridt |
| --- | --- | --- | --- | --- | --- |
| GRM.1 | 20/26 | Kende redningsberedskabets opgaver | Delvist | `operations-command` B | Udbyg indsatsroller med beredskabets øvrige opgaver. |
| GRM.2 | 20/26 | Kende kommunens ansvar | Mangler | — | Organisatorisk undervisning mangler. |
| GRM.3 | 20/26 | Kende dimensionering | Mangler | — | Mangler overblik over kommunal planlægning. |
| GRM.4 | 20/26 | Kende bemanding og uddannelse | Mangler | — | Indgår under kommunens ansvar i det lange forløb. |
| GRM.5 | 20/26 | Kende tider, hjælpestationer og samarbejdsområder | Mangler | — | Kræver lokale eksempler. |
| GRM.6 | 20/27 | Kende førsteudrykningen | Mangler | — | Mangler beredskabsfaglig gennemgang. |
| GRM.7 | 20/27 | Kende teknisk ledelse | Delvist | `operations-command` B | Ansvar er placeret på Behandler. Indfør den grundlæggende rollefordeling tidligere. |
| GRM.8 | 20/27 | Kende brandkemi | Mangler | — | Skolens brandfaglige undervisning. |
| GRM.9 | –/27 | Kende dimension og normalvandføring | Mangler | — | Kun anført i det korte forløb. |
| GRM.10 | 20/27 | Kende nedfiring | Praksis | — | Instruktørundervisning med relevant materiel. |
| GRM.11 | 20/– | Bruge slanger og armaturer | Praksis | — | Praktisk øvelse på det lange forløb. |
| GRM.12 | 20/27 | Arbejde på bårehold | Praksis | `transport-safe-movement`, `transport-ergonomics` | Bedøm teamets koordination. |
| GRM.13 | 20/27 | Løfte og sikre tunge byrder | Praksis | `transport-ergonomics` | Redningsspecifik træning under vejledning. |
| GRM.14 | 20/27 | Udføre afstivning med makker | Praksis | — | Materiel og instruktør kræves. |
| GRM.15 | 20/27 | Skelne patienter efter tilgængelighed | Delvist | `operations-scene-safety`, `operations-cooperation` | Tilføj en redningsfaglig vurderingsøvelse. |
| GRM.16 | 20/27 | Overholde sikkerhed ved figurant og prøvebelastning | Praksis | — | Øvelsesleder har ansvar for rammerne. |
| GRM.17 | 20/27 | Forklare redningens fem stadier | Mangler | — | Mangler samlet teorigennemgang. |
| GRM.18 | 20/27 | Medvirke ved simpel frigørelse | Praksis | `operations-cooperation`, `environment-crush` B | Afprøv egen rolle i tværfaglig simulation. |

## Ved ændringer

Kør `node --import tsx scripts/testLupObjectives.ts` fra projektroden. Kontrollen opdager tabte mål, ukendte emner, forkerte niveaumærker og uoverensstemmelser i optællingen. Den faglige sammenhæng skal vurderes ved læsning af det ændrede trin, elevens opgave og den foreslåede feedback. Ved ny LUP-udgave skal en fagperson sammenligne nummerering, ordlyd og forventet selvstændighed igen.
