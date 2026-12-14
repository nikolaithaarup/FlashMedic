# Kroppens grundprincipper: sources and review record

Checked 14 December 2026. Original Danish teaching and original exercise scenarios. Source verification and automated grading checks do not constitute independent clinical approval.

## Curriculum and teaching sequence

| Guided topic | Existing lesson | Learning boundary | Visuals |
| --- | --- | --- | --- |
| Find vej i kroppen | `found-anatomy-language` | Patient-side orientation; proximal/distal; superficial/deep; clear handover language | Original anterior skeleton, detailed skin section |
| Fra celle til organ | `found-cells-and-transport` | Membrane, organelles, ATP, proteins, tissue/organ hierarchy | Original organelle cutaway and heart section at a different scale |
| Transport over cellemembranen | `found-cells-and-transport` | Selective permeability, diffusion, osmosis, pumps | Cell and enlarged lipid bilayer; the bilayer picture does **not** show channels or pumps |
| Homeostase og kompensation | `found-homeostasis` | Negative feedback; compensation does not remove a cause | Cell, skin effectors, heart, interactive cardiac-output model |

`found-tissue-skin` is covered separately by the existing Hud og væv guided course. Original lesson IDs, read flags and QBank questions are unchanged. The mapping follows the existing repository's U/NORD LUP pages 25 and 31; it is thematic, not an assertion that practical competencies have been assessed.

## Verified claim groups

- Directional terminology and body planes: [OpenStax 1.6](https://openstax.org/books/anatomy-and-physiology-2e/pages/1-6-anatomical-terminology) and [National Cancer Institute, SEER](https://training.seer.cancer.gov/anatomy/body/terminology.html). Patient-side orientation must remain correct when images are reused; originals are not mirrored.
- Cell structure: [NCI cell structure](https://training.seer.cancer.gov/anatomy/cells_tissues_membranes/cells/structure.html), [OpenStax organelles](https://openstax.org/books/anatomy-and-physiology-2e/pages/3-2-the-cytoplasm-and-cellular-organelles), [NCI organisation](https://training.seer.cancer.gov/anatomy/body/). Teaching says **most** body cells have a nucleus; a generalised cell picture is not presented as the appearance of every cell type.
- Membrane transport: [OpenStax 3.1](https://openstax.org/books/anatomy-and-physiology-2e/pages/3-1-the-cell-membrane) and [NCI cell function](https://training.seer.cancer.gov/anatomy/cells_tissues_membranes/cells/function.html). Ion movement depends on an electrochemical gradient. A protein-mediated process can still be passive. Osmosis tasks explicitly restrict permeability and do not infer clinical fluid treatment.
- Regulation: [OpenStax 1.5](https://openstax.org/books/anatomy-and-physiology-2e/pages/1-5-homeostasis), [NCI body functions](https://training.seer.cancer.gov/anatomy/body/functions.html), [OpenStax vascular regulation](https://openstax.org/books/anatomy-and-physiology-2e/pages/20-4-homeostatic-regulation-of-the-vascular-system). The cardiac model is a multiplication relationship with independent inputs, not a compensatory reserve or blood-pressure simulator.

Each teaching step and answer key names its supporting source IDs; those resolve to the URLs, scope and check date in the course file. No OpenStax prose or textbook illustrations are reproduced in this course. Image rights are recorded independently in `THEORY_FOUNDATION_ILLUSTRATIONS.md`.

## Editorial and answer checks

The osmosis prediction states the direction of the concentration difference explicitly, instead of asking the learner to assume an initial equilibrium. The anatomical handover task identifies the thumb side of the forearm, so its lateral position is unambiguous in anatomical position. Choice option order varies while the option IDs and correct-answer keys remain unchanged.

Independent fixtures in `scripts/testTheorySystemsContent.ts` cover patient-side orientation, distal relationships, cell/tissue organisation, organelle functions, ATP, membrane transport, feedback and compensation. Each of the four topics uses two or three distinct illustrations. Body text has a maximum of 55 words per step; responsive layout is checked separately during integration.

## Review still required

- Anatomy educator: overlay locations, Danish terminology, anatomical perspective and sufficiency of examples.
- Ambulance educator: age/level appropriateness, meaningful distractors and oral rubrics, distinction between observation and clinical conclusion.
- Clinical reviewer: the compensation vignette and the limits attached to the model. No treatment threshold, dose or regional delegation is taught here.
- Learner evaluation: matching/selection clarity on phone and desktop and whether each step can be understood without expanding a glossary or source list.
