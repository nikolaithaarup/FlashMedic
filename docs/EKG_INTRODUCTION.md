# Grundlæggende EKG — review course

The existing theory release gate controls `/#/ekg/intro`. When theory is disabled, the route resolves to EKG. The audio choice is independent of the protected heart pilot. Clinical and instructor review remain outstanding.

In a web build with hosted ECG narration configured, the learner chooses sound or silent reading before the first exercise. Audio requires a connection. A failed manifest still offers the silent path. Only an entry in the reviewed timeline enables playback. Both ECG courses reuse the lesson player, recorded audio, speed, seek, stable captions and two-second visible page transitions. Narration stops before practice. The learner explicitly opens the questions, and replay leaves the current exercise in place. The exercise exit prompt warns before unsaved answers are lost.

Use `node scripts/testEkgNarrationBrowser.mjs` and `WEBKIT=1 node scripts/testEkgNarrationBrowser.mjs` on a release build with hosted ECG enabled. These isolated tests intercept external requests and supply synthetic non-verbal audio. Test the actual published recording separately using the hosted narration checks.

Eleven guided steps, eight formative checks; no changes to historical EKG game, image drill, flashcard or theory scoring. The manual conduction walkthrough reuses the already licensed Servier figures and existing eight cue stages, in silent mode. P/QRS/T exploration reuses the explicitly uncalibrated educational signal. Measurement instead uses the publicly licensed calibrated illustration below. Optional pixel-anchored guides mark a large grid square, P, PR, QRS and two RR intervals, plus numbered R peaks for counting. They are illustrative markers, not diagnostic calipers. Next is locked until a correct answer; explanations permit retry. Lesson position and answers are session-local and reset on leaving/reload. The final rhythm-analysis checklist leads to the existing guided rhythm trainer.

## Clinical sources (checked 17 December 2026)

- [Lægehåndbogen – EKG, tjekliste](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/hjerte-kar/undersoegelser/ekg-tjekliste/): rhythm, regularity, sinus-P morphology, AV conduction, narrow/broad complexes; PR >200 ms for first-degree block.
- [Lægehåndbogen – EKG, hjerterytmer](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/hjerte-kar/undersoegelser/ekg-hjerterytmer/): origin in SA node, association of P/QRS with electrical activation and contraction; wide QRS does not exclude sinus origin.
- [Lægehåndbogen – EKG, optagelse](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/hjerte-kar/undersoegelser/ekg-optagelse/): placement and 12 leads.
- [Patienthåndbogen – EKG, hastighed](https://www.sundhed.dk/borger/patienthaandbogen/hjerte-og-blodkar/illustrationer/ekg/ekg-hastighed/): 25/50 mm/s, time conversion.
- [OpenStax – Cardiac muscle and electrical activity](https://openstax.org/books/anatomy-and-physiology-2e/pages/19-2-cardiac-muscle-and-electrical-activity): impulse path, electrical activation and repolarisation, standard teaching reference values and P/QRS/T.
- [Patienthåndbogen – Hjertets ledningssystem](https://www.sundhed.dk/borger/patienthaandbogen/hjerte-og-blodkar/illustrationer/animationer/hjertets-ledningssystem/): 60–100/min normal rhythm and the conduction path.
- 60–100/min is the standard teaching adult resting sinus range, not a resuscitation threshold; physiological variation and accompanying conduction disturbances do not change the origin. A sinus rhythm alone is not a normal 12-lead interpretation or proof of perfusion. This course does not prescribe treatments, regional competency or transport.

## Visual provenance

All four images are local derivatives of two originals. Cropping isolates useful educational parts and removes printed machine conclusion/metadata; no signal pixels redrawn. In-app credit and license links. Existing anatomical figure credits remain in their component.

| Local file | Original / author | License | Changes |
|---|---|---|---|
| `assets/ekg/intro/sinus-12-lead.jpg` | [Ekg normal bionerd.jpg](https://commons.wikimedia.org/wiki/File:Ekg_normal_bionerd.jpg), Bionerd | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) | Crop original 1200×873 at (58,268,1144,824), JPEG re-encode. |
| `assets/ekg/intro/sinus-lead-II.jpg` | Same | CC BY 3.0 | Crop original at (125,361,634,449), JPEG re-encode. |
| `assets/ekg/intro/sinus-six-seconds.png` | [Normal Sinus Rhythm (6 seconds).svg](https://commons.wikimedia.org/wiki/File:Normal_Sinus_Rhythm_(6_seconds).svg), Rocuronium Bromide | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) | Rasterised at 1600 px, cropped (1,1,1599,381) to omit answer labels. |
| `assets/ekg/intro/sinus-detail.png` | Same | CC0 | Rasterised at 1600 px, cropped (19,26,510,338) for close-up. |

Original hashes:
- Photographed ECG JPEG: `45f45f96d581af2a3533fcc3378759c07b8f80641a77f28bba9742a2a1064c18`
- Published illustration SVG: `096ad08c70439e98f04ef489227fe884184342967f812d22f268c73ddfad272a`

The published strip has eight R peaks inside outer timing ticks, 1 second intervals, labelled 80/min, PR 0.165s and QRS 0.100s in the original. The recorded ECG metadata gives 96/min, PR 126 ms, QRS 102 ms and 25 mm/s, 10 mm/mV. Only rhythm interpretation is assessed; automatic machine interpretation is not adopted as whole-ECG diagnosis. The displayed crop omits the date, machine analysis, other patient measurements and manufacturer header.

The broader `Hjerte og kredsløb` guided course already teaches anatomy, impulse conduction, electrical/mechanical distinction and haemodynamics; `Infektion og hygiejne` teaches microorganisms, immune defences, hygiene and sepsis. This entry isolates the basic rhythm-reading skill, complementing rather than replacing these courses.

Independent clinical and pedagogical review remains outstanding, including source-image interpretation and educational reference ranges. Device-specific Safari/Android checks remain required.

The separate [guided rhythm analysis](EKG_GUIDED_ANALYSIS.md) now uses 11
unidentified source-backed ECG examples, with seven formative observations per
case; it no longer asks learners to imagine a named rhythm.
