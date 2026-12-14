# Graviditet og fødsel – guided forløb og evidens

Kildekontrol: 14. december 2026. Kursusfil: `src/features/theory/learning/obstetricsContent.ts`. **6 emner, 32 læringstrin og 30 særskilte spørgsmål**, heraf 6 mundtlige refleksioner. 24 maskinelt bedømte svar er kontrolleret med uafhængigt angivne positive/negative scenarier i `scripts/testTheoryObstetricsContent.ts`. Dette er implementeringskontrol, ikke en uafhængig klinisk godkendelse.

## LUP og eksisterende indhold

U/NORD LUP's Sundheds- og sygdomslære 4, side 41–42, er den eksisterende tematiske basis. Alle fire historiske lesson-ID'er er bevaret:

| Guided emne | Historisk ID | Niveau |
| --- | --- | --- |
| Graviditetens ændringer hos moderen | `pregnancy-circulation` | Elev |
| Placenta og fosterets kredsløb | `pregnancy-circulation` | Elev |
| Smerter, blødning og præeklampsi | `pregnancy-red-flags` | Elev |
| Fødslens faser og forberedelse | `birth-and-bleeding` | Elev |
| Blødning efter fødslen | `birth-and-bleeding` | Elev |
| Fordybelse: den nyfødtes omstilling | `newborn-transition` | Behandler |

Niveauet på den eksisterende neonatalfordybelse bevares. Elev-emner forklarer også den normale overgang og behovet for samtidig mor/barn-vurdering; den egentlige neonatalrespons og ventilation ligger i fordybelsen. LUP-koblingen er tematisk og er ikke en kompetencegodkendelse.

## Kliniske og fysiologiske kilder

Alle trin og spørgsmål henviser til relevante source-ID'er i deres eget emne. Links nedenfor er de kontrollerede, konkrete kilder; ingen henvisning til en generisk søgeside anvendes.

| Kilde | Påstande anvendt | Afgrænsning |
| --- | --- | --- |
| [OpenStax Maternal-Newborn Nursing 10.1](https://openstax.org/books/maternal-newborn-nursing/pages/10-1-physiologic-changes-due-to-pregnancy) | Uterusvækst, øget blodvolumen/minutvolumen, fortynding, respiratoriske ændringer | Ingen absolutte normalværdier eller procedureanvisninger |
| [OpenStax A&P 28.4](https://openstax.org/books/anatomy-and-physiology-2e/pages/28-4-changes-during-pregnancy-labor-and-birth) | Graviditetens pladsforhold og cervix i fødslen | Fysiologi, ikke dansk præhospital instruks |
| [OpenStax A&P 28.2](https://openstax.org/books/anatomy-and-physiology-2e/pages/28-2-embryonic-development) | Placentabarriere, villi, adskilte blodbaner og stofudveksling | Barrieren beskrives ikke som absolut beskyttelse |
| [OpenStax A&P 28.3](https://openstax.org/books/anatomy-and-physiology-2e/pages/28-3-fetal-development) | Navlekarretninger og fosterets shunts | Ingen saturationsværdier udledes af billedfarver |
| [OpenStax MNN 22.2](https://openstax.org/books/maternal-newborn-nursing/pages/22-2-physiological-adaptation-and-transition) | Luftfyldning, pulmonal modstand, flow og forskel på funktionel/anatomisk lukning | Tidsrækkefølgen er en forenklet mekanisme, ikke en algoritme |
| [Lægehåndbogen: gravid, traume mod abdomen](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/obstetrik/tilstande-og-sygdomme/komplikationer-i-svangerskabet/gravid-traume-mod-abdomen/) | Maternel fysiologi, vena cava-kompression og anamnese | Ældre genoplivningsdetaljer, faste lejringsprocedurer og frekvensudsagn overføres ikke |
| [Lægehåndbogen: ektopisk svangerskab](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/obstetrik/tilstande-og-sygdomme/komplikationer-i-svangerskabet/ektopisk-svangerskab/) | Placering uden for uterus, mulig indre blødning, begrænsning af synligt blodtab | Ingen præhospital sikker diagnose eller hCG-tærskel |
| [Lægehåndbogen: placenta prævia](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/obstetrik/tilstande-og-sygdomme/komplikationer-i-svangerskabet/placenta-praevia/) | Placenta foran indre livmodermund; ofte smertefri blødning | Et symptom bruges ikke som sikker differentialdiagnose |
| [Lægehåndbogen: abruptio placentae](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/obstetrik/tilstande-og-sygdomme/komplikationer-i-svangerskabet/abruptio-placentae/) | For tidlig placentaløsning, smerter, tonus, skjult blodtab | Normal oversigtsfigur kaldes ikke et billede af abruptio |
| [Lægehåndbogen: præeklampsi og eklampsi](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/obstetrik/tilstande-og-sygdomme/komplikationer-i-svangerskabet/praeeklampsi-og-eklampsi/) | Revision 23.10.2026: multiorganpåvirkning, neurologiske/øvre abdominale faresignaler og postpartum debut | Tydelige laboratorieenhedsfejl i kildens tabel videreføres ikke. Ingen magnesiumdosis, blodtryksmål eller laboratorietærskel |
| [Lægehåndbogen: spontan vaginal fødsel](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/obstetrik/tilstande-og-sygdomme/foedsel/spontan-vaginal-foedsel/) og [OpenStax MNN 15.2](https://openstax.org/books/maternal-newborn-nursing/pages/15-2-stages-of-labor) | Udvidning, uddrivning, efterbyrd og cervix' rolle | Ingen indvendig undersøgelseskompetence eller fødselsmanøvrer |
| [Lægehåndbogen: post partum blødning](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/obstetrik/tilstande-og-sygdomme/efter-foedsel/post-partum-bloedning/) | Revision 20.08.2026: atoni, traume, væv, koagulation, tidlig og senere blødning | Ingen uterotonika, træk i navlesnor eller invasive indsatser |
| [WHO/FIGO/ICM 2025, anbefaling 22](https://www.ncbi.nlm.nih.gov/books/NBK619233/table/ch3.tab26/) | Tidlig genkendelse kombinerer blodtab med hæmodynamisk påvirkning | De opdaterede volumen-/vitalparameterkriterier er verificeret, men gengives ikke som en dansk præhospital handlingsgrænse |
| [ERC/RCUK NLS 2025](https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/newborn-resuscitation-and-support-transition-infants-birth) og [uden for hospital](https://www.resus.org.uk/sites/default/files/2025-12/RCUK%20G2025%20NEO%20OH-NLS%20Nov%20V2.pdf) | Respiration, HR, tonus, usikker hudfarve, ventilationsrespons, ingen rutinesugning, varme og opgavefordeling | Aktuel klinisk reference. Britisk disponering, afnavlingstid, tryk, iltprocenter og fuld algoritme overføres ikke |
| [OpenStax MNN 22.3](https://openstax.org/books/maternal-newborn-nursing/pages/22-3-neutral-thermal-environment) | Varmetab og kuldebelastning hos nyfødte | Kun mekanismer; kildens problematiske angivelse af et meget højt omgivelsestemperaturinterval anvendes ikke |

OpenStax A&P 28.5's ældre beskrivelse af rutinemæssig sugning er undersøgt og **ikke brugt**. Det aktuelle kliniske princip i kurset følger ERC/RCUK 2025. En kilde er ikke accepteret ukritisk i sin helhed, fordi den er en lærebog eller en autoritativ hjemmeside.

## Visuelt indhold og interaktioner

Fire nye lokale, uændrede Servier-værker viser uterus, placenta, foster i uterus og fosterkredsløb. Se `THEORY_MATERNAL_CHILD_ILLUSTRATIONS.md` for individuelle licenser, hashes, dimensioner og markeringsbegrænsninger. Eksisterende hjerte-, lunge-, alveole- og hudfigurer bruges, hvor deres anatomi forklarer et andet led i emnet. Otte korte tekstdiagrammer understøtter årsagskæder, samtidige vurderinger og overlevering. Ingen ny billedtype foregives at være et patientfoto, CTG eller en sygdomsillustration.

Spørgsmålene bruger matching, rækkefølge, billedidentifikation, enkelt-/flervalg, klassifikation og mundtlig forklaring. Anatomispørgsmål udpeger kun strukturer, som faktisk kan ses på det valgte billede. Klinikspørgsmål afprøver bl.a. skjult blodtab, postpartum præeklampsi, symptomer trods normal graviditetsfysiologi og neonatal funktion frem for farve.

## Udestående review

Alle seks emner står som `independent-review-required`. Der udestår obstetrisk, neonatal og ambulancefagligt review af undervisning, facit og markører samt lokal kobling til visitation og praktiske kompetencer. Automatiske fixtures validerer implementeringen og en manuelt angivet forventning, men kan ikke erstatte dette review. Lokal kontoprogress og public release hold ændres ikke af kursusfilerne.
