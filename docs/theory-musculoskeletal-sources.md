# Bevægeapparatet: sources and review record

Checked 14 December 2026. All four existing musculoskeletal lessons are mapped to guided Elev courses. Authored content remains marked `independent-review-required`.

| Topic | Legacy mapping | Source basis | Assessment emphasis |
| --- | --- | --- | --- |
| Knoglen er levende væv | `move-bones` | [Skeletal functions](https://openstax.org/books/anatomy-and-physiology-2e/pages/6-1-the-functions-of-the-skeletal-system), [bone structure](https://openstax.org/books/anatomy-and-physiology-2e/pages/6-3-bone-structure), [fracture repair](https://openstax.org/books/anatomy-and-physiology-2e/pages/6-5-fractures-bone-repair) | Periosteum identification, nonmechanical functions, explaining bleeding under intact skin |
| Led, ledbånd og sener | `move-joints` | [Synovial joints](https://openstax.org/books/anatomy-and-physiology-2e/pages/9-4-synovial-joints), [body movements](https://openstax.org/books/anatomy-and-physiology-2e/pages/9-5-types-of-body-movements), [skeletal muscle](https://openstax.org/books/anatomy-and-physiology-2e/pages/10-2-skeletal-muscle) | Cartilage location, tendon/ligament function, flexion in a stated joint |
| Fra nervesignal til muskelkraft | `move-muscle` | [Muscle structure](https://openstax.org/books/anatomy-and-physiology-2e/pages/10-2-skeletal-muscle), [contraction](https://openstax.org/books/anatomy-and-physiology-2e/pages/10-3-muscle-fiber-contraction-and-relaxation), [muscle tension](https://openstax.org/books/anatomy-and-physiology-2e/pages/10-4-nervous-system-control-of-muscle-tension) | Signal order, contraction types, sliding filaments, limits of one functional finding |
| Den skadede ekstremitet | `move-injury` | [NICE NG37](https://www.nice.org.uk/guidance/ng37/chapter/recommendations), [Danish Lægehåndbogen: compartment syndrome](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/ortopaedi/tilstande-og-sygdomme/oevrige-sygdomme/kompartmentsyndrom/) | Separate circulation/motor/sensation findings; timed documentation; a palpable pulse does not exclude compartment syndrome |

## Specific clinical boundaries

- NICE is used for the evidence-based importance of documented, timed neurovascular findings and limits of individual observations. Its UK treatment pathways are **not** presented as Danish regional instructions.
- Repositioning, splinting, analgesia, fracture reduction, transport decisions and destination rules are outside this foundational course. The text directs procedural decisions to trained competence and local instructions.
- Normal anatomical originals illustrate structure; none is labelled as a photograph of fracture, compartment syndrome or a patient. Captions explicitly identify when the disease process or microscopic mechanism is not shown.
- The course does not teach a universal blood-loss estimate for a fracture or a pressure threshold for compartment syndrome. Those are unsuitable for an unsupported visual shortcut.
- Practical skill and clinical competence are not inferred from a green topic circle. Oral answers are self-assessed against explicit points.

## Independent review queue

An editorial crosshair check placed the bone illustration's cartilage marker on the blue articular surface, rather than the adjacent beige bone. The original image bytes are unchanged. Independent fixtures in `scripts/testTheorySystemsContent.ts` check bone/joint identity and functions, tendon/ligament distinctions, flexion terminology, activation order, contraction types, sliding filaments and the limits of a palpable pulse. All three choice questions have different correct-option positions; IDs and answer keys are unchanged. Each topic has two or three distinct illustrations.

An anatomy educator should verify overlay coordinates and Danish labels, including compact/spongy bone, periosteum, joint capsule and synovium. An ambulance/trauma clinician should review the distal-status vignette, wording around reassessment, and the compartment-syndrome scenario. A teacher should check that the longer documentation choices remain comfortable to compare on a phone.

The originals and licences are recorded in `THEORY_FOUNDATION_ILLUSTRATIONS.md`. No textbook prose, screenshots or proprietary exam questions were copied. The repository's existing LUP mapping is retained and does not certify complete practical curriculum coverage.
