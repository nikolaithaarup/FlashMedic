# Spørgsmålsbank og flashcards · redaktionel kontrol

Kør `node --import tsx scripts/validateQuestionBank.ts --update-review` for at opdatere rapporten. Den almindelige validering kontrollerer, at den er ajour. [Udgangspunktet](../scripts/lib/questionBankBaseline.json) indeholder id’er og de to søgekriterier fra 0cea6746. Alle oprindelige spørgsmål har bevaret id og korrekt svarposition i kildedata. Appen blander valgmulighederne ved visning.

## Fortolkning

L angiver et entydigt længste korrekt svar. A angiver en distraktor med ordet altid, aldrig, udelukkende, kun eller ingen. O markerer et korrekt svar på mindst seks tegn, der genfindes i spørgsmålet. F angiver en forklaring på under 52 tegn eller en gentagelse af svaret. K markerer et opslag på en generel indgangsside i banken eller mangel på en direkte HTTPS-adresse på et kort. M angiver manglende direkte henvisning til guidet teori. G markerer en begrundelse, der genbruges på flere kort, og U angiver manglende kildeangivelse.

Ordene absolute, dose-threshold og protocol følger [den eksisterende indholdskontrol](../scripts/lib/contentQuality.ts). Læs det enkelte spørgsmål og alle svar i sammenhæng. Tal, fagtermer og korte beregninger kan få et signal uden at være fejl. En tankestreg betyder ingen af disse signaler. Den siger intet om klinisk godkendelse, kildens aktualitet, regionale beføjelser eller praktisk kunnen.

## Spørgsmålsbank

Alle 566 spørgsmål er med, herunder de 561 oprindelige. I den oprindelige gruppe på 452 direkte spørgsmål er L ændret fra 201 til 144 og A fra 85 til 56. Af 231 oprindelige id’er med mindst ét af de to signaler har 166 fortsat L eller A. Alle supplerende spørgsmål er kontrolleret med samme kriterier og vises i tabellen. Selvstændig klinisk og instruktørfaglig godkendelse udestår.

| Fag | Signaler | Antal | Id'er |
| --- | --- | ---: | --- |
| Akut medicin | A | 1 | `th-clin-orthopnoea` |
| Akut medicin | L | 14 | `aku-10`, `aku-14`, `aku-20`, `aku-21`, `aku-23`, `aku-28`, `aku-32`, `th-clin-acs-symptoms`, `th-clin-heart-failure-course`, `th-clin-heat-consciousness`, `th-clin-poison-information`, `th-found-abdo-differential`, `th-found-bleed-compensation`, `th-found-hypo-recurrence` |
| Akut medicin | L M | 1 | `aku-18` |
| Akut medicin | – | 38 | `aku-01`, `aku-02`, `aku-03`, `aku-04`, `aku-05`, `aku-06`, `aku-07`, `aku-08`, `aku-09`, `aku-11`, `aku-12`, `aku-13`, `aku-15`, `aku-16`, `aku-17`, `aku-19`, `aku-22`, `aku-24`, `aku-25`, `aku-26`, `aku-27`, `aku-29`, `aku-30`, `aku-31`, `aku-33`, `aku-34`, `aku-35`, `aku-36`, `aku-37`, `th-clin-anaphylaxis-abc`, `th-clin-anaphylaxis-trigger`, `th-clin-co-cluster`, `th-clin-co-exposure-time`, `th-clin-cold-shivering`, `th-clin-drowning-definition`, `th-clin-poison-paracetamol-history`, `th-clin-sepsis-organ`, `th-clin-sepsis-temperature` |
| Anatomi | L | 4 | `ana-06`, `ana-21`, `th-found-endocrine-exocrine`, `th-found-occipital` |
| Anatomi | M | 4 | `ana-15`, `ana-20`, `ana-25`, `ana-27` |
| Anatomi | – | 32 | `ana-01`, `ana-02`, `ana-03`, `ana-04`, `ana-05`, `ana-07`, `ana-08`, `ana-09`, `ana-10`, `ana-11`, `ana-12`, `ana-13`, `ana-14`, `ana-16`, `ana-17`, `ana-18`, `ana-19`, `ana-22`, `ana-23`, `ana-24`, `ana-26`, `ana-28`, `ana-29`, `th-found-absorption`, `th-found-adrenal-medulla`, `th-found-bone-living`, `th-found-bone-marrow`, `th-found-crossed-motor`, `th-found-dermis`, `th-found-flexion`, `th-found-position`, `th-found-proximal` |
| Beredskab og skadested | L | 4 | `ber-06`, `ber-10`, `ber-12`, `ber-15` |
| Beredskab og skadested | L A | 5 | `ber-03`, `ber-04`, `ber-08`, `ber-13`, `ber-14` |
| Beredskab og skadested | – | 7 | `ber-01`, `ber-02`, `ber-05`, `ber-07`, `ber-09`, `ber-11`, `th-clin-drowning-safety` |
| EKG | A M | 1 | `ekg-27` |
| EKG | L | 2 | `ekg-23`, `th-clin-rhythm-patient` |
| EKG | L A | 1 | `ekg-16` |
| EKG | L M | 5 | `ekg-10`, `ekg-12`, `ekg-14`, `ekg-20`, `ekg-22` |
| EKG | M | 12 | `ekg-05`, `ekg-06`, `ekg-07`, `ekg-08`, `ekg-09`, `ekg-11`, `ekg-13`, `ekg-15`, `ekg-17`, `ekg-18`, `ekg-19`, `ekg-21` |
| EKG | – | 7 | `ekg-01`, `ekg-02`, `ekg-03`, `ekg-04`, `ekg-24`, `ekg-25`, `ekg-26` |
| Farmakologi | L | 5 | `far-02`, `far-07`, `far-13`, `far-27`, `far-42` |
| Farmakologi | M | 1 | `far-20` |
| Farmakologi | – | 37 | `far-01`, `far-03`, `far-04`, `far-05`, `far-06`, `far-08`, `far-09`, `far-10`, `far-11`, `far-12`, `far-14`, `far-15`, `far-16`, `far-17`, `far-18`, `far-19`, `far-21`, `far-22`, `far-23`, `far-24`, `far-25`, `far-26`, `far-28`, `far-29`, `far-30`, `far-31`, `far-32`, `far-33`, `far-34`, `far-35`, `far-36`, `far-37`, `far-38`, `far-39`, `far-40`, `far-41`, `th-clin-drug-units` |
| Fysiologi | A | 2 | `fys-16`, `fys-19` |
| Fysiologi | L | 11 | `fys-07`, `fys-11`, `fys-17`, `fys-28`, `fys-35`, `th-found-actin`, `th-found-barrier`, `th-found-myelin`, `th-found-oedema-volume`, `th-found-peristalsis`, `th-found-synapse` |
| Fysiologi | L A | 3 | `fys-23`, `fys-24`, `fys-37` |
| Fysiologi | – | 45 | `fys-01`, `fys-02`, `fys-03`, `fys-04`, `fys-05`, `fys-06`, `fys-08`, `fys-09`, `fys-10`, `fys-12`, `fys-13`, `fys-14`, `fys-15`, `fys-18`, `fys-20`, `fys-21`, `fys-22`, `fys-25`, `fys-26`, `fys-27`, `fys-29`, `fys-30`, `fys-31`, `fys-32`, `fys-33`, `fys-34`, `fys-36`, `th-clin-cold-exposure`, `th-found-afferent`, `th-found-atp`, `th-found-autonomic-targets`, `th-found-bile-role`, `th-found-cortisol`, `th-found-diffusion`, `th-found-feedback`, `th-found-hormone-feedback`, `th-found-hormone-target`, `th-found-isometric`, `th-found-motor-unit`, `th-found-osmosis`, `th-found-raas-trigger`, `th-found-reabsorption`, `th-found-sympathetic`, `th-found-thyroid`, `th-found-water-budget` |
| Geriatri og komplekse patienter | A | 5 | `ger-03`, `ger-04`, `ger-09`, `ger-13`, `ger-14` |
| Geriatri og komplekse patienter | L | 5 | `ger-02`, `ger-06`, `ger-10`, `ger-15`, `th-prof-delir-new-change` |
| Geriatri og komplekse patienter | L A | 5 | `ger-05`, `ger-07`, `ger-11`, `ger-12`, `th-prof-palliative-orders` |
| Geriatri og komplekse patienter | – | 5 | `ger-01`, `ger-08`, `ger-16`, `th-prof-fall-anticoag`, `th-prof-palliation-goals` |
| Hjertestop og genoplivning | A | 1 | `th-clin-drowning-ventilation` |
| Hjertestop og genoplivning | L | 3 | `hlr-01`, `hlr-09`, `hlr-15` |
| Hjertestop og genoplivning | – | 13 | `hlr-02`, `hlr-03`, `hlr-04`, `hlr-05`, `hlr-06`, `hlr-07`, `hlr-08`, `hlr-10`, `hlr-11`, `hlr-12`, `hlr-13`, `hlr-14`, `hlr-16` |
| Hygiejne og smitteforebyggelse | A K | 1 | `hyg-07` |
| Hygiejne og smitteforebyggelse | K | 2 | `hyg-01`, `hyg-08` |
| Hygiejne og smitteforebyggelse | L A K | 2 | `hyg-03`, `hyg-06` |
| Hygiejne og smitteforebyggelse | L K | 5 | `hyg-02`, `hyg-04`, `hyg-05`, `hyg-09`, `hyg-10` |
| Kommunikation og teamsamarbejde | A | 3 | `kom-06`, `kom-08`, `kom-09` |
| Kommunikation og teamsamarbejde | L | 9 | `kom-01`, `kom-04`, `kom-07`, `kom-10`, `kom-12`, `kom-13`, `kom-15`, `th-prof-colleague-support`, `th-prof-stress-attention` |
| Kommunikation og teamsamarbejde | – | 10 | `kom-02`, `kom-03`, `kom-05`, `kom-11`, `kom-14`, `th-prof-autism-support`, `th-prof-chart`, `th-prof-development-choice`, `th-prof-grief-silence`, `th-prof-interpreter` |
| Mikrobiologi | A M | 1 | `mik-12` |
| Mikrobiologi | L | 5 | `mik-04`, `mik-06`, `mik-10`, `mik-13`, `mik-15` |
| Mikrobiologi | L A | 2 | `mik-05`, `mik-09` |
| Mikrobiologi | L K | 1 | `mik-19` |
| Mikrobiologi | L M | 2 | `mik-03`, `mik-17` |
| Mikrobiologi | M | 3 | `mik-07`, `mik-08`, `mik-18` |
| Mikrobiologi | – | 7 | `mik-01`, `mik-02`, `mik-11`, `mik-14`, `mik-16`, `mik-20`, `mik-21` |
| Patientsikkerhed og lovgivning | A | 2 | `sik-07`, `sik-14` |
| Patientsikkerhed og lovgivning | L | 13 | `sik-01`, `sik-04`, `sik-05`, `sik-06`, `sik-08`, `sik-09`, `sik-10`, `th-clin-drug-unclear-order`, `th-prof-consent-withdrawal`, `th-prof-precision`, `th-prof-randomization`, `th-prof-source-pico`, `th-prof-source-version` |
| Patientsikkerhed og lovgivning | L A | 6 | `sik-02`, `sik-11`, `sik-13`, `sik-15`, `sik-16`, `sik-17` |
| Patientsikkerhed og lovgivning | L M | 1 | `th-prof-study-retrieval` |
| Patientsikkerhed og lovgivning | – | 13 | `sik-03`, `sik-12`, `th-prof-age16`, `th-prof-coercion-documents`, `th-prof-delegation-limit`, `th-prof-median`, `th-prof-observation`, `th-prof-pdsa-small`, `th-prof-ppv`, `th-prof-range`, `th-prof-relative-risk`, `th-prof-safeguarding-uncertainty`, `th-prof-uth-clinical` |
| Patofysiologi | A | 3 | `pat-12`, `pat-20`, `pat-24` |
| Patofysiologi | L | 9 | `pat-01`, `pat-02`, `pat-03`, `pat-06`, `pat-13`, `pat-14`, `pat-15`, `pat-19`, `pat-25` |
| Patofysiologi | L A | 1 | `pat-26` |
| Patofysiologi | M | 2 | `pat-18`, `pat-22` |
| Patofysiologi | – | 14 | `pat-04`, `pat-05`, `pat-07`, `pat-08`, `pat-09`, `pat-10`, `pat-11`, `pat-16`, `pat-17`, `pat-21`, `pat-23`, `pat-27`, `th-found-aki-obstruction`, `th-found-euglycaemic-ketoacidosis` |
| Præhospital vurdering | A | 4 | `pra-02`, `pra-10`, `pra-18`, `pra-26` |
| Præhospital vurdering | L | 15 | `pra-01`, `pra-03`, `pra-05`, `pra-06`, `pra-15`, `pra-17`, `pra-20`, `pra-21`, `pra-25`, `pra-29`, `pra-30`, `pra-32`, `pra-33`, `th-clin-history-timeline`, `th-found-abdo-history` |
| Præhospital vurdering | L A | 4 | `pra-07`, `pra-14`, `pra-19`, `pra-24` |
| Præhospital vurdering | O | 1 | `pra-34` |
| Præhospital vurdering | – | 17 | `pra-04`, `pra-08`, `pra-09`, `pra-11`, `pra-12`, `pra-13`, `pra-16`, `pra-22`, `pra-23`, `pra-27`, `pra-28`, `pra-31`, `th-clin-airway-secretions`, `th-clin-co-measurement`, `th-clin-measurement-context`, `th-clin-poison-priority`, `th-found-abdo-redflag` |
| Psykiatri og psykologi | L | 7 | `psy-06`, `psy-11`, `psy-12`, `psy-13`, `psy-15`, `psy-16`, `th-prof-suicide-transfer` |
| Psykiatri og psykologi | L A | 1 | `psy-04` |
| Psykiatri og psykologi | – | 9 | `psy-01`, `psy-02`, `psy-03`, `psy-05`, `psy-07`, `psy-08`, `psy-09`, `psy-10`, `psy-14` |
| Pædiatri og obstetrik | L | 8 | `pob-16`, `pob-25`, `pob-26`, `th-prof-child-overview`, `th-prof-child-parent`, `th-prof-dehydration-child`, `th-prof-fever-contact`, `th-prof-seizure-record` |
| Pædiatri og obstetrik | M | 1 | `pob-12` |
| Pædiatri og obstetrik | – | 30 | `pob-01`, `pob-02`, `pob-03`, `pob-04`, `pob-05`, `pob-06`, `pob-07`, `pob-08`, `pob-09`, `pob-10`, `pob-11`, `pob-13`, `pob-14`, `pob-15`, `pob-17`, `pob-18`, `pob-19`, `pob-20`, `pob-21`, `pob-22`, `pob-23`, `pob-24`, `pob-27`, `pob-28`, `pob-29`, `th-prof-birth-stages`, `th-prof-child-perfusion`, `th-prof-ectopic-hidden`, `th-prof-newborn-effect`, `th-prof-preeclampsia` |
| Traumatologi | L | 3 | `th-clin-chest-compartments`, `tra-13`, `tra-19` |
| Traumatologi | – | 34 | `th-clin-burn-circumferential`, `th-clin-burn-depth`, `th-clin-chest-reassessment`, `th-clin-electric-history`, `th-clin-hidden-bleeding`, `th-clin-spine-priority`, `th-clin-trauma-mechanism`, `tra-01`, `tra-02`, `tra-03`, `tra-04`, `tra-05`, `tra-06`, `tra-07`, `tra-08`, `tra-09`, `tra-10`, `tra-11`, `tra-12`, `tra-14`, `tra-15`, `tra-16`, `tra-17`, `tra-18`, `tra-20`, `tra-21`, `tra-22`, `tra-23`, `tra-24`, `tra-25`, `tra-26`, `tra-27`, `tra-28`, `tra-29` |
| Udstyr og patienttransport | L | 6 | `uds-03`, `uds-05`, `uds-06`, `uds-07`, `uds-08`, `uds-09` |
| Udstyr og patienttransport | L A | 3 | `uds-01`, `uds-02`, `uds-04` |
| Udstyr og patienttransport | – | 1 | `th-prof-oxygen-reserve` |
| VGAS og biokemi | L | 2 | `vga-06`, `vga-25` |
| VGAS og biokemi | L A M | 2 | `vga-14`, `vga-20` |
| VGAS og biokemi | L M | 5 | `vga-01`, `vga-07`, `vga-13`, `vga-15`, `vga-17` |
| VGAS og biokemi | M | 11 | `vga-02`, `vga-04`, `vga-05`, `vga-08`, `vga-09`, `vga-10`, `vga-16`, `vga-18`, `vga-21`, `vga-23`, `vga-26` |
| VGAS og biokemi | – | 6 | `vga-03`, `vga-11`, `vga-12`, `vga-19`, `vga-22`, `vga-24` |

## Kladder i det medfølgende kortsæt

Samtlige 543 kladder blandt 1994 kort er udelukket fra den mundtlige prøve. 0 mangler en kildeangivelse, 104 mangler et direkte HTTPS-link, og 477 har en gentaget begrundelse. Et dokumentnavn kan være en kildeangivelse uden at være en offentlig webadresse. Se også [farmakologi](FLASHCARD_MANUAL_REVIEW_FARMAKOLOGI.md), [hjertestop og andre akutte tilstande](FLASHCARD_MANUAL_REVIEW_AKUTTE_TILSTANDE.md) og [fordelingen ved prøve](EXAM_BLUEPRINT.md).

| Fag | Signaler | Antal | Id'er |
| --- | --- | ---: | --- |
| Akutte tilstande | K G | 42 | `akutabdo_019`, `akutabdo_020`, `akutbinyre_014`, `akutbinyre_018`, `akutbinyre_020`, `akutdia_012`, `akutdia_013`, `akutdia_018`, `akutkoro_006`, `akutkoro_012`, `akutkoro_018`, `akutkoro_019`, `akutkoro_020`, `anafy_014`, `anafy_020`, `aorta_013`, `aorta_020`, `apop_014`, `apop_020`, `forgift_005`, `forgift_008`, `forgift_010`, `forgift_017`, `htraume_005`, `htraume_007`, `htraume_008`, `htraume_010`, `htraume_018`, `krampe_002`, `meningo_007`, `meningo_008`, `meningo_009`, `meningo_010`, `meningo_013`, `meningo_014`, `meningo_015`, `meningo_016`, `meningo_018`, `meningo_020`, `obstetrisk_004`, `obstetrisk_008`, `obstetrisk_020` |
| Akutte tilstande | K G M | 13 | `ebola_003`, `ebola_007`, `ebola_011`, `ebola_013`, `ebola_014`, `ebola_017`, `ebola_020`, `tonsil_001`, `tonsil_006`, `tonsil_008`, `tonsil_012`, `tonsil_016`, `tonsil_020` |
| Akutte tilstande | K G M absolute | 3 | `ebola_009`, `tonsil_009`, `tonsil_015` |
| Akutte tilstande | K G M absolute protocol | 4 | `ebola_018`, `grovrep_006`, `grovrep_009`, `tonsil_014` |
| Akutte tilstande | K G M protocol | 13 | `grovrep_001`, `grovrep_002`, `grovrep_003`, `grovrep_004`, `grovrep_007`, `grovrep_008`, `grovrep_010`, `grovrep_011`, `grovrep_012`, `grovrep_013`, `grovrep_014`, `grovrep_015`, `grovrep_018` |
| Akutte tilstande | K G absolute | 9 | `anafy_011`, `anafy_018`, `aorta_009`, `htraume_004`, `htraume_006`, `htraume_015`, `meningo_011`, `meningo_017`, `obstetrisk_013` |
| Akutte tilstande | K G absolute dose-threshold | 2 | `akutbinyre_011`, `anafy_009` |
| Akutte tilstande | K G absolute protocol | 1 | `htraume_019` |
| Akutte tilstande | K G dose-threshold | 4 | `akutbinyre_002`, `htraume_009`, `krampe_006`, `meningo_012` |
| Akutte tilstande | K G dose-threshold protocol | 2 | `akutkoro_013`, `htraume_011` |
| Akutte tilstande | K G protocol | 11 | `akutabdo_011`, `akutbinyre_015`, `anafy_013`, `anafy_016`, `aorta_011`, `aorta_014`, `apop_012`, `krampe_009`, `meningo_019`, `obstetrisk_009`, `obstetrisk_016` |
| Akutte tilstande | M | 5 | `hjst_006`, `hjst_007`, `hjst_009`, `hjst_012`, `hjst_017` |
| Akutte tilstande | M absolute | 2 | `hjst_016`, `hjst_019` |
| Akutte tilstande | M dose-threshold | 3 | `hjst_008`, `hjst_013`, `hjst_014` |
| Akutte tilstande | M protocol | 1 | `hjst_005` |
| Akutte tilstande | – | 9 | `hjst_001`, `hjst_002`, `hjst_003`, `hjst_004`, `hjst_010`, `hjst_011`, `hjst_015`, `hjst_018`, `hjst_020` |
| EKG | G M | 64 | `ekg_img_af_rvr`, `ekg_img_af_slow_vr`, `ekg_img_aflutter_2_1`, `ekg_img_aflutter_4_1`, `ekg_img_aflutter_variable`, `ekg_img_anterolateral_stemi`, `ekg_img_atrial_fib_1`, `ekg_img_atrial_fib_2`, `ekg_img_atrial_fib_3`, `ekg_img_chb_2`, `ekg_img_chb_3`, `ekg_img_chb_4`, `ekg_img_chb_isorhythmic`, `ekg_img_complete_heart_block`, `ekg_img_digoxin_1`, `ekg_img_digoxin_2`, `ekg_img_digoxin_3`, `ekg_img_high_lateral_stemi_1`, `ekg_img_high_lateral_stemi_2`, `ekg_img_hyperacute_anteroseptal_1`, `ekg_img_hyperacute_anteroseptal_2`, `ekg_img_hyperacute_anteroseptal_3`, `ekg_img_hyperacute_anteroseptal_4`, `ekg_img_hyperacute_anteroseptal_5`, `ekg_img_hyperk`, `ekg_img_inferior_stemi_1`, `ekg_img_inferior_stemi_2`, `ekg_img_inferior_stemi_3`, `ekg_img_inferior_stemi_4`, `ekg_img_inferior_stemi_5`, `ekg_img_inferolateral_stemi_1`, `ekg_img_inferolateral_stemi_2`, `ekg_img_lbbb_1`, `ekg_img_lbbb_2`, `ekg_img_lbbb_3`, `ekg_img_lbbb_af`, `ekg_img_mobitz1_1`, `ekg_img_mobitz1_2`, `ekg_img_mobitz1_inferior_stemi_rv`, `ekg_img_mobitz2`, `ekg_img_monomorphic_vt_1`, `ekg_img_monomorphic_vt_2`, `ekg_img_monomorphic_vt_3`, `ekg_img_normal_sinus_1deg_av`, `ekg_img_osborn_wave`, `ekg_img_posterior_stemi`, `ekg_img_posterior_stemi_2`, `ekg_img_rbbb`, `ekg_img_rbbb_2`, `ekg_img_rbbb_lafb`, `ekg_img_sinus_brady_1deg_av`, `ekg_img_sinus_tachy_1`, `ekg_img_svt_1`, `ekg_img_svt_avnrt_1`, `ekg_img_svt_avnrt_2`, `ekg_img_svt_avnrt_adenosin`, `ekg_img_takotsubu`, `ekg_img_tdp_hypokalaemia`, `ekg_img_vf_1`, `ekg_img_vf_2`, `ekg_img_vf_tdp`, `ekg_img_wpw`, `ekg_img_wpw_2`, `ekg_img_wpw_3` |
| EKG | G M absolute | 1 | `ekg_img_mobitz2_hay` |
| EKG | G M dose-threshold | 2 | `ekg_img_hyperk_serum_7`, `ekg_img_hyperk_serum_9_3` |
| Farmakologi | G M | 1 | `bivirkning_020` |
| Farmakologi | M | 1 | `bivirkning_008` |
| Farmakologi | absolute | 2 | `lægemiddelregning_017`, `pharm-clinical-empagliflozin-clinical` |
| Farmakologi | absolute dose-threshold | 2 | `lægemiddelregning_012`, `lægemiddelregning_018` |
| Farmakologi | dose-threshold | 1 | `bivirkning_009` |
| Farmakologi | dose-threshold protocol | 2 | `administration_020`, `lægemiddelregning_010` |
| Farmakologi | protocol | 4 | `administration_005`, `administration_009`, `administration_016`, `farmakodynamik_020` |
| Farmakologi | – | 34 | `administration_011`, `administration_019`, `bivirkning_006`, `bivirkning_007`, `bivirkning_010`, `bivirkning_019`, `farmakodynamik_012`, `farmakodynamik_013`, `farmakodynamik_014`, `farmakokinetik_015`, `farmakokinetik_016`, `pharm-clinical-apixaban-clinical`, `pharm-clinical-apixaban-pd`, `pharm-clinical-apixaban-pk`, `pharm-clinical-empagliflozin-pd`, `pharm-clinical-empagliflozin-pk`, `pharm-clinical-furosemid-clinical`, `pharm-clinical-furosemid-pd`, `pharm-clinical-furosemid-pk`, `pharm-clinical-metformin-clinical`, `pharm-clinical-metformin-pd`, `pharm-clinical-metformin-pk`, `pharm-clinical-metoprolol-clinical`, `pharm-clinical-metoprolol-pd`, `pharm-clinical-metoprolol-pk`, `pharm-clinical-salbutamol-clinical`, `pharm-clinical-salbutamol-pd`, `pharm-clinical-salbutamol-pk`, `pharm-clinical-semaglutid-clinical`, `pharm-clinical-semaglutid-pd`, `pharm-clinical-semaglutid-pk`, `pharm-clinical-sertralin-clinical`, `pharm-clinical-sertralin-pd`, `pharm-clinical-sertralin-pk` |
| Kliniske parametre | G | 2 | `shock_016`, `shock_020` |
| Kliniske parametre | G M | 11 | `cirk_acid_014`, `farmasepsis_003`, `farmasepsis_004`, `farmasepsis_007`, `farmasepsis_017`, `farmasepsis_018`, `farmasepsis_020`, `mikro_klinisc_019`, `mikro_klinisc_020`, `mikro_klinisk_008`, `neuro_inf_020` |
| Kliniske parametre | G M absolute | 2 | `farmasepsis_002`, `farmasepsis_008` |
| Kliniske parametre | G M absolute protocol | 1 | `farmasepsis_005` |
| Kliniske parametre | G M dose-threshold | 1 | `farmasepsis_009` |
| Kliniske parametre | G M protocol | 4 | `cirk_acid_020`, `farmasepsis_001`, `farmasepsis_015`, `farmasepsis_016` |
| Kliniske parametre | G protocol | 3 | `shock_017`, `shock_018`, `shock_019` |
| Kørekort | G M | 93 | `koerekort_lastbil_001`, `koerekort_lastbil_003`, `koerekort_lastbil_004`, `koerekort_lastbil_005`, `koerekort_lastbil_006`, `koerekort_lastbil_011`, `koerekort_lastbil_012`, `koerekort_lastbil_014`, `koerekort_lastbil_015`, `koerekort_lastbil_018`, `koerekort_lastbil_019`, `koerekort_lastbil_020`, `koerekort_lastbil_021`, `koerekort_lastbil_022`, `koerekort_lastbil_025`, `koerekort_lastbil_026`, `koerekort_lastbil_027`, `koerekort_lastbil_028`, `koerekort_lastbil_030`, `koerekort_lastbil_031`, `koerekort_lastbil_032`, `koerekort_lastbil_034`, `koerekort_lastbil_035`, `koerekort_lastbil_036`, `koerekort_lastbil_037`, `koerekort_lastbil_038`, `koerekort_lastbil_039`, `koerekort_lastbil_040`, `koerekort_lastbil_046`, `koerekort_lastbil_047`, `koerekort_lastbil_048`, `koerekort_lastbil_049`, `koerekort_lastbil_052`, `koerekort_lastbil_053`, `koerekort_lastbil_054`, `koerekort_lastbil_055`, `koerekort_lastbil_056`, `koerekort_lastbil_058`, `koerekort_lastbil_059`, `koerekort_lastbil_060`, `koerekort_taxa_001`, `koerekort_taxa_002`, `koerekort_taxa_003`, `koerekort_taxa_004`, `koerekort_taxa_005`, `koerekort_taxa_008`, `koerekort_taxa_009`, `koerekort_taxa_011`, `koerekort_taxa_014`, `koerekort_taxa_031`, `koerekort_taxa_039`, `udrykning_004`, `udrykning_005`, `udrykning_007`, `udrykning_008`, `udrykning_010`, `udrykning_011`, `udrykning_012`, `udrykning_013`, `udrykning_014`, `udrykning_015`, `udrykning_017`, `udrykning_018`, `udrykning_019`, `udrykning_020`, `udrykning_021`, `udrykning_022`, `udrykning_025`, `udrykning_027`, `udrykning_028`, `udrykning_029`, `udrykning_030`, `udrykning_033`, `udrykning_034`, `udrykning_035`, `udrykning_036`, `udrykning_037`, `udrykning_038`, `udrykning_039`, `udrykning_040`, `udrykning_042`, `udrykning_043`, `udrykning_044`, `udrykning_045`, `udrykning_046`, `udrykning_047`, `udrykning_050`, `udrykning_051`, `udrykning_052`, `udrykning_053`, `udrykning_057`, `udrykning_058`, `udrykning_059` |
| Kørekort | G M absolute | 39 | `koerekort_lastbil_002`, `koerekort_lastbil_007`, `koerekort_lastbil_008`, `koerekort_lastbil_009`, `koerekort_lastbil_010`, `koerekort_lastbil_013`, `koerekort_lastbil_016`, `koerekort_lastbil_017`, `koerekort_lastbil_023`, `koerekort_lastbil_024`, `koerekort_lastbil_029`, `koerekort_lastbil_033`, `koerekort_lastbil_041`, `koerekort_lastbil_042`, `koerekort_lastbil_043`, `koerekort_lastbil_044`, `koerekort_lastbil_045`, `koerekort_lastbil_050`, `koerekort_lastbil_051`, `koerekort_lastbil_057`, `koerekort_taxa_006`, `koerekort_taxa_007`, `koerekort_taxa_010`, `koerekort_taxa_012`, `koerekort_taxa_013`, `koerekort_taxa_015`, `koerekort_taxa_016`, `koerekort_taxa_032`, `koerekort_taxa_045`, `udrykning_001`, `udrykning_006`, `udrykning_023`, `udrykning_024`, `udrykning_026`, `udrykning_031`, `udrykning_032`, `udrykning_055`, `udrykning_056`, `udrykning_060` |
| Kørekort | G M absolute protocol | 5 | `udrykning_009`, `udrykning_016`, `udrykning_041`, `udrykning_048`, `udrykning_049` |
| Kørekort | G M protocol | 3 | `udrykning_002`, `udrykning_003`, `udrykning_054` |
| Mikrobiologi | G | 7 | `mikro_sepsis_018`, `mikro_smitte_008`, `mikro_smitte_010`, `mikro_smitte_011`, `mikro_smitte_015`, `mikro_smitte_017`, `mikro_smitte_020` |
| Mikrobiologi | G M | 1 | `mikro_svamp_020` |
| Mikrobiologi | G absolute | 1 | `mikro_smitte_016` |
| Mikrobiologi | G absolute protocol | 1 | `mikro_smitte_018` |
| Mikrobiologi | G protocol | 3 | `mikro_sepsis_020`, `mikro_smitte_009`, `mikro_smitte_012` |
| Sygdomslære | G | 2 | `paed_006`, `paed_007` |
| Sygdomslære | G M | 20 | `akut_006`, `akut_014`, `akut_015`, `ary_009`, `ary_019`, `geri_012`, `haem_016`, `hs_005`, `hs_006`, `hs_008`, `hs_009`, `hs_013`, `hs_015`, `hs_017`, `hs_018`, `hs_020`, `kar_020`, `lung_011`, `nyre_019`, `syg_neuro_008` |
| Sygdomslære | G M absolute | 3 | `akut_009`, `ary_020`, `lung_003` |
| Sygdomslære | G M absolute dose-threshold | 1 | `nyre_014` |
| Sygdomslære | G M absolute dose-threshold protocol | 1 | `hs_010` |
| Sygdomslære | G M absolute protocol | 6 | `akut_020`, `ami_020`, `ang_010`, `gastro_017`, `hjsv_010`, `lung_017` |
| Sygdomslære | G M protocol | 17 | `akut_011`, `ami_009`, `ami_010`, `ami_019`, `ang_009`, `ang_011`, `ary_006`, `end_008`, `end_012`, `end_020`, `gastro_016`, `hjsv_009`, `hjsv_019`, `inf_020`, `lung_020`, `nyre_017`, `syg_neuro_007` |
| Sygdomslære | G absolute | 1 | `paed_020` |
| Traumatologi og ITLS | G | 28 | `itls_003`, `itls_004`, `itls_005`, `itls_006`, `itls_007`, `itls_008`, `itls_009`, `itls_010`, `itls_011`, `itls_014`, `itls_015`, `itls_016`, `itls_017`, `itls_019`, `itls_020`, `moi_005`, `moi_007`, `moi_010`, `moi_012`, `moi_013`, `moi_015`, `moi_016`, `moi_018`, `moi_019`, `moi_020`, `shocktraume_020`, `tbi_014`, `thorax_020` |
| Traumatologi og ITLS | G M | 17 | `sektraume_007`, `sektraume_011`, `sektraume_012`, `sektraume_014`, `sektraume_015`, `sektraume_016`, `thj_001`, `thj_002`, `thj_005`, `thj_008`, `thj_011`, `thj_012`, `thj_013`, `thj_017`, `thj_018`, `thj_019`, `thj_020` |
| Traumatologi og ITLS | G M absolute | 13 | `sektraume_005`, `sektraume_006`, `sektraume_008`, `sektraume_009`, `sektraume_010`, `sektraume_013`, `thj_003`, `thj_004`, `thj_009`, `thj_010`, `thj_014`, `thj_015`, `thj_016` |
| Traumatologi og ITLS | G M absolute protocol | 1 | `thj_006` |
| Traumatologi og ITLS | G M protocol | 2 | `sektraume_017`, `thj_007` |
| Traumatologi og ITLS | G absolute | 12 | `itls_001`, `itls_002`, `itls_012`, `itls_013`, `itls_018`, `moi_006`, `moi_008`, `moi_009`, `moi_011`, `moi_014`, `moi_017`, `tbi_018` |
| Traumatologi og ITLS | G absolute protocol | 1 | `tbi_007` |
| Traumatologi og ITLS | G protocol | 3 | `shocktraume_018`, `shocktraume_019`, `tbi_020` |
