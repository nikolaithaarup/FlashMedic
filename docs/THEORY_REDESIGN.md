# Faglig teori: learning paths and release hold

Updated 14 December 2026. This is development material, not an approved public course. The original 105 lessons, 26-subject catalogue, models, source notes, QBank links and owner-scoped read flags are retained.

## Release boundary

`src/features/theory/availability.ts` defaults `EXPO_PUBLIC_THEORY_PREVIEW` to disabled. Public menus, direct theory URLs and old theory-focused QBank URLs respect the restriction. Existing EKG, VGAS and medicine-calculation learning stays available.

Local and isolated preview builds can explicitly use `EXPO_PUBLIC_THEORY_PREVIEW=true`. `scripts/assertVercelTarget.mjs` rejects a production Vercel build with that flag enabled. Do not remove the hold, enable the production flag or attach an enabled preview to a public custom domain without the owner's explicit approval. A technically green build is not permission to release the curriculum.

`build:web` clears Metro's transform cache before export. Sequential local exports exposed a stale inlined preview flag when changing the environment without clearing that cache. The public and preview variants must be checked as rendered builds; checking only the environment variable is insufficient. Use the complete build command when switching modes.

## Architecture

The new hierarchy is **fagområde → fag → emne → læringstrin → emnetest**. The first subjects are Hud og væv and Hjerte og kredsløb. The implemented inventory and remaining subjects are generated in [THEORY_COURSE_COVERAGE.md](THEORY_COURSE_COVERAGE.md); the original LUP mapping remains in [CURRICULUM_COVERAGE.md](CURRICULUM_COVERAGE.md).

`TheoryScreen` selects the new learning library/player or the retained `LegacyTheoryScreen`. Old `?lesson=` and `?course=` URLs still resolve to their original content in an enabled preview. The full legacy catalogue remains available from “Alle øvrige lektioner”. Original lessons are not silently converted into passed new topics.

New routes use `?subject=skin&topic=skin-layers&step=skin-layers-dermis` and `&test=1`. Moving between learning steps replaces the current topic URL; Browser Back therefore leaves the topic rather than traversing dozens of slide entries. The on-screen previous control revisits the preceding step. Browser Forward and reload recover the topic URL. Last position is also stored per owner for the continue shortcut.

Focused QBank practice carries a validated subject/topic return context, so a refreshed practice session returns to its originating course result. The destination must exist and be linked to the selected legacy lesson; malformed or unrelated context falls back to the original lesson. In-memory/native context remains owner-scoped. No arbitrary return URL or account identifier is included in these links.

The player reuses `Screen`, `SetupDialog`, buttons, the desktop shell, design tokens and `CaseScale`. The desktop rail compacts through the existing focus registration. No second application shell, separate backend or paid service was introduced. Wide screens place explanations beside the visual; phone layouts use one column. Previous/next controls remain outside the content scroll area.

Steps contain original Danish explanation and a useful visual/model/check where appropriate. There is no required slide count or requirement to decorate every step. Question-only steps avoid filler paragraphs. Source and review details, outlines and terminology open in the shared blurred dialog.

Normal phone and desktop layouts are intended to fit one teaching step without scrolling. Short windows, narrow phones, revealed explanations and accessibility zoom retain real overflow. Text is never clipped or shrunk to make a test pass.

## Illustrations and models

Four unchanged originals are bundled locally: detailed skin and heart anatomy/conduction from Servier Medical Art (CC BY 4.0), and NIH BioArt's skin cross-section by Ryan Kissinger (public domain). Per-asset source pages, original hashes, licences, modifications, limits and region positions are in [THEORY_ILLUSTRATIONS.md](THEORY_ILLUSTRATIONS.md).

Danish markers and functional explanations are UI overlays. During identification tasks, names and explanations stay hidden until submission; the enlarged view retains its selectable markers. Text buttons provide keyboard access and neutral positional descriptions. Source credit is visible below each learning figure, with full source/licence information in its dialog. Heart source resolution is limited; enlargement does not invent detail.

Cardiac-output and relative oxygen-delivery models reuse existing calculations. Each adds a task, baseline comparison, visual response and explicit assumptions. Inputs are independent teaching variables, not a validated patient simulation or treatment targets. The oxygen model holds saturation at 98% and omits dissolved oxygen and abnormal haemoglobin.

Comparison bars share a fixed scale covering the complete permitted input range. Their proportions continue to change at high slider values rather than flattening before the numerical output reaches its maximum.

The static P/QRS/T trace samples the existing ECG game's sinus model without changing it. Highlight windows identify components rather than diagnostic measurement boundaries. It does not imply a mechanically effective pulse or replace a 12-lead assessment. Native rendering uses the same samples; native release verification remains separate.

## Assessment and completion

Choices, multiple selection, ordering, matching, classification, numerical input, scales and short terminology reuse `patientCases/caseEngine.ts`. Theory adds licensed-image identification and explicit oral self-assessment. There is no AI answer evaluator, transcription, recording or paid API.

Short answers use explicit synonyms and shared normalisation, avoiding substring matches that accept negated answers. Numerical questions accept Danish decimal commas and their stated tolerances. Open explanations use self-assessment against key points. Oral results remain labelled and counted separately from automatically graded answers.

Progress uses circles plus text/icons:

- **Ikke startet:** no viewed steps or assessment attempt.
- **I gang:** started, but completion criteria are not satisfied.
- **Øv videre:** the latest finished assessment contains incorrect/unresolved current learning points.
- **Gennemført:** all current steps are completed, and the latest finished assessment covers every current question correctly; oral questions also have the learner's own “covered” assessment.

Opening a step records it as viewed. Next records completion; formative checks require a submission. Neither proves understanding. Passing a test while skipping teaching steps leaves the topic in progress. An unfinished retry retains the last finished evidence. A later finished failure recommends further practice without deleting earlier success. No state is called clinical competence.

Circles measure completed teaching components, including the final test criterion. They are not percentages of medical competence. Wrong answers link to specific current steps. Removed/unknown historical questions cannot generate revision links. Completed attempts stay immutable when future content adds questions: the old result remains available and a new attempt can be started.

## Storage and synchronisation

New data uses `flashmedic:theory-course:v1:<encoded-owner>`. Original reading flags remain under `flashmedic:theory:v1:<encoded-owner>`. There is no migration or implicit equivalence.

Atomic `appStorage.updateItem` is reused: IndexedDB on web, the existing serialised adapter on native. Records contain viewed/completed step IDs, last position, bookmarks and assessment results. Raw written responses and audio are not stored. Mutations reread durable data, preventing lost updates between tabs. Unknown IDs and extra properties are retained. Malformed or newer-version records are rejected, not replaced with empty state.

The hook captures the original owner for saves and guards callbacks by generation. An outstanding save can finish for account A after switching to B, but cannot update B's screen or navigate it through the old callback. Stale callbacks cannot begin new writes. The real-hook/IndexedDB browser fixture tests these timing cases, guest use, offline writes and reconnect.

The existing cloud synchronisation code was inspected. Its event schema covers flashcard attempts/baselines/mistakes; module counters and QBank have separate contracts. Course steps and oral evidence are not interchangeable with those events. This preview therefore stores course progress **locally per account**, clearly stated in the interface. It does not claim cross-device sync or inclusion in the old manual backup format. A later extension needs a versioned contract, conflict rules and emulator tests; no new infrastructure or production migration is included here.

## Editorial and clinical boundaries

Content is original Danish teaching text, not copied textbook passages. It explains mechanisms and misconceptions before clinical connections. Elev is the starting point; Behandler/Paramediciner material remains in the original library. Existing QBank exercises are reused through retained lesson links; new theory tasks provide additional formats.

Per-step and per-question source IDs resolve to verified URLs. Claim/review notes are in [skin sources](theory-pilot-skin-sources.md) and [heart sources](theory-pilot-heart-sources.md). Fundamental anatomy/physiology, clinical principles and national/regional material have separate scope labels. The pilots introduce no regional treatment instructions, medication doses or treatment authorisation.

Independent review is still required for anatomical placement, clinical interpretations, Danish terminology, question validity and usefulness. Source checking, another AI review and automated answer-key tests are not independent professional approval. Evaluate these two pilots with ambulance educators and learners before applying the pattern throughout the remaining curriculum.

## Verification

```sh
npx tsc --noEmit
npm run lint
npm run validate:learning
npm run test:progress-queue
npm run validate:progress-sync
npm run test:desktop-navigation
EXPO_PUBLIC_THEORY_PREVIEW=true npm run build:web
EXPO_PUBLIC_THEORY_PREVIEW=true node scripts/testBrowserAudit.mjs
EXPO_PUBLIC_THEORY_PREVIEW=false npm run build:web
EXPO_PUBLIC_THEORY_PREVIEW=false node scripts/testBrowserAudit.mjs
```

`validateTheoryLearning.ts` checks content links, IDs, every grading family, independent known-answer fixtures, progress semantics and original asset hashes. `testTheoryEcgTrace.ts` checks signal reuse/alignment. `testTheoryPracticeNavigation.ts` checks validated topic returns and owner isolation. `testTheoryReleaseGuard.mjs` exercises the production hold.

Browser checks cover layouts, question formats, resizing with an answer in progress, keyboard/focus, Back/Forward/reload, bookmarks/resume, retry history, two-account/guest race fixtures and actual service-worker/offline image loading. Existing public-app and legacy-theory checks remain. PWA CI runs both visibility modes. The module Firestore workflow is triggered by new progress/hook fixture changes, using only the isolated emulator. No production Firebase rules are changed or deployed.

## Remaining work

- Independent medical, anatomical, accessibility and teaching review; learner evaluation before curriculum-wide scaling.
- Remaining subjects in the checklist, with individually sourced visuals and complete teaching sequences.
- Cross-device course sync and owner-scoped backup after their data contract is designed.
- Native device/build verification before any native release; web screenshots do not certify iOS/Android behaviour.
- Optional spaced-repetition intervals and Danish device speech are deferred until core teaching/progress is evaluated. Bookmarks, continue, glossary, weak-topic revision, targeted QBank and oral preparation are already implemented.
