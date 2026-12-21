import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { learningTopics } from "../src/features/theory/learning/catalogue";

const report = readFileSync("docs/LUP_OBJECTIVES.md", "utf8");
const topicIndex = new Map(learningTopics.map(topic => [topic.id, topic]));
const sections = report.split(/^## /m);
const section = (name: string) => {
  const part = sections.find(s => s.startsWith(name + "\n"));
  assert.ok(part, `Missing ${name} section`);
  return part;
};

// Independently counted local learning targets in U/NORD, August 2024, pp. 29–51.
// Umbrella goals on pp. 32, 39 and 44 introduce subgoals and aren't counted twice.
const main = {
  KC: 1, KB: 1, F1: 4, K1: 3, V1: 6, S1: 6, SA1: 3, B1: 3, T1: 2,
  KP: 1, F2: 3, K2: 2, V2: 8, S2: 8, SA2: 2, B2: 3, T2: 3, PE: 5,
  F3: 2, K3: 2, V3: 7, S3: 7, TR1: 4, SA3: 2, T3: 2,
  F4: 3, V4: 3, S4: 8, TR2: 4, PD: 6,
  V5: 2, S5: 4, TR3: 5, SA4: 1, PC: 6, BA: 5,
  V6: 5, S6: 2, B3: 4, T4: 1, FR: 4, PR: 4,
  V7: 1, T5: 3, FD7: 2, FD8: 2, FS: 3,
};
// GF2 is a shared editorial inventory for the 20- and 12-week options.
const foundation = {
  GI: 5, GM: 2, GD: 12, GP: 5, GBV: 6, GBF: 3, GBM: 29,
  GBR: 4, GFH: 15, GV: 9, GID: 7, GO: 6, GAV: 4, GAF: 4,
  GAK: 8, GAM: 23, GRV: 2, GRF: 4, GRK: 5, GRM: 18,
};
const grades = ["Grundlag", "Delvist", "Mangler", "Praksis", "Eksternt"];
const statuses = new Map<string, string>();
const evidenceByGoal = new Map<string, Set<string>>();
const cells = (line: string) => line.split("|").slice(1, -1).map(s => s.trim());

function checkMatrix(title: string, label: string, inventory: Record<string, number>) {
  const lines = section(title).split("\n").filter(line => /^\| [A-Z]+\d*\.\d+ /.test(line));
  const expected = Object.entries(inventory).flatMap(([code, n]) => Array.from({ length: n }, (_, i) => `${code}.${i + 1}`));
  assert.deepEqual(lines.map(line => cells(line)[0]), expected, `Check ${title} goal IDs, order and duplicates`);
  const pageCounts = Array<number>(23).fill(0);
  for (const line of lines) {
    const row = cells(line);
    const [id, pages, task, status, evidence, detail] = row;
    assert.equal(row.length, 6, id);
    assert.ok(task && detail && grades.includes(status), id);
    if (inventory === main) {
      assert.match(pages, /^(29|[34]\d|5[01])$/, id);
      pageCounts[Number(pages) - 29]++;
    } else {
      assert.match(pages, /^(?:–|(?:1[2-9]|20)(?:–(?:1[2-9]|20))?)\/(?:–|2[2-7](?:–2[2-7])?)$/, id);
      assert.notEqual(pages, "–/–", id);
    }
    const refs = evidence === "—" ? [] : evidence.split(", ");
    const topics = refs.map(ref => {
      const slug = ref.split("`")[1];
      const topic = topicIndex.get(slug);
      assert.ok(topic, `${id} refers to an unknown topic: ${ref}`);
      const level = { Elev: "", Behandler: " B", Paramediciner: " PM" }[topic.level];
      assert.equal(ref, "`" + slug + "`" + level, `${id} level mismatch`);
      return topic;
    });
    assert.equal(new Set(refs).size, refs.length, `${id} repeats evidence`);
    if (status === "Mangler") assert.equal(topics.length, 0, id);
    if (status === "Delvist") assert.ok(topics.length > 0, id);
    if (status === "Grundlag") assert.ok(topics.some(t => t.level === "Elev" && t.steps.length && t.assessment.length), id);
    statuses.set(id, status);
    evidenceByGoal.set(id, new Set(topics.map(topic => topic.id)));
  }
  if (inventory === main) {
    assert.deepEqual(pageCounts, [6, 9, 9, 6, 5, 11, 10, 8, 4, 11, 7, 6, 11, 9, 4, 9, 7, 5, 7, 7, 7, 5, 5]);
  }
  const summary = section("Resultat").split("\n").find(line => line.startsWith(`| [${label}]`));
  assert.ok(summary, label);
  const counts = grades.map(grade => expected.filter(id => statuses.get(id) === grade).length);
  assert.deepEqual(cells(summary).slice(1).map(Number), [...counts, expected.length], `Stale summary for ${label}`);
}
checkMatrix("Hovedforløb", "Hovedforløb", main);
checkMatrix("Grundforløb", "GF2", foundation);

// Priority examples must stay attached to their specific objectives at Elev level.
const examples: Record<string, string[]> = {
  "S1.2": ["com-health-illness"],
  "V4.2": ["ger-rituals"],
  "SA2.1": ["com-access-culture"],
  "S2.1": ["blood-anaemia", "blood-haemostasis", "blood-marrow"],
  "S2.7": ["infection-meningitis"],
  "V3.1": ["acute-resp-failure"],
  "S3.4": ["endo-hyperosmolar", "endo-adrenal-crisis"],
  "S4.8": ["endo-thyroid-emergencies", "renal-flank-pain", "renal-chronic-dialysis", "renal-urology"],
  "F2.1": ["pharm-adrenergic", "pharm-cardiac-effects"],
  "F2.3": ["pharm-ace-arb"],
  "F4.2": ["pharm-beta-blockers", "pharm-calcium-blockers", "pharm-antithrombotics", "pharm-diabetes-medicines", "pharm-psychotropics"],
  "B3.2": ["operations-police-cooperation"],
  "B3.3": ["operations-police-cooperation"],
  "B3.4": ["preparedness-triage-practice"],
};
for (const [goal, topicIds] of Object.entries(examples)) {
  for (const id of topicIds) {
    assert.ok(evidenceByGoal.get(goal)?.has(id), `${goal} lost ${id}`);
    assert.equal(topicIndex.get(id)?.level, "Elev", id);
  }
}

// Repeated subjects and numbering quirks are part of the printed merit plan.
const merit = section("Meritmodel 1 og 2");
const crosswalk = merit.split("\n").filter(line => /^\| \d/.test(line)).map(cells);
const meritCounts = [3, 2, 2, 1, 2, 2, 3, 1, 1, 2, 1, 2, 3, 1, 12, 4, 1, 4, 1, 3, 2, 2, 2, 1];
assert.equal(crosswalk.length, meritCounts.length);
statuses.set("MV7.2", "Eksternt");
for (const [i, [page, subject, links]] of crosswalk.entries()) {
  const mappings = links.split(", ");
  assert.equal(mappings.length, meritCounts[i], subject);
  for (const [index, mapping] of mappings.entries()) {
    const target = mapping.split(" ")[2];
    const expected = page === "59" && subject === "Samfundslære 4" ? 5 : index + 1;
    assert.ok(statuses.has(target) && !target.startsWith("G"), mapping);
    // Merit trauma #7 adds hyperthermia, beyond TR2.3's hypothermia focus.
    const grade = page === "57–58" && expected === 7 ? "Delvist" : statuses.get(target);
    assert.equal(mapping, `${expected} → ${target} (${grade})`);
  }
}
for (const [, ref] of merit.matchAll(/`([a-z-]+)`/g)) assert.ok(topicIndex.has(ref), ref);
console.log("U/NORD LUP: 168 main, 171 GF2 review rows and 58 merit links checked against guided topics and levels.");
