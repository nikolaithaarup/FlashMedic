# Det syge barn: guided course evidence and review

Source verification: **14 December 2026** for the original six topics; **15 December 2026** for two added Elev topics. The eight topics contain **42 short teaching steps and 40 distinct questions**, including eight oral self-assessments. The material is original Danish explanation and synthetic cases. Source verification, deterministic grading checks and AI-assisted review are **not independent professional approval**.

## Curriculum and retained content

The course supports U/NORD Ambulancebehandler LUP, Sundheds- og sygdomslære 4–6, PDF pages 41, 42, 44 and 47. Its focus is mechanisms, age-sensitive observation, recognition of deterioration and useful handover. Practical paediatric examination, treatment and transport competence still require training and assessment.

| Guided topic | Retained lesson linkage | Coverage and limits |
| --- | --- | --- |
| `child-physiology` | `paediatric-reserves` | Small airway, metabolic demand, heat loss and age-sensitive interpretation. General anatomical images are explicitly not infant-specific measurements. |
| `child-assessment` | `paediatric-first-look` | First impression, parents' baseline, ABCDE, perfusion despite preserved blood pressure and repeated assessment. |
| `child-fever` | `paediatric-fever-fluid` | Fever physiology, contact/perfusion, young-infant risk, non-blanching rash and the limits of temperature response. |
| `child-seizures` | `paediatric-fever-fluid` | Seizure versus diagnosis, febrile differentials, full timeline, prior medicine and reassessment after the event. |
| `child-dehydration` | `paediatric-fever-fluid` | Intake/output, multiple signs, uncertainty, weight-loss arithmetic and alternative diagnoses. |
| `child-respiratory` | `paediatric-upper-airway` | Croup, dangerous alternatives, bronchiolitis, feeding difficulty, apnoea and fatigue; retained **Behandler** level. |
| `child-perfusion-shock` | `paediatric-first-look` | Pressure versus flow, output arithmetic, compensation, volume/distribution/pump mechanisms and repeated assessment; **Elev**. |
| `child-arrest-physiology` | `paediatric-reserves`, `paediatric-first-look` | Oxygen transport, progressive failure, bradycardia in context, the purpose of ventilation/compressions and rhythm versus effective circulation; **Elev**. |

Fever, seizures and dehydration deliberately expand one previous overview into three coherent topics. The old lesson and scored questions remain unchanged; a new topic's progress is not inferred from a legacy read flag. Seven topics begin at Elev. Related anatomy and clinical teaching already exists in Respiration, Nervesystemet, Patientvurdering and Infektion og hygiejne; these courses do not repeat their complete sequences. The added shock topic develops the mechanism behind the original assessment topic's preserved-pressure warning. The arrest topic develops the purpose of resuscitation without importing a practical treatment algorithm or the immediate newborn transition.

## Claim/source map

All source identifiers below resolve in `paediatricsContent.ts`; every step and question includes its relevant identifiers.

| Source | Claims used and boundaries |
| --- | --- |
| [ERC/RCUK PLS 2025](https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/paediatric-basic-life-support-guidelines) | First impression, family-centred ABCDE, multiple variables, trends, organ perfusion and glucose assessment. No resuscitation drug chart, dose or procedure is reproduced. |
| [RCH acute upper airway obstruction](https://www.rch.org.au/clinicalguide/guideline_index/Acute_upper_airway_obstruction/) | Small airways, observation with minimal distress, comfortable position, severe obstruction and alternative causes. Australian operational instructions are not presented as Danish authority. |
| [OpenStax Clinical Nursing Skills 15.6](https://openstax.org/books/clinical-nursing-skills/pages/15-6-respiration) | Only the specific relationships between age, metabolism and respiratory rate. No numerical normal-range table is imported. The opening paragraphs incorrectly reverse diaphragmatic contraction/relaxation; those passages are excluded. This is not a blanket endorsement of the page. |
| [OpenStax Maternal Newborn Nursing 22.3](https://openstax.org/books/maternal-newborn-nursing/pages/22-3-neutral-thermal-environment) | Relative heat vulnerability and mechanisms of heat loss. Its environment-temperature wording is not used as a treatment target; no images from this NC-SA book are imported. |
| [NICE NG143](https://www.nice.org.uk/guidance/ng143/chapter/recommendations) | Fever-risk assessment, altered contact/perfusion, young infants, non-blanching rash, absent classic infant meningitis signs and limits of response to antipyretics. Under three months/at least 38 °C is a recognition principle, not a local transport or discharge algorithm. |
| [Lægehåndbogen: feber hos børn](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/paediatri/symptomer-og-tegn/feber-hos-boern/) | Fever as a regulated response and interpretation in the child's clinical context. No dosing is copied. |
| [Lægehåndbogen: feberkramper](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/paediatri/tilstande-og-sygdomme/oevrige-sygdomme/feberkramper/) | Typical age span and distinction between simple and concerning features. Diagnosis is not assigned from fever alone. |
| [RCH seizures, June 2025](https://www.rch.org.au/clinicalguide/guideline_index/Seizures_-_acute_management/) | Duration includes time before arrival; prolonged/unknown-duration seizures, prior benzodiazepines, reversible causes and post-event assessment. Treatment remains dependent on local instruction and competence. |
| [Lægehåndbogen: kramper hos børn](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/paediatri/symptomer-og-tegn/kramper-ikke-epileptiske-hos-boern/) | Differential diagnoses and why fever is nonspecific. A seizure is not automatically epilepsy. |
| [RCH dehydration, April 2026](https://www.rch.org.au/clinicalguide/guideline_index/Dehydration/) | Intake/output, recent weight comparison, clinical uncertainty and shock features. No rehydration prescription is imported. |
| [NICE CG84](https://www.nice.org.uk/guidance/cg84/chapter/Recommendations) | Alternative diagnoses in vomiting/diarrhoea, bilious vomiting, focal pain, perfusion and clinical dehydration. No automatic home-management decision. |
| [Lægehåndbogen: dehydrering hos børn](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/undersoegelser-og-proever/skemaer/akut/dehydrering-hos-boern-vurdering/) | Assessment using several signs, weight and the history. Different source severity categories are not merged into a new score. |
| [Lægehåndbogen: falsk strubehoste](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/paediatri/tilstande-og-sygdomme/infektioner/falsk-strubehoste/) | Typical voice/cough/stridor pattern, rest stridor and concerning alternative presentations. No cold-air/steam treatment claim or medication regimen. |
| [NICE NG9](https://www.nice.org.uk/guidance/ng9/chapter/recommendations) | Bronchiolitis presentation, feeding, young infant apnoea, exhaustion and respiratory deterioration. No oxygen thresholds or admission algorithm are recast as a regional ambulance protocol. |

## Questions and visual design

The eight topics use single/multiple choice, matching, classification, ordering, numerical entry and oral preparation. Synthetic timelines and percentage arithmetic test interpretation without proposing a clinical dose. The original 24 deterministic questions have separately specified correct responses and plausible misconceptions in `scripts/testTheoryPaediatricsContent.ts`. The added eight are covered in `scripts/testTheoryMaternalChildDepth.ts`; no fixture supplies the question's own `correct` field back to the grader.

Multiple relevant local anatomical views are used per topic: upper airway, alveolar units, lungs, skin vessels, hypothalamus, cerebral overview, digestive tract and kidney. Captions identify generic/normal anatomy and limit its interpretation. These are illustrations, not clinical photographs of a patient. The existing overlay, enlargement, keyboard alternatives, matching undo and offline asset pipeline are reused.

## Elev depth pass, 15 December 2026

The two additions contain **12 steps, 10 questions, six original accessible text diagrams and four uses of existing licensed anatomical images**. No new asset, image licence or question-engine type is introduced. All new steps have at most two paragraphs and 60 body words. The diagrams separate volume/vascular/pump mechanisms, blood pressure from organ perfusion, treatment context, bradycardia interpretation, resuscitation purpose and electrical versus mechanical activity.

| New source record | Verified claim and exclusions |
| --- | --- |
| `child-depth-erc` — [ERC/RCUK PLS 2025](https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/paediatric-basic-life-support-guidelines) | Reopened 15 December. Recognition section and table 2 support multiple variables/trends, compensation with preserved pressure and deterioration with bradycardia. PALS and arrhythmia sections support the complementary roles of ventilation, compression and rhythm recognition, and shockable versus non-shockable rhythms. The page is the UK implementation of ERC guidance, not Danish treatment authority. No numerical HR boundary, dose, ratio, energy, airway procedure or full algorithm is imported. |
| `child-depth-output` — [OpenStax A&P 19.4](https://openstax.org/books/anatomy-and-physiology-2e/pages/19-4-cardiac-physiology) | Cardiac output equals HR × SV; filling and contractility affect output; hypoxia can impair heart rate and contractility. The 50% question explicitly holds HR constant while SV halves. It is relative arithmetic, not a patient simulation, normal value or treatment target. No claim that infants have a fixed stroke volume or cannot augment it. |
| `child-depth-pressure` — [OpenStax A&P 20.2](https://openstax.org/books/anatomy-and-physiology-2e/pages/20-2-blood-flow-blood-pressure-and-resistance) | Pressure, flow and resistance are distinct. Combined with the paediatric guideline, this explains how vascular compensation can preserve pressure despite impaired perfusion. Adult numerical blood-pressure ranges and MAP treatment boundaries are excluded. |
| `child-depth-vascular` — [OpenStax A&P 20.4](https://openstax.org/books/anatomy-and-physiology-2e/pages/20-4-homeostatic-regulation-of-the-vascular-system) | Sympathetic compensation, reduced circulating volume, reduced pump output and altered vascular resistance. The three-node comparison is explicitly a selection of mechanisms, not an exhaustive shock classification. The source's older sepsis definition and treatment discussion are excluded. |
| `child-depth-oxygen` — [OpenStax A&P 22.5](https://openstax.org/books/anatomy-and-physiology-2e/pages/22-5-transport-of-gases) | Alveolar oxygen enters blood and is carried mainly by haemoglobin; this explains why blood must also reach the tissues. No saturation or oxygen-concentration target is introduced. |

`scripts/testTheoryMaternalChildDepth.ts` passes all eight added paediatric right/wrong fixtures, alongside the obstetric additions. It also checks incomplete matching, duplicate pair assignment, unfinished order, excess selections, source linkage, review state and retained Behandler levels. The original six topics' IDs, step IDs, keys and source-check dates are unchanged. Full rendered fit/accessibility verification is a separate integration gate owned by the main implementation task.

A separate AI-assisted cross-read identified ambiguity in one matching row: a lower stroke volume can result from reduced filling as well as impaired contraction. The row now explicitly describes weakened myocardial contraction, while retaining its ID and key. The fixtures still pass. This refinement does not constitute independent professional approval.

## Outstanding review

- Independent paediatric/ambulance educator review of clinical nuance, developmental appropriateness, distractors and Danish terminology.
- Confirm local escalation, transport, seizure, airway and fever instructions separately before practical teaching use.
- Check the general-anatomy illustrations and focus markers at phone sizes and with screen readers; normal images must not imply a diagnostic appearance.
- Learner observation, accessibility testing and real native-device testing remain separate from content fixtures.
- No cloud progress migration, new backend, medication dose, independent prescribing right or public theory release is part of this course.
