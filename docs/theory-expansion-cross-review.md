# Afgrænset krydstjek af metode, farmakologi og forgiftninger

**14. december 2026. AI-assisteret udviklingsreview; ikke uafhængig professionel godkendelse.** En anden udviklingsagent end kursusforfatteren læste indhold, svarnøgler, manuelt angivne testforventninger og modelberegninger. Der blev desuden genkontrolleret udvalgte primære kilder. Dette er et afgrænset krydstjek, ikke en ny fuld klinisk validering af alle kilder.

## Kontrollerede sammenhænge

| Område | Kontrol og resultat |
| --- | --- |
| Andele og risiko | 6/150 = 4 %; 12 % → 9 % giver 3 procentpoint absolut reduktion; 8 % → 6 % giver 25 % relativ reduktion. 10 % → 5 % giver NNT 20 for den beskrevne periode og sammenligning. Indhold og svarforventninger stemmer. |
| Diagnostisk model | Med 1.000 personer, 10 % prævalens og 90 % sensitivitet/specificitet bliver tallene 90 sandt positive, 10 falsk negative, 90 falsk positive og 810 sandt negative; PPV er 50 %. Ved 1 % prævalens er de tilsvarende tal 9, 1, 99 og 891; PPV er ca. 8,3 %. Modellen bevarer nævnere og angiver sine forudsætninger. |
| Absolut risikomodel | Fast relativ reduktion på 50 % er mærket som en tænkt antagelse. NNT beregnes efter den absolutte forskel som andel og rundes op; 3 % udgangsrisiko giver 1,5 procentpoint reduktion og NNT 67. Figuren er ikke en individuel risikoberegner. |
| Farmakokinetik | ADME-begreber, førstepassage, fri fraktion, metabolitter og forskellen mellem virkningsvarighed og halveringstid er adskilt. 100 % efter tre halveringer bliver 12,5 %. 120 mg / 4 mg/l giver Vd 30 l. Clearance er volumen/tid; eliminationshastighed er stofmængde/tid. |
| Kinetiske modeller | `t½ = 0,693 × Vd / clearance` er begrænset til den beskrevne model. Fast Vd og halveret clearance fordobler halveringstiden. Den interaktive kurve har faste akser og udelader nyt indtag, optagelse, aktive metabolitter og flere vævsrum. Ingen observationstid eller dosis udledes af kurven. |
| Lægemiddelmekanismer | Agonisme/antagonisme, potens/maksimal effekt, adrenerge eksempler, GABA-modulation, trombocythæmning/antikoagulation/trombolyse og glukose/glukagon er sammenhængende med de angivne svar. Der gives ingen præparatdoser eller selvstændig behandlingsret. |
| Opioider og ventilation | RF 6/min × (200 − 150 ml) giver alveolær ventilation 300 ml/min = 0,3 l/min. SpO₂ er adskilt fra ventilation/CO₂-udskillelse. Naloxon fremstilles som en specifik antagonist med risiko for tilbagevendende påvirkning og fortsat behov for vurdering/støtte. |
| CO og toksidromer | Begrænsningen ved almindelig pulsoximetri, tidsafhængig CO-Hb, mønstre som arbejdshypoteser, klonus/hyperrefleksi og somatiske differentialdiagnoser stemmer med de kontrollerede kilder. Der er ingen universelle visitationsgrænser eller antidotdoser. |

Der blev ikke fundet en konflikt mellem en faglig forventning og en implementeret svarnøgle i de gennemgåede opgaver. Alle 24 deterministiske metode-/kvalitetsspørgsmål og 45 farmakologi-/forgiftningsspørgsmål har særskilt angivne rigtige og forkerte testinputs; de hentes ikke fra implementeringens `correct`- eller `answer`-felter. Dette gør dem nyttige til regression, men etablerer ikke faglig uafhængighed i klinisk forstand.

## Genkontrollerede kilder

- [Cochrane Handbook, kapitel 15](https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-15): absolut/relativ risiko, NNT, periode, sammenligning og oprunding. Den aktuelle version viste opdatering i november 2026.
- [AHRQ: Test Performance Metrics, 2×2-tabellen](https://www.ncbi.nlm.nih.gov/sites/books/NBK98249/table/appendix.t1/): sensitivitet, specificitet og PPV har forskellige nævnere; referenceklassifikationen er en udtrykkelig forudsætning.
- [OpenStax: Pharmacokinetics and Pharmacodynamics](https://openstax.org/books/pharmacology/pages/2-2-pharmacokinetics-and-pharmacodynamics): ADME, biotilgængelighed, førstepassage og halveringstid. Kursets model angiver strengere afgrænsninger end en enkel dosisfortælling.
- [EMA: Nyxoid, produktinformation](https://www.ema.europa.eu/en/documents/product-information/nyxoid-epar-product-information_en.pdf): antagonisme, fortsat akut hjælp/monitorering og længere opioidvirkning end naloxonvirkning.
- [CDC: Clinical Guidance for Carbon Monoxide Poisoning](https://www.cdc.gov/carbon-monoxide/hcp/clinical-guidance/): CO-Hb, måletid, ilt, almindelig pulsoximetri og begrænset sammenhæng mellem et enkelt CO-Hb-tal og klinisk alvor.
- [Austin Health Clinical Toxicology: Serotonin Toxicity, marts 2024](https://www.austin.org.au/Assets/Files/Serotonin%20Toxicity%20Guidelines.March2024.pdf): supplerende kontrol af neuromuskulære fund. Dokumentet anvendes her til mønsterkontrol; dets behandlingsdoser er ikke overført til kurset.

## Ændringer efter krydstjekket

Syv forkerte svarmuligheder i fem forsknings-/kvalitetsopgaver blev gjort mere realistiske. De tester nu blandt andet forveksling af randomisering med beføjelse, tilskrivning af hele en før-efter-effekt til bemanding, tidsskriftets navn som tilstrækkelig kvalitetsmarkør, uhensigtsmæssigt tidlig udrulning og forveksling af plakatvisninger med effekt på overleveringen. Relevant feedback blev præciseret.

Kursusforfatteren opdaterede tre forkerte svarmuligheder i farmakologi/forgiftninger: nitrats administrationsvej som eneste interaktionsfaktor, høj SpO₂ som bevis på normal vævslevering af ilt samt en fejlagtig antagelse om, at naloxon fremmer opioidets udskillelse. Alle spørgsmål, options-IDs og svarnøgler blev bevaret.

Et særskilt krydstjek af beredskab/transport førte til en kort præcisering af, at planlagt løft af voksne kræver et egnet teknisk hjælpemiddel. Se [beredskabs-/transportregisteret](theory-preparedness-transport-sources.md). Det review fandt ingen konflikt i triageroller, klinisk prioritering eller svarnøgler.

## Kontroller og fortsatte begrænsninger

Følgende scripts består efter gennemgangen:

- `node --import tsx scripts/testTheoryResearchContent.ts`
- `node --import tsx scripts/testTheoryPharmacologyPoisoningContent.ts`
- `node --import tsx scripts/testTheoryHalfLifeModel.ts`
- `node --import tsx scripts/testTheoryPreparednessTransportContent.ts`

Målrettet ESLint består. Integrationens samlede browser-, TypeScript-, PWA-, licens- og progressionskontroller er et særskilt trin. Den fortsatte offentlige release hold gælder uændret. Klinisk, toksikologisk, juridisk, operativt og didaktisk review ved relevante fagpersoner er fortsat påkrævet før offentlig teorifrigivelse; mundtlige opgaver er selvvurderinger, og praktiske færdigheder kræver faktisk oplæring og vurdering.
