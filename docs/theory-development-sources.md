# Developmental psychology and child communication: source and answer ledger

Source check: **15 December 2026**. This records development checks, not independent clinical, legal or educational approval. All three topics retain `independent-review-required`.

## Scope and curriculum relationship

The existing `com-development` overview and its `development-and-context` legacy link remain unchanged. All three new topics also link to `development-and-context`; `com-understanding-participation` additionally links to `patient-dialogue`. These non-exclusive links extend the existing overview rather than replacing it. The new topics deepen the U/NORD LUP mapping already attached to **Kommunikation 1–3 og Psykologi E–C**, especially the development, patient communication and individual-needs themes on pages 36–38 and 43–46. This is a thematic mapping; a qualified educator must still check individual LUP objectives and expected depth.

| New topic | Teaching focus | Related existing content |
|---|---|---|
| `com-child-regulation` | Attention, working memory, co-regulation, predictable explanations and the child's preferred way of coping | `com-development`, `com-crisis`, `child-assessment` |
| `com-understanding-participation` | Connect an explanation to current understanding; allow the schoolchild or adolescent an active role and realistic choices | `com-dialogue`, `law-children`, `law-confidentiality` |
| `com-individual-communication` | Accessible reception and expression, individual sensory needs, usual communication versus acute change, and a branching child case | `child-assessment`, `com-handover`, `law-children` |

**Added:** 3 Elev topics, 16 learning steps, 15 questions (12 scored questions and 3 self-assessed oral exercises), 12 original diagrams, and one unscored three-decision scenario with eight complete paths. No existing topic, step, question, accepted answer, legacy link or storage ID is changed. The shared legacy mapping follows the catalogue contract that every guided topic has a relevant legacy link. Course progress storage and the public theory release hold are unchanged.

The diagrams are original text-based comparisons and sequences rendered by the existing teaching-diagram component. They contain no copied source figures, third-party imagery or patient data and require no new asset licence. The branching interaction reuses the existing engine; it adds no question type or scoring rule.

## Verified sources

The date below is the date the source was checked for this work, not a claim that the source was newly published or professionally reapproved in December 2026. The online versions of RCH and ASHA were consulted as available on the check date. NICE NG204's official recommendations were available in the search index; a direct page-open request failed. That access limitation is recorded rather than presented as a fresh guideline audit.

| In-app source ID | Source and verification | Used for; boundaries |
|---|---|---|
| `dev-acf-regulation` | [Rosanbalm & Murray, ACF/OPRE, *Co-Regulation From Birth Through Young Adulthood* (2017)](https://fpg.unc.edu/sites/fpg.unc.edu/files/resources/reports-and-policy-briefs/Co-RegulationFromBirthThroughYoungAdulthood.pdf), full report opened from UNC's research repository; especially pages 1–4 | Self-regulation, responsive support, environmental structure and individual/contextual variation. No age cutoffs, numerical capacity model or claim of guaranteed immediate calming is imported. This is a developmental practice brief, not an ambulance trial. |
| `dev-os-memory` | [OpenStax Psychology 2e, 8.1: How Memory Functions](https://openstax.org/books/psychology-2e/pages/8-1-how-memory-functions), official section retrieved | Limited working memory and connecting incoming information with prior knowledge. The course uses a qualitative model, with no fixed item limit or memory test for children. |
| `dev-nice-experience` | [NICE NG204: Recommendations](https://www.nice.org.uk/guidance/ng204/chapter/Recommendations), official recommendations retrieved; sections 1.2, 1.5 and 1.6 | Preferred communication, participation, understandable information, checking meaning, support and honest preparation. British consent, capacity, confidentiality and safeguarding law is not transferred. |
| `dev-rch-procedures` | [RCH: Communicating procedures to children](https://www.rch.org.au/clinicalguide/guideline_index/Communicating_procedures_to_children/), full guideline opened | Concrete sensory explanations, existing understanding, practical choices, one speaker and documentation of helpful approaches. No sedation, restraint, hospital workflow or treatment authority is imported. |
| `dev-rch-coping` | [RCH: Procedure Management Guideline](https://www.rch.org.au/rchcpg/hospital_clinical_guideline_index/Procedural_pain_management/), official nursing guidance retrieved; psychological strategies and patient control | Watching or using an alternative focus, individual preferences, honest distraction and feasible pauses. No drug, equipment-product, oxygen-mechanism or restraint claim is used. |
| `dev-who-adolescents` | [WHO: Global standards for quality health care services for adolescents](https://www.who.int/publications/i/item/9789240114012), official publication page checked; published 23 October 2025 | The updated framework's adolescent empowerment, participation and family engagement themes. The course does not claim that this global standard supplies Danish legal authority. |
| `dev-asha-aac` | [ASHA: Augmentative and Alternative Communication](https://www.asha.org/practice-portal/professional-issues/augmentative-and-alternative-communication), official professional portal retrieved; eligibility, assessment and common misconceptions | Communication may combine speech with other modes; individual communication needs guide support. This introduces access to a familiar method, not specialist assessment or prescription of a new AAC system. |
| `dev-nice-environment` | [NICE CG170: Recommendations](https://www.nice.org.uk/guidance/cg170/chapter/recommendations), official recommendations retrieved, especially 1.1.9 | Individual sensory adjustments, personal space and meaningful visual supports. No single sensory profile is assumed for autistic children, and behavior is not used to diagnose autism. |
| `dev-rch-distress` | [RCH: Autism and developmental disability—management of distress/agitation](https://www.rch.org.au/clinicalguide/guideline_index/Autism_and_developmental_disability__Management_of_distress/agitation/), full guideline opened | Ask about usual behavior, accessible responses and new changes; consider pain/illness while reducing distress. No prevalence estimate, assumed pain threshold, medication regimen or predicted treatment response is used. |

## Independently stated answer expectations

`scripts/testTheoryDevelopmentContent.ts` declares accepted responses and plausible misconceptions separately from the content's `correct` fields. The fixtures do not derive expected answers from the implementation. They were written during development and are **not independent professional review**.

| Question ID | Expected reasoning | Misconception specifically rejected |
|---|---|---|
| `theory-dev-concrete-explanation` | Show the actual external action to resolve the child's stated misunderstanding | More anatomical detail solves a different question |
| `theory-dev-regulation-match` | Match information load, uncertainty and desired support to different adjustments | Interchanging concrete preparation and shorter information |
| `theory-dev-regulation-multi` | Ask the child's preferred focus and permit adjustment | Using distraction to hide an action |
| `theory-dev-regulation-classify` | Context changes support needs; neither tears nor reassurance alone establish the outcome | Continued crying proves support was useless |
| `theory-dev-meaning-choice` | Clarify the demonstrated misunderstanding of “observation” | A familiar technical word proves understanding |
| `theory-dev-participation-match` | Distinguish purpose, personal voice and desired support | Treating speaking for oneself and receiving support as interchangeable |
| `theory-dev-participation-classify` | Separate word recognition, understanding one explained point and a support preference | A repeated word proves understanding of its meaning |
| `theory-dev-participation-multi` | Offer available choices and explain limits | Promising to fulfil every preference |
| `theory-dev-new-change` | Continue clinical assessment alongside communication support | Quietness proves improvement |
| `theory-dev-individual-match` | Ask separately about response mode, environmental burden and baseline | Asking about baseline as a substitute for finding a usable response mode |
| `theory-dev-individual-classify` | Preserve the distinction between observation, reported information and inferred intent | A parent's statement is presented as the clinician's own observation |
| `theory-dev-individual-multi` | Make familiar AAC available, allow time and verify meaning | The number of spoken words alone measures comprehension |

The three oral exercises use explicit review points about a concrete explanation, meaningful adolescent participation, and source-clear handover of the child case. They are self-assessments. The fixture checks the key rubric concepts and the existing self-assessment contract; it does not grade spoken performance.

## Branching case and all path expectations

Scenario: `communication-case-child-needs`, embedded in step `com-individual-case`.

Alex is a fictional eight-year-old with arm pain after a fall and an autism diagnosis reported by the father. The case supplies this background; learners are not asked to infer a diagnosis from behavior. A colleague is already handling the first clinical assessment. The interaction explores what is clarified or remains unclarified by the learner's communication approach.

All choices give immediate explanatory feedback and require explicit continue. Selection can be changed before continuing; undo reopens the prior decision; reset returns to the start. No choice assigns a competence score, drug effect, physiological improvement or deterioration. The later report of newly slow responses is an authored observation, not an effect of an earlier choice.

| First choice | Second choice | Final choice | Expected result |
|---|---|---|---|
| `one-voice` | `ask-alex` | `reassess` | `preferred-contact` → `child-voice` → `clinical-reassessment` |
| `one-voice` | `ask-alex` | `quiet-means-well` | `preferred-contact` → `child-voice` → `reopen-assessment` |
| `one-voice` | `parent-only` | `reassess` | `preferred-contact` → `adult-report` → `clinical-reassessment` |
| `one-voice` | `parent-only` | `quiet-means-well` | `preferred-contact` → `adult-report` → `reopen-assessment` |
| `more-words` | `ask-alex` | `reassess` | `contact-unresolved` → `child-voice` → `clinical-reassessment` |
| `more-words` | `ask-alex` | `quiet-means-well` | `contact-unresolved` → `child-voice` → `reopen-assessment` |
| `more-words` | `parent-only` | `reassess` | `contact-unresolved` → `adult-report` → `clinical-reassessment` |
| `more-words` | `parent-only` | `quiet-means-well` | `contact-unresolved` → `adult-report` → `reopen-assessment` |

The first final node records the choice to reassess; it does not assert that a full assessment has occurred or that a cause is known. The second explicitly identifies the unsupported conclusion and the need to reopen assessment. Both preserve uncertainty and allow revision. The test enumerates every reachable route and compares it with these eight independently stated paths.

## Validation and review still required

Development checks passed:

- `node --import tsx scripts/testTheoryDevelopmentContent.ts`: exact new-topic, step, question, diagram and source counts; local source/revision links; all 12 scored answer fixtures; 3 oral rubrics; all 8 scenario paths; change, explicit continue, undo and reset.
- Scoped ESLint for `communicationContent.ts`, `developmentContent.ts`, `developmentScenariosContent.ts` and `testTheoryDevelopmentContent.ts`: no errors or warnings.

Repository-wide validation, rendering at phone/desktop sizes and protected-deployment checks belong to the integrating batch and are reported separately. This ledger does not claim they have already run.

Independent review should include an educator with developmental-psychology knowledge and a clinician experienced in children and communication support. Review should check natural Danish, conceptual depth, realism of the choices, suitability for an ambulance student's scope and respectful representation of neurodevelopmental differences. Practical conversation, recognition of clinical deterioration, legal decisions and individual AAC support still require teaching and supervised practice. The added child case broadens the previous adult-only branching examples; it does not complete scenarios for every patient group or every LUP objective.
