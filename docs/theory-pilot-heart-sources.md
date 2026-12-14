# Hjerte og kredsløb: pilot, kilder og review

Status: udviklingsindhold, skjult i den offentlige app. Kilder kontrolleret 14. december 2026. Uafhængig klinisk og didaktisk godkendelse er ikke gennemført.

## Omfang og sammenhæng

Pilotens seks emner ligger i `src/features/theory/learning/heartContent.ts`. De bevarer de eksisterende lektions-ID'er som emne-ID'er og kobler tilbage til det oprindelige materiale gennem `legacyLessonIds`. Ingen eksisterende QBank-spørgsmål, facit, læsemarkeringer eller statistik er ændret.

| Emne-ID | Læringsmål | Trin | Afsluttende opgaver |
| --- | --- | ---: | ---: |
| `heart-anatomy` | Kamre, muskelvæg, klapper, trykstyring og koronar forsyning | 6 | 4 |
| `blood-flow` | Blodrute, karretning, gasudveksling og kredsløb i serie | 5 | 4 |
| `cardiac-cycle` | Ledningssystem, EKG, fyldning og uddrivning | 6 | 4 |
| `cardiac-output` | Enheder, minutvolumen, preload, kontraktilitet og afterload | 6 | 4 |
| `blood` | Blodets bestanddele, hæmoglobin, saturation og relativ iltlevering | 5 | 4 |
| `perfusion` | Tryk/flow, kompensation, perfusionstegn og gentagen vurdering | 5 | 4 |

Derudover er der fem korte øvelser mellem undervisningstrinnene. Introduktionerne går direkte til et konkret begreb eller en opgave. Et trin har højst to korte brødtekstafsnit; opgaver med flere valg har deres eget trin. Der er ikke indført et bestemt antal slides pr. emne.

LUP-koblingen er tematisk: U/NORD ambulancebehandler-LUP, version 1.0, 1. august 2024, side 31 om grundlæggende anatomi/fysiologi og undersøgelse samt side 34–35 om hjerte, kredsløb, blod og EKG-lære. Den eksisterende lokale LUP-ekstraktion blev kontrolleret. Piloten dækker ikke alene hele fagets læringsmål, rytmegenkendelse, praktiske færdigheder eller kompetence til behandling. De eksisterende specialistmoduler og det øvrige bibliotek bevares.

## Verificeret fagligt grundlag

| Område | Kilder | Anvendelse og afgrænsning |
| --- | --- | --- |
| Kamre, septum, myokardium | [NHLBI: hjertets opbygning](https://www.nhlbi.nih.gov/health/heart/anatomy), [OpenStax 19.1](https://openstax.org/books/anatomy-and-physiology-2e/pages/19-1-heart-anatomy) | Anatomiske navne og relation mellem vægtykkelse og trykarbejde. Sider på tegningen angives fra patientens perspektiv. |
| Klapper og blodrute | [NHLBI: blodets flow](https://www.nhlbi.nih.gov/health/heart/blood-flow), [OpenStax 19.3](https://openstax.org/books/anatomy-and-physiology-2e/pages/19-3-cardiac-cycle) | Klappernes placering og passive bevægelse ved trykforskelle. AV-klapper er ikke åbne gennem hele diastolen; udløbsklapper åbner ikke straks ved elektrisk aktivering. |
| Koronar forsyning | [NHLBI: koronar hjertesygdom](https://www.nhlbi.nih.gov/health/coronary-heart-disease), [OpenStax 19.1](https://openstax.org/books/anatomy-and-physiology-2e/pages/19-1-heart-anatomy) | Koronararterier forsyner muskelvævet. Sammenhængen med iskæmi introduceres uden behandlingsalgoritme. Den diastoliske overvægt i flow præciseres til venstre ventrikels myokardium. |
| Arterier, vener, kapillærer | [OpenStax 20.1](https://openstax.org/books/anatomy-and-physiology-2e/pages/20-1-structure-and-function-of-blood-vessels), [20.5](https://openstax.org/books/anatomy-and-physiology-2e/pages/20-5-circulatory-pathways) | Retningen i forhold til hjertet adskilles fra iltindhold. Blå farve er en illustrationskonvention, ikke blodets faktiske farve. |
| Ledningssystem og EKG | [NHLBI: hjerteslaget](https://www.nhlbi.nih.gov/health/heart/heart-beats), [OpenStax 19.2](https://openstax.org/books/anatomy-and-physiology-2e/pages/19-2-cardiac-muscle-and-electrical-activity) | Sinusknude → atrier → AV-knude → His' bundt → grene → Purkinje-fibre. P/QRS/T betegner elektriske hændelser, ikke direkte mål for kontraktion eller flow. |
| Mekanisk cyklus | [OpenStax 19.3](https://openstax.org/books/anatomy-and-physiology-2e/pages/19-3-cardiac-cycle), [NHLBI: hjerteslaget](https://www.nhlbi.nih.gov/health/heart/heart-beats) | Passive fyldningsfaser, kortvarigt lukkede klapper og uddrivning. Atrier og ventrikler har begge systole/diastole; her angives ventrikelfaserne udtrykkeligt. |
| Slagvolumen/minutvolumen | [OpenStax 19.4](https://openstax.org/books/anatomy-and-physiology-2e/pages/19-4-cardiac-physiology) | Definitioner og MV = frekvens × SV. Beregningseksempler er egne undervisningseksempler; de er ikke normalintervaller eller behandlingsmål. |
| Blodets bestanddele | [OpenStax 18.1](https://openstax.org/books/anatomy-and-physiology-2e/pages/18-1-an-overview-of-blood), [18.3](https://openstax.org/books/anatomy-and-physiology-2e/pages/18-3-erythrocytes), [18.4](https://openstax.org/books/anatomy-and-physiology-2e/pages/18-4-leukocytes-and-platelets) | Plasma, erytrocytter, leukocytter og trombocytter. Trombocytter beskrives som cellefragmenter; koagulation reduceres ikke til blodplader alene. |
| Iltindhold og saturation | [OpenStax 22.5](https://openstax.org/books/anatomy-and-physiology-2e/pages/22-5-transport-of-gases), [NHLBI: anæmidiagnostik](https://www.nhlbi.nih.gov/health/anemia/diagnosis) | Hæmoglobinmængde og saturation er forskellige størrelser. Relativ iltlevering beskriver en fysiologisk sammenhæng, ikke patientens faktiske organiltning. |
| Pulsoximetri | [FDA: Pulse Oximeters](https://www.fda.gov/medical-devices/products-and-medical-procedures/pulse-oximeters) | SpO₂ som estimat og relevante målebegrænsninger. FDA bruges som apparatfaglig kilde, ikke som dansk behandlingsinstruks. Ingen saturationsmål ordineres. |
| Tryk, flow og kompensation | [OpenStax 20.2](https://openstax.org/books/anatomy-and-physiology-2e/pages/20-2-blood-flow-blood-pressure-and-resistance), [20.4](https://openstax.org/books/anatomy-and-physiology-2e/pages/20-4-homeostatic-regulation-of-the-vascular-system) | Trykforskel/modstand og sympatisk kompensation. Kapitelafsnittenes behandlingsforslag og faste tal for reaktion på blodtab er ikke overført. |
| Shockmekanismer | [Cecconi m.fl., ESICM-konsensus 2014](https://pmc.ncbi.nlm.nih.gov/articles/PMC4239778/) | Kun grundmekanismer, overlap og at shock kan forekomme med bevaret blodtryk. Den ældre publikation er ikke brugt som aktuel behandlingsvejledning. |
| Gentagen perfusionsvurdering | [ESICM: opdateret guideline 2025](https://www.esicm.org/esicm-guideline-circulatory-shock-haemodynamic-monitoring/), [publikationens abstract](https://pubmed.ncbi.nlm.nih.gov/41236566/) | Aktuelt princip om seriel vurdering og perifer perfusion. Abstract og officiel opsummering er læst; der hævdes ikke adgang til eller fuld kontrol af den abonnementsbeskyttede artikel. ICU-behandling og invasive målinger er ikke gjort til ambulanceinstruks. |

Alle brødtekster, opgaver og feedback er skrevet selvstændigt på dansk. Kilderne kontrollerer fakta; der er ikke kopieret kapitler, figurer, video, tabeller eller udgivers opgaver. Især OpenStax må ikke behandles som en automatisk kilde til kommercielt genbrug af illustrationer: den aktuelt viste licens på flere sider er CC BY-NC-SA. NHLBI-siderne indeholder også tredjepartsanimationer med særskilt ophavsret; de er ikke anvendt.

## Modeller og facit

Minutvolumenmodellen genbruger den eksisterende beregning. Frekvens og slagvolumen vælges uafhængigt. Den beregner ikke påvirkningen af frekvens på diastole, afterload, kontraktilitet eller venøst tilbageløb. Den viser derfor ikke en valideret patientsimulation. Beregningerne 80 × 70 / 1.000 = 5,6; 120 × 35 / 1.000 = 4,2; 110 × 50 / 1.000 = 5,5 er kontrolleret. Numeriske facit angiver l/min og accepterer kun den specificerede tolerance.

Iltleveringsmodellen holder arteriel saturation på 98 %. Hæmoglobin og minutvolumen angives i procent af samme reference. Ved uændret flow halverer Hb 50 % den relative levering af hæmoglobinbundet ilt. Opløst ilt, unormale Hb-former, regional fordeling, ekstraktion og vævenes iltbehov indgår ikke. Hb-procenten er ikke en laboratorieenhed og må ikke forveksles med mmol/l eller g/dl.

Opgaverne bruger anatomisk lokalisering, parring, rækkefølge, sortering, korte fagord, tal, skala, enkeltvalg, flervalg og mundtlig selvvurdering. Alle nye ID'er begynder med `theory-heart-`. Hver opgave har kildekobling, begreb og et specifikt læringstrin til repetition. Sluttestene gentager ikke blot alle småøvelser ordret. Den afsluttende afterload-opgave tester fx en anden relation end regneøvelsen undervejs.

Fritekst bruges kun til et afgrænset fagord med eksplicitte accepterede varianter. Mekanistiske forklaringer bliver sammenlignet af eleven med synlige vurderingspunkter. Appen hævder ikke at kunne forstå eller klinisk godkende en mundtlig eller skrevet forklaring.

## Illustrationer

`heart-internal` og `heart-conduction` er registreret særskilt i `docs/THEORY_ILLUSTRATIONS.md` med oprindelige URL'er, licens og attribution. Illustrationen af det indre hjerte viser ikke pulmonalklappen tydeligt nok til en præcis billedopgave; derfor findes ingen sådan hotspot-opgave. Kamre og ledningsstrukturer bruger det fælles illustrationsregister. De nye billeder erstatter ikke de gamle illustrationer i andre funktioner.

Trinnet `cardiac-cycle-ecg` viser desuden en statisk, modelleret sinuskurve gennem `EcgTeachingTrace`. Den genbruger `getRhythm`, `createTimeline` og `ecgAmplitude` fra det eksisterende EKG-spil; der er ikke tegnet et vilkårligt PQRST-symbol eller genereret et billede. Ét udsnit med én ventrikulær hændelse vises, og P, QRS og T kan vælges på kurven eller via tastaturbetjente knapper. Native-visningen tegner linjestykker fra de samme samples som web-SVG'en.

`scripts/testTheoryEcgTrace.ts` kontrollerer, at P ligger på en faktisk atrial hændelse, QRS på modellens R-top og T på den normale sinusmodels T-center. I denne model er P-top/R-top-afstanden 170 ms og T-centeret 235 ms efter R-toppen. Disse er test af modellens koordinater, ikke undervisning i klinisk måling af PR- eller QT-interval. Testen kontrollerer også, at der kun er ét ventrikulært event i udsnittet, at felterne er adskilt og inden for udsnittet, og at alle amplituder er identiske med den eksisterende signalgenerator. Figurens farvefelter er ikke diagnostiske onset/offset-grænser, og figuren er hverken et patient-EKG eller et 12-aflednings-EKG.

## Uafhængigt review før offentlig frigivelse

- Kliniker: anatomiske markeringer, klapmekanik, ledningssystem og skellet mellem elektrisk aktivitet og flow.
- Fysiologisk/klinisk review: preload, afterload, kontraktilitet, iltlevering og modellernes begrænsninger.
- Ambulanceunderviser: progression, danske betegnelser, forudsætninger, opgavernes sværhedsgrad og relevans for elever.
- Elevafprøvning: om anatomien kan aflæses på telefon, om parring/rækkefølge er forståelig, og om feedback fører til en bedre forklaring ved næste forsøg.
- Redaktionelt review: undgå at tegn på perfusionsændring fremstår som en sikker diagnose eller en lokal behandlingsalgoritme.

Automatiske indholdstjek kan verificere ID'er, referencekoblinger, regnefacit og skærmfunktioner. De kan ikke udfylde ovenstående godkendelser. Bibliotekets offentlige adgang forbliver slået fra, indtil brugeren særskilt godkender genåbning.
