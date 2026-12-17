# Faglig teori: learning paths and release boundary

Updated 17 December 2026. The owner authorized releasing guided theory and introductory/guided ECG as learning material, not independently clinically approved curriculum. The original 105 lessons, 26-subject catalogue, models, source notes, QBank links and owner-scoped read flags are retained.

## Release boundary

The public Vercel release uses `EXPO_PUBLIC_THEORY_RELEASE=true` to make guided theory and basic/guided ECG visible. With both flags off, menus and direct theory/QBank/ECG introduction URLs retain the earlier release hold as a rollback mode. Public theory uses local owner-scoped progress; cross-device synchronization and Firebase rules deployment are separate.

Protected local/review builds use `EXPO_PUBLIC_THEORY_PREVIEW=true` (which also enables the courses). This is the only mode exposing the narration pilot. Its navigation and direct URLs are blocked in the released build; a pilot URL leads to Hjerte og kredsløb. The production guard rejects the preview flag independently of the release flag. No approved narration audio is configured or published. Do not attach this preview to production.

`build:web` clears Metro's transform cache before export. CI checks all three rendered modes (disabled, released, protected). A green technical build is not independent clinical, legal or educational sign-off.

## Architecture

The hierarchy is **fagområde → fag → emne → læringstrin → emnetest**. Dedicated courses now cover all 13 previously outstanding subjects, alongside the retained pilots and foundations. This depth pass adds Elev-level neurological, cardiac, pharmacological, poisoning, paediatric, obstetric and integrated assessment depth. All original lessons have guided links. The [objective audit](LUP_OBJECTIVES.md) distinguishes explicit practice, partial coverage and tasks requiring supervised assessment. The current inventory and review gaps are generated in [THEORY_COURSE_COVERAGE.md](THEORY_COURSE_COVERAGE.md); the thematic LUP mapping remains in [CURRICULUM_COVERAGE.md](CURRICULUM_COVERAGE.md).

`TheoryScreen` selects the new learning library/player or the retained `LegacyTheoryScreen`. The guided library is the normal entry point; the “Øvrige lektioner” shortcut was removed at the owner's request on 16 December 2026. Old `?lesson=`, `?course=` and `?archive=1` URLs still resolve to their original content with theory enabled. Original lessons and read flags are retained, and are not silently converted into passed new topics.

New routes use `?subject=skin&topic=skin-layers&step=skin-layers-dermis` and `&test=1`. Moving between learning steps replaces the current topic URL; Browser Back therefore leaves the topic rather than traversing dozens of slide entries. The on-screen previous control revisits the preceding step. Browser Forward and reload recover the topic URL. Last position is also stored per owner for the continue shortcut.

Focused QBank practice carries a validated subject/topic return context, so a refreshed practice session returns to its originating course result. The destination must exist and be linked to the selected legacy lesson; malformed or unrelated context falls back to the original lesson. In-memory/native context remains owner-scoped. No arbitrary return URL or account identifier is included in these links.

The player reuses `Screen`, `SetupDialog`, buttons, the desktop shell, design tokens and `CaseScale`. The desktop rail compacts through the existing focus registration. No second application shell, separate backend or paid service was introduced. Wide screens place explanations beside the visual; phone layouts use one column. Previous/next controls remain outside the content scroll area.

Steps contain original Danish explanation and a useful visual/model/check where appropriate. There is no required slide count or requirement to decorate every step. Question-only steps avoid filler paragraphs. Source and review details, outlines and terminology open in the shared blurred dialog.

Normal phone and desktop layouts are intended to fit one teaching step without scrolling. Short windows, narrow phones, revealed explanations and accessibility zoom retain real overflow. Text is never clipped or shrunk to make a test pass.

## Illustrations and models

The four original skin/heart illustrations remain unchanged. The foundational expansion adds 23 individually licensed originals, with different scales and perspectives for cells, skeleton, muscle, lungs, nervous system, glands, kidneys and digestive organs. Per-asset source pages, exact hashes, licences, original dimensions, limits and overlay positions are in [the original register](THEORY_ILLUSTRATIONS.md) and [the expansion register](THEORY_FOUNDATION_ILLUSTRATIONS.md). Images with source labels that would disclose identification answers are restricted to exploration. No downloaded original is repainted, mirrored or recompressed.

The clinical courses reuse these licensed originals with at least two relevant views per new topic. Seven earlier skin and heart steps also gain a complementary perspective: cellular skin, alveolar capillaries, erythrocytes, cellular oxygen use and dermal perfusion. The cardiac-output model remains the main visual where a second anatomical picture would not explain the calculation. Normal anatomy is used to explain mechanisms, not presented as a patient image of disease.

Four further Servier originals show fetal circulation, fetus, placenta and uterus. Six original, reproducible figures explain trauma energy, blood loss, pleural injury, heat balance, drowning and crush mechanisms. Their separate registers document licences, hashes, meaning and limitations. All figures with baked labels are exploration-only. `TeachingDiagram` adds selectable, scalable sequences and comparisons with 2–4 nodes; text, numbering and connecting lines communicate the structure without depending on colour. These original diagrams do not reuse third-party artwork.

Danish markers and functional explanations are UI overlays. During identification tasks, names and explanations stay hidden until submission; the enlarged view retains its selectable markers. The image's accessible description and enlargement text also use neutral assessment wording before submission, so teaching descriptions cannot disclose the answer. Full teaching descriptions return after submission. Text buttons provide keyboard access and neutral positional descriptions. Picture frames account for canvas padding and preserve the original aspect ratio, keeping markers aligned with the actual image. Source credit is visible below each learning figure, with full source/licence information in its dialog. Heart source resolution is limited; enlargement does not invent detail.

Cardiac-output and relative oxygen-delivery models reuse existing calculations. Each adds a task, baseline comparison, visual response and explicit assumptions. Inputs are independent teaching variables, not a validated patient simulation or treatment targets. The oxygen model holds saturation at 98% and omits dissolved oxygen and abnormal haemoglobin.

The ventilation model separates total minute ventilation from alveolar ventilation and the physiological dead-space component, including anatomical and alveolar dead space. It accepts independently adjustable frequency, tidal volume and dead space; volumes cannot become negative. It does not predict saturation, PaCO₂, fatigue or treatment needs. The fluid-balance model reuses measured input minus measured output, explicitly excluding unmeasured losses and inference of intravascular volume. Their compact controls preserve 44 px touch targets and keyboard range controls; existing training controls keep their previous default size. Web range values use the shared sans-serif font and tabular digits.

The half-life graph uses a fixed 0–12 hour axis and first-order elimination after a single dose; it does not calculate dosage or onset/duration of clinical effect. Two evidence models use explicitly fictional cohorts: absolute/relative risk and NNT over one year, and a 1,000-person diagnostic table with fixed sensitivity/specificity and adjustable prevalence. Known-answer fixtures test the arithmetic, boundary conditions and conservation of cohort counts. Model assumptions and reset controls remain reachable on narrow and short screens.

The pressure–flow model shows relative ΔP = Q × R on a fixed 0–250% scale. It contrasts maintained pressure difference with reduced flow, without predicting systolic/diastolic pressure, organ perfusion or treatment. Two unchanged clinical photographs show a blister and leg redness in existing steps. Their [separate register](THEORY_CLINICAL_PHOTOS.md) documents original files, attribution, licences and the limits of interpreting photographs; they are not identification or diagnostic questions.

Matching and classification show the current item and every selected pair. Reusing a one-to-one answer makes the move explicit, and the last change can be undone. Classification can assign multiple findings to the same category. Anatomy questions confirm a selected letter, allow clearing and changing it, and keep the same selection when the enlarged image is closed. Historical attempts display stored outcomes and the answer key without fabricating original draft choices.

The subject library uses responsive pagination rather than compressing every subject into one desktop row. Saved topics and revision topics are paginated independently. Topic and subject circles retain their established meanings. All courses remain reachable when switching between phone and desktop dimensions.

Comparison bars share a fixed scale covering the complete permitted input range. Their proportions continue to change at high slider values rather than flattening before the numerical output reaches its maximum.

The static P/QRS/T trace samples the existing ECG game's sinus model without changing it. Highlight windows identify components rather than diagnostic measurement boundaries. It does not imply a mechanically effective pulse or replace a 12-lead assessment. Native rendering uses the same samples; native release verification remains separate.

## Assessment and completion

Choices, multiple selection, ordering, matching, classification, numerical input, scales and short terminology reuse `patientCases/caseEngine.ts`. Theory adds licensed-image identification and explicit oral self-assessment. There is no AI answer evaluator, transcription, recording or paid API.

Short answers use explicit synonyms and shared normalisation, avoiding substring matches that accept negated answers. Numerical questions accept Danish decimal commas and their stated tolerances. Every numerical question includes the same sign toggle, allowing negative fluid-balance answers on mobile decimal keyboards without hinting which questions expect a negative answer. An unfinished minus sign is not a valid submission. Open explanations use self-assessment against key points. Oral results remain labelled and counted separately from automatically graded answers.

Progress uses circles plus text/icons:

- **Ikke startet:** no viewed steps or assessment attempt.
- **I gang:** started, but completion criteria are not satisfied.
- **Øv videre:** the latest finished assessment contains incorrect/unresolved current learning points.
- **Gennemført:** all current steps are completed, and the latest finished assessment covers every current question correctly; oral questions also have the learner's own “covered” assessment.

Opening a step records it as viewed. Next records completion; formative checks require a submission. Neither proves understanding. Passing a test while skipping teaching steps leaves the topic in progress. An unfinished retry retains the last finished evidence. A later finished failure recommends further practice without deleting earlier success. No state is called clinical competence.

Branching assessment cases add a distinct teaching interaction. A selection reveals a reason before an explicit continue action. Different choices reveal different authored observations; change, undo and restart remain available. A new case step unlocks Next only at its summary, including when feedback corrects an initial misconception. Revisiting an already completed step does not erase its evidence. Branch selections are transient and restart on refresh; no new persisted schema, score or cross-device contract is introduced. Fictional monitor panels use labelled values and units, not calculated clinical responses. See [case sources and boundaries](theory-scenarios-sources.md).

Circles measure completed teaching components, including the final test criterion. They are not percentages of medical competence. Wrong answers link to specific current steps. Removed/unknown historical questions cannot generate revision links. Completed attempts stay immutable when future content adds questions: the old result remains available and a new attempt can be started.

## Storage and synchronisation

New data uses `flashmedic:theory-course:v1:<encoded-owner>`. Original reading flags remain under `flashmedic:theory:v1:<encoded-owner>`. There is no migration or implicit equivalence.

Atomic `appStorage.updateItem` is reused: IndexedDB on web, the existing serialised adapter on native. Records contain viewed/completed step IDs, last position, bookmarks and assessment results. Raw written responses and audio are not stored. Mutations reread durable data, preventing lost updates between tabs. Unknown IDs and extra properties are retained. Malformed or newer-version records are rejected, not replaced with empty state.

The hook captures the original owner for saves and guards callbacks by generation. An outstanding save can finish for account A after switching to B, but cannot update B's screen or navigate it through the old callback. Stale callbacks cannot begin new writes. The real-hook/IndexedDB browser fixture tests these timing cases, guest use, offline writes and reconnect.

The protected preview adds [owner-scoped Firestore synchronisation](THEORY_PROGRESS_SYNC.md) for verified Synapse accounts. Guests keep local records. The existing per-owner v1 data is the durable source of pending changes across reloads. Server rules, transactions and isolation tests are separate from the flashcard, QBank, counter and backup contracts. Enabling server access requires a separate rules rollout.

## Editorial and clinical boundaries

Content is original Danish teaching text, not copied textbook passages. It explains mechanisms and misconceptions before clinical connections. Elev is the starting point; Behandler/Paramediciner material remains in the original library. Existing QBank exercises are reused through retained lesson links; new theory tasks provide additional formats.

Per-step and per-question source IDs resolve to verified URLs. Claim/review records for all guided courses are linked from [THEORY_COURSE_COVERAGE.md](THEORY_COURSE_COVERAGE.md). Fundamental anatomy/physiology, clinical principles, national/regional material, scientific methods, law and professional practice have separate scope labels. The expansion introduces no medication doses, regional treatment permissions or locally specific transport rules.

Independent review is still required for anatomical placement, clinical interpretations, Danish terminology, question validity and usefulness. Source checking, another AI review and automated answer-key tests are not independent professional approval. The owner reviewed the pilots on 14 December 2026 and authorised continuing the curriculum with more visual variety and clearer interaction. That authorisation is not a clinical sign-off or permission to expose theory publicly. Wider educator/learner evaluation remains outstanding.

## Directional page transitions

The protected learning library pushes each subject/topic page to the left on Next and to the right on Previous. Lesson copy and assessment questions use the same 260 ms direction cue. The header, topic progress and action controls remain outside the moving content. Initial entry, filters and page-size changes do not pretend to be a page turn.

`SlidePanel` observes committed navigation; it does not delay a save, change routes, award completion or remount the player. On the web, the outgoing page is a short-lived inert DOM snapshot, hidden from assistive technology and stripped of IDs, live regions and test selectors. Only the current React lesson/question is mounted and interactive. Animation cancels on another destination, resizing, unmount or enabling reduced motion. Browsers without Web Animations fall back to the immediate content update. Native uses a directional entrance with one mounted tree and still requires device verification.

Identical anatomical images keep their existing image node while text, focus markers and captions change. Step-specific expanded details/dialogs reset without reloading the image. A different image slides with the new step. No audio, narration timeline, IDs, answers, progress schema or release flag changes are introduced by motion.

Horizontal travel is clipped without fixing lesson height or disabling vertical reflow. Catalogue pages reserve their measured height so a shorter final page does not pull the pager upward. Reduced motion skips the transition entirely. `testTheoryMotionBrowser.mjs` measures actual paused animation frames in Chromium and WebKit, separately from the existing reduced-motion catalogue and curriculum tests.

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
EXPO_PUBLIC_THEORY_PREVIEW=false EXPO_PUBLIC_THEORY_RELEASE=true npm run build:web
EXPO_PUBLIC_THEORY_PREVIEW=false EXPO_PUBLIC_THEORY_RELEASE=true node scripts/testBrowserAudit.mjs
EXPO_PUBLIC_THEORY_PREVIEW=false EXPO_PUBLIC_THEORY_RELEASE=false npm run build:web
EXPO_PUBLIC_THEORY_PREVIEW=false EXPO_PUBLIC_THEORY_RELEASE=false node scripts/testBrowserAudit.mjs
```

`validateTheoryLearning.ts` checks content links, IDs, every grading family, independent known-answer fixtures, progress semantics and original asset hashes. `testTheoryEcgTrace.ts` checks signal reuse/alignment. `testTheoryPracticeNavigation.ts` checks validated topic returns and owner isolation. `testTheoryReleaseGuard.mjs` exercises the production hold.

`testTheorySystemsContent.ts` adds independently stated foundation, musculoskeletal, respiratory and neurological answer fixtures. `testTheoryEndocrineContent.ts` and `testTheoryRenalDigestiveContent.ts` cover the remaining new body systems. The clinical expansion adds `testTheoryAssessmentInfectionContent.ts`, `testTheoryCardiacResuscitationContent.ts` and `testTheoryRespiratoryEmergenciesContent.ts`, with independently stated scenario and answer fixtures. All six are included in `validate:theory-learning`, so PWA CI runs them. `testTheoryInteractionBrowser.mjs` exercises correction, undo, one-to-one and many-to-one pairing, anatomy selection, enlargement and keyboard use in the real exported player. `testTheoryCurriculumBrowser.mjs` measures every learning step at 390×844 and 1280×800, including the original pilots, and completes every new clinical topic assessment. It checks empty and answered questions, partly assigned boards, revealed oral criteria and fixed navigation, along with subject pagination and model controls. `testTheoryLearningOffline.mjs` derives the complete illustration inventory and real lesson views. These join the existing account isolation, history, QBank return, legacy training and public-release guards.

Browser checks cover layouts, question formats, resizing with an answer in progress, keyboard/focus, Back/Forward/reload, bookmarks/resume, retry history, two-account/guest race fixtures and actual service-worker/offline image loading. Existing public-app and legacy-theory checks remain. PWA CI runs both visibility modes. The module Firestore workflow is triggered by new progress/hook fixture changes, using only the isolated emulator. No production Firebase rules are changed or deployed.

`testTheoryScenarios.ts` checks every path, missing destinations/cycles, selection changes, explicit advance, undo/reset and independent clinical answer expectations. `testTheoryScenarioBrowser.mjs` renders case branches and feedback at 320/375/390/430/tablet/1280/large/short viewports in Chromium and WebKit, including keyboard/touch, normal-size fit, 200% text overflow and saved step completion.

Priority-subject and research answer fixtures are also included in `validate:theory-learning`. The exhaustive curriculum browser check now includes every added clinical/professional assessment. `testTheoryExpansionBrowser.mjs` adds rendered checks at 320×568, 375×667, 430×932, 768×1024, 1440×900 and 1280×540, with touch-capable contexts, keyboard model adjustment/reset and doubled teaching text. CI installs Chromium and WebKit and runs these additional checks in both engines for the enabled preview. Each viewport uses a fresh guest context while retaining the same lesson, model, scroll and zoom assertions; this keeps the rapid synthetic route sweep within the browser history quota. Navigation failures report the expected step, rendered headings, page errors and recent history events. A WebKit engine check is useful Safari coverage, but does not replace testing on physical iOS devices. Offline checks compare each cached asset's exact byte length with its local original, including small original diagrams.

## Remaining work

The separate [narrated heart pilot](THEORY_NARRATION_PILOT.md) explores eight diagram reveals, exact captions and a manual walkthrough without changing these course counts or progress semantics. It stays in protected review. Its approved MP3 and measured cue alignment are absent; the implementation does not publish a voice or enable public theory.

- Independent medical, anatomical, accessibility and teaching review; learner evaluation before curriculum-wide scaling.
- Check the depth of every mapped LUP objective with an educator; authored topic coverage does not demonstrate practical competence or a complete course approval.
- Verify two signed-in physical devices against an isolated backend with the reviewed rules. Manual backup support remains separate.
- Native device/build verification before any native release; web screenshots do not certify iOS/Android behaviour.
- Optional spaced-repetition intervals and Danish device speech are deferred until core teaching/progress is evaluated. Bookmarks, continue, glossary, weak-topic revision, targeted QBank and oral preparation are already implemented.


## Third depth pass · December 2026

Twelve additional Elev topics deepen four existing subjects without changing the prior 151 topic IDs or their steps/answer keys. That pass brought the catalogue to 27 subjects, 163 topics, 871 steps and 785 questions. The added batch covers abdominal disease, developmentally adapted communication, descriptive statistics and airway/cardiorenal medicine mechanisms. See [the depth review](theory-curriculum-depth-review.md) and the generated coverage reports for scope and outstanding review.

The `distribution` model compares seven fictional exercise times on one fixed 0–40-minute axis. Moving one observation changes the mean while preserving the median in this particular dataset; the teaching material does not imply that medians are always unchanged by a new observation. Values, labels, an outlined selected bar, a keyboard/touch range control and reset provide alternatives to colour and dragging. The shared `CaseScale` remains the control implementation. A pure statistics helper has independent arithmetic fixtures, including an asymmetric even-count example that rejects the mean and midrange.

Two additional authored cases cover child communication and regular medicines during acute illness in an older patient. Both have three decisions and eight possible routes. The existing transient case state and account-owned course progress are retained, with no new storage schema or backend. The browser case walker now traverses both two- and three-decision graphs and checks every branch, change, undo, reset and completion gate. This is exploration of authored observations, not a physiological simulation or treatment score.

The additional peritoneum original is locally bundled under its individually verified CC BY 3.0 licence. It uses the existing enlargement, attribution and offline-asset system and cannot be selected for a scored anatomy question because its English labels reveal the structures.

## U/NORD objective review · 15 December 2026

[The matrix](LUP_OBJECTIVES.md) links individual goals, levels and remaining work. [The generated inventory](THEORY_COURSE_COVERAGE.md) lists the current topics, exercises and source notes. The new cases include a second patient whose priority changes, monitor rows with three successive observations and decisions about medication history. Values and responses are authored for teaching. No treatment effects are computed.

The narrated-heart pilot now shares this protected branch. It retains its manual walkthrough and private playback contract. No voice asset or provider configuration is included. The public release hold remains active.
