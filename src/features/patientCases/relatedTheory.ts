import { learningTopics } from "../theory/learning/catalogue";
import { caseTopics, objectiveRoute } from "../stats/objectives";
import type { PatientCase } from "./caseEngine";

// Selected background chapters for the case's main teaching point. The case
// itself, the serial observations and the response to an action are fictional.
const chapters: Record<string,string> = {
  "infection-01":"infection-os-microbes",
  "cardiac-01":"cardiology-esc-acs-2023","sepsis-01":"infection-nice-assessment",
  "dka-01":"endo-des-dka-2026","neuro-01":"neuro-depth-ninds-stroke",
  "renal-01":"renal-os-electrolytes","pharm-01":"pharm-analgesia-receptor",
  "resp-02":"failure-dls","peds-01":"child-erc","obst-01":"obs-maternal-physiology",
  "toxic-01":"tox-lh-co","hygiene-01":"infection-ssi-prehospital","endo-02":"endo-crisis-des",
  "trauma-02":"trauma-thorax","metabolic-01":"resp-gas-transport","abd-01":"abd-depth-lh-appendix",
  "ortho-01":"trauma-fracture","syncope-01":"neuro-depth-esc-syncope","adrenal-01":"endo-crisis-des",
  "tonsil-01":"acute-resp-anatomy","spine-01":"trauma-spine-nice","mening-01":"meningitis-lh",
  "aorta-01":"cardiology-depth-esc-aorta-2024","seizure-01":"neuro-depth-ninds-seizures",
  "head-01":"trauma-head-nice","arrest-01":"resuscitation-rcuk-als-2025","peds-02":"child-erc",
  "hygiene-02":"infection-ssi-prehospital","burn-01":"environment-burn-depth","cold-01":"environment-cold",
  "electric-01":"environment-electrical","geriatric-01":"ger-polypharmacy",
  "psyche-01":"psy-hallucinations","birth-01":"obs-labour-stages","obst-02":"obs-lh-preeclampsia",
  "renal-02":"renal-medline-potassium","drug-02":"pharm-os-calculation","drug-03":"pharm-merck-receptors",
  "bariatric-01":"ba-body","comm-01":"com-isbar"
};
const additional:Record<string,{title:string;url:string}>={
 "immune-01":{
   title:"OpenStax · Medfødt og adaptivt immunforsvar, kapitel 21",
   url:"https://openstax.org/books/anatomy-and-physiology-2e/pages/21-chapter-review"
 },
 "cardiac-02":{
   title:"Lægehåndbogen · Lungeødem, årsager og kliniske fund",
   url:"https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/lunger/tilstande-og-sygdomme/hjertekar/lungeoedem/"
 },
 "pacing-01":{
  title:"Resuscitation Council UK · Elektrisk og mekanisk capture ved pacing",
  url:"https://lms.resus.org.uk/modules/m55-v2-bradycardia/10346/m55/t10/content/m55_t10_010.htm"
 }
};

export function relatedTheory(c:PatientCase) {
  const family=c.familyId??c.id;
  const topic=caseTopics[family];
  const route=objectiveRoute(topic);
  const chapter=additional[family]??
    learningTopics.find(t=>t.id===topic)?.sources.find(s=>s.id===chapters[family]);
  const reading=chapter ? [chapter,...c.sources.filter(s=>s.url!==chapter.url &&
    !s.url.includes("/details/books/") && !/^https:\/\/(www\.msdmanuals\.com\/professional|produktresume\.dk)\/?$/.test(s.url))] : c.sources;
  return {route,reading,missing:!!chapters[family]&&!chapter};
}
