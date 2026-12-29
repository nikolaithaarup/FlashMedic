import type { LearningSubject, LearningTopic } from "./types";

// Reviewed against the topic objectives and teaching steps. Membership is by
// canonical ID, never by title, level, order in a subject or a text search.
export const medicineGroups = [
  { id: "principles", label: "Farmakologiske grundprincipper", topics: [
    "pharm-drug-journey", "pharm-receptors", "pharm-adrenergic", "pharm-half-life",
    "pharm-safe-administration", "pharm-drug-groups", "pharm-clearance",
  ] },
  { id: "circulation", label: "Hjerte, kredsløb og blod", topics: [
    "pharm-cardiac-effects", "pharm-beta-blockers", "pharm-ace-arb", "pharm-calcium-blockers",
    "pharm-cardiac-targets", "pharm-fibrin-balance", "pharm-antithrombotics", "pharm-platelet-therapy", "pharm-nitrates",
  ] },
  { id: "pain", label: "Smerter, nervesystem og kvalme", topics: [
    "pharm-pain-sedation", "pharm-fentanyl-naloxone", "pharm-ketorolac-paracetamol",
    "pharm-benzodiazepines", "pharm-ondansetron", "pharm-psychotropics",
  ] },
  { id: "airway", label: "Luftveje, allergi og genoplivning", topics: [
    "pharm-airway-inflammation", "pharm-adrenaline", "pharm-inhalers", "pharm-methylprednisolone",
  ] },
  { id: "metabolism", label: "Væske, nyrer og stofskifte", topics: [
    "pharm-kidney-perfusion", "pharm-diabetes-medicines", "pharm-glucose-glucagon", "pharm-thiamin", "pharm-crystalloids",
  ] },
] as const;

export const categories = [
  { id: "anatomy", label: "Anatomi og fysiologi", topics: [
    "body-directions", "body-cells", "body-transport", "body-homeostasis",
    "skin-layers", "skin-sensation", "skin-injury", "skin-burns",
    "heart-anatomy", "blood-flow", "cardiac-cycle", "cardiac-output", "blood", "perfusion", "blood-haemostasis",
    "move-living-bone", "move-joint-structure", "move-muscle-force",
    "resp-airway-structure", "resp-breathing-mechanics", "resp-effective-ventilation", "resp-gas-exchange", "resp-oxygen-carbon-dioxide",
    "neuro-structure", "neuro-nerve-signals", "neuro-autonomic-control", "endo-hormones", "endo-glucose", "endo-thyroid-adrenal",
    "renal-urine-formation", "renal-water-balance", "renal-electrolyte-balance", "renal-hormonal-control",
    "digest-food-route", "digest-accessory-organs", "assessment-oxygen-delivery",
    "pharm-adrenergic", "pharm-cardiac-effects", "child-physiology", "child-arrest-physiology",
    "obs-maternal", "obs-placenta-fetus", "obs-labour", "obs-newborn", "ger-reserves",
  ] },
  { id: "pathology", label: "Sygdomslære og patofysiologi", topics: [
    "skin-injury", "skin-burns", "blood-anaemia", "blood-haemostasis", "blood-marrow", "move-injured-limb",
    "neuro-focal-deficits", "neuro-stroke-networks", "neuro-seizures", "neuro-transient-consciousness",
    "endo-hypoglycaemia", "endo-ketoacidosis", "endo-adrenal-crisis", "endo-thyroid-emergencies", "endo-hyperosmolar",
    "renal-injury", "renal-chronic-dialysis", "renal-flank-pain", "renal-urology",
    "digest-bleeding-signs", "digest-appendicitis-peritoneum", "digest-ileus", "digest-biliary-obstruction", "digest-acute-pancreatitis",
    "cardiology-acs", "cardiology-heart-failure", "cardiology-rhythm", "cardiology-shock", "cardiology-pulmonary-embolism", "cardiology-aortic-syndromes",
    "acute-resp-airway", "acute-resp-asthma-copd", "acute-resp-failure", "acute-resp-differentials", "acute-resp-anaphylaxis",
    "infection-sepsis", "infection-meningitis", "trauma-haemorrhage", "trauma-thorax", "trauma-head", "trauma-spine",
    "trauma-extremities", "trauma-abdomen-pelvis", "environment-burns", "environment-hypothermia", "environment-hyperthermia",
    "environment-drowning", "environment-electrical", "environment-crush", "pharm-thiamin",
    "tox-opioid-breathing", "tox-carbon-monoxide", "tox-toxidromes", "tox-alcohol-withdrawal", "tox-corrosive-aspiration",
    "child-fever", "child-seizures", "child-dehydration", "child-respiratory", "child-perfusion-shock", "child-arrest-physiology",
    "obs-complications", "obs-postpartum", "obs-preterm-membranes", "obs-venous-thrombosis",
    "ger-atypical", "ger-delirium", "psy-symptoms", "psy-somatic", "com-health-illness",
  ] },
  { id: "pharmacology", label: "Farmakologi", topics: [
    ...medicineGroups.flatMap(group => [...group.topics]), "tox-opioid-breathing", "tox-antidotes-delayed", "ger-medication",
  ] },
  { id: "infection", label: "Mikrobiologi og infektion", topics: [
    "infection-microbes", "infection-control", "infection-sepsis", "infection-meningitis", "blood-marrow",
    "renal-flank-pain", "digest-biliary-obstruction", "child-fever",
  ] },
  { id: "assessment", label: "Undersøgelse og behandling", topics: [
    "move-injured-limb", "neuro-consciousness", "neuro-focal-deficits", "neuro-transient-consciousness",
    "endo-hypoglycaemia", "endo-adrenal-crisis", "digest-abdominal-assessment", "digest-bleeding-signs",
    "assessment-abcde", "assessment-history", "assessment-monitoring", "assessment-oxygen-delivery", "assessment-clinical-reasoning",
    "cardiology-acs", "cardiology-rhythm", "acute-resp-airway", "acute-resp-asthma-copd", "acute-resp-failure",
    "acute-resp-differentials", "acute-resp-anaphylaxis", "resuscitation-recognition", "resuscitation-cpr-quality",
    "resuscitation-rhythms", "resuscitation-rosc", "infection-sepsis", "infection-meningitis",
    "trauma-mechanisms", "trauma-haemorrhage", "trauma-thorax", "trauma-head", "trauma-spine", "trauma-extremities",
    "trauma-abdomen-pelvis", "trauma-bariatric", "environment-burns", "environment-hypothermia", "environment-hyperthermia",
    "environment-drowning", "pharm-safe-administration", "pharm-glucose-glucagon", "pharm-crystalloids",
    "tox-systematic-assessment", "tox-opioid-breathing", "tox-toxidromes", "tox-antidotes-delayed",
    "child-assessment", "child-fever", "child-seizures", "child-dehydration", "child-respiratory", "child-perfusion-shock",
    "obs-complications", "obs-labour", "obs-postpartum", "obs-newborn", "obs-preterm-membranes",
    "ger-atypical", "ger-delirium", "ger-medication", "ger-palliation", "psy-somatic", "psy-contact", "psy-suicide",
    "operations-triage", "preparedness-triage-practice", "transport-equipment",
  ] },
  { id: "practice", label: "Det præhospitale arbejde", topics: [
    "infection-control", "pharm-safe-administration", "ger-palliation", "ger-rituals", "psy-contact", "psy-suicide",
    "com-dialogue", "com-development", "com-crisis", "com-crm", "com-handover", "com-child-regulation",
    "com-understanding-participation", "com-individual-communication", "com-health-illness", "com-access-culture",
    "law-consent", "law-children", "law-safeguarding", "law-urgent-care", "law-psychiatric-coercion",
    "law-emergency-force", "law-confidentiality", "law-records", "law-delegation",
    "operations-scene-safety", "operations-command", "operations-triage", "preparedness-triage-practice", "operations-radio",
    "operations-cooperation", "operations-police-cooperation", "transport-equipment", "transport-safe-movement",
    "transport-ergonomics", "transport-journey", "transport-bariatric", "research-safety", "research-improvement",
  ] },
  { id: "methods", label: "Videnskab og metode", topics: [
    "psy-fear-methods", "research-question", "research-appraisal", "research-numbers", "research-tests",
    "research-safety", "research-improvement", "research-descriptive-centre", "research-descriptive-spread",
    "research-sampling-uncertainty", "research-presentation",
  ] },
] as const;

export type Category = typeof categories[number]["id"] | "all";
export type Filters = {
  level: LearningTopic["level"] | "all";
  audio: "all" | "with" | "without";
  group: typeof medicineGroups[number]["id"] | "all";
};
export const allFilters: Filters = { level: "all", group: "all", audio: "all" };
export type LibraryPosition = {
  area: LearningSubject["area"] | "all";
  subjectOffset: number;
  scrollOffsets?: Record<string, number>;
  topics: Record<string, Filters & { offset: number }>;
  category?: Category;
  search?: { query: string; within: boolean; scope: string; limit: number };
  returnTo?: { topic: string; subject?: string };
};
export const groupFor = (id: string) => medicineGroups.find(group => (group.topics as readonly string[]).includes(id));
export const categoriesFor = (id: string) => categories.filter(item => (item.topics as readonly string[]).includes(id));
export function matchesTopic(topic: LearningTopic, filters: Filters, narrated: boolean) {
  return (filters.level === "all" || filters.level === topic.level)
    && (filters.group === "all" || groupFor(topic.id)?.id === filters.group)
    && (filters.audio === "all" || (filters.audio === "with") === narrated);
}
