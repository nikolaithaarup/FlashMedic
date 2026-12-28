import assert from "node:assert/strict";
import { learningSubjects } from "../src/features/theory/learning/catalogue";
import { createLearningSearch } from "../src/features/theory/learning/search";

const search = createLearningSearch(learningSubjects);
for (const query of ["RAAS", "renin angiotensin aldosteron", "Renin-angiotensin-aldosteron"]) {
  const results = search(query);
  assert.equal(results[0]?.topic.id, "renal-hormonal-control", query + " must find the main RAAS lesson first");
}
assert.deepEqual(search("nyrer").map(x => x.topic.id), search("NYRER").map(x => x.topic.id));
assert.deepEqual(search("vaeske").map(x => x.topic.id), search("væske").map(x => x.topic.id));
assert.ok(search("vaeske").some(x => x.subject.id === "renal"));
assert.ok(search("ACE hæmmere").some(x => x.topic.id === "pharm-ace-arb"));
const soluMedrol = search("Solu-Medrol")[0];
assert.ok(soluMedrol?.topic.title.includes("Solu-Medrol"), "Brand-name title must be found");
assert.equal(search("Solumedrol")[0]?.topic.id, soluMedrol?.topic.id, "Hyphenated brand names must also match compact spelling");
assert.equal(search("Solu‑Medrol")[0]?.topic.id, soluMedrol?.topic.id, "Non-breaking hyphen must be accepted");
assert.ok(search("vasopressin").some(x => x.topic.id === "renal-hormonal-control"), "Full teaching text must be indexed");
assert.equal(search("zznoresultszz").length, 0);
assert.deepEqual(search(""), []);
for (const {subject,topic} of search("blodtryk")) assert.ok(subject.topics.includes(topic));
console.log("Learning search: acronym/full name, Danish spelling, title relevance, teaching text, canonical routes and empty searches passed.");

const destinations: Record<string, string[]> = {
  "renal-hormonal-control": ["renin-angiotensin", "RAAS", "reninangiotensin"],
  "pharm-methylprednisolone": ["Solu-Medrol", "Solumedrol", "methylprednisolon", "metylprednisolon"],
  "pharm-cardiac-targets": ["Cordarone", "amiodaron"],
  "pharm-fibrin-balance": ["Cyklokapron", "TXA"],
  "pharm-diabetes-medicines": ["Forxiga", "Jardiance", "empagliflozin", "dapagliflozin", "Ozempic"],
  "pharm-adrenaline": ["adrenalin", "EpiPen"],
  "pharm-inhalers": ["SABA", "LABA", "Ventoline", "Atrovent", "salbutamol", "ipratropium"],
  "pharm-platelet-therapy": ["trombocythæmmere", "trombocythaemmere", "Hjertemagnyl", "Plavix", "Brilique"],
  "pharm-fentanyl-naloxone": ["fentanyl", "naloxon", "Nyxoid", "Durogesic"],
  "pharm-benzodiazepines": ["Stesolid", "Buccolam"],
  "pharm-ketorolac-paracetamol": ["Panodil", "Ipren"],
  "pharm-glucose-glucagon": ["glukagon", "GlucaGen", "glucagon"],
  "cardiology-acs": ["AKS", "ACS"],
  "acute-resp-asthma-copd": ["KOL", "COPD"],
};
for (const [id, queries] of Object.entries(destinations)) for (const query of queries) {
  assert.equal(search(query)[0]?.topic.id, id, query);
}
assert.ok(!search("KOL").some(x => x.subject.id === "skin"), "KOL must not match kollagen");
assert.ok(!search("noradrenalin").some(x => x.topic.id === "pharm-adrenaline"));
assert.ok(!search("Solu-Cortef").some(x => x.topic.id === "pharm-methylprednisolone"));
assert.equal(search("naloxan").length, 0);
assert.deepEqual(search("trombo\u00adcythæmmere"), search("trombocythæmmere"));
assert.equal(search("RAAS", "pharmacology")[0]?.topic.id, "pharm-ace-arb");
assert.deepEqual(search("Ventoline", "heart"), []);
assert.ok(search("Håndled").some(x => x.topic.id === "body-directions"));
assert.equal(search("Ventoline")[0]?.subject.id, "pharmacology");
assert.ok(search("væske").every((x, i, all) => all.findIndex(y => y.topic.id === x.topic.id) === i));

for (const query of ["NaCl", "natriumklorid", "Ringer-acetat", "Ringeracetat", "krystalloider"])
  assert.equal(search(query)[0]?.topic.id, "pharm-crystalloids");
