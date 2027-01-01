# Whole-subject practice coverage

The approved Respiration pattern now covers all 27 existing Faglig teori subjects. The exact stable ID allowlist is `subjectPracticeRegistry.ts`; the resolver does not infer relevance from labels, and new content is not automatically enrolled. Counts below are the unique existing IDs in the audited bundled catalogue, not activities completed by a learner. A dash means no eligible mapped activity; no empty mode is offered.

| Subject | QBank | Cards (easy/medium/hard) | Cases (elev/behandler/paramediciner) | VGAS | Drug calculations | Auscultation (web) | General ECG |
|---|---:|---|---|---:|---:|---:|---|
| Kroppens grundprincipper | 9 | 18 (6/10/2) | — | — | — | — | — |
| Hud og væv | 6 | — | — | — | — | — | — |
| Hjerte og kredsløb | 36 | 44 (9/26/9) | 3 (1/1/1) | — | — | 2 | Unfiltered |
| Bevægeapparatet | 13 | 23 (4/12/7) | — | — | — | — | — |
| Respiration | 26 | 23 (4/14/5) | 4 (1/2/1) | 3 | — | — | — |
| Nervesystemet | 23 | 81 (27/34/20) | 5 (1/3/1) | — | — | — | — |
| Hormoner og blodsukker | 15 | 77 (16/37/24) | 13 (4/5/4) | — | — | — | — |
| Nyrer, væske og elektrolytter | 19 | 42 (4/22/16) | 11 (3/4/4) | 1 | — | — | — |
| Fordøjelse og abdomen | 12 | 62 (15/29/18) | 4 (1/2/1) | — | — | — | — |
| Patientvurdering | 21 | 47 (9/28/10) | 1 (0/0/1) | 1 | 1 | 2 | — |
| Akut hjertesygdom | 27 | 128 (31/65/32) | 8 (2/2/4) | — | — | — | Unfiltered |
| Akutte luftvejs- og lungesygdomme | 17 | 42 (10/24/8) | 5 (1/2/2) | — | — | 2 | — |
| Hjertestop og genoplivning | 16 | 12 (6/4/2) | — | — | — | — | Unfiltered |
| Infektion og hygiejne | 30 | 154 (24/85/45) | 29 (10/10/9) | 1 | — | — | — |
| Traumatologi | 22 | 103 (16/61/26) | 8 (2/2/4) | — | — | — | — |
| Miljøskader | 14 | — | 3 (1/2/0) | — | 1 | — | — |
| Farmakologi | 44 | 102 (23/43/36) | 6 (2/3/1) | — | 11 | — | — |
| Forgiftninger | 13 | 18 (5/8/5) | 1 (0/0/1) | — | — | — | — |
| Det syge barn | 16 | 19 (4/10/5) | 2 (1/1/0) | — | — | — | — |
| Graviditet og fødsel | 22 | 39 (6/21/12) | 3 (1/1/1) | — | — | — | — |
| Ældre og komplekse patienter | 19 | 21 (3/10/8) | 1 (0/0/1) | — | — | — | — |
| Psykiatri | 13 | 24 (7/16/1) | 1 (0/1/0) | — | — | — | — |
| Kommunikation og psykologi | 20 | 96 (24/61/11) | 1 (1/0/0) | 1 | — | — | — |
| Samtykke og patientrettigheder | 21 | — | — | — | — | — | — |
| Beredskab og skadested | 15 | — | — | — | — | — | — |
| Udstyr og patienttransport | 12 | — | — | — | — | — | — |
| Læring, evidens og kvalitet | 13 | 24 (9/14/1) | — | — | — | — | — |

## Eligibility

- QBank: union of authored direct topic exercises; foundation-only associations stay in the existing lesson practice.
- Cards: existing objective links and audited additional existing deck prompts, exact IDs, reviewed status only; no image/media/held-recording cards. Respiration remains 23 distinct cards across 29 prior topic placements.
- Cases: final emitted variants, existing source links and family association, mapped reading present, no recording image key. Existing educational review is not official clinical approval. The menu conservatively omits recording-bearing and unmapped variants, not existing standalone functionality.
- Guided activities: existing objective-linked VGAS, drug and auscultation lessons. Auscultation is web-only as before.
- ECG: general existing trainer link, explicitly not filtered by subject; no new ECG assets, scoring or held recordings.
- No new clinical content, narration, tracking, paid services or changes to lesson/resume/account progress.

## Recording or mapping exclusions

- Nyrer, væske og elektrolytter: `ekg-potassium-01`.
- Akut hjertesygdom: `ekg-af-elev`, `ekg-af-behandler`, `ekg-af-paramediciner`, `ekg-flutter-elev`, `ekg-flutter-behandler`, `ekg-flutter-paramediciner`, `ekg-block-elev`, `ekg-block-behandler`, `ekg-block-paramediciner`, `ekg-stemi-01`, `ekg-vt-01`, `science-svt-elev`, `science-svt-behandler`, `science-svt-paramediciner`, `science-tdp-elev`, `science-tdp-behandler`, `science-tdp-paramediciner`.
- Hjertestop og genoplivning: `arrest-01`.
