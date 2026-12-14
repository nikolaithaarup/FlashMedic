# Foundation illustration register

Verified and imported: **14 December 2026**. This register covers the foundational expansion after the four skin/heart pilot originals. It records asset provenance and teaching limits; it is **not independent clinical approval**.

## Implementation

The new registry is `src/features/theory/learning/foundationIllustrations.ts`. `foundationIllustrations` contains the Danish labels, neutral spatial alternatives and explanatory reveals. `foundationIllustrationIntegrity` contains `{ sha256, width, height, bytes }` for every ID. Files are bundled locally in `assets/theory/`; neither the lesson player nor a learner needs to contact the image publisher.

All imported files are the exact downloaded original bytes. There has been no generation, repainting, relabelling of source pixels, upscaling, cropping, mirroring, compression or format conversion. One publisher original is JPEG (`resp-pleura.jpg`); the other originals are PNG. Danish markers are separate UI elements. Coordinates are percentages of the complete original: `(0,0)` is the top left and `(100,100)` the bottom right. The renderer must use the contained image rectangle, not the surrounding component bounds, and preserve the same coordinate system in enlargement.

## Rights and attribution

- Direct Servier downloads: each **individual image page** below displayed CC BY 4.0 when checked. Creator: Servier Medical Art / Les Laboratoires Servier. The current [official use guide](https://smart.servier.com/using-smart-images-what-you-can-do/) permits teaching/commercial reuse with attribution. These are parts of lessons, not a republished standalone image collection.
- `resp-alveolar-wall`: the [individual NIH BioArt record 14](https://bioart.niaid.nih.gov/bioart/14) explicitly identifies **Public Domain**, creator Ryan Kissinger, NIAID Visual & Medical Arts, and credit Courtesy of NIAID. Rights are based on that record, not on an assumption that all NIH-hosted work is public domain. The [BioArt FAQ](https://bioart.niaid.nih.gov/faqs) supplies the use guidance.
- `body-cell`: the [individual original-file record](https://commons.wikimedia.org/w/index.php?title=File:Example_of_animal_cell_1_-_Nucleus_Nucleolus_Golgi_apparatus_--_Smart-Servier.png&oldid=1236895763) identifies Laboratoires Servier and explicitly provides **CC BY 3.0** for this PNG. That is the displayed licence, not the different licence attached to a separate JPEG. The publisher's [original Flickr record](https://www.flickr.com/photos/serviermedicalart/10086674976/) also identifies Servier Medical Art and links to CC BY 2.0. The Commons original is used unchanged under the explicit file-specific CC BY 3.0 grant; no broader current website licence is inferred for it.
- `resp-pleura`: this is the **2013 OpenStax/Cenveo original**, not an image taken from a currently NC-SA textbook. Its [individual Commons record and fixed revision](https://commons.wikimedia.org/w/index.php?title=File:2313_The_Lung_Pleurea.jpg&oldid=1049933406) describe the June 2013 Anatomy & Physiology release and explicitly record CC BY 3.0. The original JPEG's embedded copyright metadata names **Cenveo** and links to **CC BY 3.0 United States**. The app preserves that more specific attribution and licence URL. The original file history dates its upload to 14 December 2013; the checksum below fixes the exact imported bytes. The current textbook licence does not supply permission for this import and is not being used as its rights basis.

The player must show creator, original title, source link, licence link and the statement that source pixels are unchanged while Danish overlays were added. Those fields are included in every entry. No publisher endorsement, partnership or medical approval is implied. Preserve the licence notice when extracting or redistributing one of these assets.

## Teaching and assessment limits

Every file was visually inspected before import. A high resolution is not automatically a better teaching choice: the sources include both organ overviews and separate microscopic/structural views to answer different questions. Several PNGs are small originals and should not be advertised as photographic or limitless-zoom imagery.

`resp-pleura` retains English labels and `body-cell` retains French labels. Both are marked `assessmentUse: "exploration-only"` and must not appear in an anatomy identification question. Their Danish explanations are used for learning. Other images have no answer labels baked into the image, although publisher callout lines may remain. Neutral spatial alternatives describe location without supplying the target's name.

An editorial crosshair inspection of all 23 originals on 14 December 2026 identified and corrected two marker placements: `locomotor-bone/cartilage` now sits on the blue articular layer at (93, 9); `renal-nephron/peritubular-vessels` now sits on a coloured capillary branch at (55, 49), rather than transparent space. All 23 files matched the registered SHA-256, byte count and image dimensions (8,148,205 bytes in total). These checks concern file integrity and visible placement; independent anatomy and clinical review remains required.

These are anatomical **illustrations**, not clinical photographs or patient data. They cannot establish injury depth, airway patency, thyroid function, perfusion, a neurological lesion or a diagnosis. Tall images (neuron, digestive route, long bone and muscle) need focused steps/enlargement rather than dense simultaneous marker lists. The supplied alt text explicitly notes mixed views, omitted structures and scale limitations where relevant.

Pending independent clinical/teaching review: exact overlay placements, Danish terminology, selection of relevant structures for each objective, question answer keys, and usability of each focus group at phone and desktop sizes. Licence/source checks and hash validation do not replace that review. The validated UI must not claim clinical approval from this register.

## Medical references for overlay explanations

The artist's figure establishes which structures are visible. Functional Danish explanations were independently written against basic anatomy/physiology references, not copied from a competitor or from image-generator output. Treatment and regional action instructions are outside this asset register.

- [NCI SEER: cell structure](https://training.seer.cancer.gov/anatomy/cells_tissues_membranes/cells/structure.html) and [OpenStax 3.2: organelles](https://openstax.org/books/anatomy-and-physiology-2e/pages/3-2-the-cytoplasm-and-cellular-organelles): membrane, nucleus, cytoplasm, organelles and protein handling.
- [OpenStax 6.3: bone structure](https://openstax.org/books/anatomy-and-physiology-2e/pages/6-3-bone-structure), [9.4: synovial joints](https://openstax.org/books/anatomy-and-physiology-2e/pages/9-4-synovial-joints), and the foundation/musculoskeletal course source lists: compact/spongy bone, marrow/periosteum, joint lining/cartilage and muscle hierarchy.
- [OpenStax 22.2: lungs/pleura](https://openstax.org/books/anatomy-and-physiology-2e/pages/22-2-the-lungs), [NHLBI: respiratory system](https://www.nhlbi.nih.gov/health/lungs/respiratory-system), and the respiration course source list: gas-exchange surfaces, ventilation/perfusion and pleural relations.
- The nervous-system course's verified anatomy source list: cell/axon/myelin and major brain structures. Source-image orientation was checked separately from the page slug.
- [OpenStax 25.4: microscopic kidney anatomy](https://openstax.org/books/anatomy-and-physiology-2e/pages/25-4-microscopic-anatomy-of-the-kidney) and the renal course source list: renal corpuscle, tubules and separate blood/filtrate pathways.
- [NCI SEER: digestive accessory organs](https://training.seer.cancer.gov/anatomy/digestive/regions/accessory.html), [OpenStax 17.9: endocrine pancreas](https://openstax.org/books/anatomy-and-physiology-2e/pages/17-9-the-endocrine-pancreas), [17.4: thyroid](https://openstax.org/books/anatomy-and-physiology-2e/pages/17-4-the-thyroid-gland), and [17.6: adrenals](https://openstax.org/books/anatomy-and-physiology-2e/pages/17-6-the-adrenal-glands): gland/duct/blood distinction and endocrine anatomy. No percentage of islet cell types is taught from this drawing and no unkeyed colour is assigned a hormone.

These references are used for factual checking of original teaching text. No current OpenStax illustrations, figures with separate third-party rights, or NC-SA visual material were downloaded under that reference use.

## Asset inventory

| ID | Original dimensions | Bytes | Licence |
| --- | ---: | ---: | --- |
| `body-cell` | 5494 × 3459 | 3,048,207 | CC BY 3.0 |
| `body-membrane` | 625 × 227 | 112,364 | CC BY 4.0 |
| `body-orientation` | 499 × 1191 | 224,135 | CC BY 4.0 |
| `resp-airways` | 876 × 653 | 217,387 | CC BY 4.0 |
| `resp-lungs` | 443 × 545 | 49,628 | CC BY 4.0 |
| `resp-alveoli` | 527 × 718 | 146,140 | CC BY 4.0 |
| `resp-alveolar-wall` | 2041 × 2029 | 576,190 | Public domain |
| `resp-pleura` | 1925 × 1450 | 865,581 | CC BY 3.0 US |
| `neuro-brain` | 580 × 592 | 202,249 | CC BY 4.0 |
| `neuro-brain-sagittal` | 539 × 488 | 112,946 | CC BY 4.0 |
| `neuro-neuron` | 2657 × 5005 | 1,006,044 | CC BY 4.0 |
| `locomotor-bone` | 227 × 989 | 88,598 | CC BY 4.0 |
| `locomotor-joint` | 261 × 482 | 84,839 | CC BY 4.0 |
| `locomotor-muscle` | 240 × 889 | 47,867 | CC BY 4.0 |
| `locomotor-fibers` | 1105 × 485 | 145,872 | CC BY 4.0 |
| `renal-kidney` | 717 × 410 | 187,849 | CC BY 4.0 |
| `renal-nephron` | 570 × 825 | 101,988 | CC BY 4.0 |
| `gi-digestive` | 665 × 2499 | 334,753 | CC BY 4.0 |
| `gi-liver` | 550 × 423 | 46,983 | CC BY 4.0 |
| `endocrine-pancreas` | 562 × 460 | 87,712 | CC BY 4.0 |
| `endocrine-islet` | 354 × 382 | 96,831 | CC BY 4.0 |
| `endocrine-thyroid` | 539 × 488 | 56,618 | CC BY 4.0 |
| `endocrine-adrenal` | 636 × 661 | 307,424 | CC BY 4.0 |

**23 new originals; 8,148,205 bytes (7.77 MiB).** The four pilot originals remain separate and unchanged.

## Individual provenance and marker map

### body-cell

**Cellen og dens organeller** · `body-cell.png` · 5494 × 3459 · 3,048,207 bytes.

- Creator: Servier Medical Art / Les Laboratoires Servier.
- Publisher title: Example of animal cell 1 – Nucleus Nucleolus Golgi apparatus.
- [Individual source record](https://commons.wikimedia.org/wiki/File:Example_of_animal_cell_1_-_Nucleus_Nucleolus_Golgi_apparatus_--_Smart-Servier.png) · [exact original download](https://upload.wikimedia.org/wikipedia/commons/2/22/Example_of_animal_cell_1_-_Nucleus_Nucleolus_Golgi_apparatus_--_Smart-Servier.png) · [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).
- SHA-256: `4ada76535b4627c0e0949614bd9394db9c1d5d7c059599e5ed3d5c527cf24b02`.

Generalized animal cell, not a specimen or a universal human-cell shape. Publisher callout arrows remain. The high-resolution original is the largest new asset (3.05 MB); it avoids inventing organelle detail when enlarged.

| Region ID | Danish label | x (%) | y (%) | Neutral location alternative |
| --- | --- | ---: | ---: | --- |
| `membrane` | Cellemembran | 83 | 54 | Den dobbelte række gule hoveder langs figurens højre kant. |
| `nucleus` | Cellekerne | 41 | 43 | Den store, mørkerosa struktur til venstre for midten, med grønne tråde indeni. |
| `mitochondrion` | Mitokondrie | 68 | 45 | Den lyserøde, ovale struktur til højre for kernen, med folder langs indersiden. |
| `cytoplasm` | Cytoplasma | 61 | 65 | Det lysegule område inde i cellen, mellem de afgrænsede strukturer. |
| `golgi` | Golgiapparat | 39 | 25 | De blå, buede sække over og til venstre for den store rosa struktur. |
| `rough-er` | Ru endoplasmatisk retikulum | 43 | 60 | De rosa, foldede sække under den store centrale struktur, med mørke prikker på overfladen. |
| `ribosomes` | Ribosomer | 52 | 64 | Gruppen af små, mørklilla prikker nedenfor og til højre for de foldede sække. |

### body-membrane

**Membranens fosfolipidlag** · `body-membrane.png` · 625 × 227 · 112,364 bytes.

- Creator: Servier Medical Art / Les Laboratoires Servier.
- Publisher title: Cell membrane.
- [Individual source record](https://smart.servier.com/smart_image/cell-membrane-16/) · [exact original download](https://smart.servier.com/wp-content/uploads/2016/10/membrane_3D_01.png) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- SHA-256: `436b434e20dea7030d69f8089e9b9f01cc1d70cce2111997f6d92120a114377a`.

The original shows phospholipids only. It does not show channel proteins, transporters, receptors or cholesterol. Do not mark an unpictured channel.

| Region ID | Danish label | x (%) | y (%) | Neutral location alternative |
| --- | --- | ---: | ---: | --- |
| `hydrophilic-heads` | Hydrofile hoveder | 45 | 33 | De runde, lyse dele langs den øverste forkant. |
| `hydrophobic-tails` | Hydrofobe haler | 45 | 58 | De smalle, blå kæder mellem de to rækker lyse hoveder. |
| `bilayer` | Fosfolipiddobbeltlag | 80 | 56 | Hele det lodrette snit, fra den øverste række hoveder til den nederste. |

### body-orientation

**Skelettet set forfra** · `body-orientation.png` · 499 × 1191 · 224,135 bytes.

- Creator: Servier Medical Art / Les Laboratoires Servier.
- Publisher title: Skeleton.
- [Individual source record](https://smart.servier.com/smart_image/skeleton-face/) · [exact original download](https://smart.servier.com/wp-content/uploads/2016/10/squelette_03.png) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- SHA-256: `682843af6d775bead38c7ddd7d41117655670f9ddc7866047729b06f9f6f92bc`.

Anterior view. Patient right is image left; thumbs point laterally. Soft tissues and some skeletal detail, including the sternum, are absent. Use the existing skin cutaway for superficial/deep tissue relationships.

| Region ID | Danish label | x (%) | y (%) | Neutral location alternative |
| --- | --- | ---: | ---: | --- |
| `skull` | Kranie | 50 | 7 | Den afrundede knoglestruktur øverst med øjenhuler og tænder. |
| `ribs` | Ribben | 35 | 25 | De buede knogler, som afgår fra midten af den øvre krop. |
| `spine` | Rygsøjle | 50 | 37 | Rækken af korte knogledele langs kroppens midte, lige over bækkenet. |
| `pelvis` | Bækken | 59 | 44 | Den brede knoglering under den nederste del af rygsøjlen. |
| `right-shoulder` | Højre skulder | 26 | 20 | Overgangen mellem overarm og brystkasse øverst til venstre i tegningen. |
| `right-elbow` | Højre albue | 19 | 37 | Leddet midt på armen til venstre i tegningen. |
| `right-wrist` | Højre håndled | 11 | 51 | De små knogler ved overgangen til hånden til venstre i tegningen. |
| `right-femur` | Højre lårben | 36 | 60 | Den lange knogle mellem bækken og knæ til venstre i tegningen. |
| `left-femur` | Venstre lårben | 64 | 60 | Den lange knogle mellem bækken og knæ til højre i tegningen. |

### resp-airways

**Luftveje og synkevej i hoved og hals** · `resp-airways.png` · 876 × 653 · 217,387 bytes.

- Creator: Servier Medical Art / Les Laboratoires Servier.
- Publisher title: Swallowing System.
- [Individual source record](https://smart.servier.com/smart_image/swallowing-system/) · [exact original download](https://smart.servier.com/wp-content/uploads/2023/05/swallowing-system.png) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- SHA-256: `71d8b6759f368831aedd2b64e766495fd97709d2d8e1e774486c6a3b94f61e80`.

Sagittal head/neck; anterior is image left. The figure illustrates anatomy at rest, not an airway-management technique or a diagnostic test of airway patency.

| Region ID | Danish label | x (%) | y (%) | Neutral location alternative |
| --- | --- | ---: | ---: | --- |
| `nasal-cavity` | Næsehule | 27 | 17 | Det store, rosa hulrum over den vandrette knogleplade i venstre del af billedet. |
| `oral-cavity` | Mundhule | 29 | 32 | Rummet under ganen og over den store stribede struktur i venstre side. |
| `tongue` | Tunge | 30 | 49 | Den store, røde muskelstruktur med buede striber nederst til venstre. |
| `pharynx` | Svælg | 50 | 47 | Den lodrette passage bag den store røde struktur, foran hvirvelsøjlen. |
| `epiglottis` | Epiglottis · strubelåg | 47 | 65 | Den smalle, buede lyseblå struktur under den røde muskelmasse, med spidsen rettet opad. |
| `larynx` | Larynx · strubehoved | 47 | 80 | Passagen i den nedre, forreste del af halsen, omgivet af lys brusk og foran den smalle bageste vej. |
| `trachea` | Trachea · luftrør | 49 | 96 | Den forreste passage, som fortsætter ned gennem billedets nederste kant. |
| `oesophagus` | Oesophagus · spiserør | 56.6 | 94 | Den smalle bageste passage ved nederste kant, lige foran knoglerne i højre side. |

### resp-lungs

**Fra næse og svælg til lunger** · `resp-lungs.png` · 443 × 545 · 49,628 bytes.

- Creator: Servier Medical Art / Les Laboratoires Servier.
- Publisher title: Conducting Zone.
- [Individual source record](https://smart.servier.com/smart_image/conducting-zone/) · [exact original download](https://smart.servier.com/wp-content/uploads/2024/01/Conducting-Zone.png) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- SHA-256: `1d7fdc14543bb88632c814bdae4a643e9bacd4be06adce53d983bd734c14a519`.

Mixed head-side/thorax-front overview. Neither the two pleural layers nor the diaphragm is visible here; use resp-pleura. Airway level is deliberately broad.

| Region ID | Danish label | x (%) | y (%) | Neutral location alternative |
| --- | --- | ---: | ---: | --- |
| `nose` | Næsehule | 39 | 20 | Det lille rosa rum i hovedets forreste del, over mundåbningen. |
| `pharynx` | Svælg | 47 | 29 | Passagen bag næse og mund, før det lodrette rør i halsen. |
| `trachea` | Trachea | 50 | 48 | Det lodrette rør midt i halsen og den øvre brystkasse. |
| `main-bronchi` | Hovedbronkier | 51 | 62 | Den første store forgrening af det lodrette rør inde i brystkassen. |
| `right-lung` | Højre lunge | 37 | 69 | Det rosa organ til venstre i brystkassen på tegningen. |
| `left-lung` | Venstre lunge | 67 | 68 | Det rosa organ til højre i brystkassen på tegningen. |

### resp-alveoli

**Små luftveje, alveoler og kapillærnet** · `resp-alveoli.png` · 527 × 718 · 146,140 bytes.

- Creator: Servier Medical Art / Les Laboratoires Servier.
- Publisher title: Intrapulmonary airways.
- [Individual source record](https://smart.servier.com/smart_image/intrapulmonary-airways-lungs/) · [exact original download](https://smart.servier.com/wp-content/uploads/2016/10/poumon_10.png) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- SHA-256: `f762d720cbd0b2762419d5bdf8deef99b644d22399d9a4c512a7401ef5a47c07`.

Shows a small airway and alveolar clusters with a capillary net. It is not a histological section and does not resolve type I/type II cells. Red/blue blood colours are conventions, not literal blood colours.

| Region ID | Danish label | x (%) | y (%) | Neutral location alternative |
| --- | --- | ---: | ---: | --- |
| `bronchiole` | Lille luftvej | 22 | 31 | Det lyse, forgrenede rør øverst til venstre, før de runde klynger. |
| `alveoli` | Alveoler | 72 | 55 | Klyngen af små, lyserøde udposninger i den øvre højre del. |
| `capillary-bed` | Kapillærnet | 78 | 84 | Det fine røde og blå net omkring klyngen nederst til højre. |
| `pulmonary-arteriole` | Tilførende lungekar | 35 | 49 | Det blå kar, som følger luftvejens venstre side ned mod klyngerne. |
| `pulmonary-venule` | Fraførende lungekar | 40 | 49 | Det røde kar ved siden af det blå, langs den centrale luftvej. |

### resp-alveolar-wall

**Alveolevæg og blod-luft-barriere** · `resp-alveolar-wall.png` · 2041 × 2029 · 576,190 bytes.

- Creator: Ryan Kissinger · NIAID Visual & Medical Arts.
- Publisher title: Alveoli · BIOART-000014.
- [Individual source record](https://bioart.niaid.nih.gov/bioart/14) · [exact original download](https://bioart.niaid.nih.gov/api/bioarts/14/files/626749) · [Public domain](https://bioart.niaid.nih.gov/faqs).
- SHA-256: `0844bbdecb2a89ec9b568219473a046266bcc3a879052b4735f73f88d022b5f0`.

Publisher explicitly identifies AT1, AT2, RBC and alveolar macrophage in the individual record. Cell thicknesses are exaggerated. Cilia appear in the upstream airway, not on type I alveolar epithelium. The upper right circular artery is not the adjacent alveolar capillary.

| Region ID | Danish label | x (%) | y (%) | Neutral location alternative |
| --- | --- | ---: | ---: | --- |
| `alveolus` | Alveolens luftrum | 32 | 54 | Det store hvide rum i den nederste venstre del, inden for den tynde væg. |
| `type-1` | Type I-pneumocyt | 21 | 82 | Den lange, tynde orange celle ved bunden af det store hvide rum. |
| `type-2` | Type II-pneumocyt | 61 | 65 | Den grønne, mere fyldige celle med lilla kerne ved rummets højre væg. |
| `capillary` | Kapillær | 31 | 92 | Den smalle hvide passage uden for det store rum, langs billedets nederste del. |
| `erythrocyte` | Erytrocyt | 69 | 78 | Den røde, afrundede skive i den skrå passage nederst til højre. |
| `macrophage` | Alveolær makrofag | 46 | 77 | Den lilla, uregelmæssige celle med udløbere inde i det store hvide rum. |
| `airway` | Luftvej mod alveolen | 35 | 21 | Den lodrette hvide passage øverst til venstre, beklædt med flere firkantede celler. |

### resp-pleura

**Pleura, brystvæg og diaphragma** · `resp-pleura.jpg` · 1925 × 1450 · 865,581 bytes.

- Creator: OpenStax College / Cenveo.
- Publisher title: 2313 The Lung Pleurea · Anatomy & Physiology (2013).
- [Individual source record](https://commons.wikimedia.org/wiki/File:2313_The_Lung_Pleurea.jpg) · [exact original download](https://upload.wikimedia.org/wikipedia/commons/0/0d/2313_The_Lung_Pleurea.jpg) · [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/).
- SHA-256: `688d885d0ecb300c1dc3984a0b42a129f2c6ead6514839189b0824149e6dc135`.

Original English labels remain in the image. assessmentUse is exploration-only: never use for blind anatomy identification. The inset exaggerates the normal pleural separation. No new pixels or translated labels were painted over the original.

| Region ID | Danish label | x (%) | y (%) | Neutral location alternative |
| --- | --- | ---: | ---: | --- |
| `lung` | Lunge | 46 | 35 | Det store rosa organ bag brystvæggen i hovedfigurens højre side. |
| `diaphragm` | Diaphragma · mellemgulv | 34 | 72 | Den stribede, kuppelformede muskel under lungen i hovedfiguren. |
| `intercostal-muscles` | Interkostalmuskler | 22 | 40 | De rosa, stribede felter mellem de lyse, buede knogler til venstre. |
| `visceral-pleura` | Pleura visceralis | 90.5 | 46.5 | Den tynde, lyse grænse nærmest det rosa lungevæv nederst i det forstørrede udsnit. |
| `parietal-pleura` | Pleura parietalis | 90.5 | 31.1 | Den lyse linje nærmest brystvæggen ved den øverste vandrette pil i udsnittet. |
| `pleural-space` | Pleurahule | 91.9 | 47 | Den smalle stribe mellem de to lyse lag i det forstørrede udsnit. |

### neuro-brain

**Hjernens ydre opbygning** · `neuro-brain.png` · 580 × 592 · 202,249 bytes.

- Creator: Servier Medical Art / Les Laboratoires Servier.
- Publisher title: Brain.
- [Individual source record](https://smart.servier.com/smart_image/smart-brain-overview/) · [exact original download](https://smart.servier.com/wp-content/uploads/2016/10/Cerveau_beau.png) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- SHA-256: `80906dee37b63b8817d16dffcd870101ed9ca70ed0b49528aa8ddc92fc94db65`.

External lateral view; anterior is image right. Only visible large structures are marked. Do not turn a surface hotspot into a claim that one function belongs to a single isolated brain region.

| Region ID | Danish label | x (%) | y (%) | Neutral location alternative |
| --- | --- | ---: | ---: | --- |
| `cerebrum` | Storhjerne | 59 | 31 | Den største, foldede del øverst i figuren. |
| `cerebellum` | Lillehjerne | 30 | 70 | Den mindre, tæt foldede del nederst til venstre, bag den nedadgående stilk. |
| `brainstem` | Hjernestamme | 46 | 83 | Den aflange del, der fortsætter nedad foran den lille, foldede del. |

### neuro-brain-sagittal

**Hjernen i et medialt snit** · `neuro-brain-sagittal.png` · 539 × 488 · 112,946 bytes.

- Creator: Servier Medical Art / Les Laboratoires Servier.
- Publisher title: Brain.
- [Individual source record](https://smart.servier.com/smart_image/whole-brain/) · [exact original download](https://smart.servier.com/wp-content/uploads/2016/10/cerveau_zones.png) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- SHA-256: `6d8ffdd7dcb2a31a4db7612b78d706a4ec28ec86c3abf0daa85d332897e47411`.

The selected whole-brain image is a medial sagittal view with cerebellum and brainstem. A different publisher slug brain-sagittal-overview was rejected because inspection showed a coronal section. Slugs are not accepted as anatomical verification.

| Region ID | Danish label | x (%) | y (%) | Neutral location alternative |
| --- | --- | ---: | ---: | --- |
| `cerebrum` | Storhjerne | 77 | 22 | Den store grå, foldede del omkring de farvede strukturer. |
| `corpus-callosum` | Corpus callosum · hjernebjælke | 61 | 30 | Den brede, laksefarvede bue over den røde ovale struktur. |
| `thalamus` | Thalamus | 52 | 45 | Den røde, ovale struktur nær midten, under den brede bue. |
| `hypothalamus` | Hypothalamus | 57 | 54 | Det lille, blågrønne område under den røde ovale struktur og over den hængende grønne del. |
| `pituitary` | Hypofyse | 62 | 63 | Den lille, grønne struktur, der hænger under hjernens centrale dele. |
| `cerebellum` | Lillehjerne | 25 | 73 | Den foldede brunrosa del nederst til venstre, med et lyst forgrenet indre. |
| `brainstem` | Hjernestamme | 45 | 74 | Den lyserøde, nedadgående del foran den foldede struktur nederst til venstre. |
| `spinal-cord` | Overgang til rygmarv | 42 | 96 | Den smalle fortsættelse ned gennem figurens nederste kant. |

### neuro-neuron

**Nervecelle med myeliniseret axon** · `neuro-neuron.png` · 2657 × 5005 · 1,006,044 bytes.

- Creator: Servier Medical Art / Les Laboratoires Servier.
- Publisher title: Neuron.
- [Individual source record](https://smart.servier.com/smart_image/neuron/) · [exact original download](https://smart.servier.com/wp-content/uploads/2016/10/neurone01.png) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- SHA-256: `4e33cf7e3486e2464016c03d639df394efcfe9cf80a6e36ba422f1fb90e4c513`.

Myelinated multipolar-neuron schematic, not every neuronal type. Full original is tall; the enlarged view is needed for detailed exploration. Myelin comes from glia; a node is a gap between sheaths, not the nucleus or a synapse.

| Region ID | Danish label | x (%) | y (%) | Neutral location alternative |
| --- | --- | ---: | ---: | --- |
| `dendrites` | Dendritter | 30 | 27 | De forgrenede gule udløbere omkring den store, øvre cellekrop. |
| `soma` | Cellekrop · soma | 56 | 40 | Den brede gule del omkring de indre strukturer, før den lange nedadgående udløber. |
| `nucleus` | Cellekerne | 55 | 30 | Den store, runde lilla struktur inde i den øvre del af cellen. |
| `axon` | Axon | 53.6 | 65 | Den smalle gule kerne gennem midten af de nederste lilla segmenter. |
| `myelin` | Myelinskede | 56 | 57 | Det lilla omslag omkring den lange udløber, neden for cellekroppen. |
| `node` | Ranviersk indsnøring | 53.6 | 61 | Det lille mellemrum mellem to lilla omslag, hvor den gule udløber er fri. |
| `terminals` | Axonterminaler | 72 | 97 | De udvidede gule ender på forgreningerne helt nederst. |

### locomotor-bone

**En rørknogles opbygning** · `locomotor-bone.png` · 227 × 989 · 88,598 bytes.

- Creator: Servier Medical Art / Les Laboratoires Servier.
- Publisher title: Bone structure.
- [Individual source record](https://smart.servier.com/smart_image/smart-bone/) · [exact original download](https://smart.servier.com/wp-content/uploads/2016/10/os_01.png) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- SHA-256: `c9db0e4792b3a3bc4a02041ad35b0bb8a62ce2f57bc6b7e4569c682dd8e22ce4`.

Thin tall original (227 px wide). Suitable for a compact long-bone overview, not unlimited high-resolution zoom. The marrow colour is not a clinical classification of red/yellow marrow. No fracture mechanism is depicted.

| Region ID | Danish label | x (%) | y (%) | Neutral location alternative |
| --- | --- | ---: | ---: | --- |
| `spongy` | Spongiøs knogle | 68 | 7 | Det porøse, plettede væv inde i den øverste afrundede ende. |
| `compact` | Kompakt knogle | 30 | 47 | Den tætte, lysegule væg langs venstre side af skaftets åbning. |
| `marrow` | Marvhule | 44 | 55 | Det centrale hulrum i skaftet med en lyserød cylinder i åbningen. |
| `periosteum` | Periost · knoglehinde | 35 | 67 | Det tynde lag, der er tegnet løftet til side fra skaftets yderside. |
| `cartilage` | Ledbrusk | 93 | 9 | Det blå lag langs højre kant af den øverste afrundede ende. |
| `blood-vessels` | Blodkar i knoglen | 40 | 42 | De røde og blå forgreninger i skaftets øverste åbning. |

### locomotor-joint

**Et synovialled i snit** · `locomotor-joint.png` · 261 × 482 · 84,839 bytes.

- Creator: Servier Medical Art / Les Laboratoires Servier.
- Publisher title: Normal joint.
- [Individual source record](https://smart.servier.com/smart_image/normal-joint/) · [exact original download](https://smart.servier.com/wp-content/uploads/2016/10/Articulation_normale.png) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- SHA-256: `8124342bc46c1f350cd5cb2490dc1a72a69c2117d35085cd14c3b035fd70fd27`.

Generic synovial joint, not a named knee/shoulder. Original is 261 px wide. Joint cavity/lining thickness is exaggerated; no cruciate ligament, meniscus or particular capsular ligament is present.

| Region ID | Danish label | x (%) | y (%) | Neutral location alternative |
| --- | --- | ---: | ---: | --- |
| `cartilage` | Ledbrusk | 49 | 49 | Det lyseblå lag langs den øverste knogles nederste flade. |
| `joint-space` | Ledhule med synovialvæske | 49 | 51 | Den smalle rosa spalte mellem de to lyseblå ledflader. |
| `capsule` | Ledkapsel | 94 | 46 | Det yderste grå lag, som buer omkring leddet til højre. |
| `synovium` | Synovialmembran | 87 | 44 | Det rosa lag på indersiden af den grå kapsel til højre. |
| `spongy` | Spongiøs knogle | 49 | 31 | Det gulbrune, porøse område inde i den øverste knogleende. |

### locomotor-muscle

**Muskelbug og sener** · `locomotor-muscle.png` · 240 × 889 · 47,867 bytes.

- Creator: Servier Medical Art / Les Laboratoires Servier.
- Publisher title: Muscle.
- [Individual source record](https://smart.servier.com/smart_image/smart-muscle/) · [exact original download](https://smart.servier.com/wp-content/uploads/2016/10/Muscle_4.png) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- SHA-256: `f275e88f30031ecea676e349fb7d050b18d56a795adf8a4d1f87ef9c0b703d17`.

Generic muscle/tendon illustration with no attached bones or nerve. Do not infer the specific muscle, origin/insertion, joint action or agonist/antagonist pair. Region IDs proximal/distal are retained for stable content references; labels say upper/lower because body attachment is absent.

| Region ID | Danish label | x (%) | y (%) | Neutral location alternative |
| --- | --- | ---: | ---: | --- |
| `muscle-belly` | Muskelbug | 57 | 49 | Den brede, røde del midt i figuren, med langsgående fibre. |
| `proximal-tendon` | Øvre senede tilhæftning | 40 | 8 | Det smalle, lyse væv øverst til venstre, før det røde væv bliver bredt. |
| `distal-tendon` | Nedre sene | 55 | 95 | Det lyse, tilspidsede væv i figurens nederste ende. |

### locomotor-fibers

**Muskelfibre og myofibriller** · `locomotor-fibers.png` · 1105 × 485 · 145,872 bytes.

- Creator: Servier Medical Art / Les Laboratoires Servier.
- Publisher title: Muscle fiber.
- [Individual source record](https://smart.servier.com/smart_image/smart-muscles/) · [exact original download](https://smart.servier.com/wp-content/uploads/2016/10/Muscleanat_2.png) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- SHA-256: `b3e8e99c22ae0e1814a51dd5a430164530eb9d69d87925e243023877cf6ee013`.

Distinguish an entire multinucleated muscle cell from its many myofibrils. The protruding cylinder is a muscle fibre; small profiles within its end are myofibrils. Do not identify an exact actin/myosin band that is not individually resolved.

| Region ID | Danish label | x (%) | y (%) | Neutral location alternative |
| --- | --- | ---: | ---: | --- |
| `muscle-fiber` | Muskelfiber | 88 | 73 | Den enkelte, lange cylinder, som er trukket frem til højre. |
| `nuclei` | Cellekerner | 33 | 46 | De ovale fordybninger langs overfladen af de lange celler til venstre. |
| `striations` | Tværstribning | 83 | 72 | De mørke og lyse tværgående bånd på den fremtrukne cylinder. |
| `myofibrils` | Myofibriller | 96 | 72 | De mange små, runde profiler i endefladen helt til højre. |

### renal-kidney

**Nyrer, kar og afløb** · `renal-kidney.png` · 717 × 410 · 187,849 bytes.

- Creator: Servier Medical Art / Les Laboratoires Servier.
- Publisher title: Kidney.
- [Individual source record](https://smart.servier.com/smart_image/kidney-overview/) · [exact original download](https://smart.servier.com/wp-content/uploads/2016/10/rein_03.png) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- SHA-256: `ba1b9421b2ddf4f96647d25587402a51af888d40b3ef21c7fd436d52187f661d`.

Two cut kidneys and simplified large vessels. This is an organ-scale view; no individual glomerulus can be selected here. The renal pelvis and ureter are urine pathways, not blood vessels.

| Region ID | Danish label | x (%) | y (%) | Neutral location alternative |
| --- | --- | ---: | ---: | --- |
| `cortex` | Nyrebark · cortex | 96 | 45 | Det yderste rosa vævsbånd lige inden for den mørke kant på nyren til højre. |
| `medulla` | Nyremarv · medulla | 84 | 22 | En af de lyse, trekantede områder inde i nyren til højre. |
| `pelvis` | Nyrebækken | 69 | 54 | Det gule, tragtformede hulrum mod indersiden af nyren til højre. |
| `ureter` | Ureter · urinleder | 66 | 88 | Det smalle gule rør, som fortsætter nedad fra den højre nyre på tegningen. |
| `renal-artery` | Nyrearterie | 62 | 38 | Det røde kar fra midtens røde hovedkar ind mod nyren til højre. |
| `renal-vein` | Nyrevene | 35 | 43 | Det blå kar mellem nyren til venstre og det store blå kar i midten. |

### renal-nephron

**Nefron og tilhørende blodkar** · `renal-nephron.png` · 570 × 825 · 101,988 bytes.

- Creator: Servier Medical Art / Les Laboratoires Servier.
- Publisher title: Nephron.
- [Individual source record](https://smart.servier.com/smart_image/smart-nephron/) · [exact original download](https://smart.servier.com/wp-content/uploads/2016/10/nephron_02.png) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- SHA-256: `31b06efdd108e7f8f276867dcb256be83e6cae477bac94b5ee6799f967291542`.

Tubules and vessels are schematic and not to scale. Do not infer exact cortical/medullary borders, fluid flows, transporter locations or hormone concentrations from the artwork alone. Collecting ducts receive fluid from multiple nephrons.

| Region ID | Danish label | x (%) | y (%) | Neutral location alternative |
| --- | --- | ---: | ---: | --- |
| `glomerulus` | Glomerulus | 26 | 18 | Den røde karnøgle inde i den gule skål øverst til venstre. |
| `bowman` | Bowmans kapsel | 18 | 18 | Den skålformede gule struktur, som omslutter den røde karnøgle. |
| `proximal` | Proksimal tubulus | 38 | 5 | Det snoede gule rør øverst, umiddelbart efter skålen til venstre. |
| `loop` | Henles slynge | 57 | 74 | Den lange gule U-formede bøjning ned gennem figurens midte. |
| `distal` | Distal tubulus | 72 | 16 | Det snoede gule rør øverst til højre, før det længere forløb mod det store rør. |
| `collecting-duct` | Samlerør | 92 | 79 | Det brede, næsten lodrette gule rør langs figurens højre kant. |
| `peritubular-vessels` | Kar omkring tubuli | 55 | 49 | De røde og blå forgreninger omkring den lange gule slynge. |

### gi-digestive

**Fordøjelseskanalens sammenhæng** · `gi-digestive.png` · 665 × 2499 · 334,753 bytes.

- Creator: Servier Medical Art / Les Laboratoires Servier.
- Publisher title: Complete digestive apparatus.
- [Individual source record](https://smart.servier.com/smart_image/complete-overview-digestive-apparatus/) · [exact original download](https://smart.servier.com/wp-content/uploads/2016/10/syst_dig_complet_detachable.png) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- SHA-256: `787243a7efabcb2dc5ec9b5a42ea52733c1260497ca6e44a291ffb556b6c5124`.

Very tall overview from mouth to rectum, with head in a different view from the abdominal organs. Use as a route map plus focused organ illustrations; do not make a learner identify small structures in a tiny whole-image view.

| Region ID | Danish label | x (%) | y (%) | Neutral location alternative |
| --- | --- | ---: | ---: | --- |
| `mouth` | Mundhule | 34 | 20 | Rummet i hovedets nederste forreste del øverst på figuren. |
| `oesophagus` | Oesophagus · spiserør | 54 | 34 | Det lange, smalle rosa rør fra halsen til organerne længere nede. |
| `stomach` | Ventrikel · mavesæk | 72 | 59 | Det store buede rosa hulorgan lige under den brede mørke struktur. |
| `liver` | Lever | 29 | 51 | Den brede mørkrosa struktur øverst til venstre i bugorganernes del. |
| `pancreas` | Pancreas · bugspytkirtel | 42 | 66 | Det gule væv i bøjningen under mavesækken. |
| `small-intestine` | Tyndtarm | 48 | 80 | De sammenfoldede rosa tarmslynger centralt i den nederste del. |
| `colon` | Colon · tyktarm | 87 | 80 | Det bredere, segmenterede rør langs ydersiden af de centrale tarmslynger. |
| `rectum` | Rectum · endetarm | 49 | 95 | Det sidste brede rosa rør nederst, før figurens spidse afslutning. |

### gi-liver

**Lever, galdeblære og galdevej** · `gi-liver.png` · 550 × 423 · 46,983 bytes.

- Creator: Servier Medical Art / Les Laboratoires Servier.
- Publisher title: Liver and gallbladder.
- [Individual source record](https://smart.servier.com/smart_image/liver-and-gallbladder/) · [exact original download](https://smart.servier.com/wp-content/uploads/2016/10/foie_vesicule.png) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- SHA-256: `4769ba659b015920ac960fe06c41d66ef9751fe97ad757e861928126e932bfcf`.

Shows selected liver/extrahepatic biliary relations, not all ducts or liver segments. The gallbladder stores/concentrates bile; hepatocytes produce it.

| Region ID | Danish label | x (%) | y (%) | Neutral location alternative |
| --- | --- | ---: | ---: | --- |
| `liver` | Lever | 31 | 27 | Det store mørkrosa organ, som fylder det meste af billedets øverste del. |
| `gallbladder` | Galdeblære | 25 | 59 | Den grønne pæreformede sæk på undersiden til venstre for midten. |
| `bile-duct` | Galdegang | 41 | 77 | Det smalle grønne rør, som fortsætter nedad fra den grønne sæk og leverporten. |

### endocrine-pancreas

**Pancreas og udførselsgang** · `endocrine-pancreas.png` · 562 × 460 · 87,712 bytes.

- Creator: Servier Medical Art / Les Laboratoires Servier.
- Publisher title: Pancreas Anatomy and Physiology.
- [Individual source record](https://smart.servier.com/smart_image/pancreas-anatomy-and-physiology-2/) · [exact original download](https://smart.servier.com/wp-content/uploads/2025/09/Pancreas-Anatomy-and-Physiology-2.png) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- SHA-256: `28dc3921cfe67831e9854a84b10e1907760e37ce43679a374ab0bb3763dda3df`.

Macro view showing pancreas, duct, duodenum and spleen. Endocrine islets cannot be identified at this scale. Hormones travel through blood, not the pancreatic duct.

| Region ID | Danish label | x (%) | y (%) | Neutral location alternative |
| --- | --- | ---: | ---: | --- |
| `pancreas` | Pancreas · bugspytkirtel | 64 | 38 | Det gule, aflange kirtelvæv, som løber fra venstre mod højre. |
| `pancreatic-duct` | Pancreas' udførselsgang | 45 | 39 | Det grønligt tegnede, forgrenede rør inde i kirtlens åbne del. |
| `duodenum` | Duodenum · tolvfingertarm | 20 | 56 | Det rosa C-formede hulorgan omkring kirtlens venstre ende. |
| `spleen` | Milt | 88 | 21 | Det mørklilla organ ved den gule kirtels højre ende i billedet. |

### endocrine-islet

**Endokrint og eksokrint væv i pancreas** · `endocrine-islet.png` · 354 × 382 · 96,831 bytes.

- Creator: Servier Medical Art / Les Laboratoires Servier.
- Publisher title: Pancreas – Islet of Langerhans.
- [Individual source record](https://smart.servier.com/smart_image/islet-of-langerhans/) · [exact original download](https://smart.servier.com/wp-content/uploads/2016/10/langerhans_01.png) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- SHA-256: `695edc9bc469fb10c8bb11ea0792900db7a7ff0db62679de62d3695b4b522636`.

An islet amid exocrine acini. No reliable alpha/beta/delta colour key is supplied on the source page, so individual endocrine cell colours are intentionally not named or tested. The general islet/acinar/duct distinction is visible.

| Region ID | Danish label | x (%) | y (%) | Neutral location alternative |
| --- | --- | ---: | ---: | --- |
| `islet` | Langerhansk ø | 48 | 52 | Den store centrale gruppe af rosa og farvede celler. |
| `acini` | Eksokrine acini | 74 | 68 | Rosetten af gule celler omkring et lille centrum nederst til højre. |
| `duct` | Lille udførselsgang | 12 | 27 | Det smalle orange rør, der fortsætter ud fra rosetten øverst til venstre. |
| `capillary` | Lille blodkar | 55 | 31 | Den lille røde, ovale profil lige over den centrale cellegruppe. |

### endocrine-thyroid

**Thyroidea på halsens forside** · `endocrine-thyroid.png` · 539 × 488 · 56,618 bytes.

- Creator: Servier Medical Art / Les Laboratoires Servier.
- Publisher title: Normal thyroid.
- [Individual source record](https://smart.servier.com/smart_image/normal-thyroid/) · [exact original download](https://smart.servier.com/wp-content/uploads/2016/10/Thyroide_normale.png) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- SHA-256: `4c105837296364c95842dbe1dac588d4ef86a8f97731434c96fd96afcc160e52`.

Thyroid location on anterior neck, with thyroid cartilage and trachea as landmarks. Parathyroid glands and histological follicles are not shown. Patient right is image left.

| Region ID | Danish label | x (%) | y (%) | Neutral location alternative |
| --- | --- | ---: | ---: | --- |
| `thyroid` | Thyroidea · skjoldbruskkirtel | 43 | 70 | Den rosa lap til venstre for det midterste rør, under den blå struktur. |
| `laryngeal-cartilage` | Skjoldbrusk | 50 | 54 | Den blå skjoldformede struktur øverst i halsens anatomiske udsnit. |
| `trachea` | Trachea | 50 | 86 | Det blå rør med vandrette ringe, som fortsætter ned under den rosa kirtel. |

### endocrine-adrenal

**Binyrebark og binyremarv** · `endocrine-adrenal.png` · 636 × 661 · 307,424 bytes.

- Creator: Servier Medical Art / Les Laboratoires Servier.
- Publisher title: Adrenal gland.
- [Individual source record](https://smart.servier.com/smart_image/adrenal-mid-sagittal/) · [exact original download](https://smart.servier.com/wp-content/uploads/2016/10/Adrenal-gland.png) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- SHA-256: `7f5380bf4157f8fa09e93cc58e42781ea8beca2c2f74e7dff5177498bf35db25`.

Enlarged adrenal tissue section, not the gland position above a kidney. Cortex zones and medulla are visible, with neural/vascular connections. Zone colours and thicknesses are schematic; a diagnosis or hormone level cannot be inferred.

| Region ID | Danish label | x (%) | y (%) | Neutral location alternative |
| --- | --- | ---: | ---: | --- |
| `cortex` | Binyrebark | 83 | 43 | Det brede område af lilla, blå og grønne cellelag under det lyse yderlag. |
| `glomerulosa` | Zona glomerulosa | 65 | 22 | De små lilla cellegrupper umiddelbart under det yderste lyse lag. |
| `fasciculata` | Zona fasciculata | 63 | 44 | De lange, blå cellesøjler i den brede midterste zone. |
| `reticularis` | Zona reticularis | 61 | 66 | De grønne cellegrupper under de lange blå søjler. |
| `medulla` | Binyremarv | 62 | 81 | De gule cellegrupper nær den store blå passage nederst. |
| `sympathetic-fibres` | Sympatiske nervefibre | 49 | 87 | De tynde gule forgreninger, som kommer ind fra venstre mod cellerne nederst. |

## Reproducing the import checks

Use the narrow theory validator, which compares each bundled file with `foundationIllustrationIntegrity`. It must check JPEG dimensions for `resp-pleura.jpg` as well as PNG headers, and verify that every anatomy question refers to an allowed illustration/region. The immutable-file manifest is the reference for byte preservation; a changed file needs a fresh review and documented source, not a casual hash update.

Downloading was performed directly from the individual publisher PNG links, the NIH record's observed file API, or the exact Commons original-file links. No proxy bypass or authenticated medical image library was used. Rejected candidates stayed in scratch research: a cell image showing only vesicles, an unrelated coronal brain image, a very basic unipolar neuron and an unkeyed isolated endocrine-cell cluster were not bundled.
