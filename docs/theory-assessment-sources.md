# Guided Patientvurdering: sources and review

Checked 14 December 2026. Content: `src/features/theory/learning/assessmentContent.ts`.

This adds four original Danish guided topics, 20 short steps and 20 questions (four formative checks, 12 deterministic final tasks and four oral tasks). It preserves the four retained lesson links and their levels. Every step and question declares its own source IDs. All topics remain `independent-review-required`.

## Coverage and answer-key boundaries

| Guided topic | Retained lesson | Level | Teaching and decisions | Complementary existing images |
| --- | --- | --- | --- | --- |
| `assessment-abcde` | `clinical-abcde` | Elev | First impression, A/B distinction, C/D/E, immediate response to a critical finding, reassessment, team communication | `resp-airways`, `neuro-brain` |
| `assessment-history` | `clinical-history` | Elev | Open questions, current course, baseline, source of information, onset uncertainty, observation versus reported symptom | `gi-digestive`, `neuro-brain` |
| `assessment-monitoring` | `clinical-monitoring` | Elev | Measurement meaning, signal quality, oxygenation versus ventilation, trends with conditions and timing | `resp-lungs`, `skin-servier`, `resp-alveoli` |
| `assessment-oxygen-delivery` | `clinical-oxygen-delivery` | Paramediciner | Hb concentration, saturation, cardiac output, combined relative changes and model limits | `resp-alveolar-wall`, `heart-internal` |

## Primary sources

| Source ID | Verified source | Use and limits |
| --- | --- | --- |
| `assessment-rcuk-abcde` | [Resuscitation Council UK, The ABCDE Approach](https://www.resus.org.uk/library/abcde-approach), page updated July 2024 | Systematic assessment, critical findings, reassessment, concurrent team tasks, examination, interpretation of oxygen saturation and the possibility of hypercapnia despite a normal reading during oxygen supplementation. Clinical review must compare wording with current local practice. No drug doses, fluid amounts or target ranges from the page were transferred. |
| `assessment-who-bec` | [WHO/ICRC, Basic Emergency Care](https://www.who.int/publications/i/item/9789241513081) | Corroborates the systematic first-contact framework, ABCDE/SAMPLE and structured handover. The publication page and current course outline were checked; the full textbook download could not be retrieved in this pass. It is not the sole evidence for any answer key. |
| `assessment-os-history` | [OpenStax Medical-Surgical Nursing 6.3, Health History](https://openstax.org/books/medical-surgical-nursing/pages/6-3-health-history) | Open and focused questioning, current illness, function and relevant background. The timestamp exercise is an original logical application: a time of discovery does not establish an unobserved onset. It introduces no stroke treatment window or transport rule. |
| `assessment-os-signs` | [OpenStax Microbiology 15.1, Characteristics of Infectious Disease](https://openstax.org/books/microbiology/pages/15-1-characteristics-of-infectious-disease) | Difference between observed signs and reported symptoms; original classification scenarios use nausea and observed vomiting. |
| `assessment-fda-oximetry` | [FDA, Pulse Oximeter Basics](https://www.fda.gov/consumers/consumer-updates/pulse-oximeter-basics), corroborated by the [FDA overview](https://www.fda.gov/medical-devices/products-and-medical-procedures/pulse-oximeters) | SpO₂ as an estimate; limitations involving motion, poor circulation, skin temperature and pigmentation; symptoms remain relevant. The educational example of an unstable signal does not select a device or supply an operating procedure. |
| `assessment-os-oxygen` | [OpenStax Anatomy and Physiology 22.5, Transport of Gases](https://openstax.org/books/anatomy-and-physiology-2e/pages/22-5-transport-of-gases) | Hb-bound and dissolved oxygen, binding capacity, saturation, and the physiological basis for the relative model. |
| `assessment-os-cardiac` | [OpenStax Anatomy and Physiology 19.4, Cardiac Physiology](https://openstax.org/books/anatomy-and-physiology-2e/pages/19-4-cardiac-physiology) | Cardiac output as volume per minute; together with oxygen content, supports the model's multiplicative relationship. |

The prose, cases, feedback and question wording are original. External figures were not copied into these files. Existing local images retain the attribution and licensing recorded in `THEORY_ILLUSTRATIONS.md` and `THEORY_FOUNDATION_ILLUSTRATIONS.md`.

## Review decisions

1. **ABCDE is ongoing.** The learning loop is intervention, reassessment and adjustment. Recognised cardiac arrest explicitly prompts the applicable resuscitation algorithm. Nothing suggests finishing a survey before responding to an immediate threat.
2. **History preserves uncertainty.** The overnight example distinguishes a last known usual state from discovery of a symptom. The accepted answer keeps both times; neither invented exact onset is accepted. It is an evidence exercise, not a neurological triage protocol.
3. **Patient and signal are assessed together.** The poor-signal case rejects attributing all deterioration to artifact. The supplemental-oxygen case rejects using SpO₂ to infer normal CO₂ or adequate ventilation. The supplied 98% is a scenario observation, not a treatment target.
4. **The oxygen model is deliberately limited.** Existing `relativeOxygenDelivery` and the existing model controls are reused. SaO₂ stays at 98%; Hb and cardiac output are percentages of a common reference. Hb 50% and flow 50% produce 25%; Hb 80% and flow 75% produce 60%. Dissolved oxygen, dyshemoglobins, regional distribution and organ oxygen demand are omitted. No treatment decision is derived from these percentages.
5. **Images provide anatomical context.** The brain, digestive tract and airway images are normal teaching anatomy, not clinical findings or diagnostic tests. Captions describe the useful relationship. This batch adds no new image-selection anatomy question and cannot expose an answer through a labelled image.

## Verification

Run `node --import tsx scripts/testTheoryAssessmentInfectionContent.ts` from the repository root. The fixture imports the two new subjects directly, so it works before shared catalogue registration. All deterministic questions have independently written accepted and misconception responses; the checks also cover retained lesson IDs and levels, source linkage, local revision targets, complementary image IDs, question variety, incomplete-answer gating and explicit oral self-assessment.

No question-bank answers, patient-case grading, progress namespaces, authentication or release flags are modified. The existing public theory release hold remains. Clinical independent review is still required; an automated fixture pass establishes consistency with these reviewed source interpretations, not practitioner competence.
