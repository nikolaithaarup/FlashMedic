import assert from "node:assert/strict";
import { learningTopics, learningSubjects, learningPath, parseLearningRoute, subjectById } from "../src/features/theory/learning/catalogue";
import { allFilters, categories, categoriesFor, medicineGroups, matchesTopic } from "../src/features/theory/learning/classification";
import { searchAliases } from "../src/features/theory/learning/searchAliases";
import { registered } from "./manuscripts/catalogue";

const ids = learningTopics.map(t => t.id);
assert.equal(new Set(ids).size, ids.length);
assert.deepEqual(new Set(categories.flatMap(c => [...c.topics])), new Set(ids));
assert.deepEqual(medicineGroups.flatMap(g => [...g.topics]).sort(), subjectById("pharmacology")!.topics.map(t => t.id).sort());
for (const key of Object.keys(searchAliases)) assert.ok(ids.includes(key), key);
for (const category of categories) {
  const members = learningTopics.filter(topic => categoriesFor(topic.id).some(c => c.id === category.id));
  assert.deepEqual(members.map(t => t.id).sort(), [...category.topics].sort(), category.id);
  for (const topic of members) {
    const narrated = registered.has(topic.id);
    assert.ok(matchesTopic(topic, allFilters, narrated));
    for (const level of ["Elev", "Behandler", "Paramediciner"] as const) {
      for (const audio of ["all", "with", "without"] as const) {
        assert.equal(matchesTopic(topic, { ...allFilters, level, audio }, narrated),
          topic.level === level && (audio === "all" || (audio === "with" ? narrated : !narrated)));
      }
    }
  }
  console.log(category.label, members.length);
}
for (const { id, topics } of medicineGroups) {
  const filtered = learningTopics.filter(t => matchesTopic(t, { ...allFilters, group: id }, registered.has(t.id)));
  assert.deepEqual(filtered.map(t => t.id).sort(), [...topics].sort());
}
for (const subject of learningSubjects) for (const topic of subject.topics) {
  const route = { view: "topic" as const, subject: subject.id, topic: topic.id };
  assert.deepEqual(parseLearningRoute(learningPath(route)), route);
}
