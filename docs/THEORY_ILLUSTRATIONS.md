# Faglig teori — illustration register

Verified against the individual original asset pages on **14 December 2026**. These illustrations are bundled with the development-only theory preview. This register is not independent clinical approval of FlashMedic's labels, exercises or explanations.

## Selection and rights

Three illustrations come directly from Servier Medical Art. Each individual page explicitly identifies **CC BY 4.0**, including commercial reuse and adaptation. The fourth comes directly from NIH BioArt and its individual entry explicitly identifies **Public Domain**. The [NIH BioArt FAQ](https://bioart.niaid.nih.gov/faqs) expressly permits commercial use and says attribution is appreciated for public-domain entries. A generic `.gov` domain was not treated as sufficient evidence of image rights.

The original PNG files are unchanged: no generated anatomy, repainting, removed structures, relabelling within the image, recolouring, cropping or upscaling. FlashMedic places separate Danish annotations over the originals. All four originals include an alpha channel. Presentation must use `contain` and preserve the original aspect ratio so annotation coordinates remain correct.

The combined original payload is **1,398,110 bytes** (approximately 1.33 MiB). No live image requests to Servier, NIH, Wikimedia or other third parties are needed during a lesson. Metro imports the local assets; the existing PWA export and service-worker asset pipeline must retain them. First-load installation still requires network access. Offline availability is checked against the generated application assets.

## Asset register

### `skin-servier`

- **Local file:** `assets/theory/skin-servier.png`
- **Original title:** Skin
- **Creator:** Servier Medical Art / Les Laboratoires Servier
- **Individual source page:** https://smart.servier.com/smart_image/skin/
- **Original download:** https://smart.servier.com/wp-content/uploads/2016/10/peau.png
- **Licence:** Creative Commons Attribution 4.0 International
- **Licence URL:** https://creativecommons.org/licenses/by/4.0/
- **File:** PNG, RGBA, 1282 × 1248 pixels, 433,193 bytes
- **Original SHA-256:** `6609cc621f38566f98faf6ed485adaa17fa2d2190032af70437d94eb47aa1187`
- **Use:** Hud og væv: layer identification, dermal supply and sensation, sweat production, anatomical context for tissue injury. Links to the retained `found-tissue-skin` and burns material.
- **Changes:** Original pixels unchanged. Danish hotspot labels and explanatory text are separate UI layers.
- **Attribution:** “Skin — Servier Medical Art / Les Laboratoires Servier, CC BY 4.0. Danske markeringer og forklaringer tilføjet i FlashMedic.” Link the image title to its source and the licence to its deed.

This is the principal whole-skin illustration. It shows a layered cutaway, vessels, several sensory structures, a sweat gland and duct, a hair follicle and associated gland. The blue dermis and yellow nerve structures are explanatory colours, not the natural appearance of tissue. The relative thickness and positions of structures are schematic; in particular, do not teach that every pressure receptor lies at the illustrated depth. The papillary and reticular dermis are not separately delineated with a reliable visible boundary.

### `skin-epidermis`

- **Local file:** `assets/theory/skin-epidermis.png`
- **Original title:** Skin Cross-Section, BIOART-000677
- **Creator:** Ryan Kissinger, NIAID Visual & Medical Arts
- **Source submission date:** 22 January 2026
- **Individual source page:** https://bioart.niaid.nih.gov/bioart/677
- **Original download:** https://bioart.niaid.nih.gov/api/bioarts/677/files/768488
- **Rights statement:** Public Domain, expressly identified on the individual NIH entry
- **Reuse explanation:** https://bioart.niaid.nih.gov/faqs
- **File:** PNG, RGBA, 2084 × 2084 pixels, 753,535 bytes
- **Original SHA-256:** `9ef76c2c8a0472ac2a091b189ecff6e60150c7863732439fa443004726104f46`
- **Use:** Hud og væv: epidermal cell arrangement, horn layer, basal layer and barrier. Supplements `skin-servier`; not a second decorative overview.
- **Changes:** Original pixels unchanged. Danish hotspot labels and explanatory text are separate UI layers.
- **Credit:** “Skin Cross-Section — Ryan Kissinger / NIAID Visual & Medical Arts, NIH BioArt, public domain. Danske markeringer og forklaringer tilføjet i FlashMedic.” Link the title to the individual entry. NIH credit does not imply endorsement.

This is an illustration, not a histological photograph. It shows detailed epidermal cells, a gland and follicle, isolated vessels and the top of subcutaneous fat. It omits nerve endings and much of the dermal fibre network. The narrow strip of fat at the bottom cannot be used to infer subcutis thickness. The basal-cell layer and the basement membrane must remain distinct concepts.

### `heart-internal`

- **Local file:** `assets/theory/heart-internal.png`
- **Original title:** Heart
- **Creator:** Servier Medical Art / Les Laboratoires Servier
- **Individual source page:** https://smart.servier.com/smart_image/smart-heart-sagittal-overview/
- **Original download:** https://smart.servier.com/wp-content/uploads/2016/10/coeur_11.png
- **Licence:** Creative Commons Attribution 4.0 International
- **Licence URL:** https://creativecommons.org/licenses/by/4.0/
- **File:** PNG, RGBA, 383 × 460 pixels, 98,066 bytes
- **Original SHA-256:** `be3921e58a52f7999e444aa63a6824fb9a7787ebae490f1a486ff123ad45edb7`
- **Use:** Hjerte og kredsløb: chambers, septum, atrioventricular valves, aortic valve and large vessels. Links to retained `heart-anatomy`, circulation and `cardiac-output` material.
- **Changes:** Original pixels unchanged. Danish hotspot labels and explanatory text are separate UI layers.
- **Attribution:** “Heart — Servier Medical Art / Les Laboratoires Servier, CC BY 4.0. Danske markeringer og forklaringer tilføjet i FlashMedic.” Link the title to the source and licence to its deed.

In this opened-heart view, the patient's right side appears on the viewer's left. The drawing shows internal chambers and a muscular septum; vessel colours assist identification and do not encode measured oxygen saturation. The pulmonary valve is not clearly isolated in this particular cutaway, so the registry deliberately has no pulmonary-valve hotspot. Teach its relationship in the blood-flow sequence rather than label a vessel opening as a valve. The original raster resolution is limited; enlargement improves pointer access but cannot add anatomical detail. Do not claim microscopic or high-resolution anatomical fidelity.

### `heart-conduction`

- **Local file:** `assets/theory/heart-conduction.png`
- **Original title:** Heart conduction
- **Creator:** Servier Medical Art / Les Laboratoires Servier
- **Individual source page:** https://smart.servier.com/smart_image/heart-conduction/
- **Original download:** https://smart.servier.com/wp-content/uploads/2016/10/coeur_13.png
- **Licence:** Creative Commons Attribution 4.0 International
- **Licence URL:** https://creativecommons.org/licenses/by/4.0/
- **File:** PNG, RGBA, 383 × 460 pixels, 113,316 bytes
- **Original SHA-256:** `a3a34aee5a77a0db32cb6c7927ea3f17839a40ab9b8864ff6b3f45e31df5480a`
- **Use:** Hjerte og kredsløb: sinus node, AV node, His bundle, bundle branches and Purkinje network; relation between propagation and coordinated contraction.
- **Changes:** Original pixels unchanged. Danish hotspot labels and explanatory text are separate UI layers.
- **Attribution:** “Heart conduction — Servier Medical Art / Les Laboratoires Servier, CC BY 4.0. Danske markeringer og forklaringer tilføjet i FlashMedic.” Link the title to the source and licence to its deed.

This drawing adds a schematic yellow conduction system to an opened-heart view. It is not a map of conduction velocity, a measured electrical signal or an ECG simulation. The anatomical course is simplified, especially across the atria. Descriptions identify the conduction cells as specialised cardiac muscle, not peripheral nerves. The same raster-enlargement limit applies as for `heart-internal`.

## Attribution in the application

The registry is `src/features/theory/learning/illustrations.ts`. Each record includes the original title, creator, source URL, licence URL and a plain-language change notice. The renderer must make this credit reachable from every illustration; a small “Illustration og kilde” disclosure is sufficient if it opens the complete text and links. Source and licence information must also remain readable offline, even though external links naturally require connectivity.

[Servier's attribution guidance](https://smart.servier.com/how-to-cite-servier-medical-art/) and the [CC BY 4.0 deed](https://creativecommons.org/licenses/by/4.0/) were checked. Preserve the credit and change notice when an illustration is reused in another topic. Do not use a blanket “all rights reserved” notice that overrides these asset licences. FlashMedic's application code and original text do not acquire a share-alike obligation from these CC BY assets.

## Annotation design and verification

Hotspot coordinates are percentages of the full uncropped image. Each hotspot has a stable region ID, a Danish name, a neutral spatial description for the non-visual answer option, and a separate functional explanation for learning and feedback. Identification assessments must not expose the anatomical answer through an accessibility label before submission. Guided learning may show it directly.

Only a few relevant markers should be visible in a step. Larger pointer targets may extend around the marker without obscuring neighbouring structures. Keyboard and text-based alternatives are required; tapping a tiny vessel must not be the only way to answer. Use the same coordinates at normal and enlarged sizes.

The functional explanations are original Danish text checked against the following anatomy/physiology references, rather than copied figure legends:

- OpenStax, [Layers of the Skin, section 5.1](https://openstax.org/books/anatomy-and-physiology-2e/pages/5-1-layers-of-the-skin).
- NHLBI, [What the Heart Looks Like](https://www.nhlbi.nih.gov/health/heart/anatomy) and [How Blood Flows through the Heart](https://www.nhlbi.nih.gov/health/heart/blood-flow).
- NHLBI, [How the Heart Beats](https://www.nhlbi.nih.gov/health/heart/heart-beats).
- OpenStax, [Cardiac Muscle and Electrical Activity, section 19.2](https://openstax.org/books/anatomy-and-physiology-2e/pages/19-2-cardiac-muscle-and-electrical-activity).

The current Patienthåndbogen “Huden” page contains an inconsistent Danish description grouping epidermis and dermis under “overhuden”. That wording was not adopted. FlashMedic distinguishes epidermis/overhud from dermis/læderhud, with subcutis beneath the skin.

## Not selected

- NIH BioArt 228 “Human Heart” is explicitly public domain and was inspected, but shows external anatomy rather than the chambers needed for these steps.
- NCI Visuals Online 4604 “Anatomy The Skin” was found on Wikimedia with a public-domain statement. The original NCI page could not be retrieved during this audit; no file from that source was added.
- Wikimedia Commons and AnatomyTOOL are discovery routes, not blanket licences. No asset was selected solely because it appeared on either site. Some older Commons copies of Servier artwork carry different licence metadata; these four selected files were downloaded directly from their verified original publishers.
- The initial two pilots imported no OpenStax illustrations, commercial atlas material, MedEasy/Highlight content or patient photographs. Later individually licensed additions are documented in the separate registers; this statement is not a blanket claim about the expanded catalogue.

## Independent review still required

Before public theory release, an independent anatomy/ambulance educator should verify hotspot placement, all Danish labels, the accessibility descriptions and their assessment fairness, and whether the simplified views teach the intended relationships without misconceptions. The clinical connection to burns needs clinical review separately from the artwork rights check. Browser screenshots, automated tests and AI-assisted source checking do not constitute that approval. Keep the public theory feature flag disabled until the user explicitly approves re-enablement.


## Abdominal depth addition · 15 December 2026

`gi-peritoneum` adds the unchanged **2013 OpenStax College** original `2403 The PeritoneumN.jpg`, individually licensed **CC BY 3.0**. Its [source/licence record](https://commons.wikimedia.org/wiki/File:2403_The_PeritoneumN.jpg) was checked and its exact original downloaded and inspected. The current book edition's licence is not used to infer rights to this older file.

The local original is `assets/theory/peritoneum-openstax-2013.jpg`: 826 × 589 px, 299303 bytes, SHA-256 `465731f09d40e2bf5ad8db4cdd1fbd47a95f70a41811152d907194b9bcba1d22`. Danish labels are separate overlays on the uncropped image. Original English labels remain visible, so the registry marks it **exploration-only**.

The figure explains parietal/visceral membrane surfaces and the potential space between them. It is not a precise anatomical plane, appendix localisation exercise, CT slice or image of inflammation. Coordinates and original integrity are registered in `abdominalIllustrations.ts` and checked by `validateTheoryLearning.ts`. Detailed provenance and claim limits are in [the abdominal source ledger](theory-abdominal-depth-sources.md). Independent anatomical and educational review remains outstanding.

## Eksterne medicinske og molekylære originaler

Se [THEORY_EXTERNAL_ILLUSTRATIONS.md](THEORY_EXTERNAL_ILLUSTRATIONS.md) for nye RCSB PDB, NIH, CDC, OpenStax, Servier og kliniske originalfiler. De seks oprindelige FlashMedic-rasterprincipskitser er fjernet.
