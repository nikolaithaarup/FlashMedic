
### Single existing cardiac narration correction

The explicitly approved older cardiac output correction is separate from the new lesson manifest.
Only `cardiac-output.mp3` is substituted with the versioned runtime source when
`EXPO_PUBLIC_NARRATION_CARDIAC_CORRECTION=true` and the approved 36/37 digest is configured.
All other 185 original assets stay on their original versioned host; old points remain bound
to the old audio SHA. The revised exact source SHA is
`cd7061e33d76700d2ac2cc6f50c5cbcd51723a99ae78b01c7d4d6bd4f1f3dbf6`,
with measured duration 138.396735 s, re-aligned source-clock points and exact replacement captions.
No existing historical audio is overwritten, no source recordings are committed.
