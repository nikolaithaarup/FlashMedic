# Faglig teori: checklist for the redesigned courses

Generated from the actual course data by `npm run report:theory-learning`. The existing LUP mapping is maintained separately in [CURRICULUM_COVERAGE.md](CURRICULUM_COVERAGE.md).

## Release boundary

- [x] Public navigation and old/direct theory URLs are disabled by default.
- [x] Local/isolated preview builds retain the original library and the new courses.
- [x] Production Vercel web builds reject an enabled theory preview flag.
- [x] All original lesson IDs, questions and read flags remain available without migration.
- [x] Selected illustrations have individual reuse/attribution records.
- [ ] Independent anatomy, ambulance-educator and clinical review.
- [ ] Learner evaluation of the two pilots before scaling the design across the curriculum.
- [ ] Explicit owner approval before any public theory release.

## Implemented pilot material

2 subjects, 10 topics, 51 learning steps, 49 distinct questions, 34 source URLs. Counts describe authored material, not proof of educational or clinical approval.

| Subject / topic | Steps | Final tasks | Formats, including formative checks | Illustration references | Review |
| --- | ---: | ---: | --- | --- | --- |
| Hud og væv / Hudens lag og væv | 5 | 4 | anatomy, match, oral, order | skin-servier, skin-epidermis | Independent review required |
| Hud og væv / Sansning, blodforsyning og varme | 4 | 4 | anatomy, choice, multi, oral, short | skin-servier | Independent review required |
| Hud og væv / Når væv bliver skadet | 4 | 4 | choice, match, multi, oral | skin-servier | Independent review required |
| Hud og væv / Forbrænding: fra lag til fund | 5 | 4 | choice, classify, multi, oral, order | skin-servier | Independent review required |
| Hjerte og kredsløb / Hjertets anatomi | 6 | 4 | anatomy, choice, match, oral, short | heart-internal | Independent review required |
| Hjerte og kredsløb / Blodets vej | 5 | 4 | choice, classify, oral, order | heart-internal | Independent review required |
| Hjerte og kredsløb / Fra impuls til hjerteslag | 6 | 4 | anatomy, choice, match, oral, order | heart-conduction, heart-internal | Independent review required |
| Hjerte og kredsløb / Slagvolumen og minutvolumen | 6 | 4 | choice, match, number, oral | — | Independent review required |
| Hjerte og kredsløb / Blodet som transportmiddel | 5 | 4 | match, multi, oral, scale | — | Independent review required |
| Hjerte og kredsløb / Blodtryk og vævenes perfusion | 5 | 4 | choice, multi, oral, order | — | Independent review required |

## Remaining curriculum

A link to a pilot is not a claim that the entire old lesson or LUP learning objective is covered. For example, the skin pilot addresses tissue injury and burn mechanisms but does not replace the complete trauma or environmental-emergencies curriculum.

| Existing subject | Retained lessons | Related redesigned topics | Next work |
| --- | ---: | --- | --- |
| Kroppens grundprincipper | 4 | Hudens lag og væv; Sansning, blodforsyning og varme; Når væv bliver skadet | Review pilot and assess remaining learning objectives |
| Bevægeapparatet | 4 | — | Design and source a complete step-based course |
| Hjerte og kredsløb | 6 | Hjertets anatomi; Blodets vej; Fra impuls til hjerteslag; Slagvolumen og minutvolumen; Blodet som transportmiddel; Blodtryk og vævenes perfusion | Review pilot and assess remaining learning objectives |
| Respiration | 5 | — | Design and source a complete step-based course |
| Nervesystemet | 5 | — | Design and source a complete step-based course |
| Hormoner og blodsukker | 5 | — | Design and source a complete step-based course |
| Nyrer, væske og elektrolytter | 5 | — | Design and source a complete step-based course |
| Fordøjelse og abdomen | 4 | — | Design and source a complete step-based course |
| Patientvurdering | 4 | — | Design and source a complete step-based course |
| Akut hjertesygdom | 4 | — | Design and source a complete step-based course |
| Akutte luftvejs- og lungesygdomme | 4 | — | Design and source a complete step-based course |
| Hjertestop og genoplivning | 4 | — | Design and source a complete step-based course |
| Infektion og hygiejne | 3 | — | Design and source a complete step-based course |
| Traumatologi | 4 | Når væv bliver skadet | Review pilot and assess remaining learning objectives |
| Miljøskader | 4 | Sansning, blodforsyning og varme; Forbrænding: fra lag til fund | Review pilot and assess remaining learning objectives |
| Farmakologi | 4 | — | Design and source a complete step-based course |
| Forgiftninger | 3 | — | Design and source a complete step-based course |
| Det syge barn | 4 | — | Design and source a complete step-based course |
| Graviditet og fødsel | 4 | — | Design and source a complete step-based course |
| Ældre og komplekse patienter | 4 | — | Design and source a complete step-based course |
| Psykiatri | 3 | — | Design and source a complete step-based course |
| Kommunikation og psykologi | 4 | — | Design and source a complete step-based course |
| Samtykke og patientrettigheder | 5 | — | Design and source a complete step-based course |
| Beredskab og skadested | 3 | — | Design and source a complete step-based course |
| Udstyr og patienttransport | 3 | — | Design and source a complete step-based course |
| Læring, evidens og kvalitet | 3 | — | Design and source a complete step-based course |

## Evidence and limits

- Source/claim and review records: [skin](theory-pilot-skin-sources.md), [heart](theory-pilot-heart-sources.md).
- Illustration licences, original hashes, overlay coordinates and limitations: [register](THEORY_ILLUSTRATIONS.md).
- Data model, exact completion semantics, local storage/sync boundary and test commands: [implementation](THEORY_REDESIGN.md).
- Technical checks and AI-assisted answer-key review are separate from independent professional review. Clinical procedures, regional instructions and practical competencies remain subject to their own education and governance.
