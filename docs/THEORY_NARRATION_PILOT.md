# Fra impuls til hjerteslag

Protected web review, 17 December 2026. Nikolai recorded this reading himself. Display **Indtalt af Nikolai.** The released theory and ECG routes use their existing release flags. Production builds reject the theory preview flag. No change to course evidence, scoring, progress, the eight takeaways or the separate location check.

## Review

Open `/#/theory?pilot=heart-impulse` on an authenticated preview. Use **Manuskript** for the [transcript](THEORY_NARRATED_HEART_SCRIPT.md) and [sources](theory-narrated-heart-sources.md). The diagram is schematic. The timing follows the reading and has no physiological scale. Manual steps work without a file. Native remains manual.

For a protected preview build set `EXPO_PUBLIC_THEORY_PREVIEW=true` and `EXPO_PUBLIC_NARRATION_MODE=file` only for that deployment. Select the original MP3 on the device, then use **Afspil med lyd**. The browser checks the exact file length and SHA-256, creates an in-memory object URL and revokes it on exit. No file upload, persistent storage, remote audio URL or service worker audio cache. Reselect after leaving the pilot. With neither mode set, the default pilot has manual steps only.

For authenticated loopback review, keep the recording outside the repository. From the project root run

```sh
EXPO_PUBLIC_THEORY_PREVIEW=true EXPO_PUBLIC_NARRATION_MODE=loopback npm run build:web
node scripts/serveHeartReview.mjs /absolute/path/to/recording.mp3
```

Open the printed local URL and enter the temporary review credentials from the terminal. Stop the process after review. The server binds to 127.0.0.1 only, checks the file digest before listening and requires authentication even for HEAD and byte ranges. Never forward the port. The service worker bypasses private-narration paths. No cloud object has been provisioned. Hosting the voice would require a separate private origin, authenticated range requests and a fresh anonymous-access check.

## Listening notes

The original MP3 decodes to 88.341333 s at 48 kHz. The container reports 88.368 s. No edits. The reviewed clock uses 27 short captions derived from 21 draft phrases. The first caption waits until 1.78 s. The last clears at 85.90 s. There are several taps and handling noises after the sentence, including a faint final transient around 88.11 s. No further intelligible words were identified.

The reading uses “igennem” in three places and “impulserne” at about 47 s. At 27.6–28.7 s the ending sounds like “deres sammentrækningen”. The extra ending is uncertain and flagged in the transcript. The opening “hjertet” and “tegningen” at 42 s have soft endings. Check those against the recording before any release. The manuscript uses standard spelling for the anatomical terms.

The controller follows media currentTime. The step selects the whole sentence. The diagram waits for the name within it. Approximate listening landmarks in seconds are sinusknuden 18.02, begge forkamre 24.12, AV-knuden 31.24, His’ bundt 48.73, højre og venstre gren 53.29 and Purkinjefibrene 59.37. The ventricular muscle overlay changes from electrical activation to contraction at “trækker” and repeats the distinction in the closing sentences. Seeking in either direction uses the same lookup. Remap after any edit or re-encoding.

## Checks

Run `npm run test:narration` and `node scripts/testTheoryReleaseGuard.mjs`. Use the real MP3 locally for review. Check all eight manual steps, transcript, caption toggle, pause, rate, reverse seek, the last seconds and replay in both screen sizes. Check unauthorized GET, HEAD and ranged requests for 401 without bytes and authenticated ranges for 206 with private, no-store. The existing browser fixture uses synthetic audio. Physical iPhone Safari still requires separate testing.
