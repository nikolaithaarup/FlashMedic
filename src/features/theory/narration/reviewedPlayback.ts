import extraQuestionStops from "./reviewedQuestionStops.json";

// Quiet boundaries just before the separate practice prompts, reviewed on the
// released waveform. Keep the recap; the exercise itself is interactive and silent.
// A new recording must not inherit a previous recording’s time. Each skip
// begins and ends in a verified quiet interval around a spoken editing label.
type Skip = readonly [from: number, to: number];
type PlaybackEdit = { sha256: string; end: number; skips: readonly Skip[] };
const reviewedEdits: Readonly<Record<string, PlaybackEdit>> = {
  ...extraQuestionStops,
  "blood-flow": { sha256: "15df71abe12877b5650c9081f05808a4ec5ae5bfe1fb5d413ad9d3deda6f5952", end: 108.47, skips: [[33.77, 36.16], [54.57, 57.22], [75.33, 79.07], [100.04, 102.17]] },
  "body-directions": { sha256: "9d14d4d7c6b2ab399aaf43565b180eb4165cc922f42dd15ab530579c5e56ac9d", end: 98.5, skips: [[31.92, 34.06], [54.41, 56.25], [75.56, 77.43]] },
  "blood-anaemia": { sha256: "19a5e95b37250eaa135178600dca0c9bb4455ad764ac8a058d7b40068e265775", end: 74.7, skips: [] },
  "blood-marrow": { sha256: "9487333a719c9e6df2fa9c1c0429cf8645fcbf3425b6be6d294c4201fcdef3e1", end: 70.4, skips: [] },
  "blood-haemostasis": { sha256: "d6c675d28e6fef2c639d7c201813a22be8dc260bf10e53a5d5b5df9e0c5a293f", end: 65.93, skips: [] },
  "blood": { sha256: "8d43cb30941e5d2001dad460908afa52b04e8c507297914833149a39fdb1e759", end: 124.16, skips: [] },
  "perfusion": { sha256: "4934f6d9c54b5c0965e531e224ca2d6ebdc3a4d2c80da327f1de23bfd0293ab9", end: 109.06, skips: [] },
  "resp-airway-structure": { sha256: "7dfab6c7f62817a462758a08bb154c623bc17c7f9c9d97b1321b637e12e5ebab", end: 130.55, skips: [] },
  "acute-resp-failure": { sha256: "8e94df4006f661f8f534638540bddc9030c17d6bdab7c3877c2c4b5af395f661", end: 95.77, skips: [] },
  "assessment-abcde": { sha256: "8c96783001255937f1dac95039833d54721752d9c5fd472eafbcf85e5b87e35a", end: 101.08, skips: [] },
  "assessment-clinical-reasoning": { sha256: "07ce77a09877a567f2206779fcd0ade30566bec2a1eea9d3bc82634e0c5b18ab", end: 60.08, skips: [] },
  "assessment-monitoring": { sha256: "b96244ca52de691d931a0250aa6c68f8462fa085db9da39f6f17ab781d9fd058", end: 101.64, skips: [] },
  "cardiology-aortic-syndromes": { sha256: "1413006dfadf32d7f4ba9bfed769e3e83325a4a3908b06862abc8f48145cf259", end: 132.93, skips: [] },
  "digest-abdominal-assessment": { sha256: "9fa126e5ed50d02740ec14a4d85db8090a6951a5b2fdff333b584672d67b39d3", end: 92.49, skips: [] },
  "endo-glucose": { sha256: "2b004fc3c72650853365969f1e28a8bd4cc38a82771e76f05a5f3aeab916ae5b", end: 146.68, skips: [] },
  "endo-thyroid-adrenal": { sha256: "7df3f4778f66dcc1fce74f4b9c88886f6281e006a646e2cd5b5c2daec2684314", end: 140.7, skips: [] },
  "environment-hyperthermia": { sha256: "c6761c9253043ced408fb9c97d370436f85042fc68ddc141c2cf2a5f8269c1db", end: 104.37, skips: [] },
  "heart-anatomy": { sha256: "54d9f517aaea7593fa52919b07797fca8fb3fe55dc38d5352e7ec4dff9390e59", end: 125.1, skips: [[97.45, 99.22]] },
  "ger-delirium": { sha256: "34a5e3c093d26d05771999a043efc42b9dcdc596994c92f80c6b881285211dd2", end: 89.46, skips: [] },
  "ger-reserves": { sha256: "f88b547abf777f1da1978349acf6c4ccebe4d3bd671688f4e56d54c905561488", end: 96.62, skips: [] },
  "ger-rituals": { sha256: "199a6dc40232f7b6aaa5216e037ea02aa8cdac8d173135f5cc46bb5b3a7bed2e", end: 55.25, skips: [] },
  "infection-meningitis": { sha256: "1122eec1e3fd260b821e96ab7caddfd0940576faccdf35fc1f49cdd553660e65", end: 70.94, skips: [] },
  "infection-sepsis": { sha256: "c6710af53572996e3cece26bcace7da75ae1623410e77c0eb2640f375621de1c", end: 132.23, skips: [] },
  "law-consent": { sha256: "2d76b0320daf663516c3c12e8fd90f369737f2fa2a8a9f92d5ca9fcf3114fcea", end: 94.89, skips: [] },
  "operations-command": { sha256: "a53de3f79f6f74eb9598aa5723fc22c8cd141bdfe27e67011114cd5d20b8a239", end: 102.49, skips: [] },
  "operations-police-cooperation": { sha256: "be7167bc71060f493afbd6d3c7495888829c0c8018b958f834a5ce8aefdb710c", end: 105.49, skips: [] },
  "pharm-clearance": { sha256: "6f59b5de5c7c1740143129e8eae8375ef8ae92e811a9608c53be27ea41c961e2", end: 122.51, skips: [] },
  "renal-urine-formation": { sha256: "5f73345b8c573269e259b8756e93e43d814080335e09c3761fa5c89dc4542b5c", end: 110.08, skips: [] },
  "renal-electrolyte-balance": { sha256: "e765e06ded440f3f2d44a6d664f343e796a1ace980626827ffe754599b8196fe", end: 107.56, skips: [] },
  "research-improvement": { sha256: "81e9b2141b1ea059ca5f63f92cfc03c8050b71dfc3df357ba59710249704680b", end: 70.07, skips: [] },
  "research-safety": { sha256: "e080dae03c07226a12fb42426164c382cd2a1676cb662d004f04be85194e06db", end: 90.42, skips: [] },
  "research-sampling-uncertainty": { sha256: "13e16613b0aadc3bfc2a786f89f125466ef27d70b13cbc9727b89debe389e619", end: 138.72, skips: [] },
  "resuscitation-recognition": { sha256: "dd1479333eb15b2e1a662cc900d2a33186b67c2cb8c054f407422a26a446c3e1", end: 110.07, skips: [] },
  "transport-ergonomics": { sha256: "6079c77be68398987d31d26b62e1f0728198eb55bc3a08dffdb64771f07bbff2", end: 89.97, skips: [] },
  "transport-journey": { sha256: "bc7bd5916ae711617e8bacb8c8761d68f99d21240fa973872aa6d14bd8470dfb", end: 99.97, skips: [] },
  "transport-safe-movement": { sha256: "f5caa52ee881f5f925d3f8011331e14300760c50a274a085fa792297d7e72852", end: 96.86, skips: [] },
  "operations-radio": { sha256: "88a2aeee67fa7214e43c8f57ec66f41cd5c34ca54a03e0ebf4b25ac4e64013c7", end: 90.47, skips: [] },
  "com-dialogue": { sha256: "6a49fdc34bbcc4b6966b3f68edfe51022aaa59c2f74ab8097635720197a0c039", end: 88.8, skips: [] },
  "transport-equipment": { sha256: "45335eb9c6cfca8f2f2c8aa9858a1ed8d2c183cadf12c59d02078931ec9cb344", end: 96.58, skips: [] },
  "digest-accessory-organs": { sha256: "49e8ea2642c029aa1d0fd0f6048d492cbf2ef95eca726f988796b16a0841e68d", end: 118.52, skips: [] },
  "digest-food-route": { sha256: "1a63b137bc96c9f6e96c706082d988ca2337439c570fc0a840608d20878ae03f", end: 103.73, skips: [] },
  "skin-layers": { sha256: "5e54bf3637c5c1dd71141a5b16bb07aeab0b85dba0b282bed7ec09a700833bdd", end: 123.35, skips: [] },
  "skin-sensation": { sha256: "abff8783e023857c3530400133836001716ff33e0fe6979d366b67177216163f", end: 97.3, skips: [] },
  "skin-injury": { sha256: "8f925925a094e8c5f8eb0ae7eed2bf6ecf875ecb6acdeb857bb119464e1541c6", end: 103.3, skips: [] },
  "skin-burns": { sha256: "278306b9b559860c86606a5174588b19b5f25e66c3506117a5bf57e05049adbc", end: 128.8, skips: [] },
};

export function reviewedNarrationEdit(topicId: string, sha256: string, duration: number): PlaybackEdit | undefined {
  const match = Object.prototype.hasOwnProperty.call(reviewedEdits, topicId) ? reviewedEdits[topicId] : undefined;
  return match && match.sha256 === sha256 && match.end < duration ? match : undefined;
}

// Cues stay on the original media clock. The slider omits removed intervals.
export function presentedTime(sourceTime: number, edit?: PlaybackEdit): number {
  return edit ? sourceTime - edit.skips.reduce((removed, [from, to]) => removed + Math.max(0, Math.min(sourceTime, to) - from), 0) : sourceTime;
}

export function sourceTime(presentationTime: number, edit?: PlaybackEdit): number {
  let target = presentationTime;
  for (const [from, to] of edit?.skips ?? []) {
    if (target + 1e-6 < from) break;
    target += to - from;
  }
  return target;
}
