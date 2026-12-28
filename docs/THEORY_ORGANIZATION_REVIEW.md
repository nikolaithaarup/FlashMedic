# FlashMedic theory organization review — 28 December 2026

Audit baseline: main `873c97eb64a87505511dea547de7827435b14216`. This is a staged organization review, not a curriculum rewrite or release authorization.

## Verified baseline

- Live guest PWA: Faglig teori exposes 27 fag and 201 emner. Existing search is the top-right magnifier on the Faglig teori landing page, not a visible field inside a subject. The `Fagområde` selector offers Kroppen og dens funktion, Undersøgelse og behandling, Sygdomme og patientgrupper, Det præhospitale arbejde. Individual subjects can filter by level where mixed. RAAS returns ADH og renin-angiotensin-aldosteron first. Solu-Medrol finds its lesson; Solumedrol returned zero. The compact-spelling regression is the first narrow correction in this review.
- [Generated coverage](THEORY_COURSE_COVERAGE.md): 27 subjects, 201 topics, 1,099 steps, 976 distinct questions, 599 source URLs. All 201 topics have licensed imagery; 304 diagrams and 34 interactive mechanism explorers are listed. This is coverage per topic, not a guarantee of an image on every step, excellent marker placement, or clinical approval.
- 30 pharmacology topics are already on the live PWA, and 14 have the narration badge. [Pharmacology art](THEORY_PHARMACOLOGY_ART.md) lists 80 image entries across teaching, tests and optional visual exercises. Related material spans drug action, monitoring, interactions and adverse effects; not an approved protocol or dosing reference.
- [Narration manifest](THEORY_NARRATION_MANUSCRIPTS.md) and source `src/features/theory/narration/batchPreview.ts`: 185/201 guided topics registered, leaving 16, all within pharmacology. This agrees with the live pharmacology list badges. Seven VGAS/CRP and thirteen medication-calculation lessons are also in the manuscript queue (36 total). Badges and manifest are not a full audio-file or timing audit; verify deployed media and exact manifests before producing further recordings. Do not spend credits or regenerate existing audio without authorization.

### The 16 pharmacology topics without narration badges

| Proposed group | Topics |
| --- | --- |
| General pharmacology and receptors | Alfa- og betareceptorer; Fem virkninger på hjertet |
| Heart, circulation and blood | Betablokkere i hjerte og luftveje; ACE-hæmmere og angiotensin II-receptorblokkere; Calciumkanalblokkere i kar og hjerte; Trombocythæmmere, DOAK og blødning; Nitrater ved brystsmerter |
| Pain, CNS and nausea | Fentanyl og naloxon; Ketorolac, andre NSAID og paracetamol; Midazolam og diazepam ved kramper; Ondansetron mod kvalme |
| Airway and resuscitation | Adrenalin ved anafylaksi og hjertestop; SABA, LABA og ipratropium; Solu-Medrol (methylprednisolon) |
| Metabolic support | Glukose og glukagon i ambulancen; Thiamin og Wernickes encefalopati |

## Proposed next pass

1. Preserve all stable subject/topic/step IDs, progress namespaces, deep links, existing narration and question IDs. Add a visible compact search action on the landing page and search access inside a subject, with keyboard focus, clear and back behavior; search Danish generic names, recognized brand aliases and common acronyms using a reviewed alias map (no invented drug equivalences).
2. Keep the existing subject hierarchy, while offering a second compact way to browse by learning intent: Anatomi og fysiologi; Sygdomslære og patofysiologi; Farmakologi; Mikrobiologi og infektion; Undersøgelse og behandling; Det præhospitale arbejde. Classify lessons with reviewed tags, not by moving or cloning lesson records. A lesson may appear under more than one tag; count and track progress once. Keep current filters and direct specialist routes accessible.
3. Divide the 30 pharmacology lessons into compact groups such as Grundprincipper; Hjerte, kredsløb og blod; Smerter, nervesystem og kvalme; Luftveje, allergi og genoplivning; Væske, nyrer og stofskifte. Make individual medications findable by genuine Danish names and current recognized aliases. Consider filters for Med oplæsning and Uden oplæsning without hiding unrecorded material by default. Display one clear action per group and reuse current responsive pagination and UI primitives.
4. Review topical coverage against the current LUP and relevant authoritative sources and verified regional scope before adding medicines or dosage details. Prefer a short existing-content gap list and visual QA, not redundant theory. Check cue timing, contrast, accurate labels and clinical relevance on actual screens; no synthetic clinical audio or licensed asset replacement without provenance.
5. Keep outstanding parallel work separate: Patientcases review branch (3 commits ahead, 5 behind main at audit), Skillstations review branch (2 ahead, 31 behind), independent clinical review of all theory and auscultation, physical iPhone auscultation, and cross-device theory progress acceptance for signed-in accounts. Guided VGAS/drug calculation and receptor-cardiac-pharmacology branches are already ancestors of main at audit. Verify branch heads again before integrating. Existing expanded CI has a known offline illustration check to reproduce and correct separately; do not make tests green by weakening unrelated verification.

## Acceptance

- Unit: Danish characters, RAAS full-name/acronym, medicine aliases and hyphen/no-hyphen, title ranking, no-results, and canonical topic links. Current regressions in `scripts/testLearningSearch.ts`.
- UI: guest and signed-in where safe, narrow phone and desktop, global/subject search, category and level selection, responsive paging, back/reload/resume; ensure focus and captions remain accessible.
- Data: every current topic remains reachable, no duplicate counters or ID changes, no change to scoring/history.
- Media: existing recorded topics retain badge, playback, cue alignment and manual question advance; missing recordings remain readable and clearly marked. New audio is a separate authorized task.
- Report exact branch/commit, which tests actually ran, production status and outstanding clinical/physical device review. No automatic release from this review branch.
