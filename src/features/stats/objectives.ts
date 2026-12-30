import { learningSubjects } from "../theory/learning/catalogue";
import type { LearningProgress } from "../theory/learning/types";

// These are revision destinations, not equivalents for credit. Resolve only
// authored, stable IDs. Never infer a topic from a shared word in a title.
export const caseTopics:Record<string,string>={
 "trauma-01":"trauma-haemorrhage","glucose-01":"endo-glucose","allergy-01":"acute-resp-anaphylaxis",
 "resp-01":"resp-effective-ventilation","sepsis-01":"infection-sepsis","dka-01":"endo-ketoacidosis",
 "peds-01":"child-physiology","peds-02":"child-respiratory","toxic-01":"tox-carbon-monoxide",
 "pacing-01":"assessment-monitoring","spine-01":"trauma-spine","mening-01":"infection-meningitis",
 "aorta-01":"cardiology-aortic-syndromes","seizure-01":"neuro-seizures","head-01":"trauma-head",
 "arrest-01":"resuscitation-rhythms","burn-01":"environment-burns","cold-01":"environment-hypothermia",
 "geriatric-01":"ger-medication","psyche-01":"psy-symptoms","comm-01":"com-handover",
 "ekg-stemi-01":"cardiology-acs","ekg-vt-01":"cardiology-rhythm","adrenal-01":"endo-adrenal-crisis",
 "cardiac-01":"cardiology-acs","infection-01":"infection-microbes","neuro-01":"neuro-stroke-networks",
 "renal-01":"renal-electrolyte-balance","pharm-01":"pharm-fentanyl-naloxone","immune-01":"infection-microbes",
 "resp-02":"acute-resp-failure","obst-01":"obs-maternal","cardiac-02":"cardiology-heart-failure",
 "hygiene-01":"infection-control","endo-02":"endo-adrenal-crisis","trauma-02":"trauma-thorax",
 "metabolic-01":"resp-oxygen-carbon-dioxide","abd-01":"digest-appendicitis-peritoneum","ortho-01":"trauma-extremities",
 "syncope-01":"neuro-transient-consciousness","tonsil-01":"acute-resp-airway","hygiene-02":"infection-control",
 "electric-01":"environment-electrical","birth-01":"obs-labour","obst-02":"obs-complications",
 "renal-02":"renal-electrolyte-balance","drug-02":"pharm-safe-administration","drug-03":"pharm-receptors",
 "bariatric-01":"trauma-bariatric","ekg-af":"cardiology-rhythm","ekg-flutter":"cardiology-rhythm",
 "ekg-block":"cardiology-rhythm","ekg-potassium-01":"renal-electrolyte-balance",
 "science-pe":"cardiology-pulmonary-embolism","science-resistance":"infection-microbes",
 "science-immune":"blood-marrow","science-thyroid":"endo-thyroid-emergencies",
 "science-calcium":"renal-electrolyte-balance","science-renal":"renal-injury",
 "science-svt":"cardiology-rhythm","science-tdp":"cardiology-rhythm",
 "micro-influenza":"infection-microbes","micro-candida":"infection-microbes","micro-malaria":"infection-microbes",
 "target-cdiff":"infection-control","target-biofilm":"infection-microbes","target-di":"renal-water-balance",
 "target-gi":"digest-bleeding-signs","target-immunity":"infection-microbes","target-dose":"pharm-safe-administration"
};
export const moduleTopics:Record<string,string>={
 "gas-sample":"assessment-monitoring","gas-patterns":"resp-oxygen-carbon-dioxide",
 "gas-compensation":"resp-oxygen-carbon-dioxide","gas-crp":"infection-sepsis",
 "drug-dose":"pharm-safe-administration","drug-strength":"pharm-safe-administration",
 "drug-units":"pharm-safe-administration","drug-errors":"pharm-safe-administration",
 "drug-parkland":"environment-burns","aus-airways":"acute-resp-asthma-copd",
 "aus-chest":"acute-resp-differentials","aus-assessment":"assessment-abcde",
 "aus-cycle":"heart-anatomy","aus-technique":"assessment-abcde","aus-valves":"blood-flow",
 "gas-method":"resp-oxygen-carbon-dioxide","gas-context":"renal-electrolyte-balance","gas-cases":"com-handover",
 "drug-percentage":"pharm-safe-administration","drug-syringe":"pharm-safe-administration",
 "drug-dilution":"pharm-safe-administration","drug-infusion":"pharm-safe-administration",
 "drug-time":"pharm-safe-administration","drug-drops":"pharm-safe-administration",
 "drug-oxygen":"assessment-oxygen-delivery","drug-mixed":"pharm-safe-administration"
};
export const stationTopics:Record<number,string>={
 1:"resp-effective-ventilation",2:"acute-resp-airway",3:"child-respiratory",4:"resuscitation-rhythms",
 5:"environment-burns",6:"operations-scene-safety",7:"pharm-crystalloids",8:"law-consent",
 9:"cardiology-rhythm",10:"trauma-haemorrhage",11:"assessment-monitoring",12:"trauma-spine",
 13:"transport-ergonomics",14:"body-directions",15:"endo-glucose",16:"cardiology-acs"
};
export function objectiveRoute(id?:string,stepId?:string){
 const subject=learningSubjects.find(s=>s.topics.some(t=>t.id===id));
 const topic=subject?.topics.find(t=>t.id===id);
 if(!subject||!topic)return;
 const step=topic.steps.find(s=>s.id===stepId);
 return {view:"topic" as const,subject:subject.id,topic:topic.id,title:step?.title??topic.title,step:step?.id};
}

export function evidence(progress:LearningProgress){
 const responses=Object.entries(progress.topics).flatMap(([topic,t])=>t.attempts.flatMap(a=>a.results.map(r=>({
  ...r,topic,time:Date.parse(a.completedAt??a.startedAt)
 })))).sort((a,b)=>a.time-b.time);
 const scored=responses.filter(r=>!r.selfAssessed);
 const latest=new Map(scored.map(r=>[JSON.stringify([r.topic,r.questionId]),r]));
 const missed=[...latest.values()].filter(r=>!r.correct).sort((a,b)=>b.time-a.time);
 return {correct:scored.filter(r=>r.correct).length,total:scored.length,self:responses.length-scored.length,missed};
}
