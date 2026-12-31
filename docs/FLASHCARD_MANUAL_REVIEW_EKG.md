# Manuel gennemgang: EKG

**Aktuel status:** Alle legacy EKG-optagelser er tilbageholdt fra appens udgivelser. Tidligere observationer og facit bevares til dokumentation; se afsnittet Release containment nederst.

Dato: 2026-07-13

| Kort | Uafklaret forhold | Nødvendig kontrol |
| --- | --- | --- |
| Alle 67 billedkort med id-præfikset `ekg_img_` i emnet `Billeder` | Diagnoseetiketterne er sprogligt normaliseret og matcher filernes eksisterende navngivning, men selve kurvernes morfologi er ikke verificeret mod en dokumenteret facitkilde i repositoryet. | Klinisk EKG-fagperson bør bekræfte hvert billede mod etiketten og registrere billedkilde/licens. |

Disse kort står som `reviewStatus: draft`, indtil billed-facit-kontrollen er afsluttet. Feltet er alene internt redaktionelt workflow og er ikke klinisk godkendelse eller certificering.

## Efterkontrol 30. december 2026

Den lange II-afledning viser uregelmæssigt uregelmæssige R-R-intervaller uden sikre, ensartede P-takker. De brede komplekser er overvejende negative i V1 og har brede R-takker lateralt, især i V5–V6. Vurderingen er forenelig med atrieflimren og venstresidigt grenblok. Se [Lægehåndbogens EKG-afsnit](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/hjerte-kar/tilstande-og-sygdomme/arytmier/atrieflimren-og-flagren/) og [EKG-tjekliste](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/hjerte-kar/undersoegelser/ekg-tjekliste/).

Både `ekg_img_lbbb_2` og `ekg_img_lbbb_af` er byteidentiske med [originalen](https://litfl.com/wp-content/uploads/2021/01/ECG-LBBB-AF-3.jpg) fra [Ed Burns og Robert Buttner, litfl.com, eksempel 2](https://litfl.com/left-bundle-branch-block-lbbb-ecg-library/) med SHA-256 `f736f44dbde41d1e46f7a6f222e069999ffe826f33fceb9515ce0e6933f64bdd`. Originalens tolkning stemmer med de observerede fund. Begge id'er bevares for historikken. De har nu samme svar i alle tre lokale datakilder. Kun det sidstnævnte id indgår i den interaktive billedanalyse. Der er ikke skrevet til en fjernbase.

**Åben kontrol inden udgivelse**. Begge kort er fortsat udkast. Den redaktionelle kontrol er ikke en uafhængig klinisk godkendelse. [LITFL kræver kreditering og ikke-kommerciel undervisning](https://litfl.com/ecg-library/) og undtager tredjepartsbilleder. Materialet er angivet som [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Før en kommerciel udgivelse kræves dokumenteret tilladelse eller et andet billede med korrekt licens og ny vurdering. Resten af billedbanken kræver en tilsvarende kontrol.

## Billedanalyse uden point

De 32 interaktive billedanalyser kan fortsat bruges til at beskrive og sammenligne fund. Forslagene er foreløbige og giver ingen karakter, markering som rigtig eller forkert eller registrering i statistik. Før en billedanalyse kan bedømmes, kræves både et gennemgået billedkort og en særskilt faglig gennemgang af de syv vurderingstrin på selve optagelsen. Det gælder også de to ens billeder, hvor kilden bekræfter rytmen, men ikke alle syv trin.

## Genkontrol af billedkilder 31. december 2026

**Fire kort tilbageholdes også i almindelig træning.** Både den lokale udgave og indlæsning fra serveren filtrerer på id og billednøgle, også hvis et nyere kort kaldes gennemgået. De fire optagelser findes hverken i de 32 interaktive billedopgaver, i opslagsværket eller i de 128 cases. Billedfiler, kort, oprindelige svar og tidligere forsøg er bevaret. Før kortene kan vises igen, skal en EKG-fagperson afklare disse uoverensstemmelser.

- `ekg_img_osborn_wave` matcher [eksempel 3](https://litfl.com/osborn-wave-j-wave-ecg-library/). Filnavn og svar angiver 30 °C, men billedteksten angiver 28 °C. Eksempel 2 er et andet billede. Undlad at udlede en temperatur af kurven.
- `ekg_img_hyperacute_anteroseptal_3` matcher [eksempel 2b](https://litfl.com/anterior-myocardial-infarction-ecg-library/), opfølgningen 40–50 minutter efter den tidlige optagelse i 2a. `ekg_img_hyperacute_anteroseptal_4` matcher samme sides eksempel 4 med mere udbredte fund. Samlebetegnelsen for den tidlige fase kræver en separat vurdering for hver optagelse.
- `ekg_img_hyperacute_anteroseptal_5` ligner [eksempel 6](https://litfl.com/anterior-myocardial-infarction-ecg-library/) med mere udbredte forandringer. Kun en nedskaleret kopi kunne sammenlignes. Dette fjerde kort afventer afklaring af både identitet og fase. Det er ikke medregnet i listen over eksakte match.

**Frigivelse af billedbanken afventer.** For 46 af 66 forskellige filer matcher SHA-256 en konkret fil vist af LITFL. Det svarer til 47 kort af 67. 20 filer har endnu ingen bekræftet billedkilde. Ved 19 af de 20 er der et visuelt match, som kan bruges til videre kildekontrol. Disse mulige kilder har andre filkontrolsummer og dokumenterer hverken ophav eller tilladelse. Tabellen viser kontrol af filerne i [billedopslaget](../src/data/ekg/imageLookup.ts), også når siden viser en nedskaleret version. Kolonnen med kontrolsum viser de første 12 tegn efter sammenligning af hele SHA-256. Der er ikke tilføjet nye optagelser. Tjek den angivne fil, hvis udgiveren ændrer sin side.

[LITFLs betingelser](https://litfl.com/ecg-library/) kræver kreditering og undervisning uden fortjeneste. Tredjepartsbilleder kræver særskilt vurdering. Se [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) om licenshenvisning, ændringer og deling af bearbejdelser. Kontroller rettighedshaver pr. optagelse, kreditering i alle visninger og brug i app og offlinekopier. Indhent særskilt tilladelse eller erstat billedet, hvor den planlagte brug ikke er dækket. Loginbeskyttelse, kildehenvisning og fravalg af point giver ingen selvstændig brugsret.

Øvrige billedkort er fortsat udkast. **Filerne kan stadig indgå i almindelige builds**, også ved lokal cache. Opslagsværket mærker de foreløbige eksempler. 23 casetrin refererer til billednøgler i denne samling. I webudgaven bruger 15 af dem den syntetiske monitor, mens otte viser billeder (to fluttertrin, STEMI, kalium, AVNRT og tre torsadestrin). Native kan vise andre billeder som reserve. Gennemgå også disse forløb før udgivelse. De eksisterende cases og deres point er uændrede.

| Id efter `ekg_img_` | SHA-256, start | Eksakt fil og faglig kontekst |
| --- | --- | --- |
| `af_rvr` | `04f389c40431` | Uafklaret · [Mulig kilde](https://litfl.com/wp-content/uploads/2018/08/ECG-Atrial-Fibrillation-4.jpg) |
| `af_slow_vr` | `d44b48e472a8` | Uafklaret · [Mulig kilde](https://litfl.com/wp-content/uploads/2018/08/ECG-Atrial-Fibrillation-Slow-Ventricualr-response.jpg) |
| `atrial_fib_1` | `ea716bc35ef9` | [Fil](https://litfl.com/wp-content/uploads/2018/08/ECG-Atrial-Fibrillation-coarse-flutter-waves.jpg) · [Artikel](https://litfl.com/atrial-fibrillation-ecg-library/) |
| `atrial_fib_2` | `ad34de98aa83` | Uafklaret · [Mulig kilde](https://litfl.com/wp-content/uploads/2018/08/ECG-Atrial-Fibrillation-coarse-flutter-waves-2-2.jpg) |
| `atrial_fib_3` | `69a37bc8526e` | [Fil](https://litfl.com/wp-content/uploads/2018/08/ECG-Atrial-Fibrillation-3.jpg) · [Artikel](https://litfl.com/atrial-fibrillation-ecg-library/) |
| `aflutter_2_1` | `c661aad83954` | [Fil](https://litfl.com/wp-content/uploads/2018/08/ECG-Atrial-Flutter-with-2-1-Block-1-.jpg) · [Artikel](https://litfl.com/atrial-flutter-ecg-library/) |
| `aflutter_4_1` | `9fc0d9e27dfc` | [Fil](https://litfl.com/wp-content/uploads/2018/08/ECG-Atrial-flutter-with-4-1-block.jpg) · [Artikel](https://litfl.com/atrial-flutter-ecg-library/) |
| `aflutter_variable` | `4b0a27898710` | [Fil](https://litfl.com/wp-content/uploads/2018/08/ECG-Atrial-Flutter-with-Variable-Block.jpg) · [Artikel](https://litfl.com/atrial-flutter-ecg-library/) |
| `normal_sinus_1deg_av` | `9ff18375a69a` | [Fil](https://litfl.com/wp-content/uploads/2018/08/ECG-1st-degree-AV-block-2.jpg) · [Artikel](https://litfl.com/first-degree-heart-block-ecg-library/) |
| `sinus_brady_1deg_av` | `09eacbdb14c8` | [Fil](https://litfl.com/wp-content/uploads/2018/08/ECG-1st-degree-AV-block-1-1024x280.jpg) · [Artikel](https://litfl.com/first-degree-heart-block-ecg-library/) |
| `sinus_tachy_1` | `6bd8d6a915f9` | [Fil](https://litfl.com/wp-content/uploads/2018/08/ECG-Sinus-Tachycardia-1024x524.jpg) · [Artikel](https://litfl.com/sinus-tachycardia-ecg-library/) |
| `svt_1` | `4788fa91a8ef` | [Fil](https://litfl.com/wp-content/uploads/2018/08/Supraventricular-tachycardia-SVT-Rhythm-Strip.jpg) · [Artikel](https://litfl.com/supraventricular-tachycardia-svt-ecg-library/) |
| `svt_avnrt_1` | `26ee656b46f7` | [Fil](https://litfl.com/wp-content/uploads/2018/08/Slow-Fast-Typical-AVNRT.jpg) · [Artikel](https://litfl.com/supraventricular-tachycardia-svt-ecg-library/) |
| `svt_avnrt_2` | `e981b2d948e9` | [Fil](https://litfl.com/wp-content/uploads/2018/08/Slow-Fast-2-2.jpg) · [Artikel](https://litfl.com/supraventricular-tachycardia-svt-ecg-library/) |
| `svt_avnrt_adenosin` | `aa4e4eb0f001` | [Fil](https://litfl.com/wp-content/uploads/2018/08/AVNRT-resolves-with-adenosine-3.jpg) · [Artikel](https://litfl.com/supraventricular-tachycardia-svt-ecg-library/) |
| `monomorphic_vt_1` | `be15c1ea9bed` | [Fil](https://litfl.com/wp-content/uploads/2018/08/Monomorphic-ventricular-tachycardia-VT-8.jpg) · [Artikel](https://litfl.com/ventricular-tachycardia-monomorphic-ecg-library/) |
| `monomorphic_vt_2` | `8f7e6b7b6c5a` | [Fil](https://litfl.com/wp-content/uploads/2018/08/Monomorphic-ventricular-tachycardia-VT-2.jpg) · [Artikel](https://litfl.com/ventricular-tachycardia-monomorphic-ecg-library/) |
| `monomorphic_vt_3` | `b0e3af50b8b3` | [Fil](https://litfl.com/wp-content/uploads/2018/08/Monomorphic-ventricular-tachycardia-VT-3.jpg) · [Artikel](https://litfl.com/ventricular-tachycardia-monomorphic-ecg-library/) |
| `vf_1` | `af6cba18d550` | Uafklaret · [Mulig kilde](https://litfl.com/wp-content/uploads/2018/08/ventricular-fibrillation-rhythm-strip-VF-shock-advised.jpg) |
| `vf_2` | `d55ddc226fc0` | Uafklaret · [Mulig kilde](https://litfl.com/wp-content/uploads/2018/08/ventricular-fibrillation-rhythm-strip-VF-1024x132.jpg) |
| `vf_tdp` | `ba526198da31` | [Fil](https://litfl.com/wp-content/uploads/2018/08/ECG-Ventricular-fibrillation-VF-original-VF-VT.jpeg) · [Artikel](https://litfl.com/ventricular-fibrillation-vf-ecg-library/) |
| `tdp_hypokalaemia` | `c61a423ad2bf` | Uafklaret · [Mulig kilde](https://litfl.com/wp-content/uploads/2018/08/ECG-hypokalaemia-torsades-3.jpg) |
| `wpw` | `eb662ba0dc8f` | [Fil](https://litfl.com/wp-content/uploads/2018/08/Type-A-WPW-ECG-3.jpg) · [Artikel](https://litfl.com/pre-excitation-syndromes-ecg-library/) |
| `wpw_2` | `17b6817658ea` | [Fil](https://litfl.com/wp-content/uploads/2018/08/Type-A-WPW-ECG-1.jpg) · [Artikel](https://litfl.com/pre-excitation-syndromes-ecg-library/) |
| `wpw_3` | `dff68299489a` | [Fil](https://litfl.com/wp-content/uploads/2018/08/WPW-Type-B-ECG-2.jpg) · [Artikel](https://litfl.com/pre-excitation-syndromes-ecg-library/) |
| `chb_2` | `4b0009d29f81` | Uafklaret · [Mulig kilde](https://litfl.com/wp-content/uploads/2018/08/ECG-Inferior-STEMI-with-3rd-degree-AV-Block-CHB-1024x587.jpg) |
| `chb_3` | `4bb6e57f410c` | [Fil](https://litfl.com/wp-content/uploads/2018/08/ECG-Complete-heart-block-CHB-1024x498.jpg) · [Artikel](https://litfl.com/av-block-3rd-degree-complete-heart-block/) |
| `chb_4` | `3d72831010a6` | [Fil](https://litfl.com/wp-content/uploads/2018/08/ECG-Complete-heart-block-CHB-2.jpg) · [Artikel](https://litfl.com/av-block-3rd-degree-complete-heart-block/) |
| `chb_isorhythmic` | `c978bfb09bfa` | Uafklaret · [Mulig kilde](https://litfl.com/wp-content/uploads/2018/08/ECG-Strip-II-CHB-Complete-heart-block.jpg) |
| `complete_heart_block` | `7129b3660d74` | [Fil](https://litfl.com/wp-content/uploads/2018/08/3rd-degree-heart-block.jpg) · [Artikel](https://litfl.com/av-block-3rd-degree-complete-heart-block/) |
| `lbbb_1` | `0b4670724274` | [Fil](https://litfl.com/wp-content/uploads/2021/01/ECG-Left-Bundle-Branch-Block-LBBB-2-2.jpg) · [Artikel](https://litfl.com/left-bundle-branch-block-lbbb-ecg-library/) |
| `lbbb_2`, `lbbb_af` | `f736f44dbde4` | [Fil](https://litfl.com/wp-content/uploads/2021/01/ECG-LBBB-AF-3.jpg) · [Artikel](https://litfl.com/left-bundle-branch-block-lbbb-ecg-library/) |
| `lbbb_3` | `3ba4caaa0dfe` | [Fil](https://litfl.com/wp-content/uploads/2018/08/Left-bundle-branch-block-LBBB-4.jpg) · [Artikel](https://litfl.com/left-bundle-branch-block-lbbb-ecg-library/) |
| `rbbb` | `632f06d74481` | [Fil](https://litfl.com/wp-content/uploads/2018/08/ECG-Right-Bundle-Branch-Block-RBBB-5.jpg) · [Artikel](https://litfl.com/right-bundle-branch-block-rbbb-ecg-library/) |
| `rbbb_2` | `0588e002cfeb` | [Fil](https://litfl.com/wp-content/uploads/2018/08/ECG-Right-Bundle-Branch-Block-RBBB-3.jpg) · [Artikel](https://litfl.com/right-bundle-branch-block-rbbb-ecg-library/) |
| `rbbb_lafb` | `0747038deb75` | [Fil](https://litfl.com/wp-content/uploads/2018/08/ECG-Right-Bundle-Branch-Block-RBBB-6.jpg) · [Artikel](https://litfl.com/right-bundle-branch-block-rbbb-ecg-library/) |
| `mobitz1_1` | `33293b4d7db0` | [Fil](https://litfl.com/wp-content/uploads/2018/08/ECG-Wenckebach-AV-block-1-1024x511.jpg) · [Artikel](https://litfl.com/av-block-2nd-degree-mobitz-i-wenckebach-phenomenon/) |
| `mobitz1_2` | `fbfbbc8f2e99` | [Fil](https://litfl.com/wp-content/uploads/2018/08/ECG-Wenckebach-AV-block-Mobitz-1-1024x516.jpg) · [Artikel](https://litfl.com/av-block-2nd-degree-mobitz-i-wenckebach-phenomenon/) |
| `mobitz1_inferior_stemi_rv` | `bedefeb78fb1` | [Fil](https://litfl.com/wp-content/uploads/2018/08/ECG-Inferior-STEMI-RV-infacrct-Wenckebach.jpg) · [Artikel](https://litfl.com/av-block-2nd-degree-mobitz-i-wenckebach-phenomenon/) |
| `mobitz2_hay` | `77bbd4acdaa2` | Uafklaret |
| `mobitz2` | `6b0140ea4a74` | [Fil](https://litfl.com/wp-content/uploads/2018/08/ECG-Mobitz-II-Hay-AV-Block-2.jpg) · [Artikel](https://litfl.com/av-block-2nd-degree-mobitz-ii-hay-block/) |
| `anterolateral_stemi` | `d53454b07378` | [Fil](https://litfl.com/wp-content/uploads/2018/08/ECG-Anterolateral-STEMI-1.jpg) · [Artikel](https://litfl.com/lateral-stemi-ecg-library/) |
| `high_lateral_stemi_1` | `0154459e117e` | [Fil](https://litfl.com/wp-content/uploads/2018/08/ECG-Lateral-STEMI-1st-diagonal-1024x381.jpg) · [Artikel](https://litfl.com/lateral-stemi-ecg-library/) |
| `high_lateral_stemi_2` | `e56f33cca08c` | [Fil](https://litfl.com/wp-content/uploads/2018/10/ECG-High-Lateral-STEMI-1-1024x374.png) · [Artikel](https://litfl.com/lateral-stemi-ecg-library/) |
| `hyperacute_anteroseptal_1` | `f01b7eb14f70` | [Fil](https://litfl.com/wp-content/uploads/2018/08/ECG-Anterolateral-AMI-STEMI-2-1024x422.jpg) · [Artikel](https://litfl.com/anterior-myocardial-infarction-ecg-library/) |
| `hyperacute_anteroseptal_2` | `341a1cb25002` | [Fil](https://litfl.com/wp-content/uploads/2019/06/ICE-004-anterior-hyperacute-STEMI-ECG-1024x489.jpeg) · [Artikel](https://litfl.com/anterior-myocardial-infarction-ecg-library/) |
| `hyperacute_anteroseptal_3` | `5da679099329` | [Fil](https://litfl.com/wp-content/uploads/2018/08/ECG-Anterior-STEMI-evolving.jpg) · [Artikel](https://litfl.com/anterior-myocardial-infarction-ecg-library/) |
| `hyperacute_anteroseptal_4` | `6c7c9473493b` | [Fil](https://litfl.com/wp-content/uploads/2018/08/ECG-Extensive-Anterior-STEMI-acute.jpg) · [Artikel](https://litfl.com/anterior-myocardial-infarction-ecg-library/) |
| `hyperacute_anteroseptal_5` | `b3e0065691c7` | Uafklaret · [Mulig kilde](https://litfl.com/wp-content/uploads/2018/08/ECG-Extensive-anterior-MI-tombstoning-pattern.jpg) |
| `inferior_stemi_1` | `577bff626639` | Uafklaret · [Mulig kilde](https://litfl.com/wp-content/uploads/2018/08/ECG-Inferior-AMI-STEMI.jpg) |
| `inferior_stemi_2` | `e1137f8750e9` | Uafklaret · [Mulig kilde](https://litfl.com/wp-content/uploads/2018/08/ECG-Inferior-AMI-STEMI-2.jpg) |
| `inferior_stemi_3` | `7e902f98f9ae` | Uafklaret · [Mulig kilde](https://litfl.com/wp-content/uploads/2018/08/ECG-Inferior-AMI-STEMI-Hyperacute.jpg) |
| `inferior_stemi_4` | `637ec0446f4d` | Uafklaret · [Mulig kilde](https://litfl.com/wp-content/uploads/2018/08/ECG-Inferior-AMI-STEMI-3.jpg) |
| `inferior_stemi_5` | `112c232b6298` | Uafklaret · [Mulig kilde](https://litfl.com/wp-content/uploads/2018/08/ECG-Inferior-AMI-STEMI-Massive-tombstones.jpg) |
| `inferolateral_stemi_1` | `0d846194068f` | [Fil](https://litfl.com/wp-content/uploads/2018/08/ECG-Inferolateral-STEMI-proximal-circumflex-artery-occlusion.jpg) · [Artikel](https://litfl.com/lateral-stemi-ecg-library/) |
| `inferolateral_stemi_2` | `ec65549f7eaa` | [Fil](https://litfl.com/wp-content/uploads/2018/08/ECG-Posterior-AMI-1.jpg) · [Artikel](https://litfl.com/posterior-myocardial-infarction-ecg-library/) |
| `posterior_stemi` | `8c0170416bb4` | Uafklaret · [Mulig kilde](https://litfl.com/wp-content/uploads/2018/08/ECG-Posterior-AMI-2a-V789.jpg) |
| `posterior_stemi_2` | `b62bc3ebb754` | Uafklaret · [Mulig kilde](https://litfl.com/wp-content/uploads/2018/08/ECG-Posterior-AMI-3-V789.jpg) |
| `digoxin_1` | `6d9438aff389` | Uafklaret · [Mulig kilde](https://litfl.com/wp-content/uploads/2018/08/Digoxin-effect-1.jpg) |
| `digoxin_2` | `29ca6c6fa338` | Uafklaret · [Mulig kilde](https://litfl.com/wp-content/uploads/2018/08/Digoxin-effect-Atrial-Fibrillation-2-1024x556.jpg) |
| `digoxin_3` | `0b6d4d9473c9` | Uafklaret · [Mulig kilde](https://litfl.com/wp-content/uploads/2018/08/Digoxin-effect-4.jpg) |
| `hyperk_serum_7` | `04b7b4d153b4` | [Fil](https://litfl.com/wp-content/uploads/2018/08/ECG-Hyperkalaemia-peaked-T-waves-serum-potassium-7.0.jpg) · [Artikel](https://litfl.com/hyperkalaemia-ecg-library/) |
| `hyperk_serum_9_3` | `c7e3a2dea34a` | [Fil](https://litfl.com/wp-content/uploads/2018/08/ECG-Hyperkalemia-serum-potassium-9.3-1024x536.jpg) · [Artikel](https://litfl.com/hyperkalaemia-ecg-library/) |
| `hyperk` | `251639ad7808` | [Fil](https://litfl.com/wp-content/uploads/2018/08/ECG-Hyperkalemia-prolonged-PR-bizarre-QRS-complexes.jpg) · [Artikel](https://litfl.com/hyperkalaemia-ecg-library/) |
| `osborn_wave` | `458511002efa` | [Fil](https://litfl.com/wp-content/uploads/2018/08/J-waves-Osborn-Wave-hypothermia-temp-30%C2%B0C.jpg) · [Artikel](https://litfl.com/osborn-wave-j-wave-ecg-library/) |
| `takotsubu` | `0263f090e79b` | [Fil](https://litfl.com/wp-content/uploads/2018/08/ECG-Tako-Tsubo-Cardiomyopathy.jpg) · [Artikel](https://litfl.com/takotsubo-cardiomyopathy-ecg-library/) |

## Release containment · 31 December 2026

The [publisher's ECG library terms](https://litfl.com/ecg-library/) were independently rechecked for this release. They limit image reproduction to attributed educational use without profit, and exclude images credited to another rights holder. [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) also restricts commercial use and requires appropriate credit and applicable share-alike terms. A match to a published file establishes provenance only. Neither those terms, a protected preview nor a draft-status flag establishes permission for this product's contemplated public/commercial use. Clinical identity and permission are two separate gates.

All 67 legacy recording IDs (66 unique file hashes), and their 32 provisional structured assessments, remain in the canonical source inventory. The actual runtime image lookup is intentionally empty. No legacy root `assets/ekg` recording is imported into web or native application code. The web export checks filenames and SHA-256 against every original, including renamed copies, before producing the service worker. Both direct URLs and cached aliases under the old ECG asset path are denied by an activated worker; prior installed/offline builds cannot be remotely revoked until they update. The new build does not distribute these files. Existing distinct, independently sourced introductory/guided assets and schematic rhythm simulations are unchanged.

The flashcard catalogue, direct drill/graded exam selectors, and legacy helpers hold image-bearing ECG cards and recording aliases regardless of server review status; text-only ECG topics remain. A held current flashcard in a saved pause advances to the next available item without carrying over the hidden answer. The source bank and historical scores are not deleted or rewritten.

All 128 original cases and their source steps remain. The 15 image-keyed steps with existing explicitly mapped schematic web simulations use those simulations as before. Eight recording-dependent web stages have an explicit continue-without-points control; native cannot use the animated schematic monitor, so all 23 recording-keyed stages are skipped there. Skipped answers are neither correct nor incorrect, do not enter the denominator or missed-step list, and show no unverified answer key in review. Other case questions and observations retain their order and content. Older incomplete checkpoint results from recording steps are excluded upon exact revision recovery (their display origin cannot be proved); remaining answers and attempt ID are preserved. Previously completed scores are not converted. New receipts/backup imports handle the ungraded marker without changing earlier totals.

Re-enable only a specific recording with verified rights holder, license compatible with the intended distribution and actual attribution, plus independent trace/facit verification and case/assessment validation. A safe replacement must be independently sourced or explicitly schematic; never infer or fabricate a diagnostic trace. No new recordings or narration were produced.

Separately rechecked published licenses for the [Bionerd normal ECG](https://commons.wikimedia.org/wiki/File:Ekg_normal_bionerd.jpg) (CC BY 3.0), [Mobitz II strip](https://commons.wikimedia.org/wiki/File:2ndDegreeType2-rhythem_strip.jpg), [E22](https://commons.wikimedia.org/wiki/File:E22_(CardioNetworks_ECGpedia).jpg) and [E23](https://commons.wikimedia.org/wiki/File:E23_(CardioNetworks_ECGpedia).jpg) (CC BY-SA 3.0), and [Rocuronium Bromide's normal sinus drawing](https://commons.wikimedia.org/wiki/File:Normal_Sinus_Rhythm_(6_seconds).svg) (CC0). The distinct existing guided and introductory source credits and derivative licenses remain documented in EKG_INTRODUCTION.md and EKG_GUIDED_ANALYSIS.md; this is a license-metadata recheck, not new clinical validation.
