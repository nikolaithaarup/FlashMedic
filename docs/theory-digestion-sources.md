# Fordøjelse og abdomen: sources and review record

Checked 14 December 2026. All four retained digestive lessons are mapped to guided Elev topics. Original routes, QBank connections and reading records remain intact. Each topic has short teaching steps, complementary licensed visuals, varied formative/final questions and an oral self-assessment rubric.

## Topic and claim mapping

| Guided topic | Retained lesson | Source basis | Assessment emphasis |
| --- | --- | --- | --- |
| Fra måltid til optagelse | `digest-tract` | OpenStax [digestive overview](https://openstax.org/books/anatomy-and-physiology-2e/pages/23-1-overview-of-the-digestive-system), [processes](https://openstax.org/books/anatomy-and-physiology-2e/pages/23-2-digestive-system-processes-and-regulation), [intestines](https://openstax.org/books/anatomy-and-physiology-2e/pages/23-5-the-small-and-large-intestines), [absorption](https://openstax.org/books/anatomy-and-physiology-2e/pages/23-7-chemical-digestion-and-absorption-a-closer-look); [NIDDK overview](https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works) | Small-intestine identification; duodenum/jejunum/ileum order; distinguish movement, chemical breakdown and absorption; connect gastrointestinal loss to fluid history |
| Lever, galdeblære og pancreas | `digest-accessory` | OpenStax [accessory organs](https://openstax.org/books/anatomy-and-physiology-2e/pages/23-6-accessory-organs-in-digestion-the-liver-pancreas-and-gallbladder), [carbohydrate metabolism](https://openstax.org/books/anatomy-and-physiology-2e/pages/24-2-carbohydrate-metabolism); [NCI accessory organs](https://training.seer.cancer.gov/anatomy/digestive/regions/accessory.html); [NIDDK biliary anatomy](https://www.niddk.nih.gov/health-information/digestive-diseases/gallstones/definition-facts) | Separate bile production from storage and emulsification from enzyme activity; distinguish endocrine and exocrine pancreatic destinations; explain the liver after absorption |
| Akutte mavesmerter | `digest-acute-abdomen` | [Lægehåndbogen: acute abdominal pain](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/mave-tarm/symptomer-og-tegn/mavesmerter-hos-voksne-akutte/), [RCUK ABCDE](https://www.resus.org.uk/library/abcde-approach) | Precise timeline and associated symptoms; avoid diagnosis from location alone; reassess deterioration before completing a detailed history; give a descriptive handover |
| Blodig opkastning og melæna | `digest-bleeding` | [Lægehåndbogen: haematemesis/melaena](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/mave-tarm/symptomer-og-tegn/haematemese-og-melaena/); [NIDDK bleeding symptoms](https://www.niddk.nih.gov/health-information/digestive-diseases/gastrointestinal-bleeding/symptoms-causes/), [assessment](https://www.niddk.nih.gov/health-information/digestive-diseases/gastrointestinal-bleeding/diagnosis); [DLS haemoptysis definition](https://lungemedicin.dk/haemoptyse/); [RCUK ABCDE](https://www.resus.org.uk/library/abcde-approach) | Distinguish vomiting, stool and airway bleeding; appearance is not a total blood-loss measure; do not infer stability from coffee-ground appearance; communicate trend and relevant medicines |

The water-loss connection also uses OpenStax [water balance](https://openstax.org/books/anatomy-and-physiology-2e/pages/26-2-water-balance). Every step and question has a source ID resolving to an exact checked URL and scope. No copied textbook prose, proprietary test bank or patient case material was introduced.

## Visual decisions

- The complete digestive overview teaches the path and organ relationships. The pancreas close-up makes duodenum and the pancreatic duct easier to distinguish than on the long overview. The content explicitly says the overview does not show mucosal villi or microvilli.
- The liver/gallbladder view, pancreatic organ view and pancreatic tissue view establish three useful perspectives. Cell colours in the unlabelled islet original are not used to invent an alpha-/beta-cell identification question.
- Normal kidneys help explain the abdominal differential and the effect of gastrointestinal fluid loss. Normal airway and heart anatomy clarify the bleeding source and its possible circulatory effect. These images are never described as scans or photographs of the clinical conditions.
- Identification tasks hide anatomical names until submission and use only registered, unlabelled originals. Attributions and licences remain in the existing image UI. Individual originals are documented in the illustration registers.

## Clinical source scope

The abdominal material teaches information gathering, mechanisms and change in the patient's state. It does not teach a diagnosis from a pain location, a universal abdominal-examination technique, a treatment dose or a destination rule. Clinical observation and reassessment use the RCUK principles without importing UK operational procedures.

Only definitions and source differentiation are taken from the DLS haemoptysis page. Its displayed version is dated 31 August 2024 with a stated review horizon in August 2026; no claim is made that it is a newly revised treatment guideline. No DLS volume-based severity classification or treatment instruction is used. Lægehåndbogen's specific oxygen, fluid, positioning and transport advice is likewise not copied into the teaching path.

Coffee-ground appearance and visible quantity are not used to rule out important bleeding. The course distinguishes clinical deterioration from a complete diagnostic work-up. It does not prescribe transfusion thresholds or establish competence to manage GI bleeding independently.

## Verification and independent review

`scripts/testTheoryRenalDigestiveContent.ts` exercises independently stated anatomical, sequence and mechanism answers. It rejects reversed jejunum/ileum order, insulin sent through the pancreatic duct, bile treated as an enzyme, confused haematemesis/haemoptysis and reassurance from coffee-ground appearance. Danish `melæna` and established Latin/English spellings are accepted; a negated term is rejected.

An anatomy educator should check all GI overlays and pancreatic tissue explanations. An ambulance clinician should review the abdominal deterioration vignette, haemoptysis distinction and handover rubrics. A teacher should evaluate whether the ordering/classification tasks are intuitive on phones and desktop. All topics remain marked `independent-review-required`; a green technical check is not professional approval.
