# FlashMedic theory library review · 28 December 2026

The candidate builds on `83d8001` on `review/theory-organization-20261228`. The [original proposal](https://github.com/nikolaithaarup/FlashMedic/blob/83d80010f7634d2acf0bfc1fca05c3eeec72fd34/docs/THEORY_ORGANIZATION_REVIEW.md) describes the earlier live interface. This branch is for protected review. Production, Firebase rules, the native apps, Patientcases and Skillstations have separate release decisions.

## Start here

1. Open **Faglig teori** and switch between **Fag** and **Kategorier**. Choose **Farmakologi**, **Væske, nyrer og stofskifte**, then **Behandler**. Open **Væskebehandling med krystalloider** and go back. The selected list, page and filters should still be there. Clear the filters with the cross or return to **Fag**.
2. Open a subject and search for **RAAS**. Switch from **I dette fag** to **Alle fag** without typing again. Open a result and use Back. Try **Solumedrol**, **trombocythaemmere**, **Ventoline** and **glukagon**. See [search rules and sources](THEORY_SEARCH.md).
3. Open an unrecorded lesson, save a bookmark and complete a question. Web builds with configured lesson media also have a **Med lyd / Uden lyd** filter. Both are included by default. The ordinary protected Git export keeps the separate heart pilot and omits the released media base. Audio badges and the availability filter depend on that base or on locally supplied protected recordings. Do not copy the recordings into Git.

## Counts and provenance

| Guided catalogue | Original | Review |
| --- | ---: | ---: |
| Subjects | 27 | 27 |
| Topics with teaching steps and an assessment | 201 | 202 |
| Elev / Behandler / Paramediciner | 174 / 24 / 3 | 174 / 25 / 3 |
| Steps, including formative checks | 1,099 | 1,104 |
| Distinct question IDs | 976 | 981 |
| Diagrams, including comparisons | 304 | 305 |
| Steps with interactive mechanism diagrams | 34 | 35 |
| Unique image files referenced by teaching, mechanisms, questions and visual exercises | 267 | 268 |
| Illustrated steps | 847 | 851 |
| Assessment questions with figures | 404 / 792 | 408 / 796 |
| Topics with at least one licensed image | 201 | 202 |
| Distinct source URLs | 599 | 609 |
| Registered theory tracks with fully decodable files | 185 | 185 |

[One row per topic](theory-inventory.csv) contains IDs, route, status, level, objective, tags, LUP references, assets, question IDs and formats, source scopes and URLs, registration, measured media duration, timed steps and follow-up. Every guided entry has a route, teaching material and an assessment. There are no empty draft rows. The [legacy archive](CURRICULUM_COVERAGE.md), optional picture exercises, branching decisions and specialist courses have their own counts. They do not inflate the guided question total.

A comparison with the branch parent verified subject and topic order for every earlier entry, its level, the 1,099 existing step IDs, 976 question IDs and grading keys, and all 1,005 existing topic-to-source URL associations. The added lesson uses the previously available `equipment-bag` image. No new image file was required. The [visual register](theory-visual-audit.md) and [pharmacology art](THEORY_PHARMACOLOGY_ART.md) track attribution. Presence, correct decoding and in-frame geometry do not certify every anatomical landmark.

## Curriculum decisions

[The U/NORD comparison](LUP_OBJECTIVES.md) maps all 202 topics to named goals. The 168 main-course objectives break down into 27 with a foundation, 89 partial, 39 requiring practical performance and 13 external requirements. There are no completely unmapped main-course theory rows under these definitions. GF2 separately has 44 gaps among 171 rows. Overlapping pathways and merit versions must not be added together. The academy and employer assess practical performance, delegation and local competence.

- The new Behandler lesson adds partial practice for F2.2, F4.1 and F4.2. It connects a pump calculation to fluid distribution, blood loss and reassessment. Keep supervised preparation, IV access and administration outside the app. B3.2 and B3.3 already have introductory coverage of cooperation with police. Tactical training and local procedures are still outstanding.
- The [pharmacology review](PHARMACOLOGY_REVIEW.md) covers all 31 subject lessons. There are 7 on fundamentals, 9 on circulation and blood, 6 on pain, CNS and nausea, 4 on airways, allergy and resuscitation, and 5 on fluids, kidneys and metabolism. Three earlier unrecorded topics clarify combination inhalers, antiplatelet therapy and fentanyl patches. No local dose, permission or formulary was added.
- The **Farmakologi** category also leads to three related lessons from toxicology and geriatric care. The 34 results include the 31 subject lessons once each. Other category sizes are 45 for anatomy and physiology, 70 for pathology, 8 for microbiology and infection, 66 for assessment and treatment, 39 for prehospital work and 11 for research methods. Count distinct topic IDs for totals and progress.
- Preserve purposeful overlap. Skin injury explains tissue damage, environmental burns address the incident and the calculation course handles arithmetic. Opioid toxicity teaches recognition, the pharmacology pair teaches mechanism and duration. Glucose regulation, recognition of hypoglycaemia and medication effects answer different questions. ABCDE and shock revisit perfusion from different starting points. Two near-identical prompts were differentiated and seven questions with unusually conspicuous correct options were revised. See the [question and maintenance review](MAINTENANCE_REVIEW.md).
- Remaining thin areas include age-dependent pharmacology, paediatric weight and formulation checks, oxygen as a medicine, normal gynaecological physiology outside pregnancy, and comparing normal ageing with disease across organs. Prioritise guided comparisons and applied questions over repeating definitions. Confirm actual regional scope before expanding specialist drug examples.

## Audio and maintenance

The [media audit](THEORY_NARRATION_MANUSCRIPTS.md) distinguishes the 184 ordinary theory tracks, the partial heart pilot and 12 separate EKG recordings. The pilot has timed captions. Ordinary tracks use timed points and visual cues. A failed timing request or duration mismatch now stops the track with a choice to retry or read. The [recording queue](THEORY_NARRATION_QUEUE.md) has 37 lesson scripts with 238 clips. The additional three optional heart paragraphs, existing audio and retakes are excluded. VGAS and drug calculation still need player integration when recordings exist.

For future edits, update the [topic membership lists](../src/features/theory/learning/classification.ts) and relevant goal rows. Run `npm run report:theory-inventory` and `npm run report:theory-learning`. Run `npm run validate:learning` to check the catalogue, image references, queue and source links against the checked-in reports. A new media release requires a separate decode and timeline audit. [Manuscript export instructions](THEORY_NARRATION_MANUSCRIPTS.md) include the offline media checks.

## Release priorities

1. **Ready for owner review** — catalogue and search, retry handling, question clarity, offline controls, illustration checks and patient-series spacing. Check the browser run notes with the candidate SHA before any merge.
2. **Needs a decision** — independent review of the revised pharmacology, answer explanations and figures, especially fluid selection, contraindications and the thiamin/glucose wording. Authorise a voice, model and batch separately. Decide whether to extend the original heart recording. Verify installed iPhone playback and updates, accessibility and two-device synchronisation with test accounts.
3. **Separate work** — verbatim captions, specialist audio integration, remaining LUP depth, Flashcard source review and the independent Patientcases and Skillstations branches. No merging, billing changes or clinical sign-off are implied by this review.

## Guided audio and practice review · 29 December 2026

During continuous playback the guided web player holds a finished page for two seconds of wall time, including at 2× speed. It restarts at the original cue time. The cardiac walkthrough groups cues by their visible stage. Its diagram can highlight a structure later without another pause. Ordinary lessons and ECG use the step ID. Seeking and manual navigation supersede the timer. Pausing freezes the remaining wait. The separate heart pilot and manual question flow keep their own timing.

The [guided playback regression](../scripts/testLessonPacingBrowser.mjs) exercises the actual guest routes, both browser engines and the shared media element. It serves synthetic tones through local request interception, including a test manifest with the reviewed radio question metadata to check the prompt stop. It blocks other origins. Use an isolated local checkout without private media, with the same Playwright installation as the PWA workflow. Build a disposable export and serve it on loopback.

```sh
VERCEL_ENV=preview FLASHMEDIC_REQUIRE_VERCEL_TARGET=preview \
EXPO_PUBLIC_THEORY_PREVIEW=true EXPO_PUBLIC_THEORY_RELEASE=false \
EXPO_PUBLIC_NARRATION_BATCH=true EXPO_PUBLIC_NARRATION_EKG=true \
npm run build:web
python3 -m http.server 4211 --bind 127.0.0.1 --directory dist
```

In a second terminal, run `node scripts/testLessonPacingBrowser.mjs http://127.0.0.1:4211`. The PWA matrix also tests guided progress, topic choice, keyboard submission, help and feedback in Lægemiddelregning. A physical phone with access to reviewed media is still needed to check audible word boundaries and iOS interruptions.
