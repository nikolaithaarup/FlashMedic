# Recorded ECG discussion replacements
Twelve historically identified image exercises now use six new open recordings and six individually attributed educational recordings, exclusively in the ungraded seven-step image trainer. No original bytes or unverified aliases from the former image bank are released; no historical scores are rewritten. No claims of independent clinical approval. Educator review is required before graded use; the eight held patient-case image steps remain non-scoring until separately validated.

Source: Wagner P, Strodthoff N, Bousseljot R-D, Samek W, Schaeffter T. PTB-XL, a large publicly available electrocardiography dataset, version 1.0.3. PhysioNet, DOI 10.13026/kfzx-aw45. https://physionet.org/content/ptb-xl/1.0.3/ — licensed CC BY 4.0 https://creativecommons.org/licenses/by/4.0/. All six open records are source-human-validated, non-initial-automatic, from the validation/test folds. Source diagnoses and visible morphology were compared; this is not an independent clinical sign-off. Source-data SHA256 hashes match the publisher's SHA256SUMS.txt. The derivative PNG is a 12-lead replot (500 Hz, simultaneous first 2.5 seconds per lead, lead II 10 seconds, grid 0.04 s / 0.1 mV; no filtering). PNG colour quantisation changes only rendering colours; waveform geometry retained. No demographics or patient identifiers included. Record IDs, source data and derivative hashes are in replacementRecordings.json.

- 00023: source AFLT, 2:1, observed ventricular rate approximately 126/min, inferior flutter waves, regular narrow complexes.
- 03835: source AFIB + CLBBB, irregular ventricular response approximately 66/min, no consistent P, wide QRS and lateral LBBB morphology. Replaces one of the disputed duplicate IDs; the other remains held.
- 08215: source AFIB, irregular ventricular response approximately 78/min, no consistent P, narrow QRS.

## Existing LITFL material
The official ECG library permits free attributed not-for-profit educational use of its own ECGs, excluding third-party material, under CC BY-NC-SA 4.0. Current no-charge use does not itself establish that every use qualifies. Exact image provenance audit found 47 matching historical IDs (46 unique); remaining 20 are unidentified or byte-nonmatching. Of the 47, two IDs share one disputed example, two have explicit third-party credit indications, and three have diagnostic conflicts. The remaining 40 are potential candidates only; per-file credit, diagnosis and NC eligibility need separate clearance. Six explicitly allowlisted LITFL-derived examples are restored for the owner-confirmed current noncommercial education use only. Their old raw bytes remain blocked; the PNG derivatives include attribution outside the trace and leave its waveform geometry unchanged. Exact per-item source URL, original hash and derivative hash are recorded; each image was visually checked for third-party credit and compatible morphology. No absolute first-party ownership guarantee or independent clinical sign-off is claimed. On any future commercial release, set FLASHMEDIC_COMMERCIAL_RELEASE=true; the validator and static export guard reject the NC assets until they are removed/replaced. This is a release policy, not automatic detection of future business changes. https://litfl.com/ecg-library/

### Six NC-only examples (source figures checked)

- Flutter 4:1 and variable block: https://litfl.com/atrial-flutter-ecg-library/ (examples 3 and 2).
- First-degree AV block with sinus rhythm and bradycardia: https://litfl.com/first-degree-heart-block-ecg-library/ (examples 3 and 2; PR 260 ms and >300 ms respectively).
- Typical AVNRT: https://litfl.com/supraventricular-tachycardia-svt-ecg-library/ (see manifest exact article; example 1a).
- Monomorphic VT: https://litfl.com/ventricular-tachycardia-monomorphic-ecg-library/ (example 1, QRS approximately 200 ms).

The other 55 historical IDs remain unavailable in this specific image discussion trainer; no general learning tools are changed. All twelve exercises remain explicitly ungraded.

## Second open-license batch

Three additional PTB-XL 1.0.3 recordings: all source-human-validated, non-initial-automatic, folds 9/10; their exact 500 Hz sample data and WFDB header hashes matched the publisher SHA256SUMS.txt, and header sample/checksum/calibration were independently checked. Source morphology and report agree. Replot uses true grid spacing, vertical framing only (no filtering or amplitude changes); PNG colour quantisation preserves geometry. No demographics included. No claim of independent clinical sign-off.

- 12632 (AFIB, source report rapid ventricular response and low limb lead voltage): 17 QRS in 10 s = approximately 102/min (RR mean 0.58 s / mean interval rate approximately 103/min), irregularly irregular, narrow QRS, no clear P.
- 10003 (CRBBB, SR): 9 QRS in 10 s ≈54/min, regular, small visible P waves, wide bifid R in V1–V2 and lateral terminal S. PR visually approximately 0.16–0.18 s, not a source-reported measurement.
- 10130 (CLBBB, SR): 10 QRS in 10 s ≈60/min, regular, deep negative anterior QRS, broad lateral R, small P and baseline variation: do not claim precise PR. Do not infer ischemic etiology from LBBB alone.

Lazzerini et al. Figure 1C (doi:10.3389/fcvm.2016.00031) CC BY 4.0 is a promising real TdP→VF transition, but has mixed rhythms, uncertain lead/amplitude calibration and machine diagnosis labels. It remains held pending a specific transition-focused educator-reviewed exercise rather than forcing seven whole-strip answers. Morales et al. Figure 1 (doi:10.1186/s12872-021-01945-3) CC BY 4.0 shows brief polymorphic ventricular runs in a published case with hypokalemia AND hypomagnesemia; neither electrolyte etiology nor a clear sustained rhythm can be established from the scan alone. It remains held, not a replacement for a single-etiology diagnostic exercise.
