# Indtalingsforberedelse, 29. december 2026

This pass reviews all 37 currently pending lessons and 238 clips against review base `7c01bc22dbb2aab5e4b40b653d24d761393aaea7`. It changes only offline recording text. The display catalogue, calculation values and answer keys, published recordings, measured timing, and existing learner data have not changed. No provider call or new audio was made.

- Use the reviewed queue text, not the catalogue title or the reading-edition document. Redundant spoken headings were removed; a meaningful transition or marked calculation goal remains.
- Clinical identifiers such as pH, QT, CRP, EKG and ABCDE remain recognizable. Less transparent abbreviations are expanded in context. Numbers, decimal precision, units and worked calculations are spoken as Danish words or phrases.
- Each known source clip is fingerprinted. Preserve the segment ID, question/scenario stop, visual regions and original part IDs. Omitted heading parts have no visual markers; their IDs are not reused. A later source change or new queue item requires review before another export.
- All separate questions retain their final prompt and have no region highlighting. The question and assessment answers remain in the player, not in the spoken prompt.
- The queue contains 57,387 Unicode characters, including the two newline separators. The existing per-lesson report shows the exact split. At a hypothetical 50% discount this is 28,693.5 credits, excluding per-clip rounding, retries or retakes. The merchant's actual balance and billing rules control spending.

## Clinical approval is separate

This is linguistic and source-consistency review, not independent clinical certification. Existing `PHARMACOLOGY_REVIEW.md` gates still apply. In particular, the local order of treatment for simultaneous suspected Wernicke's encephalopathy and severe hypoglycaemia remains for clinical review: clip `pharm-thiamin/pharm-thiamin-urgent` may be held to avoid a retake. Its current conservative source wording says not to delay treatment of severe hypoglycaemia while seeking urgent thiamin treatment, local instructions and medical support; no new treatment sequence was invented. The separate oral question asks what to communicate to the physician and reveals no answer. The crystalloid distribution statement is supported physiologically by the [DASAIM perioperative fluid guideline](https://dasaim.dk/guides/vejledning-til-perioperativ-vaeskebehandling/); it is not a prehospital dose recommendation. Drug calculation examples remain fictional; the modified Parkland calculation remains a model with a local-instruction caveat.

## Export and checks

Use a fresh output directory:

```sh
node --import tsx scripts/exportNarrationManuscripts.ts artifacts/queue-reviewed --queue
node --import tsx scripts/testManuscripts.ts
```

The generated `manifest.json` contains exact ordered clip text parts, region IDs, stop types, stable source part IDs, separate question clips, paths and exact Unicode counts. Join the parts' text with two newline characters exactly as in the plain text file; omit its trailing file newline when sending text to the provider. Timing is measured only from the actual recorded audio.

The existing manuscript validation passes alongside additional assertions for the reviewed queue's 238 unique segment IDs, invariant visual/question metadata, no dropped marked parts and verbalized formulas. The narration controller's 16 behavioral groups plus region timing, presentation, content and privacy checks and TypeScript no-emit check also pass. No physical iPhone or independent clinical acceptance is claimed.
