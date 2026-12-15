# Second Elev-depth pass: review record

Development and source checking: 15 December 2026. Base release: main `78a4446236f160ca5a6fd84c25688600cf661a3a`. The public theory hold is unchanged. This record describes AI-assisted development checks, not independent professional approval.

## Scope

The pass adds 15 Elev topics: three in neurology, two in acute cardiac illness, three in pharmacology, two in poisoning, two in paediatrics, two in pregnancy/birth and one integrated patient-assessment topic. The additions deepen mechanisms and clinical interpretation while retaining the existing 27-subject structure and all original IDs. New topics link to relevant existing foundations instead of replacing their content or increasing the level of introductory material.

The integrated assessment topic includes three branching fictional cases and a pressure–flow model. Case values are authored observations. Selecting an option reveals its rationale; an explicit continue action chooses the next branch. Undo, change and reset are supported. Finishing the case permits step completion but supplies no automatically graded clinical score. The 10 existing assessment formats and storage schema are retained. The local-only progress limitation remains.

## Separate readings and concrete corrections

| Work | Separate check | Finding and disposition |
| --- | --- | --- |
| Pharmacology/poisoning author | Maternal/child contributor | Rechecked primary DailyMed, ASAM, Danish Lægehåndbogen and RCH material against all 20 scored fixtures and five oral tasks. No material claim/key issue found. The review specifically checked multiple amiodarone mechanisms, ketamine reflexes versus airway safety, withdrawal despite detectable alcohol, and oral findings versus oesophageal injury. |
| Maternal/child author | Neuro/cardiac contributor | A matching item originally described reduced stroke volume as pump dysfunction. Low preload can also reduce stroke volume. The row now explicitly describes weakened myocardial contraction; the stable ID and answer mapping are retained. |
| Neuro/cardiac author | Root integration review | Checked posterior-stroke limitations against Canadian Stroke Best Practices, the 2025 ILAE terminology, DCS PE guidance and aortic/syncope mechanism distinctions. Generalised-seizure wording was refined to rapid engagement of bilaterally distributed networks. Negative screening findings, a normal subsequent ECG and absence of leg symptoms are not exclusion rules. |
| Integrated cases/model author | Pharmacology contributor | Rechecked RCUK ABCDE, Danish shock/hypoglycaemia descriptions and the relative pressure–flow equation. No material key conflict found. Normal SpO₂ under oxygen does not establish adequate ventilation; preserved pressure does not establish organ perfusion; a behavioural label does not establish cause. |

Two unchanged, locally bundled clinical photographs add observable skin findings to the existing burn-depth and innate-inflammation steps. Their stable step IDs, teaching bodies and answer keys are retained; only visual metadata changes, with one additional clinical source on skin findings. Original-byte hashes, rights, alt text and caption limitations are documented in [the clinical-photo register](THEORY_CLINICAL_PHOTOS.md). Neither photograph is an image-only diagnostic test.

## Verification boundaries

New fixtures state expected answers and plausible misconceptions explicitly; they do not derive expected answers from the content's own answer field. The first-batch fixtures retain their exact original topic sets and remain active. New topics have separate fixtures in the same validation gate, alongside catalogue-wide source, ID, graph, grading and progress validators. This avoids treating a deliberately expanded course count as a failure while still checking every new topic.

The scenario graph check rejects missing destinations, unreachable nodes and cycles. All 12 authored paths reach a summary. Browser checks cover selection changes, explicit advance, feedback, undo/reset, refresh and saved step completion. The pressure–flow plot uses a fixed scale and independently checked analytic examples.

The added 375 × 812 phone check exposed excess figure height and outer padding. Narrow/short portrait layouts now reserve space for captions and controls with a 155 px figure limit and smaller outer spacing; enlargement retains the full original. Teaching text and touch-target sizes are unchanged. Concise ketamine and alcohol prompts, plus a focused pressure–flow task, remove redundant wording without changing answer mappings.

Runtime and layout results are recorded in the PR and CI for the exact merged commit. Rendered checks include normal phone/desktop fit, narrower and shorter screens with accessible overflow, keyboard/touch, 200% text, WebKit/Chromium, offline images and the existing public-app/progress regressions. Real-device Safari/Chrome and learner evaluation remain distinct from browser-engine automation.

## Remaining review and curriculum work

Every current legacy lesson has a guided mapping, but this is not sign-off against every U/NORD LUP objective. Further educator-led depth review is still needed, particularly developmental psychology, descriptive statistics, integrating cases across subjects and practical competencies. The new medicine topics do not constitute a complete ambulance formulary. Drug doses, local treatment permissions, regional destination/triage/radio procedures and practical skills remain governed and assessed separately.

Independent ambulance-educator, clinical, pharmacological and legal review is outstanding. Source dates indicate when specific claims were checked during development, not the publication date of the source and not an independent review date. Public release still requires explicit approval after the release hold's review requirements are met. No Firebase migration, production-rule change, new backend or cross-device progress synchronisation is included.
