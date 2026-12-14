# Working on FlashMedic

- Keep PWA and native changes distinct. Use [DESIGN.md](DESIGN.md) and shared UI primitives; check narrow touch layouts, keyboard input, and desktop where relevant.
- Treat clinical learning material and answer keys as source-backed content. UI changes must not silently alter accepted answers, calculations, or scoring. For intentional changes, record the source and verify the affected question families.
- Preserve guest and signed-in data isolation, UID-owned progress and pending writes, and existing learner history. For storage/auth changes, cover two synthetic accounts and a guest, offline queue/reconnect, and sign-out/account switch. Use the Firestore emulator and fixtures, not real learner data.
- Start with the narrowest relevant check in `package.json`; finish with the [PWA CI checks](.github/workflows/verify-pwa-update.yml) for web changes and [emulator checks](.github/workflows/verify-module-firestore-rules.yml) for storage or rules changes. For an authorized release, report the exact live web commit, Firebase rules deployment, and native publishing separately. Do not mix them or apply a migration as a side effect.
