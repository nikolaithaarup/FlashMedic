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
