import type { IllustrationId } from "./types";
import type { MedicalIllustration } from "./illustrations";
import { bloodSmear } from "./visualPracticeCells";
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
  "pharm-adrenergic": ["adrenal", "rhythm", "alveoli"],
  "pharm-cardiac-effects": ["rhythm", "node", "leftHeart"],
  "pharm-beta-blockers": ["node", "renalVessels", "alveoli"],
  "pharm-ace-arb": ["renalVessels", "cortex", "filter"],
  "pharm-calcium-blockers": ["node", "chambers", "aorta"],
  "pharm-fibrin-balance": ["platelets", "vessels", "red"],
  "pharm-antithrombotics": ["brain", "vessels", "platelets"],
  "pharm-platelet-therapy": ["platelets", "stomach", "red"],
  "pharm-nitrates": ["rightHeart", "chambers", "aorta"],
  "pharm-adrenaline": ["throat", "rhythm", "alveoli"],
  "pharm-inhalers": ["leftLung", "airway", "alveoli"],
  "pharm-methylprednisolone": ["membrane", "immunity", "alveoli"],
  "pharm-fentanyl-naloxone": ["stem", "airway", "alveoli"],
  "pharm-ketorolac-paracetamol": ["stomach", "renalVessels", "platelets"],
  "pharm-benzodiazepines": ["brain", "stem", "nerve"],
  "pharm-ondansetron": ["gut", "stem", "leftHeart"],
  "pharm-glucose-glucagon": ["liver", "gut", "gland"],
  "pharm-thiamin": ["brain", "thalamus", "nerve"],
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
  image: MedicalIllustration;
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
    const image: MedicalIllustration = imageId === "cells" ? bloodSmear : library[imageId];
    if (image.assessmentUse === "exploration-only") throw new Error("Labelled illustration in visual practice: " + panel);
    const candidates = ids.map(id => {
      const landmark = image.regions.find(region => region.id === id);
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

// Percentages of the original, uncropped image.
type Vertex = readonly [number, number];

// Keep each practice area just inside the visible boundary. Leave a gap
// between adjacent targets so one tap cannot identify two structures.
const areas: Partial<Record<Panel, readonly Vertex[]>> = {
  brain: [
    [1, 36], [4, 24], [11, 16], [25, 6], [36, 3], [50, 1], [66, 4], [80, 8], [90, 14], [96, 23],
    [99, 34], [98, 44], [92, 52], [85, 56], [75, 58], [64, 58], [60, 65], [55, 67], [45, 67],
    [35, 65], [21, 65], [10, 62], [5.6, 57.5], [2, 48],
  ],
  cerebellum: [[20.8, 66.5], [35, 66.5], [44.5, 68], [44, 71], [40, 74], [39, 78.5], [34, 76], [28, 73], [22, 71], [20.8, 69]],
  rightLung: [[28, 71], [31, 59], [34, 54], [40, 49], [44, 47.8], [46, 49.5], [46.5, 58], [45, 63], [46, 76], [43, 77], [36, 78], [30, 80], [28, 78]],
  leftLung: [[55.5, 58], [56, 49], [58, 47.5], [63, 49], [68, 54], [71, 60], [74, 69], [74.5, 79], [61.5, 79], [62, 74], [59, 67], [56, 63]],
  rightHeart: [[12, 57], [13, 51], [17, 44], [20, 42], [24, 43], [29, 47], [34.5, 56], [28, 60], [20, 71], [16, 72], [12, 65]],
  leftHeart: [[53, 42], [57, 38], [65, 36], [76, 42], [82, 47], [84, 51], [83, 54], [80, 55], [72, 50], [62, 48], [55, 46]],
  aorta: [
    [30, 34], [30, 23], [32, 16], [36, 11], [41, 8], [41.5, 3], [44, 3], [45, 6], [49, 5], [51, 1], [54, 1],
    [54, 5], [59, 2], [60.5, 2], [60.5, 6.5], [66, 9.5], [70, 13], [72, 17.5], [52, 17.5], [48, 19], [46, 23], [46, 32],
    [48, 40], [51, 42], [45, 44], [41, 47], [39, 51], [36, 48], [33, 41],
  ],
  liver: [
    [1, 33], [3, 21], [7, 12], [13, 6], [22, 1.5], [36, 1.5], [49, 4], [65, 9], [73, 7], [86, 10], [95, 13],
    [98, 17], [92, 26], [84, 30], [73, 41], [63, 50], [57, 50], [50, 57], [48, 58], [52, 46], [46, 48],
    [41, 49], [37, 53], [37, 57], [28, 51], [23, 49], [19, 49], [15, 52], [13, 58], [14, 64], [18, 68],
    [26, 67], [35, 64], [38, 68], [28, 81], [19, 92], [12, 98], [6, 98], [3, 93], [2, 80],
  ],
  bile: [[14.8, 59], [16, 54], [19, 51], [23, 51], [30, 55], [35, 57], [37, 62], [32, 62], [23, 65.5], [18, 65.5], [15, 63]],
  pancreas: [
    [24, 46], [26, 40], [32, 33], [48, 30], [59, 31], [69, 30], [83, 30], [85, 32], [83, 38],
    [74, 42], [60, 46], [50, 46], [44, 49], [37, 59], [32, 59], [26, 55],
  ],
  islet: [[29, 48], [31, 41], [42, 32], [50, 34], [58, 39], [60, 44], [63, 44], [67, 49], [66, 58], [58, 69], [53, 73], [44, 72], [37, 69], [29, 57]],
  thyroid: [[37.5, 68], [41, 59], [42.5, 58], [46, 64], [54, 64], [57, 58], [59, 59], [61.5, 63], [62, 70], [59, 78], [56, 82], [53, 81], [50, 75], [46, 81], [43, 82], [40, 78]],
  tongue: [
    [14.5, 43], [17, 39], [24, 36], [32, 34.5], [40, 36], [44, 41], [46, 50], [46, 56], [44, 63],
    [42, 64], [38, 64], [37, 70], [27, 70], [17, 68], [17, 60], [16.8, 55], [23, 55], [25, 53],
    [23, 50], [19, 50], [16, 47],
  ],
  skin: [
    [11, 31], [28, 33], [41, 35], [52, 38], [65, 36], [78, 40], [97, 35], [97, 64], [87, 67],
    [72, 74], [65, 77], [59, 73], [53, 73], [49, 70], [44, 68], [33, 65], [25, 63], [18, 63], [11, 58],
  ],
  uterus: [[40.5, 17], [48, 15], [59, 17], [55, 23], [53, 32], [50, 43], [47, 34], [45, 25]],
  // The foot breaks the lower contour of the placenta on the right.
  placenta: [[10.5, 24.7], [14, 20], [19, 16], [26, 13], [33, 12], [39, 13], [43, 15], [40, 16], [38, 18], [32, 17.5], [24, 18.5], [16, 21]],
  fetus: [[40, 48], [46, 45], [56, 46], [61, 48], [65, 53], [65, 59], [63, 64], [58, 67], [51, 69], [46, 67], [40, 62]],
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
