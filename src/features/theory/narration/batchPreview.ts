import { cardiacCorrectionUrl } from "./cardiacOutputCorrection";
// The audio files are deployed separately, never committed to Git.
export const batchPreviewEnabled = process.env.EXPO_PUBLIC_NARRATION_BATCH === "true";
export const batchLessonIds = [
  "body-directions", "heart-anatomy", "blood-flow", "fra-impuls-til-hjerteslag", "blood",
  "perfusion", "blood-anaemia", "blood-haemostasis", "blood-marrow", "move-living-bone",
  "move-joint-structure", "move-muscle-force", "move-injured-limb", "resp-airway-structure",
  "resp-breathing-mechanics", "resp-effective-ventilation", "resp-gas-exchange",
  "resp-oxygen-carbon-dioxide",
  "body-cells", "renal-urine-formation", "infection-microbes",
  "body-transport", "body-homeostasis", "skin-sensation",
  "cardiac-output", "assessment-oxygen-delivery", "acute-resp-differentials", "trauma-bariatric",
  "com-dialogue", "com-development", "com-crisis", "com-crm", "com-understanding-participation", "com-health-illness",
  "assessment-abcde", "assessment-history", "assessment-monitoring", "operations-scene-safety", "operations-command", "operations-triage", "operations-radio", "transport-equipment", "transport-ergonomics",
  "neuro-structure", "neuro-autonomic-control", "neuro-focal-deficits", "neuro-transient-consciousness", "digest-food-route", "digest-ileus", "infection-control", "ger-reserves", "ger-medication", "ger-palliation", "ger-rituals", "psy-somatic",
  "skin-injury", "skin-burns", "endo-ketoacidosis", "resuscitation-recognition", "resuscitation-rosc", "trauma-abdomen-pelvis", "environment-burns", "environment-hypothermia", "environment-drowning", "environment-electrical", "pharm-drug-journey", "pharm-antithrombotics", "pharm-psychotropics", "tox-corrosive-aspiration", "child-physiology", "child-respiratory", "obs-maternal", "law-delegation", "operations-police-cooperation", "transport-bariatric",
  "skin-layers", "neuro-nerve-signals", "endo-hormones", "endo-glucose", "endo-hypoglycaemia", "endo-thyroid-emergencies", "endo-hyperosmolar", "renal-chronic-dialysis", "renal-flank-pain", "digest-accessory-organs", "research-appraisal", "law-emergency-force",
  "digest-appendicitis-peritoneum", "digest-biliary-obstruction", "digest-acute-pancreatitis", "cardiology-heart-failure", "cardiology-rhythm", "cardiology-shock", "cardiology-pulmonary-embolism", "cardiology-aortic-syndromes", "acute-resp-asthma-copd", "acute-resp-failure",
  "trauma-haemorrhage", "trauma-thorax", "trauma-head", "trauma-spine", "trauma-extremities", "environment-crush", "ger-atypical", "child-assessment", "child-perfusion-shock", "obs-placenta-fetus", "obs-labour", "obs-postpartum", "obs-newborn", "obs-preterm-membranes", "digest-bleeding-signs", "acute-resp-airway", "acute-resp-anaphylaxis", "infection-sepsis", "psy-contact", "com-handover", "com-child-regulation", "operations-cooperation", "transport-safe-movement", "transport-journey", "research-question", "research-improvement",
  "pharm-receptors", "pharm-cardiac-targets", "pharm-pain-sedation", "pharm-airway-inflammation", "tox-systematic-assessment", "tox-antidotes-delayed", "tox-alcohol-withdrawal", "child-arrest-physiology", "obs-complications", "law-consent", "law-children", "law-safeguarding", "resuscitation-rhythms", "research-safety",
  "neuro-seizures", "endo-thyroid-adrenal", "renal-water-balance", "renal-hormonal-control", "cardiology-acs", "resuscitation-cpr-quality", "trauma-mechanisms", "pharm-half-life", "pharm-safe-administration", "pharm-clearance", "pharm-kidney-perfusion", "pharm-diabetes-medicines", "child-fever", "child-seizures", "child-dehydration", "obs-venous-thrombosis", "psy-suicide", "law-urgent-care", "research-descriptive-centre", "research-descriptive-spread", "research-presentation",
  "neuro-consciousness", "endo-adrenal-crisis", "renal-injury", "digest-abdominal-assessment", "infection-meningitis", "environment-hyperthermia", "pharm-drug-groups", "pharm-fibrin-balance", "tox-carbon-monoxide", "psy-symptoms", "research-sampling-uncertainty", "renal-urology", "tox-opioid-breathing", "psy-fear-methods", "com-individual-communication", "com-access-culture", "preparedness-triage-practice",
  "law-records",
  "neuro-stroke-networks", "tox-toxidromes", "law-confidentiality", "research-numbers", "ger-delirium", "renal-electrolyte-balance", "assessment-clinical-reasoning",
  "law-psychiatric-coercion", "research-tests",
] as const;
export const guidedHeartId = "cardiac-cycle";
const heartAsset = "fra-impuls-til-hjerteslag";
const configuredPublicMedia = process.env.EXPO_PUBLIC_NARRATION_PUBLIC_BASE;
// The protected review assets are never exported by a production build.
const publicMedia = process.env.EXPO_PUBLIC_THEORY_RELEASE === "true" && configuredPublicMedia
  && /^https:\/\/[a-z0-9.-]+\/releases\/[a-z0-9-]+$/.test(configuredPublicMedia)
  ? configuredPublicMedia : undefined;
export const mediaBase = batchPreviewEnabled ? "/private-narration/batch-01" : publicMedia ?? "";

export function lessonPlaybackUrl(topicId: string): string | undefined {
  const corrected = cardiacCorrectionUrl(topicId);
  if (corrected) return corrected;
  if (topicId === guidedHeartId) topicId = heartAsset;
  return mediaBase && batchLessonIds.some(id => id === topicId) ? mediaBase + "/" + topicId + ".mp3" : undefined;
}
