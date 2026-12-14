import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { courses, lessons } from "../src/features/theory/lessons";
import { learningSubjects, learningTopics } from "../src/features/theory/learning/catalogue";

const target = "docs/THEORY_COURSE_COVERAGE.md";
const allQuestions = learningTopics.flatMap(topic => [...topic.assessment, ...topic.steps.flatMap(step => step.check ? [step.check] : [])]);
const sources = new Set(learningTopics.flatMap(topic => topic.sources.map(source => source.url)));
const lines = [
  "# Faglig teori: checklist for the redesigned courses", "",
  "Generated from the actual course data by `npm run report:theory-learning`. The existing LUP mapping is maintained separately in [CURRICULUM_COVERAGE.md](CURRICULUM_COVERAGE.md).", "",
  "## Release boundary", "",
  "- [x] Public navigation and old/direct theory URLs are disabled by default.",
  "- [x] Local/isolated preview builds retain the original library and the new courses.",
  "- [x] Production Vercel web builds reject an enabled theory preview flag.",
  "- [x] All original lesson IDs, questions and read flags remain available without migration.",
  "- [x] Selected illustrations have individual reuse/attribution records.",
  "- [ ] Independent anatomy, ambulance-educator and clinical review.",
  "- [ ] Learner evaluation of the two pilots before scaling the design across the curriculum.",
  "- [ ] Explicit owner approval before any public theory release.", "",
  "## Implemented pilot material", "",
  `${learningSubjects.length} subjects, ${learningTopics.length} topics, ${learningTopics.reduce((sum, topic) => sum + topic.steps.length, 0)} learning steps, ${allQuestions.length} distinct questions, ${sources.size} source URLs. Counts describe authored material, not proof of educational or clinical approval.`, "",
  "| Subject / topic | Steps | Final tasks | Formats, including formative checks | Illustration references | Review |",
  "| --- | ---: | ---: | --- | --- | --- |",
  ...learningSubjects.flatMap(subject => subject.topics.map(topic => {
    const questions = [...topic.assessment, ...topic.steps.flatMap(step => step.check ? [step.check] : [])];
    const formats = [...new Set(questions.map(question => question.kind))].sort().join(", ");
    const art = [...new Set([...topic.steps.flatMap(step => step.illustration ? [step.illustration.id] : []), ...questions.flatMap(question => question.kind === "anatomy" ? [question.illustration] : [])])].join(", ") || "—";
    return `| ${subject.title} / ${topic.title} | ${topic.steps.length} | ${topic.assessment.length} | ${formats} | ${art} | Independent review required |`;
  })), "",
  "## Remaining curriculum", "",
  "A link to a pilot is not a claim that the entire old lesson or LUP learning objective is covered. For example, the skin pilot addresses tissue injury and burn mechanisms but does not replace the complete trauma or environmental-emergencies curriculum.", "",
  "| Existing subject | Retained lessons | Related redesigned topics | Next work |",
  "| --- | ---: | --- | --- |",
  ...courses.map(course => {
    const existing = lessons.filter(lesson => lesson.course === course.id);
    const pilots = learningTopics.filter(topic => topic.legacyLessonIds.some(id => existing.some(lesson => lesson.id === id)));
    return `| ${course.title} | ${existing.length} | ${pilots.map(topic => topic.title).join("; ") || "—"} | ${pilots.length ? "Review pilot and assess remaining learning objectives" : "Design and source a complete step-based course"} |`;
  }), "",
  "## Evidence and limits", "",
  "- Source/claim and review records: [skin](theory-pilot-skin-sources.md), [heart](theory-pilot-heart-sources.md).",
  "- Illustration licences, original hashes, overlay coordinates and limitations: [register](THEORY_ILLUSTRATIONS.md).",
  "- Data model, exact completion semantics, local storage/sync boundary and test commands: [implementation](THEORY_REDESIGN.md).",
  "- Technical checks and AI-assisted answer-key review are separate from independent professional review. Clinical procedures, regional instructions and practical competencies remain subject to their own education and governance.", "",
];
const report = lines.join("\n");
if (process.argv.includes("--check")) {
  assert.equal(readFileSync(target, "utf8"), report, "Regenerate the theory course coverage checklist");
  console.log("Theory course coverage checklist matches the implemented curriculum.");
} else {
  writeFileSync(target, report);
  console.log("Updated " + target);
}
