import type { MedicalIllustration } from "./illustrations";

// Include the full neutrophil nucleus and the two smaller examples.
export const bloodSmearView = { center: { x: 33, y: 46 }, zoom: 1.65 };

// The three tips identify examples on the same field of view. There are many
// valid red cells and platelets here, so the learner always chooses a letter.
export const bloodSmear = {
  id: "blood-smear",
  title: "Blodudstryg i mikroskop",
  alt: "Wright-farvet blodudstryg med røde blodceller, en neutrofil granulocyt og blodplader.",
  get image(): number { return require("../../../../assets/images/theory-medical/practice/blood-smear.jpg"); },
  width: 3264, height: 2448,
  attribution: {
    creator: "Ajay Kumar Chaurasiya",
    title: "WBC (neutrophil) at centre, numerous erythrocytes and platelets (dot like bodies) in Wright's stained peripheral blood smear (PBS) microscopy",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:WBC_%28neutrophil%29_at_centre%2C_numerous_erythrocytes_and_platelets_%28dot_like_bodies%29_in_Wright%27s_stained_peripheral_blood_smear_%28PBS%29_microscopy.jpg",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    changes: "Originalfotoet er uændret. Udsnit og markeringer vises i FlashMedic. Billedvisningen deles under samme licens.",
  },
  regions: [
    { id: "rbc", x: 14.0, y: 62.3, label: "Erytrocyt · rød blodcelle",
      description: "En rød skive med lysere midte og uden synlig kerne.",
      detail: "Den røde blodcelle har ingen kerne. Hæmoglobinet i den transporterer ilt." },
    { id: "neutrophil", x: 46, y: 51, label: "Neutrofil granulocyt",
      description: "En stor, lys celle med en mørk, fliget kerne.",
      detail: "Den fligede kerne er et kendetegn. Neutrofile er hvide blodceller, der blandt andet bekæmper bakterier." },
    { id: "platelet", x: 9.55, y: 45.4, tipDiameter: 5, label: "Trombocyt · blodplade",
      description: "Et lille, uregelmæssigt, lilla fragment.",
      detail: "Blodpladen er et cellefragment. Blodplader kan hæfte sig ved en karskade og danne en prop." },
  ],
} satisfies Omit<MedicalIllustration, "regions"> & {
  regions: (MedicalIllustration["regions"][number] & { tipDiameter?: number })[];
};
