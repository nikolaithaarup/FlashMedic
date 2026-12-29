# Faglig teori: checklist for the redesigned courses

Generated from the actual course data by `npm run report:theory-learning`. See the [U/NORD objective audit](LUP_OBJECTIVES.md) for missing and partial material and the [legacy inventory](CURRICULUM_COVERAGE.md) for the original lessons.

## Release boundary

- [x] Public navigation and old/direct theory URLs are disabled by default.
- [x] Local/isolated preview builds retain the original library and the new courses.
- [x] Production Vercel web builds reject an enabled theory preview flag.
- [x] All original lesson IDs, questions and read flags remain available without migration.
- [x] Selected illustrations have individual reuse/attribution records.
- [ ] Independent anatomy, ambulance-educator and clinical review.
- [x] Owner reviewed the two pilots and approved continued development on 14 December 2026; requested more visual variety and clearer matching interactions.
- [ ] Wider learner evaluation of the expanded courses on phone and desktop.
- [ ] Owner approval for the new review changes before merging into the released library.

## Implemented guided material

27 subjects, 202 topics (174 Elev, 25 Behandler, 3 Paramediciner), 1104 learning steps, 981 distinct questions, 610 source URLs. Counts describe authored material, not proof of educational or clinical approval.

305 accessible mechanism/comparison diagrams and 13 branching teaching cases including 2 with selectable monitor trends. Case exploration is separate from graded questions. Interactive model families: absoluteRisk, cardiac, diagnosticTest, distribution, fluidBalance, halfLife, oxygenTransport, pressureFlow, ventilation. Anatomical images, clinical photographs and original graph assets are listed separately in the illustration registers.

35 source-backed interactive mechanism explorers (including one calculated graph); 202/202 topics contain licensed imagery and 202/202 contain imagery, a drawn/interactive model, ECG trace or scenario. 0 rely on text-based diagrams rather than those richer visuals. See [visual mechanism scope and sources](THEORY_PHARMACOLOGY_MECHANISMS.md).

| Subject / topic | Steps | Final tasks | Formats, including formative checks | Visuals | Review |
| --- | ---: | ---: | --- | --- | --- |
| Kroppens grundprincipper / Find vej i kroppen | 4 | 3 | choice, match, oral | body-orientation, skin-epidermis | Independent review required |
| Kroppens grundprincipper / Fra celle til organ | 4 | 3 | match, order, short | body-cell, heart-internal | Independent review required |
| Kroppens grundprincipper / Transport over cellemembranen | 5 | 3 | choice, classify, oral | body-membrane, body-cell | Independent review required |
| Kroppens grundprincipper / Homeostase og kompensation | 4 | 3 | choice, oral, order | body-cell, skin-servier, heart-internal, model: cardiac | Independent review required |
| Hud og væv / Hudens lag og væv | 5 | 4 | anatomy, match, oral, order | skin-servier, skin-epidermis | Independent review required |
| Hud og væv / Sansning, blodforsyning og varme | 4 | 4 | anatomy, choice, multi, oral, short | skin-servier, skin-epidermis | Independent review required |
| Hud og væv / Når væv bliver skadet | 4 | 4 | choice, match, multi, oral | skin-servier, skin-epidermis | Independent review required |
| Hud og væv / Forbrænding: fra lag til fund | 5 | 4 | choice, classify, multi, oral, order | skin-epidermis, skin-servier | Independent review required |
| Hjerte og kredsløb / Hjertets anatomi | 6 | 4 | anatomy, choice, match, oral, short | heart-internal | Independent review required |
| Hjerte og kredsløb / Blodets vej | 5 | 4 | choice, classify, oral, order | heart-internal, resp-alveoli | Independent review required |
| Hjerte og kredsløb / Fra impuls til hjerteslag | 6 | 4 | anatomy, choice, match, oral, order | heart-conduction, trace: sinus-components, heart-internal | Independent review required |
| Hjerte og kredsløb / Slagvolumen og minutvolumen | 6 | 4 | choice, match, number, oral | model: cardiac, heart-internal | Independent review required |
| Hjerte og kredsløb / Blodet som transportmiddel | 5 | 4 | match, multi, oral, scale | resp-alveolar-wall, model: oxygenTransport, body-cell | Independent review required |
| Hjerte og kredsløb / Blodtryk og vævenes perfusion | 5 | 4 | choice, multi, oral, order | skin-servier | Independent review required |
| Hjerte og kredsløb / Anæmi og akut blodtab | 6 | 4 | choice, match, multi, oral, scale | resp-alveolar-wall, model: oxygenTransport, 2 diagrams | Independent review required |
| Hjerte og kredsløb / Blødningstendens og hæmofili | 5 | 4 | choice, classify, oral, short | locomotor-joint, 2 diagrams | Independent review required |
| Hjerte og kredsløb / Leukæmi og neutropeni | 6 | 4 | choice, match, multi, oral | locomotor-bone, 2 diagrams, 1 branching cases / observation panels | Independent review required |
| Bevægeapparatet / Knoglen er levende væv | 4 | 3 | anatomy, multi, oral | body-orientation, locomotor-bone | Independent review required |
| Bevægeapparatet / Led, ledbånd og sener | 4 | 3 | anatomy, match, short | locomotor-joint, locomotor-muscle, body-orientation | Independent review required |
| Bevægeapparatet / Fra nervesignal til muskelkraft | 4 | 4 | choice, classify, oral, order | locomotor-muscle, locomotor-fibers | Independent review required |
| Bevægeapparatet / Den skadede ekstremitet | 4 | 3 | choice, classify, oral | body-orientation, skin-servier, locomotor-muscle | Independent review required |
| Respiration / Fra luftvej til alveole | 5 | 3 | anatomy, oral, order | resp-airways, resp-lungs, resp-alveoli, resp-pleura | Independent review required |
| Respiration / Tryk, bevægelse og arbejde | 6 | 3 | choice, classify, oral, order | resp-pleura, resp-alveoli, resp-alveolar-wall | Independent review required |
| Respiration / Hvor meget luft når frem? | 6 | 4 | choice, classify, number, oral | resp-lungs, resp-airways, resp-alveoli, model: ventilation | Independent review required |
| Respiration / Luft og blod skal mødes | 5 | 3 | choice, classify, match, oral | resp-alveolar-wall, heart-internal, resp-lungs | Independent review required |
| Respiration / SpO₂, CO₂ og patienten | 6 | 4 | choice, multi, oral | resp-alveolar-wall, resp-lungs, neuro-brain-sagittal, 2 diagrams | Independent review required |
| Nervesystemet / Find vej i nervesystemet | 6 | 3 | anatomy, classify, match, oral | neuro-brain-sagittal, neuro-brain | Independent review required |
| Nervesystemet / Fra sanseindtryk til svar | 7 | 3 | anatomy, classify, oral, order | neuro-neuron, neuro-brain-sagittal | Independent review required |
| Nervesystemet / Regulering uden at tænke over det | 5 | 3 | choice, classify, oral | neuro-brain-sagittal, heart-conduction | Independent review required |
| Nervesystemet / Vågenhed, kontakt og ændringer | 6 | 3 | choice, match, oral, short | neuro-brain, neuro-brain-sagittal | Independent review required |
| Nervesystemet / Pludseligt tab af en funktion | 6 | 5 | choice, classify, oral | neuro-brain, neuro-brain-sagittal | Independent review required |
| Nervesystemet / Stroke: fra energisvigt til funktionsudfald | 5 | 4 | choice, match, oral, order | neuro-brain-sagittal, 3 diagrams | Independent review required |
| Nervesystemet / Epileptiske anfald og tiden efter | 6 | 4 | choice, classify, multi, oral | neuro-neuron, neuro-brain-sagittal, 3 diagrams | Independent review required |
| Nervesystemet / Synkope og andre former for bevidsthedstab | 6 | 4 | choice, match, multi, oral | neuro-brain-sagittal, heart-conduction, 3 diagrams | Independent review required |
| Hormoner og blodsukker / Hormoner som signaler | 5 | 4 | anatomy, choice, oral, order | endocrine-pancreas, endocrine-islet, body-cell, neuro-brain-sagittal | Independent review required |
| Hormoner og blodsukker / Insulin, glukagon og lagre | 5 | 4 | classify, match, oral, short | endocrine-islet, gi-liver, endocrine-pancreas | Independent review required |
| Hormoner og blodsukker / Når blodglukosen bliver lav | 5 | 4 | choice, classify, oral | neuro-brain, resp-airways | Independent review required |
| Hormoner og blodsukker / Hyperglykæmi og ketoacidose | 6 | 4 | choice, multi, oral, order | renal-nephron, gi-liver, resp-alveoli | Independent review required |
| Hormoner og blodsukker / Thyroidea og binyrer | 5 | 4 | choice, match, oral, short | endocrine-thyroid, endocrine-adrenal | Independent review required |
| Hormoner og blodsukker / Når kortisol ikke slår til | 7 | 4 | choice, match, multi, oral | endocrine-adrenal, neuro-brain-sagittal, 2 diagrams, 1 branching cases / observation panels | Independent review required |
| Hormoner og blodsukker / Akutte stofskiftekriser | 5 | 4 | choice, classify, match, oral | endocrine-thyroid, resp-alveoli, 2 diagrams | Independent review required |
| Hormoner og blodsukker / Højt blodsukker og stort væsketab | 5 | 4 | choice, multi, oral, order | renal-nephron, gi-liver, 2 diagrams | Independent review required |
| Nyrer, væske og elektrolytter / Fra blod til urin | 6 | 4 | anatomy, classify, multi, oral, order | renal-kidney, renal-nephron | Independent review required |
| Nyrer, væske og elektrolytter / Væske ind, væske ud | 5 | 4 | choice, classify, number, oral | body-cell, skin-servier, model: fluidBalance, renal-kidney | Independent review required |
| Nyrer, væske og elektrolytter / Natrium, kalium og elektrisk funktion | 5 | 4 | choice, match, multi, oral | body-cell, body-membrane, renal-kidney, heart-conduction | Independent review required |
| Nyrer, væske og elektrolytter / ADH og renin-angiotensin-aldosteron | 6 | 4 | choice, match, oral, order, short | renal-nephron, neuro-brain-sagittal, renal-kidney, endocrine-adrenal | Independent review required |
| Nyrer, væske og elektrolytter / Nyrepåvirkning og syre-base-balance | 6 | 4 | choice, classify, oral | renal-kidney, renal-nephron, resp-alveolar-wall | Independent review required |
| Nyrer, væske og elektrolytter / Kronisk nyresygdom og dialyse | 6 | 4 | choice, match, multi, oral | renal-nephron, resp-alveoli, gi-peritoneum, 2 diagrams | Independent review required |
| Nyrer, væske og elektrolytter / Nyresten og nyrebækkenbetændelse | 5 | 4 | anatomy, choice, multi, oral, order | renal-kidney, 2 diagrams | Independent review required |
| Nyrer, væske og elektrolytter / Vandladningsstop og smerter i pungen | 5 | 4 | choice, match, oral | renal-bladder, 3 diagrams | Independent review required |
| Fordøjelse og abdomen / Fra måltid til optagelse | 5 | 4 | anatomy, classify, oral, order | gi-digestive, endocrine-pancreas, renal-kidney | Independent review required |
| Fordøjelse og abdomen / Lever, galdeblære og pancreas | 5 | 4 | anatomy, choice, classify, oral | gi-liver, endocrine-pancreas, endocrine-islet | Independent review required |
| Fordøjelse og abdomen / Akutte mavesmerter | 5 | 4 | choice, match, multi, oral | gi-digestive, renal-kidney | Independent review required |
| Fordøjelse og abdomen / Blodig opkastning og melæna | 5 | 4 | choice, match, oral, short | gi-digestive, resp-airways, heart-internal | Independent review required |
| Fordøjelse og abdomen / Appendicitis og bughinden | 6 | 4 | choice, match, oral, order | gi-digestive, gi-peritoneum, 3 diagrams | Independent review required |
| Fordøjelse og abdomen / Ileus: når tarmpassagen svigter | 6 | 4 | choice, classify, multi, oral | gi-digestive, renal-kidney, 3 diagrams | Independent review required |
| Fordøjelse og abdomen / Galdesten og betændelse i galdevejene | 6 | 4 | choice, match, multi, oral | gi-liver, endocrine-pancreas, 3 diagrams | Independent review required |
| Fordøjelse og abdomen / Akut pankreatitis | 6 | 4 | choice, classify, oral, order | endocrine-pancreas, endocrine-islet, 3 diagrams | Independent review required |
| Patientvurdering / ABCDE: vurder, handl, vurder igen | 5 | 4 | choice, match, multi, oral, order | resp-airways, neuro-brain | Independent review required |
| Patientvurdering / Anamnesen: få forløbet frem | 5 | 4 | choice, classify, multi, oral | gi-digestive, neuro-brain | Independent review required |
| Patientvurdering / Når måling og patient skal forstås sammen | 5 | 4 | choice, match, multi, oral | resp-lungs, skin-servier, resp-alveoli, 1 diagrams | Independent review required |
| Patientvurdering / Fordybelse: ilt hele vejen til vævene | 5 | 4 | choice, classify, number, oral | resp-alveolar-wall, heart-internal, model: oxygenTransport | Independent review required |
| Patientvurdering / Når første indtryk vildleder | 7 | 4 | choice, classify, match, multi, oral | clinical-pulseox, model: pressureFlow, 1 diagrams, 3 branching cases / observation panels | Independent review required |
| Akut hjertesygdom / Koronar iskæmi og akut koronart syndrom | 5 | 4 | choice, match, multi, oral | heart-internal, resp-lungs, resp-alveolar-wall | Independent review required |
| Akut hjertesygdom / Hjertesvigt og lungestase | 5 | 4 | choice, multi, oral, order | heart-internal, resp-alveolar-wall, neuro-brain | Independent review required |
| Akut hjertesygdom / Fra elektrisk rytme til klinisk tilstand | 5 | 4 | choice, classify, number, oral | heart-internal, trace: sinus-components, heart-conduction, model: cardiac | Independent review required |
| Akut hjertesygdom / Fordybelse: fire veje til shock | 5 | 4 | choice, classify, oral | neuro-brain, heart-internal, skin-servier, resp-pleura | Independent review required |
| Akut hjertesygdom / Lungeemboli: en hindring i lungekredsløbet | 6 | 4 | choice, match, multi, oral, order | heart-internal, resp-alveolar-wall, 3 diagrams | Independent review required |
| Akut hjertesygdom / Aorta: dissektion, udvidelse og bristning | 6 | 4 | choice, match, multi, oral | heart-internal, 4 diagrams | Independent review required |
| Akutte luftvejs- og lungesygdomme / Øvre og nedre luftvejsobstruktion | 5 | 4 | anatomy, choice, match, multi, oral | resp-airways, resp-lungs | Independent review required |
| Akutte luftvejs- og lungesygdomme / Astma og KOL ved akut forværring | 5 | 4 | choice, multi, oral, order | resp-lungs, resp-alveoli | Independent review required |
| Akutte luftvejs- og lungesygdomme / Akut respirationssvigt | 8 | 4 | choice, match, multi, oral, order | resp-alveoli, resp-pleura, 2 diagrams, 2 branching cases / observation panels | Independent review required |
| Akutte luftvejs- og lungesygdomme / Fordybelse: alveoler eller perfusion? | 6 | 4 | choice, classify, number, oral, short | resp-alveolar-wall, heart-internal, resp-alveoli, model: ventilation | Independent review required |
| Akutte luftvejs- og lungesygdomme / Anafylaksi: mere end et udslæt | 5 | 4 | choice, classify, match, oral | resp-airways, skin-servier | Independent review required |
| Hjertestop og genoplivning / Erkend hjertestop | 5 | 4 | choice, classify, multi, oral | neuro-brain, resp-airways | Independent review required |
| Hjertestop og genoplivning / Hvad gør HLR effektiv? | 5 | 4 | choice, multi, oral, scale | heart-internal, resp-lungs | Independent review required |
| Hjertestop og genoplivning / Stødbar og ikke-stødbar rytme | 5 | 4 | choice, classify, multi, oral | heart-conduction, heart-internal | Independent review required |
| Hjertestop og genoplivning / Fordybelse: efter genoprettet cirkulation | 5 | 4 | choice, multi, oral, short | heart-internal, resp-alveoli, neuro-brain | Independent review required |
| Infektion og hygiejne / Mikroorganismer møder kroppens forsvar | 10 | 4 | choice, classify, multi, oral | microbe-staphylococci, microbe-influenza, microbe-candida, microbe-phagocytosis, skin-epidermis, clinical-leg-redness | Independent review required |
| Infektion og hygiejne / Bryd smittekæden under arbejdet | 5 | 4 | choice, classify, multi, oral, order | skin-servier, resp-airways | Independent review required |
| Infektion og hygiejne / Infektion med tegn på organpåvirkning | 6 | 4 | choice, match, multi, oral | neuro-brain, renal-kidney, 1 diagrams | Independent review required |
| Infektion og hygiejne / Meningitis og meningokoksygdom | 6 | 4 | choice, match, multi, oral | neuro-brain-sagittal, 2 diagrams, 1 branching cases / observation panels | Independent review required |
| Traumatologi / Fra hændelse til mulig skade | 5 | 4 | choice, match, number, oral | trauma-crash-test, skin-servier, resp-alveoli, body-orientation | Independent review required |
| Traumatologi / Blødning og truet perfusion | 5 | 4 | choice, multi, oral, order | heart-internal, skin-servier, body-orientation, skin-epidermis | Independent review required |
| Traumatologi / Thorax: luft, blod og tryk | 6 | 4 | choice, match, multi, oral, order | resp-pleura, trauma-pneumothorax, trauma-haemothorax, heart-internal, resp-alveolar-wall | Independent review required |
| Traumatologi / Hovedtraume og sekundær skade | 5 | 4 | choice, classify, match, multi, oral | neuro-brain, neuro-brain-sagittal | Independent review required |
| Traumatologi / Fordybelse: rygmarv, respiration og kredsløb | 5 | 4 | choice, classify, multi, oral | body-orientation, neuro-brain-sagittal, heart-conduction, resp-airways | Independent review required |
| Traumatologi / Frakturer, kar og nerver | 5 | 4 | choice, classify, multi, oral | locomotor-bone, body-orientation, skin-servier, locomotor-fibers | Independent review required |
| Traumatologi / Indre skader i abdomen og bækken | 5 | 4 | choice, match, multi, oral | endocrine-pancreas, gi-digestive, body-orientation, gi-liver | Independent review required |
| Traumatologi / Traume ved svær overvægt | 6 | 4 | choice, classify, multi, oral | skin-servier, gi-digestive, 3 diagrams | Independent review required |
| Miljøskader / Forbrænding og røg | 6 | 4 | choice, classify, multi, oral | skin-servier, clinical-burn-blister, body-orientation, resp-airways, skin-epidermis | Independent review required |
| Miljøskader / Når kroppen taber varme | 5 | 4 | choice, match, multi, oral | skin-servier, locomotor-muscle, neuro-brain-sagittal | Independent review required |
| Miljøskader / Overophedning og hedeslag | 5 | 4 | choice, match, multi, oral | skin-servier, neuro-brain, 1 diagrams | Independent review required |
| Miljøskader / Drukning: respirationen svigter | 5 | 4 | choice, multi, oral, order | resp-alveoli, resp-alveolar-wall, resp-airways, resp-lungs | Independent review required |
| Miljøskader / Elektriske skader | 5 | 4 | choice, classify, multi, oral | heart-conduction, locomotor-fibers, body-orientation, 1 diagrams | Independent review required |
| Miljøskader / Crush-skade og rabdomyolyse | 5 | 4 | choice, match, multi, oral | locomotor-fibers, renal-kidney, body-orientation | Independent review required |
| Farmakologi / Lægemidlets vej gennem kroppen | 6 | 4 | choice, match, multi, oral, order | gi-digestive, body-membrane, renal-nephron, resp-lungs, interactive: first-pass, pharm-portal, heart-internal, 1 diagrams | Independent review required |
| Farmakologi / Receptorer, virkning og bivirkning | 6 | 4 | choice, classify, match, multi, oral | neuro-neuron, heart-conduction, resp-alveoli, interactive: agonism, pdb-beta1-agonist, pdb-beta1-antagonist, 2 diagrams | Independent review required |
| Farmakologi / Alfa- og betareceptorer | 7 | 4 | anatomy, choice, match, oral, order | endocrine-adrenal, neuro-neuron, resp-alveoli, renal-bladder, interactive: adrenergic-sites, heart-conduction, renal-nephron, 2 diagrams | Independent review required |
| Farmakologi / Fem virkninger på hjertet | 6 | 4 | anatomy, choice, match, multi, oral | heart-internal, heart-conduction, interactive: cardiac-sites, 4 diagrams | Independent review required |
| Farmakologi / Betablokkere i hjerte og luftveje | 5 | 4 | choice, match, multi, oral | resp-lungs, interactive: metoprolol, pdb-beta1-agonist, pdb-beta1-antagonist, 3 diagrams | Independent review required |
| Farmakologi / ACE-hæmmere og angiotensin II-receptorblokkere | 6 | 4 | choice, classify, oral, order | endocrine-adrenal, renal-nephron, interactive: raas, pharm-raas, pdb-ace, pdb-angiotensin, 3 diagrams | Independent review required |
| Farmakologi / Calciumkanalblokkere i kar og hjerte | 6 | 4 | choice, classify, multi, oral, order | communication-blood-pressure, heart-conduction, interactive: calcium-sites, heart-internal, 2 diagrams, 1 branching cases / observation panels | Independent review required |
| Farmakologi / Halveringstid og gentagne doser | 6 | 4 | choice, multi, number, oral, scale | renal-kidney, model: halfLife, gi-liver, interactive: accumulation, 1 diagrams | Independent review required |
| Farmakologi / Administration, interaktioner og opfølgning | 6 | 4 | choice, classify, multi, number, oral | resp-airways, neuro-brain-sagittal, interactive: concentration, pharm-concentration, 1 diagrams | Independent review required |
| Farmakologi / Lægemiddelgrupper: mål og observation | 8 | 4 | choice, classify, match, multi, oral | neuro-brain, resp-alveoli, heart-internal, neuro-neuron, gi-liver, interactive: clotting, pharm-platelet, pharm-platelet-aggregation, pdb-fibrin, 1 diagrams | Independent review required |
| Farmakologi / Fordybelse: clearance og fordelingsvolumen | 6 | 4 | choice, match, number, oral | renal-kidney, body-cell, gi-liver, interactive: clearance, pharm-portal, renal-nephron, body-membrane, 1 diagrams | Independent review required |
| Farmakologi / Hjertemedicin: bremsen, knuden og kanalerne | 7 | 4 | anatomy, choice, match, multi, oral | heart-conduction, heart-internal, interactive: atropine, pdb-atropine, interactive: metoprolol, pdb-beta1-agonist, pdb-beta1-antagonist, 4 diagrams | Independent review required |
| Farmakologi / Fibrin: dannelse, nedbrydning og tranexamsyre | 6 | 4 | choice, match, multi, oral, order | pharm-clot-sem, renal-nephron, interactive: tranexamic, pdb-fibrin, 3 diagrams | Independent review required |
| Farmakologi / Smerte, sedation og dissociation | 6 | 4 | choice, classify, match, multi, oral | skin-servier, neuro-neuron, interactive: cns-targets, pdb-fentanyl, pdb-gaba, 3 diagrams | Independent review required |
| Farmakologi / Fentanyl og naloxon | 6 | 4 | anatomy, choice, oral, order | locomotor-bone, clinical-pulseox, resp-airways, skin-servier, neuro-brain, interactive: opioid-ventilation, neuro-brain-sagittal, resp-alveoli, 1 diagrams | Independent review required |
| Farmakologi / Ketorolac, andre NSAID og paracetamol | 6 | 4 | anatomy, choice, classify, multi, oral | locomotor-joint, gi-digestive, gi-liver, interactive: nsaid-sites, pharm-platelet-aggregation, renal-nephron, 1 diagrams | Independent review required |
| Farmakologi / Midazolam og diazepam ved kramper | 5 | 4 | anatomy, choice, match, multi, oral | resp-airways, gi-digestive, clinical-pulseox, neuro-brain, interactive: benzodiazepine-response, pharm-synapse, 1 diagrams | Independent review required |
| Farmakologi / Ondansetron mod kvalme | 6 | 4 | choice, match, multi, oral | trace: sinus-components, transport-monitor, interactive: ondansetron-sites, gi-digestive, neuro-brain-sagittal, 1 diagrams | Independent review required |
| Farmakologi / Luftvejsmedicin: muskel, inflammation og allergi | 7 | 4 | choice, match, multi, oral | resp-lungs, resp-alveoli, interactive: airway, pharm-asthma, 4 diagrams | Independent review required |
| Farmakologi / Adrenalin ved anafylaksi og hjertestop | 6 | 4 | anatomy, choice, match, multi, oral | resp-airways, transport-monitor, interactive: adrenaline-abc, resp-alveoli, heart-conduction, 1 diagrams | Independent review required |
| Farmakologi / SABA, LABA og ipratropium | 6 | 4 | choice, classify, match, multi, oral | resp-alveoli, clinical-pulseox, interactive: inhaled-combination, pharm-asthma, 1 diagrams | Independent review required |
| Farmakologi / Solu-Medrol (methylprednisolon) | 6 | 4 | choice, multi, oral, order | gi-liver, interactive: steroid-cell, body-cell, 2 diagrams | Independent review required |
| Farmakologi / Diuretika, RAS-blokade og akut sygdom | 7 | 4 | choice, match, multi, oral | renal-nephron, interactive: loop, interactive: raas, pharm-raas, pdb-ace, pdb-angiotensin, 4 diagrams, 1 branching cases / observation panels | Independent review required |
| Farmakologi / Blodfortyndende medicin og hovedtraume | 7 | 4 | choice, match, multi, oral, order | neuro-brain-sagittal, renal-kidney, interactive: factor-xa, pharm-clot-sem, pdb-apixaban, 3 diagrams, 1 branching cases / observation panels | Independent review required |
| Farmakologi / Trombocythæmmere, DOAK og blødning | 6 | 4 | choice, classify, match, multi, oral | gi-digestive, interactive: platelet-fibrin, pharm-platelet-aggregation, pharm-clot-sem, 2 diagrams | Independent review required |
| Farmakologi / Nitrater ved brystsmerter | 6 | 4 | choice, multi, oral, order | heart-internal, transport-monitor, interactive: nitrate-preload, 2 diagrams | Independent review required |
| Farmakologi / Diabetesmedicin og akutte faresignaler | 9 | 4 | anatomy, choice, match, multi, oral | endocrine-islet, renal-nephron, interactive: sglt2, pdb-sglt2, interactive: metformin, gi-liver, pharm-portal, interactive: glp1, pdb-semaglutide, 6 diagrams | Independent review required |
| Farmakologi / Glukose og glukagon i ambulancen | 5 | 4 | anatomy, choice, multi, oral | resp-airways, gi-digestive, interactive: glucose-rescue, gi-liver, 1 diagrams | Independent review required |
| Farmakologi / Thiamin og Wernickes encefalopati | 6 | 4 | choice, match, multi, oral | gi-digestive, neuro-brain, interactive: thiamin-energy, neuro-neuron, neuro-brain-sagittal, 1 diagrams | Independent review required |
| Farmakologi / Psykofarmaka og akut ændret adfærd | 6 | 4 | choice, classify, match, multi, oral | neuro-neuron, interactive: sert, pharm-synapse, pdb-sertraline, 4 diagrams | Independent review required |
| Farmakologi / Væskebehandling med krystalloider | 5 | 4 | choice, match, multi, number, oral | interactive: fluid-spaces, skin-servier, 1 diagrams | Independent review required |
| Forgiftninger / Patient først, eksponering præcist | 6 | 4 | choice, classify, multi, oral | resp-alveolar-wall, skin-epidermis, resp-airways | Independent review required |
| Forgiftninger / Opioider: når ventilationen svigter | 6 | 4 | anatomy, choice, multi, number, oral | neuro-brain-sagittal, resp-alveoli, model: ventilation, resp-alveolar-wall | Independent review required |
| Forgiftninger / Kulilte: når SpO₂ kan vildlede | 6 | 4 | choice, multi, oral, short | resp-lungs, resp-alveolar-wall, neuro-brain, 1 diagrams | Independent review required |
| Forgiftninger / Toksidromer og andre forklaringer | 7 | 5 | choice, classify, multi, oral | neuro-brain, skin-servier, locomotor-fibers, endocrine-pancreas, 1 diagrams | Independent review required |
| Forgiftninger / Fordybelse: antidot, tilbagefald og forsinket skade | 6 | 4 | choice, match, multi, oral | neuro-brain-sagittal, gi-liver, 1 diagrams | Independent review required |
| Forgiftninger / Alkohol: dæmpning, glukose og abstinenser | 6 | 4 | choice, classify, multi, oral, order | neuro-neuron, gi-liver, 3 diagrams | Independent review required |
| Forgiftninger / Ætsning og aspiration: skaden afhænger af vejen | 6 | 4 | choice, match, multi, oral, short | gi-digestive, resp-alveolar-wall, 3 diagrams | Independent review required |
| Det syge barn / Barnets størrelse ændrer fysiologien | 5 | 4 | choice, match, multi, oral, order | resp-airways, resp-alveoli, skin-servier | Independent review required |
| Det syge barn / Førsteindtryk, ABCDE og forældrenes viden | 5 | 4 | choice, classify, multi, oral | skin-servier, resp-lungs | Independent review required |
| Det syge barn / Feber og tegn på alvorlig sygdom | 5 | 4 | choice, match, multi, oral | neuro-brain-sagittal, skin-servier | Independent review required |
| Det syge barn / Kramper: tid, årsag og opvågning | 5 | 4 | choice, match, multi, number, oral | neuro-brain, resp-airways | Independent review required |
| Det syge barn / Væskemangel: fra tab til perfusion | 5 | 4 | choice, classify, multi, number, oral | gi-digestive, renal-kidney | Independent review required |
| Det syge barn / Fordybelse: stridor, bronkiolitis og udtrætning | 5 | 4 | choice, classify, match, multi, oral | resp-airways, resp-alveoli, 1 diagrams | Independent review required |
| Det syge barn / Barnets perfusion: tryk, flow og kompensation | 6 | 4 | choice, match, multi, number, oral | heart-internal, skin-servier, 3 diagrams | Independent review required |
| Det syge barn / Når respiration og kredsløb svigter sammen | 6 | 4 | choice, match, multi, oral, order | resp-alveoli, heart-internal, 3 diagrams | Independent review required |
| Graviditet og fødsel / Graviditetens ændringer hos moderen | 5 | 4 | choice, match, multi, oral, order | obstetric-fetus, heart-internal, resp-pleura, 1 diagrams | Independent review required |
| Graviditet og fødsel / Placenta og fosterets kredsløb | 5 | 4 | anatomy, choice, match, oral | obstetric-placenta, obstetric-fetal-circulation | Independent review required |
| Graviditet og fødsel / Smerter, blødning og præeklampsi | 6 | 4 | choice, match, multi, oral | obstetric-uterus, obstetric-fetus, 3 diagrams | Independent review required |
| Graviditet og fødsel / Fødslens faser og forberedelse | 5 | 4 | anatomy, choice, multi, oral, order | obstetric-uterus, obstetric-fetus, obstetric-placenta, 1 diagrams | Independent review required |
| Graviditet og fødsel / Blødning efter fødslen | 5 | 4 | choice, match, multi, oral, order | obstetric-uterus, obstetric-placenta, 2 diagrams | Independent review required |
| Graviditet og fødsel / Fordybelse: den nyfødtes omstilling | 6 | 4 | choice, classify, multi, oral, order | resp-alveoli, obstetric-fetal-circulation, skin-servier, 2 diagrams | Independent review required |
| Graviditet og fødsel / For tidlig vandafgang og truende præterm fødsel | 6 | 4 | choice, match, multi, oral, order | obstetric-fetus, resp-alveoli, 3 diagrams | Independent review required |
| Graviditet og fødsel / Venøs trombose under graviditet og i barslen | 6 | 4 | choice, classify, match, multi, oral | clinical-dvt, 4 diagrams | Independent review required |
| Ældre og komplekse patienter / Skrøbelighed og patientens hverdag | 5 | 4 | choice, classify, match, multi, oral | geriatrics-rollator, 3 diagrams | Independent review required |
| Ældre og komplekse patienter / Akut sygdom kan vise sig som funktionstab | 5 | 4 | choice, classify, multi, oral, order | clinical-pulseox, 3 diagrams | Independent review required |
| Ældre og komplekse patienter / Delirium: akut ændret opmærksomhed | 5 | 4 | choice, classify, match, multi, oral | neuro-brain, 3 diagrams | Independent review required |
| Ældre og komplekse patienter / Fordybelse: polyfarmaci og ændret fysiologi | 5 | 4 | choice, classify, match, multi, oral | renal-kidney, 3 diagrams | Independent review required |
| Ældre og komplekse patienter / Lindring, mål og en brugbar plan | 5 | 4 | choice, classify, match, multi, oral | clinical-pulseox, 3 diagrams | Independent review required |
| Ældre og komplekse patienter / Ønsker og ritualer ved livets afslutning | 5 | 4 | choice, match, multi, oral | communication-consultation, 3 diagrams | Independent review required |
| Psykiatri / Sanser, tanker, stemningsleje og angst | 6 | 4 | choice, classify, match, multi, oral | endocrine-adrenal, 4 diagrams | Independent review required |
| Psykiatri / Fordybelse: når adfærd skyldes akut sygdom | 5 | 4 | choice, classify, match, multi, oral | clinical-pulseox, 3 diagrams | Independent review required |
| Psykiatri / Fordybelse: kontakt og deeskalering | 5 | 4 | choice, classify, match, multi, oral | communication-consultation, 3 diagrams | Independent review required |
| Psykiatri / Fordybelse: selvmordstanker og sikker overgang | 6 | 4 | choice, classify, multi, oral | communication-consultation, 4 diagrams | Independent review required |
| Psykiatri / Hvorfor trækker hun armen til sig? | 6 | 4 | choice, match, multi, oral | psychology-conditioning, 4 diagrams | Independent review required |
| Kommunikation og psykologi / En samtale, patienten kan bruge | 5 | 4 | choice, match, multi, oral, order | communication-booklet, 3 diagrams | Independent review required |
| Kommunikation og psykologi / Udvikling, sprog og individuelle behov | 5 | 4 | choice, classify, match, multi, oral | communication-child-bp, 3 diagrams | Independent review required |
| Kommunikation og psykologi / Krise, sorg og stress | 6 | 4 | choice, classify, match, multi, oral | endocrine-adrenal, 4 diagrams | Independent review required |
| Kommunikation og psykologi / Fordybelse: CRM og fælles situationsforståelse | 5 | 4 | choice, classify, multi, oral, order | operations-triage, 3 diagrams | Independent review required |
| Kommunikation og psykologi / Fordybelse: overlevering med ISBAR | 5 | 4 | choice, classify, match, multi, oral | transport-monitor, 3 diagrams | Independent review required |
| Kommunikation og psykologi / Barnets tryghed, opmærksomhed og samregulering | 5 | 4 | choice, classify, match, multi, oral | transport-monitor, 3 diagrams | Independent review required |
| Kommunikation og psykologi / Fra konkrete spørgsmål til egen deltagelse | 5 | 4 | choice, classify, match, multi, oral | body-orientation, 3 diagrams | Independent review required |
| Kommunikation og psykologi / Kommunikationsform, sanser og ændret adfærd | 6 | 4 | choice, classify, match, multi, oral | communication-hearing-aid, 3 diagrams, 1 branching cases / observation panels | Independent review required |
| Kommunikation og psykologi / Hvornår føler man sig syg? | 4 | 4 | choice, match, multi, oral, order | communication-blood-pressure, 2 diagrams | Independent review required |
| Kommunikation og psykologi / Hvem kan bruge den samme plan? | 6 | 4 | choice, classify, match, multi, oral | communication-booklet, 4 diagrams | Independent review required |
| Samtykke og patientrettigheder / Information, samtykke og afslag | 5 | 4 | choice, match, multi, oral | law-source-consent, 3 diagrams | Independent review required |
| Samtykke og patientrettigheder / Børn og unge: hvem tager stilling? | 5 | 4 | choice, classify, multi, oral | law-source-youth, 3 diagrams | Independent review required |
| Samtykke og patientrettigheder / Underretning og barnets sikkerhed | 5 | 4 | choice, classify, multi, oral | law-source-report, 3 diagrams | Independent review required |
| Samtykke og patientrettigheder / Fordybelse: § 19 og manglende samtykke | 5 | 4 | choice, match, multi, oral | law-source-urgent, 3 diagrams | Independent review required |
| Samtykke og patientrettigheder / Fordybelse: psykiatrilovens betingelser og roller | 5 | 4 | choice, match, multi, oral | law-source-psychiatry, 3 diagrams | Independent review required |
| Samtykke og patientrettigheder / Fordybelse: nødværge og nødret | 5 | 4 | choice, classify, match, multi, oral | law-source-defence, law-source-necessity, 2 diagrams | Independent review required |
| Samtykke og patientrettigheder / Tavshedspligt og nødvendig videregivelse | 5 | 4 | choice, classify, multi, oral | law-source-confidential, 3 diagrams | Independent review required |
| Samtykke og patientrettigheder / En journal, næste behandler kan bruge | 5 | 4 | choice, classify, multi, oral | law-source-records, 3 diagrams | Independent review required |
| Samtykke og patientrettigheder / Fordybelse: kompetence, delegation og ansvar | 5 | 4 | choice, match, multi, oral | law-source-delegation, 3 diagrams | Independent review required |
| Beredskab og skadested / Sikker adgang og nye farer | 5 | 4 | choice, classify, multi, oral | operation-ambulance, 3 diagrams | Independent review required |
| Beredskab og skadested / Indsatsledelse og AMK | 5 | 4 | choice, match, multi, oral, order | operation-ambulance, 3 diagrams | Independent review required |
| Beredskab og skadested / Triage: prioritet kan ændre sig | 5 | 4 | choice, classify, oral, order | operations-triage, 3 diagrams | Independent review required |
| Beredskab og skadested / Triage med flere patienter | 4 | 4 | choice, classify, match, multi, oral | operations-triage, 1 diagrams, 1 branching cases / observation panels | Independent review required |
| Beredskab og skadested / Radio og brugbare situationsmeldinger | 5 | 4 | choice, classify, oral, order | operations-tetra, 3 diagrams | Independent review required |
| Beredskab og skadested / En fælles plan omkring patienten | 5 | 4 | choice, match, multi, oral | operations-triage, 3 diagrams | Independent review required |
| Beredskab og skadested / Taktisk medicin: faglige rammer og samarbejde med politiet | 5 | 4 | choice, match, multi, oral | operations-police, operations-triage, operation-ambulance, law-source-confidential | Independent review required |
| Udstyr og patienttransport / Udstyr: formål, signal og funktion | 5 | 4 | choice, match, multi, oral | transport-monitor, 3 diagrams | Independent review required |
| Udstyr og patienttransport / Planlæg forflytningen | 5 | 4 | choice, match, oral, order | transport-interior, 3 diagrams | Independent review required |
| Udstyr og patienttransport / Ergonomi: ændr belastningen | 5 | 4 | choice, classify, multi, oral | locomotor-muscle, 3 diagrams | Independent review required |
| Udstyr og patienttransport / Klar til hele transporten | 5 | 4 | choice, multi, number, oral | transport-monitor, 3 diagrams | Independent review required |
| Udstyr og patienttransport / Den bariatriske patient | 5 | 4 | choice, match, multi, oral | resp-pleura, 3 diagrams | Independent review required |
| Læring, evidens og kvalitet / Fra undren til et undersøgeligt spørgsmål | 5 | 4 | choice, classify, match, multi, oral | research-randomised-trial, 2 diagrams | Independent review required |
| Læring, evidens og kvalitet / Sammenhæng, årsag og usikkerhed | 5 | 4 | choice, classify, multi, oral | research-forest, 1 diagrams | Independent review required |
| Læring, evidens og kvalitet / Nævnere, risiko og klinisk betydning | 5 | 4 | match, number, oral | research-randomised-trial, model: absoluteRisk, 1 diagrams | Independent review required |
| Læring, evidens og kvalitet / Fordybelse: hvad fortæller en positiv test? | 5 | 4 | choice, classify, number, oral | research-test-properties, model: diagnosticTest, 1 diagrams | Independent review required |
| Læring, evidens og kvalitet / Fra utilsigtet hændelse til læring | 5 | 4 | choice, match, multi, oral | research-cheese, 1 diagrams | Independent review required |
| Læring, evidens og kvalitet / Afprøv en forbedring og lær af resultatet | 5 | 4 | choice, classify, oral, order | research-run-chart, 2 diagrams | Independent review required |
| Læring, evidens og kvalitet / Gennemsnit, median og de enkelte målinger | 6 | 4 | choice, match, number, oral | model: distribution, research-mean-median, 3 diagrams | Independent review required |
| Læring, evidens og kvalitet / Spredning: hvad gemmer sig bag midten? | 6 | 4 | classify, multi, number, oral | research-boxplot, 4 diagrams | Independent review required |
| Læring, evidens og kvalitet / Fra stikprøve til et usikkert estimat | 6 | 4 | choice, match, multi, oral | research-interval, 4 diagrams | Independent review required |
| Læring, evidens og kvalitet / Forklar dit resultat på ét minut | 6 | 4 | choice, match, multi, oral, order | model: distribution, research-interval, 2 diagrams | Independent review required |

## Separate narrated teaching pilot

[Fra impuls til hjerteslag](THEORY_NARRATED_HEART_SCRIPT.md) adds eight transient visual stages and one unscored location check. It reuses the heart objective and does not add course topics, scored questions or saved progress. The licensed Servier anatomy with cue-based overlays, script, source ledger and provider-neutral playback implementation remain in protected review. The public cardiac-cycle lesson uses a separate, verified owner recording for the conduction sequence. The stand-alone pilot remains isolated. See [pilot integration](THEORY_NARRATION_PILOT.md).

## Remaining curriculum

A mapped lesson is not proof that every LUP learning objective is covered. All original material remains available in the retained library, including Behandler and Paramediciner material. Clinical procedure and practical-skill review are separate from step-based teaching coverage.

Background links to related subjects are distinguished from dedicated guided courses. There are 0 lessons without any guided link and 0 additional clinical lessons awaiting dedicated subject coverage/integration: 0 topics across 0 subjects still need that work.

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
| Patientvurdering | 4 | 4/4 | — | Independent review and check depth against LUP objectives |
| Akut hjertesygdom | 4 | 4/4 | — | Independent review and check depth against LUP objectives |
| Akutte luftvejs- og lungesygdomme | 4 | 4/4 | — | Independent review and check depth against LUP objectives |
| Hjertestop og genoplivning | 4 | 4/4 | — | Independent review and check depth against LUP objectives |
| Infektion og hygiejne | 3 | 3/3 | — | Independent review and check depth against LUP objectives |
| Traumatologi | 4 | 4/4 | — | Independent review and check depth against LUP objectives |
| Miljøskader | 4 | 4/4 | — | Independent review and check depth against LUP objectives |
| Farmakologi | 4 | 4/4 | — | Independent review and check depth against LUP objectives |
| Forgiftninger | 3 | 3/3 | — | Independent review and check depth against LUP objectives |
| Det syge barn | 4 | 4/4 | — | Independent review and check depth against LUP objectives |
| Graviditet og fødsel | 4 | 4/4 | — | Independent review and check depth against LUP objectives |
| Ældre og komplekse patienter | 4 | 4/4 | — | Independent review and check depth against LUP objectives |
| Psykiatri | 3 | 3/3 | — | Independent review and check depth against LUP objectives |
| Kommunikation og psykologi | 4 | 4/4 | — | Independent review and check depth against LUP objectives |
| Samtykke og patientrettigheder | 5 | 5/5 | — | Independent review and check depth against LUP objectives |
| Beredskab og skadested | 3 | 3/3 | — | Independent review and check depth against LUP objectives |
| Udstyr og patienttransport | 3 | 3/3 | — | Independent review and check depth against LUP objectives |
| Læring, evidens og kvalitet | 3 | 3/3 | — | Independent review and check depth against LUP objectives |

## Depth and practical review still required

- The requested minimum subject areas now have guided teaching. Some advanced material intentionally retains its Behandler or Paramediciner placement; this is not a claim that every objective is covered at Elev level.
- A further 12 Elev topics now deepen abdominal disease mechanisms, developmental communication, descriptive statistics and airway/cardiorenal pharmacology. These additions address the previously named depth priorities; they do not establish exhaustive coverage of every learning objective.
- The U/NORD pass adds 21 Elev topics. New cases cover respiratory failure, triage, meningitis, suspected adrenal crisis, illness during chemotherapy and a head injury with anticoagulant use. Each choice reveals authored feedback. No case predicts a treatment response.
- [Guided progress](THEORY_PROGRESS_SYNC.md) retains local evidence, with separate owner-only Firestore records for verified accounts in preview. The server rules require a separate deployment.
- Regional treatment instructions, the adopted triage/radio procedures and supervised practical skills require separate local verification and assessment.
- An educator must assess the depth of every U/NORD LUP objective. Zero unmapped legacy lessons establishes traceability, not curriculum approval or competence.

## Evidence and limits

- Clinical review notes for [meningitis and haematology](theory-meningitis-haematology-sources.md), [endocrine and renal emergencies](theory-endocrine-renal-depth-sources.md), [clinical pharmacology](theory-clinical-pharmacology-sources.md), [respiratory failure and monitor interpretation](theory-respiratory-emergencies-sources.md), [bariatric trauma](theory-bariatric-trauma-sources.md) and [triage and health](theory-triage-health-sources.md).
- Further teaching notes on [care preferences](theory-rituals-sources.md), [access and cultural assumptions](theory-access-culture-sources.md), [psychology and research methods](theory-psychology-methods-sources.md) and [presentations](theory-research-sources.md).
- Source/claim and review records: [skin](theory-pilot-skin-sources.md), [heart](theory-pilot-heart-sources.md), [foundations](theory-foundations-sources.md), [musculoskeletal](theory-musculoskeletal-sources.md), [respiration](theory-respiration-sources.md), [nervous system](theory-neuro-sources.md), [endocrine](theory-endocrine-sources.md), [renal](theory-renal-sources.md), [digestion](theory-digestion-sources.md), [patient assessment](theory-assessment-sources.md), [acute cardiac illness](theory-cardiology-sources.md), [respiratory emergencies](theory-respiratory-emergencies-sources.md), [resuscitation](theory-resuscitation-sources.md), [infection and hygiene](theory-infection-sources.md), [trauma](theory-trauma-sources.md), [environmental injury](theory-environment-sources.md), [pharmacology](theory-pharmacology-sources.md), [poisoning](theory-poisoning-sources.md), [paediatrics](theory-paediatrics-sources.md), [pregnancy and birth](theory-obstetrics-sources.md), [older patients, psychiatry and communication](theory-complex-care-sources.md), [consent and patient rights](theory-law-sources.md), [incident response and transport](theory-preparedness-transport-sources.md), [research and quality](theory-research-sources.md).
- Illustration licences, original hashes, overlay coordinates and limitations: [original pilots](THEORY_ILLUSTRATIONS.md), [expanded anatomy](THEORY_FOUNDATION_ILLUSTRATIONS.md), [pregnancy and newborn anatomy](THEORY_MATERNAL_CHILD_ILLUSTRATIONS.md) [external medical and molecular originals](THEORY_EXTERNAL_ILLUSTRATIONS.md) and [clinical photographs](THEORY_CLINICAL_PHOTOS.md).
- Selected imagery adds distinct anatomical scales or explanatory views; colour variety alone is not a reason to include an image. Pre-labelled source images are excluded from identification questions.
- Data model, exact completion semantics, local storage/sync boundary and test commands: [implementation](THEORY_REDESIGN.md).
- Technical checks and AI-assisted answer-key review are separate from independent professional review. Clinical procedures, regional instructions and practical competencies remain subject to their own education and governance.

- The scope and limitations of the additional AI-assisted cross-reading are recorded in [the expansion review](theory-expansion-cross-review.md).

- Integrated case sources, authored patient values and interaction limits: [branching assessment cases](theory-scenarios-sources.md).

- The third depth pass is recorded in [the curriculum-depth review](theory-curriculum-depth-review.md), with source ledgers for [abdominal disease](theory-abdominal-depth-sources.md), [developmental communication](theory-development-sources.md), [descriptive statistics](theory-statistics-depth-sources.md) and [medicine groups](theory-medicine-breadth-sources.md).

- The second Elev-depth pass and AI-assisted cross-reading are recorded in [the depth review](theory-depth-cross-review.md); additional source ledgers cover [neurology](theory-neuro-depth-sources.md) and [acute cardiac illness](theory-cardiology-depth-sources.md).
