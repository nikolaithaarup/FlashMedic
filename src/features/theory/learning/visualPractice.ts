import type { IllustrationId } from "./types";
import type { MedicalIllustration } from "./illustrations";
import type { Point } from "./imageViewport";
import { assignPair } from "../../patientCases/caseEngine";

type Scene = readonly [IllustrationId | "cells", string, string, string];

// One target and two plausible alternatives. All locations refer back to the
// reviewed source art. Very close neighbours (e.g. joint space vs cartilage)
// should never be compared by point alone at phone size.
const scenes = {
  skeleton: ["body-orientation", "pelvis", "ribs", "skull"],
  arm: ["body-orientation", "right-elbow", "right-wrist", "right-shoulder"],
  sides: ["body-orientation", "right-femur", "left-femur", "pelvis"],
  membrane: ["body-membrane", "hydrophilic-heads", "hydrophobic-tails", "bilayer"],
  skin: ["skin-servier", "dermis", "epidermis", "subcutis"],
  layers: ["skin-epidermis", "basal-layer", "dermis", "subcutis"],
  sweat: ["skin-servier", "sweat-gland", "sweat-duct", "hair-follicle"],
  touch: ["skin-servier", "pressure-receptor", "nerve-endings", "sweat-gland"],
  vessels: ["skin-servier", "capillaries", "hair-follicle", "subcutis"],
  aorta: ["heart-internal", "aorta", "cava", "pulmonary-artery"],
  rightHeart: ["heart-internal", "ra", "rv", "la"],
  leftHeart: ["heart-internal", "la", "lv", "ra"],
  chambers: ["heart-internal", "lv", "rv", "septum"],
  valves: ["heart-internal", "mitral", "tricuspid", "aortic"],
  rhythm: ["heart-conduction", "sa", "branches", "purkinje"],
  node: ["heart-conduction", "av", "purkinje", "branches"],
  red: ["cells", "rbc", "neutrophil", "platelet"],
  white: ["cells", "neutrophil", "platelet", "rbc"],
  platelets: ["cells", "platelet", "rbc", "neutrophil"],
  bone: ["locomotor-bone", "spongy", "compact", "periosteum"],
  marrow: ["locomotor-bone", "marrow", "spongy", "cartilage"],
  joint: ["locomotor-joint", "capsule", "cartilage", "spongy"],
  muscle: ["locomotor-muscle", "muscle-belly", "proximal-tendon", "distal-tendon"],
  tongue: ["resp-airways", "tongue", "nasal-cavity", "larynx"],
  throat: ["resp-airways", "pharynx", "oral-cavity", "epiglottis"],
  airway: ["resp-lungs", "trachea", "nose", "main-bronchi"],
  rightLung: ["resp-lungs", "right-lung", "trachea", "left-lung"],
  leftLung: ["resp-lungs", "left-lung", "right-lung", "main-bronchi"],
  alveoli: ["resp-alveoli", "alveoli", "bronchiole", "capillary-bed"],
  exchange: ["resp-alveolar-wall", "erythrocyte", "capillary", "alveolus"],
  immunity: ["resp-alveolar-wall", "macrophage", "airway", "type-2"],
  brain: ["neuro-brain", "cerebrum", "cerebellum", "brainstem"],
  cerebellum: ["neuro-brain", "cerebellum", "cerebrum", "brainstem"],
  stem: ["neuro-brain-sagittal", "brainstem", "spinal-cord", "cerebrum"],
  thalamus: ["neuro-brain-sagittal", "thalamus", "corpus-callosum", "cerebellum"],
  pituitary: ["neuro-brain-sagittal", "pituitary", "corpus-callosum", "cerebellum"],
  nerve: ["neuro-neuron", "soma", "dendrites", "axon"],
  myelin: ["neuro-neuron", "myelin", "terminals", "nucleus"],
  kidney: ["renal-kidney", "pelvis", "medulla", "ureter"],
  renalVessels: ["renal-kidney", "renal-artery", "renal-vein", "cortex"],
  urine: ["renal-kidney", "ureter", "renal-vein", "medulla"],
  filter: ["renal-nephron", "glomerulus", "loop", "collecting-duct"],
  tubule: ["renal-nephron", "collecting-duct", "distal", "peritubular-vessels"],
  stomach: ["gi-digestive", "stomach", "mouth", "oesophagus"],
  gut: ["gi-digestive", "small-intestine", "colon", "rectum"],
  abdomen: ["gi-digestive", "liver", "stomach", "small-intestine"],
  liver: ["gi-liver", "liver", "gallbladder", "bile-duct"],
  bile: ["gi-liver", "gallbladder", "bile-duct", "liver"],
  pancreas: ["endocrine-pancreas", "pancreas", "spleen", "duodenum"],
  duodenum: ["endocrine-pancreas", "duodenum", "spleen", "pancreas"],
  ducts: ["endocrine-pancreas", "pancreatic-duct", "spleen", "duodenum"],
  islet: ["endocrine-islet", "islet", "acini", "duct"],
  gland: ["endocrine-islet", "capillary", "acini", "islet"],
  thyroid: ["endocrine-thyroid", "thyroid", "laryngeal-cartilage", "trachea"],
  adrenal: ["endocrine-adrenal", "medulla", "glomerulosa", "fasciculata"],
  cortex: ["endocrine-adrenal", "cortex", "medulla", "sympathetic-fibres"],
  uterus: ["obstetric-uterus", "cavity", "cervix", "vagina"],
  ovary: ["obstetric-uterus", "ovary", "myometrium", "cervix"],
  birth: ["obstetric-uterus", "cervix", "tube", "myometrium"],
  placenta: ["obstetric-fetus", "placenta", "head", "vagina"],
  fetus: ["obstetric-fetus", "head", "placenta", "vagina"],
  villi: ["obstetric-placenta", "fetal-villi", "maternal-inflow", "umbilical-vein"],
  cord: ["obstetric-fetal-circulation", "umbilical-vein", "placenta", "heart"],
} as const satisfies Record<string, Scene>;

type Panel = keyof typeof scenes;
// The three columns exercise localisation, recognition and pairing in that
// order. Opt in by learning objective; topic IDs and graded attempts stay intact.
export const visualSets: Record<string, readonly [Panel, Panel, Panel]> = {
  "body-directions": ["sides", "arm", "leftLung"],
  "body-cells": ["red", "membrane", "white"],
  "body-transport": ["membrane", "exchange", "alveoli"],
  "skin-layers": ["skin", "layers", "sweat"],
  "skin-sensation": ["touch", "nerve", "skin"],
  "skin-injury": ["skin", "vessels", "layers"],
  "skin-burns": ["skin", "layers", "touch"],
  "heart-anatomy": ["rightHeart", "valves", "chambers"],
  "blood-flow": ["aorta", "alveoli", "leftHeart"],
  "cardiac-cycle": ["leftHeart", "node", "valves"],
  "cardiac-output": ["aorta", "chambers", "rhythm"],
  blood: ["red", "marrow", "white"],
  perfusion: ["aorta", "vessels", "red"],
  "blood-anaemia": ["red", "exchange", "platelets"],
  "blood-haemostasis": ["platelets", "vessels", "red"],
  "blood-marrow": ["white", "marrow", "platelets"],
  "move-living-bone": ["bone", "marrow", "sides"],
  "move-joint-structure": ["joint", "bone", "arm"],
  "move-muscle-force": ["muscle", "joint", "arm"],
  "move-injured-limb": ["arm", "joint", "sides"],
  "resp-airway-structure": ["tongue", "throat", "airway"],
  "resp-breathing-mechanics": ["rightLung", "airway", "alveoli"],
  "resp-effective-ventilation": ["leftLung", "alveoli", "airway"],
  "resp-gas-exchange": ["rightLung", "alveoli", "exchange"],
  "resp-oxygen-carbon-dioxide": ["red", "exchange", "alveoli"],
  "neuro-structure": ["brain", "thalamus", "stem"],
  "neuro-nerve-signals": ["nerve", "myelin", "touch"],
  "neuro-autonomic-control": ["brain", "stem", "nerve"],
  "neuro-consciousness": ["brain", "stem", "thalamus"],
  "neuro-focal-deficits": ["cerebellum", "thalamus", "brain"],
  "neuro-stroke-networks": ["cerebellum", "brain", "stem"],
  "neuro-seizures": ["brain", "nerve", "myelin"],
  "endo-hormones": ["thyroid", "pituitary", "adrenal"],
  "endo-glucose": ["pancreas", "islet", "gland"],
  "endo-hypoglycaemia": ["islet", "pancreas", "liver"],
  "endo-ketoacidosis": ["pancreas", "gland", "islet"],
  "endo-thyroid-adrenal": ["thyroid", "cortex", "adrenal"],
  "endo-adrenal-crisis": ["cortex", "pituitary", "adrenal"],
  "endo-thyroid-emergencies": ["thyroid", "pituitary", "airway"],
  "endo-hyperosmolar": ["islet", "urine", "filter"],
  "renal-urine-formation": ["kidney", "filter", "tubule"],
  "renal-water-balance": ["urine", "tubule", "filter"],
  "renal-electrolyte-balance": ["filter", "adrenal", "tubule"],
  "renal-hormonal-control": ["renalVessels", "cortex", "filter"],
  "renal-injury": ["renalVessels", "filter", "kidney"],
  "renal-chronic-dialysis": ["filter", "kidney", "renalVessels"],
  "renal-flank-pain": ["urine", "tubule", "kidney"],
  "renal-urology": ["kidney", "urine", "filter"],
  "digest-food-route": ["tongue", "stomach", "gut"],
  "digest-accessory-organs": ["liver", "ducts", "abdomen"],
  "digest-abdominal-assessment": ["pancreas", "abdomen", "gut"],
  "digest-bleeding-signs": ["liver", "stomach", "gut"],
  "digest-appendicitis-peritoneum": ["gut", "stomach", "abdomen"],
  "digest-ileus": ["gut", "duodenum", "stomach"],
  "digest-biliary-obstruction": ["bile", "liver", "pancreas"],
  "digest-acute-pancreatitis": ["pancreas", "ducts", "bile"],
  "assessment-oxygen-delivery": ["red", "exchange", "alveoli"],
  "cardiology-heart-failure": ["leftHeart", "alveoli", "aorta"],
  "cardiology-rhythm": ["rhythm", "node", "rightHeart"],
  "cardiology-pulmonary-embolism": ["rightLung", "rightHeart", "aorta"],
  "cardiology-aortic-syndromes": ["aorta", "renalVessels", "leftHeart"],
  "acute-resp-airway": ["tongue", "throat", "airway"],
  "acute-resp-asthma-copd": ["leftLung", "airway", "alveoli"],
  "acute-resp-failure": ["rightLung", "exchange", "alveoli"],
  "resuscitation-rhythms": ["rhythm", "node", "chambers"],
  "infection-microbes": ["white", "immunity", "red"],
  "trauma-haemorrhage": ["red", "vessels", "platelets"],
  "trauma-thorax": ["leftLung", "skeleton", "aorta"],
  "trauma-head": ["brain", "skeleton", "stem"],
  "trauma-spine": ["skeleton", "stem", "nerve"],
  "trauma-extremities": ["sides", "bone", "arm"],
  "trauma-abdomen-pelvis": ["liver", "skeleton", "abdomen"],
  "environment-burns": ["skin", "layers", "vessels"],
  "environment-hyperthermia": ["sweat", "vessels", "layers"],
  "environment-drowning": ["rightLung", "alveoli", "exchange"],
  "pharm-drug-journey": ["liver", "gut", "renalVessels"],
  "pharm-clearance": ["liver", "filter", "renalVessels"],
  "pharm-cardiac-targets": ["aorta", "node", "chambers"],
  "pharm-airway-inflammation": ["leftLung", "alveoli", "airway"],
  "pharm-kidney-perfusion": ["renalVessels", "tubule", "filter"],
  "pharm-diabetes-medicines": ["pancreas", "gland", "islet"],
  "tox-carbon-monoxide": ["red", "exchange", "alveoli"],
  "obs-maternal": ["uterus", "placenta", "ovary"],
  "obs-placenta-fetus": ["placenta", "villi", "cord"],
  "obs-complications": ["ovary", "birth", "placenta"],
  "obs-labour": ["fetus", "birth", "uterus"],
  "obs-postpartum": ["uterus", "placenta", "birth"],
  "obs-newborn": ["fetus", "cord", "villi"],
  "obs-preterm-membranes": ["placenta", "uterus", "villi"],
};

export function hasVisualPractice(topicId: string): boolean {
  return Object.prototype.hasOwnProperty.call(visualSets, topicId);
}

export type Landmark = MedicalIllustration["regions"][number];
export type AnatomyLibrary = Record<IllustrationId, MedicalIllustration>;

const cells: Landmark[] = [
  { id: "rbc", x: 17, y: 58, label: "Erytrocyt · rød blodcelle",
    description: "En rød skive med lysere midte og uden synlig kerne.",
    detail: "Den røde blodcelle har ingen kerne. Hæmoglobinet i den transporterer ilt." },
  { id: "neutrophil", x: 50, y: 40, label: "Neutrofil granulocyt",
    description: "En stor, lys celle med en mørk, fliget kerne.",
    detail: "Den fligede kerne er et kendetegn. Neutrofile er hvide blodceller, der blandt andet bekæmper bakterier." },
  { id: "platelet", x: 83, y: 58, label: "Trombocyt · blodplade",
    description: "Et lille, uregelmæssigt, lilla fragment.",
    detail: "Blodpladen er et cellefragment. Blodplader kan hæfte sig ved en karskade og danne en prop." },
];

// Use short descriptions of the functions already taught with these landmarks.
// The rest of the sets practise the actual Danish anatomical names.
const cellRoles = {
  rbc: "Transporterer ilt med hæmoglobin",
  platelet: "Danner en prop ved karskade",
  neutrophil: "Bekæmper bl.a. bakterier",
};
const rolesByPanel: Partial<Record<Panel, Record<string, string>>> = {
  red: cellRoles,
  platelets: cellRoles,
  leftHeart: {
    ra: "Modtager blod fra kroppen",
    la: "Modtager blod fra lungerne",
    lv: "Pumper blod ud i aorta",
  },
  aorta: {
    aorta: "Fører blod ud til kroppen",
    cava: "Fører blod fra hoved og arme til hjertet",
    "pulmonary-artery": "Fører blod mod lungerne",
  },
  nerve: {
    dendrites: "Modtager synaptiske signaler",
    soma: "Rummer cellekernen",
    axon: "Leder impulser ud til terminalerne",
  },
  brain: {
    cerebrum: "Medvirker til sprog og planlægning",
    cerebellum: "Samordner bevægelser og balance",
    brainstem: "Forbinder hjernen med rygmarven",
  },
  alveoli: {
    bronchiole: "Leder luft mod lungeblærerne",
    alveoli: "Giver et stort areal til gasudveksling",
    "capillary-bed": "Bringer blod tæt på alveoleluften",
  },
  filter: {
    glomerulus: "Filtrerer væske fra blodet",
    loop: "Bidrager til gradienten i nyremarven",
    "collecting-duct": "Modtager væske fra flere nefroner",
  },
  gland: {
    islet: "Rummer celler, der danner insulin",
    acini: "Danner fordøjelsesenzymer",
    capillary: "Fører hormoner væk med blodet",
  },
  liver: {
    liver: "Producerer galde",
    gallbladder: "Opbevarer og koncentrerer galde",
    "bile-duct": "Leder galde mod tolvfingertarmen",
  },
};

export type VisualTask = {
  kind: "pin" | "name" | "match";
  image: MedicalIllustration | null;
  regions: Landmark[];
  target: Landmark;
  options: Landmark[];
  area?: readonly Vertex[];
  roles?: Record<string, string>;
};

// Independent permutations keep both the letters and the answer list from
// advertising the solution. A session stores this order until explicitly closed.
function shuffle<T>(values: readonly T[], random: () => number) {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function visualTasks(topicId: string, library: AnatomyLibrary, random = Math.random): VisualTask[] {
  if (!hasVisualPractice(topicId)) return [];
  return visualSets[topicId].map((panel, index) => {
    const [imageId, ...ids] = scenes[panel];
    const image = imageId === "cells" ? null : library[imageId];
    if (image?.assessmentUse === "exploration-only") throw new Error("Labelled illustration in visual practice: " + panel);
    const candidates = ids.map(id => {
      const landmark = (image ? image.regions : cells).find(region => region.id === id);
      if (!landmark) throw new Error("Unknown landmark in " + panel + ": " + id);
      return landmark;
    });
    return {
      kind: (["pin", "name", "match"] as const)[index], image,
      regions: shuffle(candidates, random), target: candidates[0], options: shuffle(candidates, random),
      area: index === 0 ? areas[panel] : undefined,
      roles: index === 2 ? rolesByPanel[panel] : undefined,
    };
  });
}

// Free placement is used only on large, clearly bounded structures. These
// approximate training areas use percentages of the original, uncropped image.
// They are neither diagnostic contours nor pixel-perfect anatomical outlines.
type Vertex = readonly [number, number];
const areas: Partial<Record<Panel, readonly Vertex[]>> = {
  brain: [[0, 33], [5, 21], [23, 5], [42, 0], [68, 0], [87, 10], [100, 25], [100, 42], [86, 57], [64, 60], [57, 68], [25, 65], [8, 63], [0, 49]],
  cerebellum: [[19, 65], [45, 66], [41, 81], [34, 79], [20, 72]],
  rightLung: [[27, 81], [28, 63], [32, 54], [44, 46], [49, 50], [46, 78]],
  leftLung: [[54, 59], [56, 46], [64, 47], [72, 56], [76, 69], [76, 81], [60, 80], [59, 69]],
  rightHeart: [[11, 57], [16, 43], [21, 40], [28, 44], [37, 57], [29, 61], [18, 74], [11, 67]],
  leftHeart: [[50, 41], [56, 36], [66, 34], [83, 42], [86, 55], [79, 57], [69, 51], [52, 47]],
  aorta: [[29, 41], [29, 20], [40, 8], [41, 1], [60, 0], [63, 7], [74, 19], [49, 18], [47, 31], [51, 41], [40, 49], [34, 49]],
  liver: [[0, 33], [6, 9], [20, 0], [41, 0], [66, 8], [80, 7], [100, 15], [78, 40], [62, 52], [46, 47], [34, 51], [24, 49], [15, 54], [14, 65], [23, 68], [36, 61], [40, 68], [17, 96], [5, 100], [0, 92]],
  bile: [[14, 56], [20, 50], [25, 50], [36, 56], [39, 64], [21, 68], [14, 65]],
  pancreas: [[23, 45], [29, 31], [83, 28], [87, 35], [81, 41], [61, 48], [49, 48], [36, 62], [22, 57]],
  islet: [[28, 46], [42, 31], [54, 34], [68, 48], [66, 61], [52, 75], [39, 73], [28, 59]],
  thyroid: [[37, 68], [42, 57], [47, 64], [53, 64], [58, 57], [63, 68], [59, 83], [53, 83], [50, 77], [45, 84], [40, 82]],
  tongue: [[12, 46], [25, 35], [38, 35], [47, 48], [44, 66], [35, 72], [15, 70], [17, 58]],
  skin: [[10, 23], [33, 23], [53, 25], [77, 31], [99, 25], [99, 66], [78, 78], [57, 74], [28, 72], [10, 63]],
  uterus: [[40, 16], [60, 16], [53, 39], [50, 46], [46, 38]],
  placenta: [[9, 26], [18, 15], [30, 10], [39, 12], [50, 21], [51, 27], [42, 20], [32, 18], [22, 20]],
  fetus: [[38, 49], [46, 44], [58, 46], [68, 54], [64, 66], [51, 71], [41, 66], [38, 60]],
};

export function insideArea(point: Point, area: readonly Vertex[]) {
  let inside = false;
  for (let i = 0, j = area.length - 1; i < area.length; j = i++) {
    const [ax, ay] = area[i], [bx, by] = area[j];
    if ((ay > point.y) !== (by > point.y) && point.x < (bx - ax) * (point.y - ay) / (by - ay) + ax) {
      inside = !inside;
    }
  }
  return inside;
}

export type Response = { point?: Point; choice?: string; pairs?: Record<string, string> };

export function result(task: VisualTask, answer: Response): boolean | null {
  if (task.kind === "match") {
    if (!task.regions.every(r => answer.pairs?.[r.id])) return null;
    return task.regions.every(r => answer.pairs?.[r.id] === r.id);
  }
  if (task.kind === "pin" && task.area && answer.point) return insideArea(answer.point, task.area);
  if (!task.regions.some(r => r.id === answer.choice)) return null;
  return answer.choice === task.target.id;
}

export function connect(task: VisualTask, previous: Response, active: string, choice: string) {
  const pairs = assignPair(previous.pairs ?? {}, active, choice);
  const next = task.regions.find(region => !pairs[region.id]);
  return { pairs, active: next?.id ?? active };
}
