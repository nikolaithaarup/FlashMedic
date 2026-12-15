# Læring, evidens og kvalitet — source and review record

Checked 14 December 2026. Original Danish development material; **independent methodological, clinical and legal review is still required**. The protected-preview boundary remains in force.

## Coverage

Six guided topics cover focused questions and PICO, qualitative/quantitative methods, source criticism, confounding and trial limitations, uncertainty and applicability, absolute/relative risk, test interpretation, patient safety and improvement. Five topics start at Elev; diagnostic probability retains a Paramediciner extension. The old `learning-and-sources`, `evidence-and-numbers` and `quality-and-learning` lessons and progress remain unchanged. Linking a foundational Elev topic does not relabel the older advanced lesson.

## Source-to-claim map

| Source | Claims checked / boundary |
| --- | --- |
| [Oxford CEBM: EBM practice](https://www.cebm.ox.ac.uk/resources/medical-student-resources) | Ask, find, appraise and apply; patient values and clinical context contribute to a decision. |
| [Oxford CEBM: levels and limitations](https://www.cebm.ox.ac.uk/resources/levels-of-evidence/levels-of-evidence-introductory-document) | Evidence rank alone is not a treatment recommendation; applicability, benefit/harm and patient priorities matter. |
| [Cochrane chapter 3](https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-03) | PICO and meaningful outcomes. Teaching examples are constructed, not copied study results. |
| [NICE guideline methods: reviewing evidence](https://www.nice.org.uk/process/pmg20/chapter/reviewing-evidence/) | Quantitative evidence and qualitative accounts answer different aspects of a question. Search-index text was available; direct opening was blocked during verification. |
| [Cochrane chapter 8](https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-08) and [chapter 25](https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-25) | Randomisation does not remove all bias; confounding and concurrent changes limit causal claims. |
| [Cochrane chapter 6](https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-06) and [chapter 15](https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-15) | Absolute versus relative effect; precision versus clinical importance; NNT needs population, comparison, outcome and follow-up. Chapter 15 displayed a November 2026 update. |
| [AHRQ: test performance metrics](https://www.ncbi.nlm.nih.gov/sites/books/NBK98249/?report=printable) | Sensitivity, specificity and predictive-value denominators. Search-indexed printable appendix was accessible; the standard Bookshelf route returned a browser challenge. No claim that every reference-standard test is perfect. |
| [SundK: UTH facts](https://www.sundk.dk/media/rjhaaynr/gik-det-galt-a4-faktaark-sundk.pdf) and [the reporting process](https://www.sundk.dk/uth/bag-om-uth/uthens-vej/) | Current national entry, distinct purposes of care/documentation/reporting, learning from hazards and contributing working conditions. Not an exhaustive statement of legal reporting duties or deadlines. |
| [IHI: Model for Improvement](https://www.ihi.org/library/model-for-improvement) | Aim, measurement, change and PDSA learning. Examples concern simulation, not unapproved patient interventions. |

## Visuals and calculations

The sequence/comparison figures are original accessible interface diagrams, not third-party medical imagery. They contain selectable text and scale with the interface. Their source claims belong to the enclosing step. The two interactive models are original graphs/tables with explicit limitations:

- **Absolute risk:** an unwanted event within one year; fixed illustrative risk ratio 0.5, baseline risk adjustable 1–40%; absolute difference in percentage points, relative reduction 50%, NNT rounded up after `1 / absolute risk reduction as a proportion`. No drug or intervention is being evaluated.
- **Diagnostic test:** exactly 1,000 people, sensitivity and specificity fixed at 90%; prevalence adjustable 1–50%. Every contingency-table cell is an integer; displayed predictive values are rounded, calculations are not. Fixed performance and a correct reference are assumptions. This is not a clinical score or a diagnostic device.

All controls use the existing touch/keyboard scale; there is no persistence change, cloud computation or individual-risk prediction. Tables retain row/column labels and explicit counts, so colour is never required to interpret them.

## Validation and remaining review

`scripts/testTheoryResearchContent.ts` states a positive and negative expected answer for all 24 deterministic questions independently of their implementation keys. It checks known cohorts, totals, boundaries, risk differences and NNT rounding. Oral assessment stays explicitly self-assessed.

Before public release, an educator/methodologist should assess examples, wording, levels, source alignment and the accessibility of both models. The UTH material also requires a Danish legal/patient-safety check. Automated tests and AI-assisted review provide no independent professional approval. Basic statistics coverage does not claim to be a complete statistics syllabus; advanced inference, regression and real project analysis remain outside these introductory topics.

## Fremlæggelse med hjælpemidler · 15. december 2026

`research-presentation` støtter U/NORDs Teori og metode 1, mål 2 (s. 32), og Teori og metode 5, mål 1–2 (s. 50). Eleven tilpasser en kort fremlæggelse til nye elever og øvelsesledere, afprøver en figur og foreslår en opfølgning. Egen projektfremlæggelse og brug af egne hjælpemidler skal stadig vurderes på skolen.

- [Aarhus Universitet, Studypedia · Forbered oplægget](https://studypedia.au.dk/mundtlig/forbered-oplaegget), læst 15. december 2026. Afsnit om disposition, tilhørernes forudsætninger, stikord og øvelse med feedback. Rækkefølgen spørgsmål, fund og næste skridt gælder dette talekort. Andre oplæg kan disponeres anderledes.
- [W3C WAI · Making Events Accessible](https://www.w3.org/WAI/teach-advocate/accessible-presentations/), læst 15. december 2026. Afsnittene om læsbarhed på afstand, mængden af tekst på skærmen, uddelt materiale og mundtlig beskrivelse af figurer begrunder valg af hjælpemidler.
- Øvelsesdata er konstrueret til undervisning. I den eksisterende model ændres søjle 7 fra 10 til 24 minutter under øvelsen. Rækken 4, 5, 6, 7, 8, 9, 24 har summen 63 og gennemsnittet 9. Den forkerte svarmulighed med gennemsnittet er matematisk rigtig, men besvarer ikke spørgsmålet om forskellen. Tiderne siger intet om årsag, behandlingskvalitet eller et tidsmål i ambulancetjenesten.
- `scripts/testTheoryResearchContent.ts` afprøver de fire bedømte svar mod nærliggende fejl og kontrollerer figuren. Den mundtlige opgave er selvvurderet. Uafhængig didaktisk gennemgang udestår.
