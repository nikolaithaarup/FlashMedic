# Faglig teori: checklist for the redesigned courses

Generated from the actual course data by `npm run report:theory-learning`. The existing LUP mapping is maintained separately in [CURRICULUM_COVERAGE.md](CURRICULUM_COVERAGE.md).

## Release boundary

- [x] Public navigation and old/direct theory URLs are disabled by default.
- [x] Local/isolated preview builds retain the original library and the new courses.
- [x] Production Vercel web builds reject an enabled theory preview flag.
- [x] All original lesson IDs, questions and read flags remain available without migration.
- [x] Selected illustrations have individual reuse/attribution records.
- [ ] Independent anatomy, ambulance-educator and clinical review.
- [x] Owner reviewed the two pilots and approved continued development on 14 December 2026; requested more visual variety and clearer matching interactions.
- [ ] Wider learner evaluation of the expanded courses on phone and desktop.
- [ ] Explicit owner approval before any public theory release.

## Implemented guided material

9 subjects, 42 topics, 216 learning steps, 179 distinct questions, 129 source URLs. Counts describe authored material, not proof of educational or clinical approval.

| Subject / topic | Steps | Final tasks | Formats, including formative checks | Illustration references | Review |
| --- | ---: | ---: | --- | --- | --- |
| Kroppens grundprincipper / Find vej i kroppen | 4 | 3 | choice, match, oral | body-orientation, skin-epidermis | Independent review required |
| Kroppens grundprincipper / Fra celle til organ | 4 | 3 | match, order, short | body-cell, heart-internal | Independent review required |
| Kroppens grundprincipper / Transport over cellemembranen | 5 | 3 | choice, classify, oral | body-membrane, body-cell | Independent review required |
| Kroppens grundprincipper / Homeostase og kompensation | 4 | 3 | choice, oral, order | body-cell, skin-servier, heart-internal | Independent review required |
| Hud og væv / Hudens lag og væv | 5 | 4 | anatomy, match, oral, order | skin-servier, skin-epidermis | Independent review required |
| Hud og væv / Sansning, blodforsyning og varme | 4 | 4 | anatomy, choice, multi, oral, short | skin-servier | Independent review required |
| Hud og væv / Når væv bliver skadet | 4 | 4 | choice, match, multi, oral | skin-servier | Independent review required |
| Hud og væv / Forbrænding: fra lag til fund | 5 | 4 | choice, classify, multi, oral, order | skin-servier | Independent review required |
| Hjerte og kredsløb / Hjertets anatomi | 6 | 4 | anatomy, choice, match, oral, short | heart-internal | Independent review required |
| Hjerte og kredsløb / Blodets vej | 5 | 4 | choice, classify, oral, order | heart-internal | Independent review required |
| Hjerte og kredsløb / Fra impuls til hjerteslag | 6 | 4 | anatomy, choice, match, oral, order | heart-conduction, heart-internal | Independent review required |
| Hjerte og kredsløb / Slagvolumen og minutvolumen | 6 | 4 | choice, match, number, oral | — | Independent review required |
| Hjerte og kredsløb / Blodet som transportmiddel | 5 | 4 | match, multi, oral, scale | — | Independent review required |
| Hjerte og kredsløb / Blodtryk og vævenes perfusion | 5 | 4 | choice, multi, oral, order | — | Independent review required |
| Bevægeapparatet / Knoglen er levende væv | 4 | 3 | anatomy, multi, oral | body-orientation, locomotor-bone | Independent review required |
| Bevægeapparatet / Led, ledbånd og sener | 4 | 3 | anatomy, match, short | locomotor-joint, locomotor-muscle, body-orientation | Independent review required |
| Bevægeapparatet / Fra nervesignal til muskelkraft | 4 | 4 | choice, classify, oral, order | locomotor-muscle, locomotor-fibers | Independent review required |
| Bevægeapparatet / Den skadede ekstremitet | 4 | 3 | choice, classify, oral | body-orientation, skin-servier, locomotor-muscle | Independent review required |
| Respiration / Fra luftvej til alveole | 5 | 3 | anatomy, oral, order | resp-airways, resp-lungs, resp-alveoli, resp-pleura | Independent review required |
| Respiration / Tryk, bevægelse og arbejde | 6 | 3 | choice, classify, oral, order | resp-pleura, resp-alveoli, resp-alveolar-wall | Independent review required |
| Respiration / Hvor meget luft når frem? | 6 | 4 | choice, classify, number, oral | resp-lungs, resp-airways, resp-alveoli | Independent review required |
| Respiration / Luft og blod skal mødes | 5 | 3 | choice, classify, match, oral | resp-alveolar-wall, heart-internal, resp-lungs | Independent review required |
| Respiration / SpO₂, CO₂ og patienten | 6 | 4 | choice, multi, oral | resp-alveolar-wall, resp-lungs, neuro-brain-sagittal | Independent review required |
| Nervesystemet / Find vej i nervesystemet | 6 | 3 | anatomy, classify, match, oral | neuro-brain-sagittal, neuro-brain | Independent review required |
| Nervesystemet / Fra sanseindtryk til svar | 7 | 3 | anatomy, classify, oral, order | neuro-neuron, neuro-brain-sagittal | Independent review required |
| Nervesystemet / Regulering uden at tænke over det | 5 | 3 | choice, classify, oral | neuro-brain-sagittal, heart-conduction | Independent review required |
| Nervesystemet / Vågenhed, kontakt og ændringer | 6 | 3 | choice, match, oral, short | neuro-brain, neuro-brain-sagittal | Independent review required |
| Nervesystemet / Pludseligt tab af en funktion | 6 | 5 | choice, classify, oral | neuro-brain, neuro-brain-sagittal | Independent review required |
| Hormoner og blodsukker / Hormoner som signaler | 5 | 4 | anatomy, choice, oral, order | endocrine-pancreas, endocrine-islet, body-cell, neuro-brain-sagittal | Independent review required |
| Hormoner og blodsukker / Insulin, glukagon og lagre | 5 | 4 | classify, match, oral, short | endocrine-islet, gi-liver, endocrine-pancreas | Independent review required |
| Hormoner og blodsukker / Når blodglukosen bliver lav | 5 | 4 | choice, classify, oral | neuro-brain, resp-airways | Independent review required |
| Hormoner og blodsukker / Hyperglykæmi og ketoacidose | 6 | 4 | choice, multi, oral, order | renal-nephron, gi-liver, resp-alveoli | Independent review required |
| Hormoner og blodsukker / Thyroidea og binyrer | 5 | 4 | choice, match, oral, short | endocrine-thyroid, endocrine-adrenal | Independent review required |
| Nyrer, væske og elektrolytter / Fra blod til urin | 6 | 4 | anatomy, classify, multi, oral, order | renal-kidney, renal-nephron | Independent review required |
| Nyrer, væske og elektrolytter / Væske ind, væske ud | 5 | 4 | choice, classify, number, oral | body-cell, skin-servier, renal-kidney | Independent review required |
| Nyrer, væske og elektrolytter / Natrium, kalium og elektrisk funktion | 5 | 4 | choice, match, multi, oral | body-cell, body-membrane, renal-kidney, heart-conduction | Independent review required |
| Nyrer, væske og elektrolytter / ADH og renin-angiotensin-aldosteron | 6 | 4 | choice, match, oral, order, short | renal-nephron, neuro-brain-sagittal, renal-kidney, endocrine-adrenal | Independent review required |
| Nyrer, væske og elektrolytter / Nyrepåvirkning og syre-base-balance | 6 | 4 | choice, classify, oral | renal-kidney, renal-nephron, resp-alveolar-wall | Independent review required |
| Fordøjelse og abdomen / Fra måltid til optagelse | 5 | 4 | anatomy, classify, oral, order | gi-digestive, endocrine-pancreas, renal-kidney | Independent review required |
| Fordøjelse og abdomen / Lever, galdeblære og pancreas | 5 | 4 | anatomy, choice, classify, oral | gi-liver, endocrine-pancreas, endocrine-islet | Independent review required |
| Fordøjelse og abdomen / Akutte mavesmerter | 5 | 4 | choice, match, multi, oral | gi-digestive, renal-kidney | Independent review required |
| Fordøjelse og abdomen / Blodig opkastning og melæna | 5 | 4 | choice, match, oral, short | gi-digestive, resp-airways, heart-internal | Independent review required |

## Remaining curriculum

A mapped lesson is not proof that every LUP learning objective is covered. All original material remains available in the retained library, including Behandler and Paramediciner material. Clinical procedure and practical-skill review are separate from step-based teaching coverage.

| Existing subject | Retained lessons | Lessons linked to guided topics | Unmapped lessons | Next work |
| --- | ---: | ---: | --- | --- |
| Kroppens grundprincipper | 4 | 4/4 | — | Independent review and check depth against LUP objectives |
| Bevægeapparatet | 4 | 4/4 | — | Independent review and check depth against LUP objectives |
| Hjerte og kredsløb | 6 | 6/6 | — | Independent review and check depth against LUP objectives |
| Respiration | 5 | 5/5 | — | Independent review and check depth against LUP objectives |
| Nervesystemet | 5 | 5/5 | — | Independent review and check depth against LUP objectives |
| Hormoner og blodsukker | 5 | 5/5 | — | Independent review and check depth against LUP objectives |
| Nyrer, væske og elektrolytter | 5 | 5/5 | — | Independent review and check depth against LUP objectives |
| Fordøjelse og abdomen | 4 | 4/4 | — | Independent review and check depth against LUP objectives |
| Patientvurdering | 4 | 0/4 | ABCDE som arbejdsmetode; Den målrettede anamnese; Når tal og patient skal passe sammen; Fordybelse: iltlevering til vævene | Develop the remaining lesson mappings and check LUP objectives |
| Akut hjertesygdom | 4 | 0/4 | Koronar iskæmi og akut koronart syndrom; Hjertesvigt og lungestase; Fra elektrisk rytme til klinisk tilstand; Fordybelse: fire veje til shock | Develop the remaining lesson mappings and check LUP objectives |
| Akutte luftvejs- og lungesygdomme | 4 | 0/4 | Øvre og nedre luftvejsobstruktion; Astma og KOL ved akut forværring; Fordybelse: alveoler eller perfusion?; Anafylaksi: mere end et udslæt | Develop the remaining lesson mappings and check LUP objectives |
| Hjertestop og genoplivning | 4 | 0/4 | Erkend hjertestop; Hvad gør HLR effektiv?; Stødbar og ikke-stødbar rytme; Fordybelse: efter genoprettet cirkulation | Develop the remaining lesson mappings and check LUP objectives |
| Infektion og hygiejne | 3 | 0/3 | Mikroorganismer og kroppens forsvar; Bryd smittekæden i ambulancen; Fra infektion til organpåvirkning | Develop the remaining lesson mappings and check LUP objectives |
| Traumatologi | 4 | 1/4 | Blødning og truet perfusion; Thoraxtraumer påvirker både B og C; Fordybelse: hoved og rygmarv | Develop the remaining lesson mappings and check LUP objectives |
| Miljøskader | 4 | 2/4 | Drukning begynder med respirationspåvirkning; Fordybelse: elektrisk skade og knust muskel | Develop the remaining lesson mappings and check LUP objectives |
| Farmakologi | 4 | 0/4 | Lægemidlets vej gennem kroppen; Receptorer, virkning og bivirkning; Dosis, styrke og sikker administration; Fordybelse: clearance og fordelingsvolumen | Develop the remaining lesson mappings and check LUP objectives |
| Forgiftninger | 3 | 0/3 | Forgiftning: patient først, eksponering præcist; Fordybelse: opioider og respirationsdepression; Kulilte: når SpO₂ kan vildlede | Develop the remaining lesson mappings and check LUP objectives |
| Det syge barn | 4 | 0/4 | Et barn er ikke en lille voksen; Kontakt, respiration og kredsløb; Feber, kramper og væskemangel; Stridor og det udtrættede barn | Develop the remaining lesson mappings and check LUP objectives |
| Graviditet og fødsel | 4 | 0/4 | Mor, placenta og foster; Smerter, blødning og hovedpine; Fødslens faser og blødning bagefter; Den nyfødtes første vejrtrækninger | Develop the remaining lesson mappings and check LUP objectives |
| Ældre og komplekse patienter | 4 | 0/4 | Det sædvanlige funktionsniveau; Delirium kan være stille; Medicin som del af forklaringen; Lindring og behandlingsønsker | Develop the remaining lesson mappings and check LUP objectives |
| Psykiatri | 3 | 0/3 | Beskriv symptomet før diagnosen; Når adfærden ændrer sig akut; Kontakt, utryghed og selvmordsfare | Develop the remaining lesson mappings and check LUP objectives |
| Kommunikation og psykologi | 4 | 0/4 | En samtale patienten kan bruge; Alder, sprog og forskellige behov; Krise, sorg og belastning; Et fælles billede af patienten | Develop the remaining lesson mappings and check LUP objectives |
| Samtykke og patientrettigheder | 5 | 0/5 | Information, samtykke og afslag; Børn, unge og underretning; § 19 og grænserne for tvang; Fortrolighed og en brugbar journal; Kompetence, delegation og nødsituationer | Develop the remaining lesson mappings and check LUP objectives |
| Beredskab og skadested | 3 | 0/3 | Et sikkert arbejdssted; Hvem leder hvilken indsats?; Triage og korte meldinger | Develop the remaining lesson mappings and check LUP objectives |
| Udstyr og patienttransport | 3 | 0/3 | Planlæg forflytningen; Klar til hele transporten; Den bariatriske patient | Develop the remaining lesson mappings and check LUP objectives |
| Læring, evidens og kvalitet | 3 | 0/3 | Fra læsning til et fagligt spørgsmål; Når et resultat ser overbevisende ud; Lær af hændelser og prøv forbedringer af | Develop the remaining lesson mappings and check LUP objectives |

## Evidence and limits

- Source/claim and review records: [skin](theory-pilot-skin-sources.md), [heart](theory-pilot-heart-sources.md), [foundations](theory-foundations-sources.md), [musculoskeletal](theory-musculoskeletal-sources.md), [respiration](theory-respiration-sources.md), [nervous system](theory-neuro-sources.md), [endocrine](theory-endocrine-sources.md), [renal](theory-renal-sources.md), [digestion](theory-digestion-sources.md).
- Illustration licences, original hashes, overlay coordinates and limitations: [original pilots](THEORY_ILLUSTRATIONS.md) and [expanded anatomy](THEORY_FOUNDATION_ILLUSTRATIONS.md).
- Selected imagery adds distinct anatomical scales or explanatory views; colour variety alone is not a reason to include an image. Pre-labelled source images are excluded from identification questions.
- Data model, exact completion semantics, local storage/sync boundary and test commands: [implementation](THEORY_REDESIGN.md).
- Technical checks and AI-assisted answer-key review are separate from independent professional review. Clinical procedures, regional instructions and practical competencies remain subject to their own education and governance.
