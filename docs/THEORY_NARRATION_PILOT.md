# Narrated heart pilot

Status: this describes the separate protected pilot, not the public lesson player. The guest-facing guided lessons and ECG walkthroughs use only approved, versioned playback assets. Original recordings, source files and private QA are not public assets. Production builds reject the protected pilot flag.

## Review entry

Open the protected preview and choose **Faglig teori → Hjerte og kredsløb → Fortællepilot**, or use `/#/theory?pilot=heart-impulse` on that preview. The public theory release gate covers this URL as well as ordinary course links. The pilot uses the existing focused desktop shell.

There are eight visual stages and one immediate-feedback location check. These are transient pilot states, separate from the guided course catalogue, scoring, bookmarks, resume records and completion evidence. Leaving/reloading the pilot resets its position. Its temporary state is excluded from [guided progress synchronisation](THEORY_PROGRESS_SYNC.md).

## Teaching and accessibility

The licensed Servier raster anatomy with cue-driven highlight overlays shows the normal sinus impulse through the atria, AV node, His bundle, bundle branches and Purkinje system. Electrical activation and mechanical contraction have distinct visual treatments. Labels, outlines and a short takeaway accompany every reveal, including manual mode. All reveals are static; reduced-motion users lose no information. Native code has a labelled manual fallback, but no native audio release is part of this pilot.

The figure always states **“Skematisk forløb – ikke i virkelig tid.”** The timeline follows a teaching narration, not physiological conduction time. See the [Danish manuscript](THEORY_NARRATED_HEART_SCRIPT.md) and [medical/source boundaries](theory-narrated-heart-sources.md).

Subtitles use exact spoken phrases while audio is playing or paused, while the takeaway is a separate short explanation. In manual mode the band explains that subtitles follow the audio; it does not simulate spoken words. The caption band reserves space when hidden so toggling it does not move controls. Large text can reflow and scroll. The full transcript and sources open in the existing dismissible dialog; they start collapsed. The location check accepts touch, mouse and keyboard, explains each answer immediately and supports retry/revisiting AV conduction.

## Audio integration contract

No production audio source or timed map is configured. The delivered pilot starts as a manual walkthrough; it does not simulate a running voice or invent timestamps.

`NarrationSourceResolver` resolves `{ url, cueMap }` only after a learner requests playback. The provider-neutral map has `schemaVersion`, `scriptVersion`, `audioVersion`, `alignment`, actual `duration` and ordered cues containing `{ id, stage, start, end, text }`. Times are seconds measured against the final asset. `cue.stage` identifies the visual focus, so the first words describing the upper right atrium can retain the overview until “ligger sinusknuden” is actually spoken. Adjacent caption intervals must cover the measured track without gaps, overlap or skipped visual stages. Hold the preceding caption across a natural breath instead of estimating time from word count.

The controller reads the media element’s actual `currentTime`; it never advances a synthetic narration clock. Seeking, replay and rate changes recompute the current visual and exact caption. Step selection seeks to that stage’s first verified cue. Pause/route unmount/silent mode stop playback; late resolver/play promises cannot revive a disposed session. A measured duration mismatch, invalid map, failed request, expired URL, unsupported media or blocked playback leaves a manual fallback and explicit retry.

A browser gesture-policy rejection retains only the already validated, paused media element. The next explicit tap can call its `play()` directly without repeating asynchronous source resolution or metadata loading. Other media/source errors still release the element and resolve a fresh source on retry. This follows WebKit’s [gesture requirement](https://webkit.org/blog/6784/new-video-policies-for-ios/) and [per-element autoplay guidance](https://webkit.org/blog/7734/auto-play-policy-changes-for-macos/); it does not bypass browser permissions or replace a physical iPhone check.

The 100 ms media-duration tolerance accounts only for encoded-frame/padding rounding. It neither calculates phrase timing nor stretches the clock. Metadata duration alone cannot verify asset identity: keep `audioVersion` immutable and ensure the private provider serves exactly the reviewed file.

## What to provide next

Expected filename: **`flashmedic-fra-impuls-til-hjerteslag-da-v1.mp3`**.

Upload the finished narration in the development chat, together with approval for its use in this protected pilot. No upload endpoint or storage bucket is being claimed as already implemented. Do not put raw voice samples, voice models, provider keys or the MP3 in the public Git repository. The ignored `.narration-private/` directory is available only as a temporary local workspace; it is not a hosting location or durable delivery destination.

Before enabling that source:

1. Compare the actual spoken words with the versioned manuscript and caption phrases. Update the script version if the words change.
2. Measure the MP3 duration and align phrase/reveal boundaries by listening to that exact file, especially the first naming of each structure. Estimated word-count timing is not accepted.
3. Use an existing protected preview route or private storage with a short-lived URL. Keep the approved file and access mechanism outside the public app bundle. Return `Cache-Control: private, no-store` and suitable range/audio responses; do not expose long-lived signed URLs or secrets in Expo public variables.
4. Configure the resolver only for the protected pilot, preserving the separate protected narration hold (public guided theory is independently enabled). Retain the exact disclosure **“AI-genereret oplæsning baseret på Nikolais stemme.”**
5. Test the actual MP3, caption/reveal timing, replay, seek, rates, expired access and iPhone Safari before any broader release decision.

No microphone, recording, speech recognition, real-time TTS, rendered video or paid provider is introduced.

## Offline/privacy boundary

The diagram, takeaways and manuscript remain in the offline app. Audio is neither bundled nor precached. The service worker bypasses audio requests, recognised audio extensions and `private-narration` path segments before navigation or runtime-cache logic; the generator omits them from both startup and optional offline lists. These guards do not replace the private provider’s HTTP cache headers or access checks.

Browser-test WAV files are synthetic fixtures generated by the test server/temp directory. They are never packaged in `assets`, `public`, the exported app or Vercel deployments, and contain no user voice.

## Verification

`npm run test:narration` checks the controller’s media events/races, source and cue validation, independent content expectations and CacheStorage exclusions. `node scripts/testNarrationBrowser.mjs` exercises the exported app at 320, 375, 390, 430, 768, 1280 and 1440 px, including a short desktop and doubled text. It checks every reveal, captions, transcript, touch/keyboard answers, retry, history, no media requests and unchanged progress. `node scripts/testNarrationMediaBrowser.mjs` uses real browser media elements with synthetic test audio.

The normal PWA workflow runs public and theory-enabled builds. Browser tooling is installed in an isolated temporary directory so adding Playwright does not re-resolve the app’s locked dependencies. Physical iPhone Safari, native devices, the final voice and real MP3 alignment still require their own checks. Source checking and automated/AI review are not independent professional approval.

### Narration presentation

Guided web lessons use one media clock for the active step, diagram and
optional synchronized text. The text control cycles through **Fuld tekst**,
**Punkter undervejs** and **Kun illustration**. Full text preserves the lesson
notes, while brief points use existing timed section cues and reviewed
phrase-level entries where available. Captions are an independent control.
Do not pass off lesson prose or an unreviewed ASR transcript as captions.
The audio-position panel contains only elapsed time, total time and a seekbar;
speed and captions are in the separate settings panel. All icon-only buttons
have accessible Danish names.

An assessment never plays the lesson narration. The playback edit list is tied
to a specific published recording SHA and retains the teaching recap while
omitting verified spoken production labels and duplicated quiz prompts.
The slider displays the resulting running time; cue and caption offsets still
use the original media clock. Do not copy cut points to a different recording.
Surgically trimmed media may replace these guarded edits after the new
asset, cues and byte seeks have been verified together.
