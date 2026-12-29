# Private, measured narration assembly

This handoff implements **offline assembly only** for the locked reviewed queue of 37 lessons / 238 clips at `review/narration-polish-20261229`, commit `535ea6fcd776bc1f63bf681330bf233ecccf946a`. No app/runtime changes, production registration, external provider calls or media upload are included. Keep assembled audio and JSON in a private staging folder, never in Git or a publicly served directory.

## Inputs and run instructions

Python 3.10+, FFmpeg with libmp3lame, and FFprobe are sufficient. Scripts do not use the network. The recording root contains `metadata/manifest-reviewed.json`, `metadata/plan.json`, one `metadata/<lesson>__<step>.complete.json` per completed paid clip (the first pilot may be recorded only in `metadata/ledger.jsonl`), and `clips/<lesson>/<step>.mp3`. The independently verified manifest digest for the current queue is:

```
b19e8481fdee65cd32f71937ccd31c35728e4f1e8dc4fbdca64e173d9175e267
```

The assembler validates the exact reconstructed plan (including every character, prompt digest, question ID, part and region) against that pinned file. A later manifest requires its own independent review and explicit `--expected-manifest-sha`. New clips arriving after the completion filename/pilot ledger snapshot are deferred to a new run. Conflicting completion and pilot ledger records cause a hold; no most-recent-take guessing. Source MP3 hashes are checked before and after read, and inputs remain untouched. Existing output directories, paths within the generator root and public media paths are refused.

```sh
# Report only; fully decode actual completed clips read-only.
python scripts/assembleReviewedNarration.py /private/recording-root /private/fresh-validation --validate-only

# After all desired clips complete, create fresh staging MP3s and JSON only.
python scripts/assembleReviewedNarration.py /private/recording-root /private/fresh-assembly

# Derive app bindings from the actual source catalogue; no audio required.
node --import tsx scripts/exportNarrationStagingBindings.cjs /private/fresh-bindings.json

# Repeatability, synthetic tones only.
PYTHONDONTWRITEBYTECODE=1 python scripts/testAssembleReviewedNarration.py
```

The generator is not modified. The assembler cannot report a partial lesson as complete. Missing evidence, changed text or media hashes, unparseable records, wrong words, overlap, invalid timestamps, grossly displaced or absent audible material, and failed audio encoding/verification all become explicit holds. If a staged output partially fails, the report marks its lesson held; do not use its partial run files.

**Clinical hold:** `pharm-thiamin/pharm-thiamin-urgent` remains excluded from assembly until the outstanding local Wernicke/severe-hypoglycaemia ordering review is resolved. Other completed thiamin segments can be validated individually, but the entire lesson remains held. All pharmacology retains the independent clinical approval gate. An alignment pass is not approval for publication.

## Timing contract and limitations

- Every source clip is decoded to measured 44.1 kHz mono PCM. The source MP3 container duration is independently probed and checked against the completion record. No estimated duration from text is used.
- Exact provider word text must match every reviewed whitespace-separated token, case and punctuation included. Every part is located by its contiguous word indices; its visual region and initial word time remain paired. Caption text groups use the actual first and last word timestamps, not text-length-proportional estimates. Captions are split at sentence or compact text boundaries only.
- Provider word alignment is not independent speech-to-text verification. It establishes identity of the provider alignment against the locked prompt, not proof that the voice pronounced everything correctly. Amplitude checks identify grossly displaced onset/end, not spoken semantics. Listen to the finished recordings to establish that separately.
- An observed provider pattern is a final word endpoint 80 ms beyond the last decoded sample (two provider 40 ms frames). Only that final end may overhang by at most 81 ms including rounding. Its original endpoint is retained in `rawProviderWords`; displayed caption end is bounded to the actual measured PCM end. All starts and interior ends must be within decoded media and strictly nonoverlapping. No interior interpolation or guessing.
- Draft per-segment audio has an exact 750 ms silent lead-in and 250 ms quiet tail. Contiguous teaching runs start with a 750 ms lead-in, use only a 120 ms join between existing source clips, and end with 250 ms trailing silence. The player supplies its separate two-second real-time page dwell; no additional two-second silence is encoded at every page turn.
- MP3 staging is decoded again. At the final quiet tail, append deliberate silence to the next 1152-sample MPEG-1 frame boundary (at most 26.1 ms), because real FFmpeg/libmp3lame outputs with input length 36 modulo 1152 otherwise decoded to 11 extra samples. This retains the true source and marker clock; the exact extra sample count is recorded in `encoderFrameTailSamples`. Decoded sample length must equal the frame-aligned constructed PCM length; actual container duration is stored separately. Aligned waveform windows over the output must correlate at least 0.94 with the source PCM. Original input hashes are retained. The final output SHA-256 binds the draft timeline to the staged bytes, not to the source MP3's SHA.
- Every segment file has a JSON sibling with raw provider words, source offsets, exact reviewed text, original source part IDs, captions, regions, stop and question IDs, source and staged hashes and actual durations. Each run's JSON has a version-1-shaped `timeline` (duration, sha256, cues, captions), original source part bindings, and `verbatimPartPointsCandidate` (not a curated or approved bullet summary). The report contains ordered runs and explicit manual prompt/assessment transitions. No clip designated inline `question`, `scenario` or assessment is ever concatenated into an autoplay run, including hypothetical case intros. Consecutive teaching steps on each side of a manual stop become **different** runs.

## Future runtime integration, not done by this branch

1. **Theory / pharmacology (17 lessons, one currently held).** Existing `LessonAudio.web.tsx` plays one continuous topic track from a versioned external media base. Its non-opening playback skips the first 4 s, which would cut our 750 ms lead-in and initial words. Integrate the staged run/segment contract with a deliberate zero-based start for the new format, or create and verify a separately padded branded-opening copy before using the old seeking behavior. Do not copy this candidate directly into current `timelines.json` or `batchLessonIds`. Existing guided mode treats highlights as teaching pages and normally hides inline quiz controls; it cannot honor these new manual run boundaries without a player/route state addition. At each run end return to the exact manual check/scenario, play its separate prompt only on deliberate entry/opt-in, wait for answer/explicit progress, and then start the next run. Do not jump straight to the end-of-topic assessment after each run. Keep later assessment prompts separate and opt-in.
2. **Theory region and question bindings.** The current `guideSteps` in `LearningPlayer.tsx` only passes Illustration.focus to `parseLessonTimeline`, yet the new lessons also use scene pin, `item:N` and `frame:N` IDs. The source-only bindings exporter proves every proposed region is permitted by real `narrationTargets` and stable catalogue step IDs; use that validated union for new timelines without allowing arbitrary unknown regions. Existing question audio uses exact display prompt equality and shared-file offsets. New prompt files have polished speech that may not be byte-for-byte identical to the display prompt. Bind *both* the current display question digest and the reviewed spoken prompt digest, plus the separate output media SHA; do not weaken stale-question guards. The source binding file also identifies the application question ID independently from the recording step ID. For specialist checks without a separate ID, the application question key falls back to the stable displayed step ID. Use real measured points/captions and never transfer an old track's timeline or summary to new bytes.
3. **Specialist modules (7 VGAS/CRP, 13 Lægemiddelregning).** These have distinct `GuidedLesson` / `ModulePlayer` workflows and currently no theory narration registry. Their markers are `row:<id>` for actually visible gas rows and `field:goal/units/math/check` for the worked calculation. The bindings exporter proves these against the actual visible rows / calculation kind and rejects checks with region hints. Keep official module checks, answers, simulation data, numeric parsing, progress and feedback unchanged. Link per-step media by lesson/step and question ID; do not route these modules through theory's topic playback. After each narrated step, resume/manual navigation must use the existing module progress rules, and prompt playback must never autoselect or reveal an answer.
4. **Verification and release.** Re-open the exact final reviewed production candidate separately; keep the existing 185 theory tracks unchanged. Listen/transcribe the new media, especially first/last syllables, pronunciation, clinical instructions and all formula passages. Validate the real preview's media hash/duration, unknown/stale marker rejection, caption/marker/point sync, paused/seeking/replay, reduced motion, end of runs, manual checks/scenario/assessment, cancellation on exit and the separate two-second page transition. Exercise Chromium and WebKit at narrow mobile and desktop sizes and a physical iPhone. Clinical review, owner approval and a versioned external media rollout remain separate. No runtime registration or publication follows from successful staging alone.

## Private local runtime integration (review/narration-runtime-20261229)

A separate runtime branch integrates the 36 complete lessons using **the exact measured per-step segments**, rather than recombining continuous runs. This deliberately keeps the existing route and progress functions authoritative. For each teaching step, the current page remains visible through the end of its audio and for a two-second dwell. The existing Next function performs the actual transition; the next teaching step can continue automatically. Checks, scenarios and final assessment prompts never autoplay or advance from audio completion, never select/reveal answers, and stay in the normal assessment UI. Explicit next/previous, leaving the page, or opening a dialog cancels the outstanding audio as appropriate. Playback starts at zero (no old four-second skip). Presentations retain original content; exact measured captions and permitted region markers follow the real media clock. Speed and seek controls use that same clock. A short silence around each clip is deliberately retained; no fabricated timing or uncurated bullet summary is used.

The same web-only component is used in the existing VGAS/CRP and Lægemiddelregning lesson flow, **not** generated practice rounds. Gas row highlighting is confined to visible teaching rows; drug formula fields map onto the existing sequence items; no checking logic or progress schema changes.

For local QA, use the exact previously validated private assembly and a fresh binding export (keep all files outside the repository):

```sh
node --import tsx scripts/exportNarrationStagingBindings.cjs /private/fresh-bindings.json
python scripts/preparePrivateRuntimeNarration.py /private/assembly /private/fresh-bindings.json /private/assembly/runtime-manifest.json
node --import tsx scripts/testPrivateRuntimeNarration.cjs /private/assembly
EXPO_PUBLIC_THEORY_PREVIEW=true EXPO_PUBLIC_NARRATION_RUNTIME=true \
EXPO_PUBLIC_NARRATION_RUNTIME_SHA256=<manifest-sha-from-prepare-script> \
npx expo export --clear --platform web --output-dir /tmp/fm-runtime-dist
python scripts/servePrivateNarrationRuntime.py /tmp/fm-runtime-dist /private/assembly
# From a separate shell with the repository browser-test dependencies installed:
node scripts/testPrivateRuntimeBrowser.mjs http://127.0.0.1:4829
```

Open `http://127.0.0.1:4829/#/theory?subject=pharmacology&topic=pharm-adrenergic`. No provider requests occur. The flag defaults off and accepts only loopback hosts, with the exact manifest SHA. Each fetched file is verified against the staged audio hash before creating a temporary Blob; the actual media duration must match. The manifest binds spoken prompt and displayed question digests separately, checks live permitted visual regions, and rejects stale question IDs and paths. The loopback server serves only the manifest and permitted complete-lesson clip paths; it is not a deployment mechanism. Hosted Vercel builds reject the private flag even if accidentally configured. Existing service-worker privacy rules exclude this namespace. The original 185 tracks and ECG player are separate and unchanged.

This is not clinical approval, independent listening approval, a public preview, or a release. The complete thiamin lesson and its otherwise recorded nine clips remain withheld. Before any hosted rollout, complete independent listening/clinical checks, verify full browser and physical iPhone interactions, design a protected versioned media rollout, and obtain release approval. A Safari autoplay policy denial can require a new explicit Play tap; no automatic continuation should bypass this.

Local Chromium evidence (390×844, 1280×900): actual staged media hash and measured duration loaded; captions, pause/resume, auto advancement after visible dwell, manually triggered question prompt without auto-submit, and both specialist lesson flows passed. Further 390px runs verified the VGAS unanswered check stayed manual, explicit correct answer/next resumed teaching, measured pH row focus, drug-calculation worked field highlight, theory visual marker, 1.5× rate, captions toggle and pausable two-second dwell. Exact source/manifest/audio identity was checked offline for all 228 eligible clips, 119 teaching and 109 manual (108 with application question identity). WebKit/physical iPhone and independent listening/clinical checks remain outstanding.
