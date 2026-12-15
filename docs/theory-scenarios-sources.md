# Integrated assessment cases: sources and review

Checked 15 December 2026. These are original fictional teaching cases, not real patient records, treatment algorithms or validated patient-response simulations. Each branch reveals an authored observation and explanation. Values are deliberately chosen examples, not thresholds, dosing targets or predictions. Choices produce no clinical score. Reaching the summary permits the learning step to be completed; the separate topic assessment uses the existing grading rules.

## Claim record

| Source | Use | Boundary |
| --- | --- | --- |
| [Resuscitation Council UK, ABCDE](https://www.resus.org.uk/library/abcde-approach), updated July 2024 | Systematic assessment, repeating observations, respiratory assessment despite a reassuring monitor number, communicating findings and uncertainty | General assessment principles only; no UK drug doses, oxygen targets or procedures imported as Danish authority. |
| [OpenStax A&P 2e 22.5](https://openstax.org/books/anatomy-and-physiology-2e/pages/22-5-transport-of-gases) | Oxygen binding and the distinct transport of oxygen and carbon dioxide | Supports the explanation of what saturation does and does not describe. |
| [WHO, Opioid overdose](https://www.who.int/news-room/fact-sheets/detail/opioid-overdose) | Possible opioid exposure and respiratory depression | The fictional history suggests a cause but does not prove it. No antidote dose or treatment permission. |
| [OpenStax A&P 2e 20.2](https://openstax.org/books/anatomy-and-physiology-2e/pages/20-2-blood-flow-blood-pressure-and-resistance) and [20.4](https://openstax.org/books/anatomy-and-physiology-2e/pages/20-4-homeostatic-regulation-of-the-vascular-system) | Pressure versus flow, sympathetic compensation and vascular resistance | Preserved pressure does not establish adequate organ perfusion. No blood-loss-volume estimate is inferred from pulse/pressure. |
| [Lægehåndbogen, Shock](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/akut-og-foerstehjaelp/tilstande-og-sygdomme/hjerte-kar/shock/), updated 28 October 2024 | Interpreting skin, pulse, respiration and changed contact as a clinical pattern | The cases use diagnostic descriptions only; the page's treatment suggestions are not imported. Hidden bleeding is a concern, not a confirmed location/diagnosis. |
| [Lægehåndbogen, Hypoglykæmi ved diabetes mellitus](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/endokrinologi/tilstande-og-sygdomme/diabetes-mellitus/hypoglykaemi-ved-diabetes-mellitus/), updated 15 August 2026 | New behaviour, sweating, insulin/meal history and low glucose | The example 2.3 mmol/l is an authored finding. No treatment dose, discharge decision, capacity judgement or forced intervention is taught. |

## Visuals and interaction

The monitor-style observation panels are original React Native text/layout. Labels, values and units remain selectable/scalable and are available without colour, audio, animation, remote images or a network. They are static case observations, not live waveforms. They do not imitate a named device's validated clinical interface.

The original pressure–flow model uses ΔP = Q × R, with each variable expressed relative to its own baseline. At 50% flow and 200% resistance, the calculated pressure difference is 100% of baseline. Independent numeric fixtures cover this equivalence, the full slider range, invalid inputs and the fixed 0–250% plot scale. The displayed quantity is a pressure difference, not systolic/diastolic blood pressure or measured organ perfusion. The model omits changing venous pressure, pulsatile flow, autoregulation and distribution between organs. Its purpose is to explain why an apparently preserved pressure cannot establish adequate flow.

The three cases have two decisions and two genuine initial branches each. A choice reveals feedback; an explicit continue action moves to the next observation. Learners can change a selection before continuing, undo the previous decision, or restart. All 12 possible paths terminate in a learning summary. Completion is not an assertion that all choices were correct or that competence has been demonstrated. A refresh restarts the transient case; the existing saved learning-step completion and historical assessments remain intact.

## Review still required

Source verification, authored answer expectations and automated graph/UI checks are AI-assisted development checks. Independent ambulance-educator and clinical review has not occurred. Review the plausibility of the fictional observations, wording of alternatives, clinical priority and phone comprehension before a public release. The public theory hold remains active; local account-scoped progress is unchanged and does not synchronise across devices.
