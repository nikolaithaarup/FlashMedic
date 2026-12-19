import type { MedicalPlate } from "./types";

type Credit = MedicalPlate["attribution"];

// Source image licences cover the image itself. The files are
// displayed proportionally and all Danish markers are separate UI layers.
const licenceLinks = {
  "CC BY 2.0": "https://creativecommons.org/licenses/by/2.0/",
  "CC BY 3.0": "https://creativecommons.org/licenses/by/3.0/",
  "CC BY 4.0": "https://creativecommons.org/licenses/by/4.0/",
  "CC BY-SA 2.0": "https://creativecommons.org/licenses/by-sa/2.0/",
  "CC BY-SA 3.0": "https://creativecommons.org/licenses/by-sa/3.0/",
  "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
  "CC0 1.0": "https://creativecommons.org/publicdomain/zero/1.0/",
  "Public domain": "https://creativecommons.org/publicdomain/mark/1.0/",
};

function servier(title: string, slug: string): Credit {
  return {
    creator: "Servier Medical Art / Les Laboratoires Servier", title,
    sourceUrl: `https://smart.servier.com/smart_image/${slug}/`,
    license: "CC BY 4.0", licenseUrl: licenceLinks["CC BY 4.0"],
    changes: "Originalfilen er uændret. Markeringer vises i et separat lag.",
  };
}

function commons(creator: string, title: string, license: keyof typeof licenceLinks, file: string,
  changes = "Den fulde billedflade vises i tilpasset størrelse. Markeringer er separate lag."): Credit {
  return {
    creator, title, sourceUrl: "https://commons.wikimedia.org/wiki/File:" + file,
    license, licenseUrl: licenceLinks[license], changes,
  };
}

export const clinicalArt: Record<string, MedicalPlate> = {
  "clinical-250": {
    image: require("../../../../../assets/images/theory-medical/clinical/new-born-baby.png"),
    width: 732, height: 1560, attribution: servier("New born baby", "new-born-baby"),
  },
  "clinical-416": {
    image: require("../../../../../assets/images/theory-medical/clinical/baby.png"),
    width: 793, height: 1470, attribution: servier("Baby", "baby"),
  },
  "clinical-420": {
    image: require("../../../../../assets/images/theory-medical/clinical/capillaries-blood-vessel.png"),
    width: 986, height: 1086, attribution: servier("Capillaries blood vessel", "capillaries-blood-vessel"),
  },
  "clinical-607": {
    image: require("../../../../../assets/images/theory-medical/clinical/leg-venous-circulation.png"),
    width: 440, height: 1573, attribution: servier("Leg venous circulation", "leg-venous-circulation"),
  },
  "clinical-920": {
    image: require("../../../../../assets/images/theory-medical/clinical/smart-pulmonary-circulation.png"),
    width: 713, height: 476, attribution: servier("Pulmonary circulation", "smart-pulmonary-circulation"),
  },
  "clinical-1005": {
    image: require("../../../../../assets/images/theory-medical/clinical/heart-massage.png"),
    width: 409, height: 574, attribution: servier("Heart massage", "heart-massage"),
  },
  "clinical-1034": {
    image: require("../../../../../assets/images/theory-medical/clinical/hand-washing.png"),
    width: 495, height: 532, attribution: servier("Hand washing", "hand-washing"),
  },
  "clinical-1055": {
    image: require("../../../../../assets/images/theory-medical/clinical/bronchi-section.png"),
    width: 450, height: 450, attribution: servier("Bronchi section", "bronchi-section"),
  },
  "clinical-1056": {
    image: require("../../../../../assets/images/theory-medical/clinical/inhaler.png"),
    width: 251, height: 504, attribution: servier("Inhaler", "inhaler"),
  },
  "clinical-1209": {
    image: require("../../../../../assets/images/theory-medical/clinical/bacterial-culture.png"),
    width: 561, height: 561, attribution: servier("Bacterial culture", "bacterial-culture"),
  },
  "clinical-1384": {
    image: require("../../../../../assets/images/theory-medical/clinical/newborn.png"),
    width: 1301, height: 556, attribution: servier("Newborn", "newborn"),
  },
  "clinical-1565": {
    image: require("../../../../../assets/images/theory-medical/clinical/pharmacokinetic-exponential-decrease-of-plasmatic-concentraion.png"),
    width: 762, height: 440, attribution: servier("Pharmacokinetic exponential decrease of plasmatic concentration", "pharmacokinetic-exponential-decrease-of-plasmatic-concentraion"),
  },
  "clinical-1567": {
    image: require("../../../../../assets/images/theory-medical/clinical/pharmacokinetic-pluriexponential-decrease-of-plasmatic-concentration.png"),
    width: 894, height: 325, attribution: servier("Pharmacokinetic pluriexponential decrease of plasmatic concentration", "pharmacokinetic-pluriexponential-decrease-of-plasmatic-concentration"),
  },
  "clinical-1673": {
    image: require("../../../../../assets/images/theory-medical/clinical/pulmonary-edema.png"),
    width: 1075, height: 1147, attribution: servier("Pulmonary edema", "pulmonary-edema"),
  },
  "clinical-1674": {
    image: require("../../../../../assets/images/theory-medical/clinical/pulmonary-embolism.png"),
    width: 1351, height: 1140, attribution: servier("Pulmonary embolism", "pulmonary-embolism"),
  },
  "clinical-1678": {
    image: require("../../../../../assets/images/theory-medical/clinical/pulmonary-embolism-lungs.png"),
    width: 789, height: 748, attribution: servier("Pulmonary embolism lungs", "pulmonary-embolism-lungs"),
  },
  "clinical-1681": {
    image: require("../../../../../assets/images/theory-medical/clinical/pulse.png"),
    width: 417, height: 413, attribution: servier("Pulse", "pulse"),
  },
  "clinical-1682": {
    image: require("../../../../../assets/images/theory-medical/clinical/smart-pulse-taking.png"),
    width: 420, height: 361, attribution: servier("Pulse taking", "smart-pulse-taking"),
  },
  "clinical-2157": {
    image: require("../../../../../assets/images/theory-medical/clinical/venous-return.png"),
    width: 295, height: 823, attribution: servier("Venous return", "venous-return"),
  },
  "clinical-2657": {
    image: require("../../../../../assets/images/theory-medical/clinical/pregnancy.png"),
    width: 617, height: 1064, attribution: servier("Pregnancy", "pregnancy"),
  },
  "clinical-2661": {
    image: require("../../../../../assets/images/theory-medical/clinical/receptor.png"),
    width: 366, height: 421, attribution: servier("Receptor", "receptor"),
  },
  "clinical-abdomen": {
    image: require("../../../../../assets/images/theory-medical/clinical/abdomen.png"),
    width: 960, height: 933, attribution: commons("OpenStax", "Abdominal Quadrants Cleaned", "CC BY 3.0",
      "Abdominal_Quadrants_Cleaned.png"),
  },
  "clinical-aed": {
    image: require("../../../../../assets/images/theory-medical/clinical/aed.jpg"),
    width: 960, height: 653, attribution: commons("Senior Airman Elizabeth Baker / US Air Force", "Life-saving skills- 86 MDG offers CPR, AED certs (6076574)", "Public domain",
      "Life-saving_skills-_86_MDG_offers_CPR%2C_AED_certs_%286076574%29.jpg"),
  },
  "clinical-aed-trainer": {
    image: require("../../../../../assets/images/theory-medical/clinical/aed-trainer.jpg"),
    width: 960, height: 1701, attribution: commons("Minja Klarić", "AED Trainer in protective case with training pads", "CC BY-SA 4.0",
      "AED_Trainer_in_protective_case_with_training_pads.jpg"),
  },
  "clinical-aneurysm": {
    image: require("../../../../../assets/images/theory-medical/clinical/aneurysm.jpg"),
    width: 960, height: 982, attribution: commons("NHLBI / National Institutes of Health", "Aortic aneurysm", "Public domain",
      "Aortic_aneurysm.jpg"),
  },
  "clinical-bag-mask": {
    image: require("../../../../../assets/images/theory-medical/clinical/bag-mask.jpg"),
    width: 960, height: 1280, attribution: commons("ICUnurses", "Bag mask ventilation device", "CC BY-SA 4.0",
      "Bag_mask_ventilation_device.jpg"),
  },
  "clinical-bedside": {
    image: require("../../../../../assets/images/theory-medical/clinical/bedside.jpg"),
    width: 960, height: 779, attribution: commons("NCI Clinical Center / Mathews Media Group", "Health professional consults with patient", "Public domain",
      "Health_professional_consults_with_patient.jpg"),
  },
  "clinical-blanket": {
    image: require("../../../../../assets/images/theory-medical/clinical/blanket.jpg"),
    width: 800, height: 474, attribution: commons("Tobosha", "Emergency blanket 20110709", "Public domain",
      "Emergency_blanket_20110709.jpg"),
  },
  "clinical-briefing": {
    image: require("../../../../../assets/images/theory-medical/clinical/briefing.jpg"),
    width: 960, height: 626, attribution: commons("National Cancer Institute · ukendt fotograf", "Doctor consults with patient", "Public domain",
      "Doctor_consults_with_patient.jpg"),
  },
  "clinical-compression": {
    image: require("../../../../../assets/images/theory-medical/clinical/compression.png"),
    width: 960, height: 720, attribution: commons("BruceBlaus", "CPR Adult Chest Compression", "CC BY-SA 4.0",
      "CPR_Adult_Chest_Compression.png"),
  },
  "clinical-cpr": {
    image: require("../../../../../assets/images/theory-medical/clinical/cpr.jpg"),
    width: 960, height: 640, attribution: commons("Michael J. Nevins / US Army Corps of Engineers Sacramento District", "First Aid and CPR training at district headquarters (7462362706)", "Public domain",
      "First_Aid_and_CPR_training_at_district_headquarters_%287462362706%29.jpg"),
  },
  "clinical-cuff": {
    image: require("../../../../../assets/images/theory-medical/clinical/cuff.jpg"),
    width: 960, height: 977, attribution: commons("Confidence24", "Aneroid Sphygmomanometer", "CC BY-SA 4.0",
      "Aneroid_Sphygmomanometer.jpg"),
  },
  "clinical-dissection": {
    image: require("../../../../../assets/images/theory-medical/clinical/dissection.png"),
    width: 960, height: 586, attribution: commons("Nadezdha D. Kiriyak · Chengazi & Bhatt, Insights Imaging (2019)", "Arterial dissection", "CC BY 4.0",
      "Arterial_dissection.webp",
      "Fuld billedflade konverteret fra WebP til PNG. Markeringer vises i et separat lag."),
  },
  "clinical-dummy": {
    image: require("../../../../../assets/images/theory-medical/clinical/dummy.jpg"),
    width: 960, height: 720, attribution: commons("Chidorian", "LifesavingMannequin", "CC BY-SA 2.0",
      "LifesavingMannequin.jpg"),
  },
  "clinical-empty-pack": {
    image: require("../../../../../assets/images/theory-medical/clinical/empty-pack.jpg"),
    width: 960, height: 1085, attribution: commons("Sprinno", "Medication blister pack", "CC0 1.0",
      "Medication_blister_pack.jpg"),
  },
  "clinical-fibrin": {
    image: require("../../../../../assets/images/theory-medical/clinical/fibrin.jpg"),
    width: 960, height: 1080, attribution: commons("Spicy", "Fibrin strands on blood smear", "CC BY-SA 4.0",
      "Fibrin_strands_on_blood_smear.jpg"),
  },
  "clinical-gloves": {
    image: require("../../../../../assets/images/theory-medical/clinical/gloves.jpg"),
    width: 960, height: 720, attribution: commons("צודק!", "Nitrile disposable gloves", "CC BY-SA 4.0",
      "Nitrile_disposable_gloves.jpg"),
  },
  "clinical-igg": {
    image: require("../../../../../assets/images/theory-medical/clinical/igg.png"),
    width: 960, height: 803, attribution: commons("Tokenzero · RCSB PDB", "Antibody IgG1 surface", "CC BY-SA 4.0",
      "Antibody_IgG1_surface.png"),
  },
  "clinical-insulin": {
    image: require("../../../../../assets/images/theory-medical/clinical/insulin.jpg"),
    width: 960, height: 720, attribution: commons("Foto: Marius Vassnes", "I-Port Advance and insulin pen (Novorapid), with needle cover", "CC BY-SA 4.0",
      "I-Port_Advance_and_insulin_pen_%28Novorapid%29%2C_with_needle_cover.jpg"),
  },
  "clinical-mannequin": {
    image: require("../../../../../assets/images/theory-medical/clinical/mannequin.jpg"),
    width: 960, height: 638, attribution: commons("Senior Master Sgt. David Lipp / US Air Force", "119th Medical Group CPR training DVIDS356471", "Public domain",
      "119th_Medical_Group_CPR_training_DVIDS356471.jpg"),
  },
  "clinical-oxygen": {
    image: require("../../../../../assets/images/theory-medical/clinical/oxygen.jpg"),
    width: 960, height: 720, attribution: commons("Tony Webster", "Oxygen Tank Regulator and Non-rebreather Mask - EMT Oxygen Administration (54127742248)", "CC BY 2.0",
      "Oxygen_Tank_Regulator_and_Non-rebreather_Mask_-_EMT_Oxygen_Administration_%2854127742248%29.jpg"),
  },
  "clinical-packets": {
    image: require("../../../../../assets/images/theory-medical/clinical/packets.jpg"),
    width: 960, height: 640, attribution: commons("Ukendt fotograf", "Pills in blister pack", "CC0 1.0",
      "Pills_in_blister_pack.jpg"),
  },
  "clinical-petechiae": {
    image: require("../../../../../assets/images/theory-medical/clinical/petechiae.jpg"),
    width: 960, height: 1280, attribution: commons("IntentionallyDense", "Idiopathic petechia", "CC0 1.0",
      "Idiopathic_petechia.jpg"),
  },
  "clinical-pharmacy": {
    image: require("../../../../../assets/images/theory-medical/clinical/pharmacy.jpg"),
    width: 960, height: 749, attribution: commons("Rhoda Baer / National Cancer Institute", "Man consults with pharmacist", "Public domain",
      "Man_consults_with_pharmacist.jpg"),
  },
  "clinical-rhythm": {
    image: require("../../../../../assets/images/theory-medical/clinical/rhythm.jpg"),
    width: 960, height: 389, attribution: commons("Glenlarson", "12 lead generated sinus rhythm", "Public domain",
      "12_lead_generated_sinus_rhythm.JPG"),
  },
  "clinical-scale": {
    image: require("../../../../../assets/images/theory-medical/clinical/scale.jpg"),
    width: 960, height: 641, attribution: commons("Happi Raphael", "Balance Pèse-bébé Hopital", "CC BY-SA 4.0",
      "Balance_P%C3%A8se-b%C3%A9b%C3%A9_Hopital.jpg"),
  },
  "clinical-sensor": {
    image: require("../../../../../assets/images/theory-medical/clinical/sensor.jpg"),
    width: 960, height: 640, attribution: commons("Quinn Dombrowski", "Pulse oximeter sensor", "CC BY-SA 2.0",
      "Pulse_oximeter_sensor.jpg"),
  },
  "clinical-stethoscope": {
    image: require("../../../../../assets/images/theory-medical/clinical/stethoscope.jpg"),
    width: 960, height: 540, attribution: commons("Pkd2016", "STETHOSCOPE", "CC BY-SA 4.0",
      "STETHOSCOPE.jpg"),
  },
  "clinical-sweat": {
    image: require("../../../../../assets/images/theory-medical/clinical/sweat.jpg"),
    width: 960, height: 701, attribution: commons("Minghong", "TranspirationPerspirationCommonsFL", "CC BY-SA 3.0",
      "TranspirationPerspirationCommonsFL.jpg"),
  },
  "clinical-thermometer": {
    image: require("../../../../../assets/images/theory-medical/clinical/thermometer.jpg"),
    width: 960, height: 2635, attribution: commons("Hundehalter", "Ohrthermometer", "CC0 1.0",
      "Ohrthermometer.jpg"),
  },
  "clinical-urticaria": {
    image: require("../../../../../assets/images/theory-medical/clinical/urticaria.jpg"),
    width: 611, height: 828, attribution: commons("Kauczuk", "Urticaria 2", "CC BY-SA 3.0",
      "Urticaria_2.jpg"),
  },
};
