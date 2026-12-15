# Curriculum depth: abdominal disease, development, statistics and medicines

## Scope · 15 December 2026

This batch extends the newest main-branch guided courses. It is developed separately from the narrated-heart pilot and does not add or publish voice audio. Public theory remains disabled. Source checking and the AI-assisted cross-reading below are not independent professional approval.

The original 13 requested subject integrations and all 48 original legacy gaps were already implemented before this batch. The remaining named priorities were depth and case coverage. This batch adds **12 Elev topics, 72 learning steps and 60 questions** to four existing subjects. It preserves the previous 151 topics and their IDs, steps, answer keys and account-owned progress records.

| Subject | Added topics | Steps | Questions |
| --- | --- | ---: | ---: |
| Fordøjelse og abdomen | Appendicitis og bughinden; ileus; galdesten og galdevejskomplikationer; akut pankreatitis | 24 | 20 |
| Kommunikation og psykologi | Barnets tryghed og samregulering; forståelse og deltagelse; individuelle kommunikations- og sansebehov | 16 | 15 |
| Læring, evidens og kvalitet | Gennemsnit og median; spredning; stikprøver og usikre estimater | 18 | 15 |
| Farmakologi | Luftvejsmedicin og allergi; diuretika, RAS-blokade og akut sygdom | 14 | 10 |

The catalogue now contains **27 subjects, 163 topics, 871 steps, 785 questions and 413 distinct source URLs**. The batch adds **46 compact diagrams**, one fixed-scale interactive distribution model, one individually licensed peritoneum original and two branching cases. Across the catalogue there are 259 mechanism/comparison diagrams, nine interactive model families and five authored branching cases. The ten existing scored/self-assessed question formats are reused.

## Source and educational review

Claims, source dates, thematic U/NORD LUP pages and scope limits are recorded separately:

- [Abdominal disease](theory-abdominal-depth-sources.md): normal structures before obstruction, inflammation, pain and organ effects. No diagnostic certainty from isolated observations; no procedure or treatment algorithm.
- [Developmental communication](theory-development-sources.md): co-regulation, concrete explanations, participation and individual communication needs. No rigid age stages, diagnosis from behaviour or imported foreign consent rule.
- [Descriptive statistics](theory-statistics-depth-sources.md): explicit fictional datasets, declared quartile convention, sample SD and limits of confidence intervals and p-values. No clinical target inferred from a teaching distribution.
- [Medicine groups](theory-medicine-breadth-sources.md): receptor/enzyme/transport targets before clinical implications. No dose, treatment authority or blanket instruction to stop medication.

Separate agents cross-read the authored statistics and developmental communication material. Another agent reopened primary/official pharmacology sources and checked all eight new scored medication keys and the older-patient case. The parent agent read all four new abdominal topics, their mechanisms and answer keys. These are additional error-detection passes by AI assistants, not external clinical sign-off.

Two concrete corrections resulted from the cross-reading:

1. The even-count median exercise uses `12, 4, 10, 5`: the median is 7.5, while the mean is 7.75 and the midrange is 8. The fixture explicitly rejects both incorrect methods. The previous draft allowed them to arrive at the same result.
2. The child-case reassessment summary preserves the need to hear Alex's own answers when the parent-only path was selected. Choosing to reassess is not represented as a completed successful assessment.

Rendered testing also found that the generic 520 px dialog could shrink a landscape original from 504 px to 474 px on desktop. `SetupDialog` now accepts an optional maximum width, used only by the image-enlargement view; normal setup and credit dialogs retain their existing width. The media test waits for image decoding and settled layout before asserting that enlargement actually enlarges. The new distribution model also reserves space around its Reset focus outline.

The full catalogue check found a font-dependent extra row in the pancreatic anatomy labels, producing 5 px of phone overflow. The introduction was shortened while retaining its mechanism and clarifying that acini are cell groups. Explicit fallback-font checks now leave 43 px of space with the three-row label layout; the fit assertion is unchanged.

Extended WebKit case checks also exposed an existing offline startup race: a failed anonymous network sign-in could mark the web profile ready before its IndexedDB read finished, redirecting a returning learner to the welcome screen even though the saved profile remained intact. The failure path now leaves web readiness to the local-profile bootstrap. Native failure handling and the existing 2500 ms recovery timeout are retained. The deterministic browser regression delays only the first profile transaction's completion callback, reproduces the failure on the old export, and checks guest and two synthetic cached-account profiles on open/reload, owner-specific progress and explicit first-use choice. These cached accounts are not represented as authenticated sessions.

## Cases and visuals

The child and older-patient cases each contain three decisions and eight complete authored routes. Choices reveal observations and explanatory feedback, with explicit continue, change, undo and reset. The cases do not calculate physiological responses, award treatment points or certify competence. They reuse the existing transient state and learning-step completion semantics.

The statistics model shows seven exercise times on an unchanged 0–40-minute axis. Moving one observation from 10 to 38 minutes changes the mean from 7 to 11 minutes; the median remains 7 in this dataset. Bars have values and labels, and the adjustable bar has an outline. The existing accessible range control supplies touch, mouse and keyboard interaction, with reset. Labels and scrollable reflow support enlarged text; no animation is required.

The peritoneum image is the unmodified OpenStax College **2013** original under its individually documented CC BY 3.0 licence. It is not imported under an assumed licence for the current book edition. The image is exploration-only because its English labels remain visible. Exact bytes, dimensions, hash, marker coordinates, attribution and anatomical limitations are registered and validated. It uses existing offline storage and enlargement.

## Verification contracts

- Four new independent content fixtures cover all 48 new deterministic questions with explicit accepted answers and plausible rejected answers. Twelve oral questions remain self-assessment.
- Original renal/digestive, communication and research fixtures retain their exact original topic sets and answer expectations. New topics have separate fixtures; the global validator checks the complete catalogue, source references, prerequisite graph and retained legacy links.
- Statistics arithmetic tests cover asymmetric, even-count, negative and identical datasets, sample SD, invalid inputs and all 29 permitted slider positions.
- Case fixtures traverse all new routes and test correction, explicit advance, undo and reset. The rendered browser walker also covers the original two-decision cases and the new three-decision cases.
- The additional depth browser suite measures every new lesson/formative interaction and topic-test state at standard phone and desktop sizes. The model and illustration checks include 320/375/390/430 px phones, tablet, desktop, short-height screens and enlarged text. Actual command outcomes and deployed revision belong in the PR/release report.
- The established TypeScript, lint, source/image integrity, curriculum report, progress/PWA and public-versus-theory browser gates remain required. The web startup-order correction also runs the synthetic-profile browser regression and isolated Firestore ownership fixtures; `app/index.tsx` now triggers the existing emulator workflow. No Firestore rule, authentication authority or progress schema was changed.

## Remaining work

All 105 retained lessons still have guided mappings. Zero missing legacy mappings does not prove complete coverage of every U/NORD LUP objective. A qualified educator must review objective-level depth, and independent clinical, pharmacological, anatomical, legal and educational reviews remain outstanding.

Wider learner evaluation, more patient-group scenarios as justified by that review, real iPhone/Android checks, regional instructions and supervised practical assessments remain separate work. Cross-device guided progress synchronisation and backup are still outstanding; progress remains local per account. The narrated pilot's approved final MP3 and measured cue alignment remain separate from this batch.
