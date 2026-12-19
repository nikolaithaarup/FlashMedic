import type { MedicalPlate } from "./types";

function source(title: string, slug: string) {
  return {
    creator: "Servier Medical Art / Les Laboratoires Servier", title,
    sourceUrl: `https://smart.servier.com/smart_image/${slug}/`,
    license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
    changes: "Originalen er uændret. Øvelsens tal vises separat.",
  };
}

export const equipmentArt: Record<string, MedicalPlate> = {
  "equipment-blood-test": {
    image: require("../../../../../assets/images/theory-medical/equipment/blood-test.png"),
    width: 129, height: 504, attribution: source("Blood test", "blood-test"),
  },
  "equipment-smart-blood-test": {
    image: require("../../../../../assets/images/theory-medical/equipment/smart-blood-test.png"),
    width: 129, height: 689, attribution: source("Blood test", "smart-blood-test"),
  },
  "equipment-bag": {
    image: require("../../../../../assets/images/theory-medical/equipment/bag.png"),
    width: 391, height: 468, attribution: source("Bag", "bag"),
  },
  "equipment-perfusion-overview": {
    image: require("../../../../../assets/images/theory-medical/equipment/perfusion-overview.png"),
    width: 418, height: 540, attribution: source("Perfusion", "perfusion-overview"),
  },
  "equipment-erythrocyte-overview": {
    image: require("../../../../../assets/images/theory-medical/equipment/erythrocyte-overview.png"),
    width: 447, height: 615, attribution: source("Erythrocyte", "erythrocyte-overview"),
  },
  "equipment-syringe": {
    image: require("../../../../../assets/images/theory-medical/equipment/syringe.png"),
    width: 330, height: 104, attribution: source("Syringe", "syringe"),
  },
  "equipment-syringe-ov": {
    image: require("../../../../../assets/images/theory-medical/equipment/syringe-ov.png"),
    width: 551, height: 65, attribution: source("Syringe", "syringe-ov"),
  },
  "equipment-syringe-overview": {
    image: require("../../../../../assets/images/theory-medical/equipment/syringe-overview.png"),
    width: 394, height: 65, attribution: source("Syringe", "syringe-overview"),
  },
};
