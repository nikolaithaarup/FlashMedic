import type { MedicalPlate } from "./types";

// One recorded licence and source page per plate. Images retain their full
// field of view. Pins and Danish callouts are separate UI elements.
const resized = "Tilpasset i opløsning eller komprimeret til mobil. Danske markeringer vises i et separat lag.";
const blausen = "Blausen.com staff · Medical gallery of Blausen Medical 2014 · doi:10.15347/wjm/2014.010";

function servier(slug: string, title: string) {
  return {
    creator: "Servier Medical Art / Les Laboratoires Servier", title,
    sourceUrl: "https://smart.servier.com/smart_image/" + slug + "/",
    license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
    changes: resized,
  };
}

export const bodyArt: Record<string, MedicalPlate> = {
  "body-104": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/overview-sprain-ankle.png"); },
    width: 302, height: 552,
    attribution: servier("overview-sprain-ankle", "Ankle sprain"),
  },
  "body-118": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/aorta-anatomical-diagram.png"); },
    width: 416, height: 1400,
    attribution: servier("aorta-anatomical-diagram", "Aorta"),
  },
  "body-129": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/arm-bones.png"); },
    width: 262, height: 691,
    attribution: servier("arm-bones", "Arm bones"),
  },
  "body-134": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/arterial-circulation-overview.png"); },
    width: 501, height: 1303,
    attribution: servier("arterial-circulation-overview", "Arterial circulation"),
  },
  "body-139": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/artery-hypertrophy.png"); },
    width: 300, height: 272,
    attribution: servier("artery-hypertrophy", "Artery hypertrophy"),
  },
  "body-280": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/smart-biliary-lithiasis-overview.png"); },
    width: 756, height: 1042,
    attribution: servier("smart-biliary-lithiasis-overview", "Biliary lithiasis"),
  },
  "body-281": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/biliary-lithiasis.png"); },
    width: 811, height: 1007,
    attribution: servier("biliary-lithiasis", "Biliary lithiasis"),
  },
  "body-282": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/bladder.png"); },
    width: 863, height: 1400,
    attribution: servier("bladder", "Bladder"),
  },
  "body-288": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/smart-blood-pressure-equipment-measurement.png"); },
    width: 956, height: 688,
    attribution: servier("smart-blood-pressure-equipment-measurement", "Blood pressure equipment"),
  },
  "body-303": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/tube-blood-test.png"); },
    width: 79, height: 628,
    attribution: servier("tube-blood-test", "Blood tube"),
  },
  "body-313": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/circulation.png"); },
    width: 760, height: 1400,
    attribution: servier("circulation", "Circulation"),
  },
  "body-360": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/smart-brain-arteries.png"); },
    width: 414, height: 498,
    attribution: servier("smart-brain-arteries", "Brain arteries"),
  },
  "body-361": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/brain-circulation.png"); },
    width: 617, height: 414,
    attribution: servier("brain-circulation", "Brain circulation"),
  },
  "body-362": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/brain-arteries.png"); },
    width: 756, height: 837,
    attribution: servier("brain-arteries", "Brain arteries"),
  },
  "body-508": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/coagulation.png"); },
    width: 1264, height: 1400,
    attribution: servier("coagulation", "Coagulation"),
  },
  "body-511": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/layered-representation-coagulation.png"); },
    width: 1264, height: 1400,
    attribution: servier("layered-representation-coagulation", "Coagulation"),
  },
  "body-525": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/colon.png"); },
    width: 661, height: 913,
    attribution: servier("colon", "Colon"),
  },
  "body-619": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/dialysis.png"); },
    width: 1248, height: 1230,
    attribution: servier("dialysis", "Dialysis"),
  },
  "body-698": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/ecg.png"); },
    width: 782, height: 606,
    attribution: servier("ecg", "ECG"),
  },
  "body-832": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/feeling-face.png"); },
    width: 781, height: 1400,
    attribution: servier("feeling-face", "Feeling face"),
  },
  "body-948": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/smart-glucometer.png"); },
    width: 174, height: 222,
    attribution: servier("smart-glucometer", "Glucometer"),
  },
  "body-949": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/smart-glucometer-ov.png"); },
    width: 614, height: 968,
    attribution: servier("smart-glucometer-ov", "Glucometer"),
  },
  "body-967": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/hand.png"); },
    width: 269, height: 467,
    attribution: servier("hand", "Hand"),
  },
  "body-977": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/head-and-neck-arteries.png"); },
    width: 349, height: 502,
    attribution: servier("head-and-neck-arteries", "Head and neck arteries"),
  },
  "body-992": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/heart-organ.png"); },
    width: 390, height: 511,
    attribution: servier("heart-organ", "Heart"),
  },
  "body-1011": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/heart-vascularization.png"); },
    width: 490, height: 553,
    attribution: servier("heart-vascularization", "Heart vascularization"),
  },
  "body-1013": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/stroke.png"); },
    width: 547, height: 449,
    attribution: servier("stroke", "Stroke"),
  },
  "body-1072": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/intestinal-villi.png"); },
    width: 898, height: 904,
    attribution: servier("intestinal-villi", "Intestinal villi"),
  },
  "body-1074": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/mid-intestine.png"); },
    width: 1400, height: 1048,
    attribution: servier("mid-intestine", "Intestine"),
  },
  "body-1076": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/intestine-overview-2.png"); },
    width: 488, height: 452,
    attribution: servier("intestine-overview-2", "Intestine"),
  },
  "body-1078": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/intestine-segmentation.png"); },
    width: 1120, height: 322,
    attribution: servier("intestine-segmentation", "Intestine segmentation"),
  },
  "body-1090": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/stroke-overview.png"); },
    width: 515, height: 416,
    attribution: servier("stroke-overview", "Stroke"),
  },
  "body-1095": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/kidney.png"); },
    width: 256, height: 389,
    attribution: servier("kidney", "Kidney"),
  },
  "body-1099": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/adrenal.png"); },
    width: 257, height: 429,
    attribution: servier("adrenal", "Adrenal"),
  },
  "body-1149": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/lungs-11.png"); },
    width: 408, height: 363,
    attribution: servier("lungs-11", "Lungs"),
  },
  "body-1197": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/meninges.png"); },
    width: 736, height: 519,
    attribution: servier("meninges", "Meninges"),
  },
  "body-1320": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/myocardial-perfusion-diastole.png"); },
    width: 614, height: 594,
    attribution: servier("myocardial-perfusion-diastole", "Myocardial perfusion in diastole"),
  },
  "body-1335": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/nephron.png"); },
    width: 529, height: 694,
    attribution: servier("nephron", "Nephron"),
  },
  "body-1340": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/nervous-system.png"); },
    width: 501, height: 1303,
    attribution: servier("nervous-system", "Nervous system"),
  },
  "body-1366": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/neuromuscular-synapse-sagittal.png"); },
    width: 993, height: 790,
    attribution: servier("neuromuscular-synapse-sagittal", "Neuromuscular synapse"),
  },
  "body-1422": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/edema-formation.png"); },
    width: 651, height: 442,
    attribution: servier("edema-formation", "Edema formation"),
  },
  "body-1423": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/edema-formation-ov.png"); },
    width: 651, height: 442,
    attribution: servier("edema-formation-ov", "Edema formation"),
  },
  "body-1515": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/pancreas-coronal.png"); },
    width: 434, height: 251,
    attribution: servier("pancreas-coronal", "Pancreas"),
  },
  "body-1672": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/pulmonary-circulation.png"); },
    width: 950, height: 1158,
    attribution: servier("pulmonary-circulation", "Pulmonary circulation"),
  },
  "body-1684": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/pulse-taking-view.png"); },
    width: 522, height: 218,
    attribution: servier("pulse-taking-view", "Pulse taking"),
  },
  "body-1882": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/spinal-cord-ov.png"); },
    width: 396, height: 189,
    attribution: servier("spinal-cord-ov", "Spinal cord"),
  },
  "body-1954": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/stomach-ulcer.png"); },
    width: 751, height: 779,
    attribution: servier("stomach-ulcer", "Stomach ulcer"),
  },
  "body-2042": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/lungs.png"); },
    width: 578, height: 616,
    attribution: servier("lungs", "Lungs"),
  },
  "body-2099": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/urinary-tract.png"); },
    width: 795, height: 1356,
    attribution: servier("urinary-tract", "Urinary tract"),
  },
  "body-2104": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/valves-heart.png"); },
    width: 420, height: 378,
    attribution: servier("valves-heart", "Heart valves"),
  },
  "body-2145": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/venous-system-overview.png"); },
    width: 501, height: 1303,
    attribution: servier("venous-system-overview", "Venous system"),
  },
  "body-specimen": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/specimen.jpg"); },
    width: 1400, height: 1050,
    attribution: {
      creator: "Dotodot", title: "Tube with blood sample",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Tube_with_blood_sample.jpg",
      license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
      changes: resized + " Billedet deles under samme licens.",
    },
  },
  "body-vials": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/vials.jpg"); },
    width: 1400, height: 933,
    attribution: {
      creator: "Håkan Dahlström", title: "Vacutainer tubes",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Vacutainer_tubes.jpg",
      license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
      changes: resized,
    },
  },
  "body-glycogen": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/glycogen.png"); },
    width: 960, height: 1230,
    attribution: {
      creator: "GKFX", title: "Glycogen",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Glycogen.svg",
      license: "Public domain", licenseUrl: "https://creativecommons.org/publicdomain/mark/1.0/",
      changes: "SVG gengivet som PNG. " + resized,
    },
  },
  "body-neutrophil": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/neutrophil.jpg"); },
    width: 800, height: 600,
    attribution: {
      creator: "Tommaso Leonardi", title: "Neutrophil",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Neutrophil.jpg",
      license: "Public domain", licenseUrl: "https://creativecommons.org/publicdomain/mark/1.0/",
      changes: resized,
    },
  },
  "body-testis": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/testis.jpg"); },
    width: 743, height: 686,
    attribution: {
      creator: "OpenStax · Anatomy and Physiology", title: "Human testicle · Figure 28 01 03",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Figure_28_01_03.jpg",
      license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
      changes: resized,
    },
  },
  "body-appendix": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/appendix.png"); },
    width: 700, height: 1400,
    attribution: {
      creator: blausen, title: "0043 · Appendix Child",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Blausen_0043_Appendix_Child.png",
      license: "CC BY 3.0", licenseUrl: "https://creativecommons.org/licenses/by/3.0/",
      changes: resized,
    },
  },
  "body-stone": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/stone.png"); },
    width: 1400, height: 1059,
    attribution: {
      creator: blausen, title: "0595 · Kidney Stones",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Blausen_0595_KidneyStones.png",
      license: "CC BY 3.0", licenseUrl: "https://creativecommons.org/licenses/by/3.0/",
      changes: resized,
    },
  },
  "body-digestion": {
    get image(): number { return require("../../../../../assets/images/theory-medical/body/digestion.png"); },
    width: 1400, height: 1082,
    attribution: {
      creator: blausen, title: "0432 · Gastrointestinal System",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Blausen_0432_GastroIntestinalSystem.png",
      license: "CC BY 3.0", licenseUrl: "https://creativecommons.org/licenses/by/3.0/",
      changes: resized,
    },
  },
};
