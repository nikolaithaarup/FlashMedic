# Guidet rytmeanalyse – beskyttet review

The EKG
landing page links directly to the existing `/#/ekg/rhythm` route; the
[introduction](EKG_INTRODUCTION.md) also leads there. Both courses use the same sound choice when narration is available. The recording explains the example. Learners can choose silent practice to attempt the interpretation first. The replay control is available independently on each case with a reviewed timeline. Eleven cases (the ten existing IDs plus one
separate first-degree AV-block example), seven observation steps per case.
No scored assessment data, historical question IDs, storage or Firebase
changes. A case's name is withheld until the rhythm question and conclusion.
The user can retry, reveal an explanation, navigate back, restart a case,
enlarge the ECG and toggle the whole strip/close-up. Next requires a correct
choice or explicitly revealed explanation. Optional visual guides in the
first cases mark actual QRS peaks, RR intervals and source-coordinate
approximate P, PR and QRS boundaries. These are teaching aids, not diagnostic
calipers. The same source remains available through the step sequence.
Patient scenarios are fictional, not patient histories from the images.

## Clinical scope

Checked 17 December 2026 against Lægehåndbogen's
[EKG tjekliste](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/hjerte-kar/undersoegelser/ekg-tjekliste/),
[rytmer](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/hjerte-kar/undersoegelser/ekg-hjerterytmer/),
[ledningsforstyrrelser](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/hjerte-kar/undersoegelser/ekg-ledningsforstyrrelser/),
[atrieflimren](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/hjerte-kar/tilstande-og-sygdomme/arytmier/atrieflimren-og-flagren/),
[OpenStax](https://openstax.org/books/anatomy-and-physiology-2e/pages/19-2-cardiac-muscle-and-electrical-activity)
and [ERC ALS 2025](https://www.erc.edu/media/vedoa2ga/gl2025-05-als-e.pdf).
Normal adult resting sinus range 60–100/min; the slow rate category is not a
treatment threshold. Sinus rhythm describes origin, not QRS width or
perfusion. The short AF/SVT/VT illustrations demonstrate morphology, and
rate estimated over three seconds is coarse. First-degree block shows PR
greater than 200 ms; the stylized QRS width is borderline and not assigned
an exact measurement. The recorded Mobitz II example lacks a printed speed;
absolute numerical intervals are therefore intentionally not claimed. For the
two recorded bundle-branch examples the rate estimates are explicitly
conditional on 25 mm/s; broad QRS classification is from the expert source
descriptions. Compare multiple leads, not a single strip, for specific bundle
branch block morphology, and preserve the concomitant fascicular block in E22.

The new assets are source-backed, not independent clinician approval. All
questions and images still require independent clinical and teaching review.
No regional treatment/medication authorisation is implied.

## Visual provenance

Original figures from Wikimedia Commons. All new images are stored locally;
the illustrative source files were rasterized at 1600 px, composited onto
white where necessary, and saved as PNG. Real ECG photos were downsampled or
cropped, re-encoded as JPEG without embedded metadata; their curves were
not redrawn, reshaped or altered. Credit is shown inline, with original and
licence links in the source dialog. The CC BY-SA 3.0 derivatives remain
licensed under CC BY-SA 3.0; this attribution applies to the images, not app code.

| Case | Local file(s) in assets/ekg/guided | Original and credit | License | Original SHA-256 |
| --- | --- | --- | --- | --- |
| Sinus tachycardia | tachy.png, tachy-detail.png | [Sinus Tachycardia (6 seconds).svg](https://commons.wikimedia.org/wiki/File:Sinus_Tachycardia_(6_seconds).svg), Rocuronium Bromide | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) | 55f2c9a5b83a16e400064ed1ed07dfc09540ae239b8eb5d4e37ac6d1ecdfd783 |
| Sinus bradycardia | brady.png, brady-detail.png | [Sinus Bradycardia (6 seconds).svg](https://commons.wikimedia.org/wiki/File:Sinus_Bradycardia_(6_seconds).svg), Rocuronium Bromide | CC0 | 4c1997f2b7194865b64d9b2b7b6626dd8cc41d79859164350c2135ffca9e1913 |
| AF | af.png | [Atrial Fibrillation.svg](https://commons.wikimedia.org/wiki/File:Atrial_Fibrillation.svg), Rocuronium Bromide | CC0 | 6254de08d4f92a0737f3b6d153b5480daa6e5218a475a0b776f3a299d8359b23 |
| SVT | svt.png | [Supraventricular Tachycardia.svg](https://commons.wikimedia.org/wiki/File:Supraventricular_Tachycardia.svg), Rocuronium Bromide | CC0 | dc54b16eaffb68c0f3fd92df0d1a358db0d9231767cd38a2bc6eacb3755082be |
| Wide tachycardia | vt.png | [Ventricular Tachycardia.svg](https://commons.wikimedia.org/wiki/File:Ventricular_Tachycardia.svg), Rocuronium Bromide | CC0 | c387c6d00a932283b867bf37d27e21b47c6bacf4e68cb00040ed6bf4f85d7ebf |
| Asystole | asystole.png | [Asystole.svg](https://commons.wikimedia.org/wiki/File:Asystole.svg), Rocuronium Bromide | CC0 | 03ff6bd78802e086b677f3e7ecbdebe85761891ef766b4c6ff8dadd1bc473b68 |
| First-degree AV block | av-first.png | [1st Degree AV Block.svg](https://commons.wikimedia.org/wiki/File:1st_Degree_AV_Block.svg), Rocuronium Bromide | CC0 | f571b0c72623a00255deaa75ec698bad64225bf572cfc453df965e4e7f7c8863 |
| Mobitz II | av-recorded.jpg, av-recorded-detail.jpg | [2ndDegreeType2-rhythem strip.jpg](https://commons.wikimedia.org/wiki/File:2ndDegreeType2-rhythem_strip.jpg), James Heilman, MD (extracted from original by Mnokel) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | ff05bc62dd7f6e32274396c61a1ccb280c46401c23f8621fd2cce84ad5da0eb6 |
| LBBB | lbbb-expert.jpg, lbbb-expert-detail.jpg | [E23 (CardioNetworks ECGpedia).jpg](https://commons.wikimedia.org/wiki/File:E23_(CardioNetworks_ECGpedia).jpg), Michael Rosengarten BEng, MD, McGill / ECGpedia | CC BY-SA 3.0 | fcb6621c80af8e79a833116c02c06156577b8889d4b32fe1353f63d2b32d42be |
| RBBB + LAFB | rbbb-expert.jpg, rbbb-expert-detail.jpg | [E22 (CardioNetworks ECGpedia).jpg](https://commons.wikimedia.org/wiki/File:E22_(CardioNetworks_ECGpedia).jpg), Michael Rosengarten BEng, MD, McGill / ECGpedia | CC BY-SA 3.0 | 09fef881b9d6a5bd3422d47a3979a7e8b2f979c9ea1b5cac0ff8f9912f4d2b9b |

Normal sinus case reuses the already licensed six-second strip and close-up
from [EKG_INTRODUCTION.md](EKG_INTRODUCTION.md). The tachy/brady close-up is
a source raster crop (0,43,500,310). The Mobitz II crop (0,0,860,197) keeps
several pauses. The ECGpedia full images retain the author/ECGpedia
branding, with close-ups from original lead II at (322,996,1470,1285)
and (340,543,925,799), respectively.

## Derivative checksums

- 11810c923050b6c2f5b4ff4869a63810841d2090b18efe3bf4bb816ae48b4f81  assets/ekg/guided/af.png
- 2b06ba8592d5094709b73b736598d8f8f110da9af197200f629d0918e60599aa  assets/ekg/guided/asystole.png
- 3fa6fc03a4e6a03112e02a382f69c73d6df3fb8f7a06d552c0887c0ac89ac008  assets/ekg/guided/av-first.png
- cffa9ec9bd11b2f9376c28e786a6a1bd14008b3b5ffd4190d0519697ec2155b4  assets/ekg/guided/av-recorded-detail.jpg
- 9c29a9548949cec501fa374f7367ccf4e2ef79d49e187bbbf7b9fc5025bcecce  assets/ekg/guided/av-recorded.jpg
- 7312fff867659a84e637f1af511213c3679a22b8e96280b3c32ccdd669d0167b  assets/ekg/guided/brady-detail.png
- c458679cd211d5e3c8d1d985ed55b4d0189322403f50594e480c5bcd95e031aa  assets/ekg/guided/brady.png
- 86fb2e51fce905333640f0579dd2620710a683647542c0edd7449b75850b85d1  assets/ekg/guided/lbbb-expert-detail.jpg
- ef874e2a6ea5c21abc75b52d3038b3ec4a06a6337b2727a3879d91e358be0f5c  assets/ekg/guided/lbbb-expert.jpg
- 5b331d508c3332917c6a1943832720b84101151ca04a47898b0de932825355f9  assets/ekg/guided/rbbb-expert-detail.jpg
- 0dc4410ec061331c0b7bebb994fb2d0b8dce6e4ea197b51a28a13f2b843a2694  assets/ekg/guided/rbbb-expert.jpg
- 6407cf2b4f96e815c22378867da88b7f025d3f040a2cbb7a9c37fa8c3c9357e0  assets/ekg/guided/svt.png
- d6293dc2df92cbe0ebe949102bf5e7d677211e92ad0468670ddd85b2eb7947c6  assets/ekg/guided/tachy-detail.png
- ed027261311208a6253370ea65f112af244fd61baf1a0e0b7839fa50f32503aa  assets/ekg/guided/tachy.png
- cc897bed49d655ce635f5dcf8ef1410aa41419fe61a32db40d3cd851bfe84b8c  assets/ekg/guided/vt.png

The separate legacy clinical flashcard images are not reused for these cases;
their original source/answer review remains outstanding.
