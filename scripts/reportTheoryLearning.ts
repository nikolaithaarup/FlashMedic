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
  "- [x] Owner reviewed the two pilots and approved continued development on 14 December 2026; requested more visual variety and clearer matching interactions.",
  "- [ ] Wider learner evaluation of the expanded courses on phone and desktop.",
  "- [ ] Explicit owner approval before any public theory release.", "",
  "## Implemented guided material", "",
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
  "A mapped lesson is not proof that every LUP learning objective is covered. All original material remains available in the retained library, including Behandler and Paramediciner material. Clinical procedure and practical-skill review are separate from step-based teaching coverage.", "",
  "| Existing subject | Retained lessons | Lessons linked to guided topics | Unmapped lessons | Next work |",
  "| --- | ---: | ---: | --- | --- |",
  ...courses.map(course => {
    const existing = lessons.filter(lesson => lesson.course === course.id);
    const mapped = existing.filter(lesson => learningTopics.some(topic => topic.legacyLessonIds.includes(lesson.id)));
    const unmapped = existing.filter(lesson => !mapped.includes(lesson));
    return `| ${course.title} | ${existing.length} | ${mapped.length}/${existing.length} | ${unmapped.map(lesson => lesson.title).join("; ") || "—"} | ${unmapped.length ? "Develop the remaining lesson mappings and check LUP objectives" : "Independent review and check depth against LUP objectives"} |`;
  }), "",
  "## Evidence and limits", "",
  "- Source/claim and review records: [skin](theory-pilot-skin-sources.md), [heart](theory-pilot-heart-sources.md), [foundations](theory-foundations-sources.md), [musculoskeletal](theory-musculoskeletal-sources.md), [respiration](theory-respiration-sources.md), [nervous system](theory-neuro-sources.md), [endocrine](theory-endocrine-sources.md), [renal](theory-renal-sources.md), [digestion](theory-digestion-sources.md).",
  "- Illustration licences, original hashes, overlay coordinates and limitations: [original pilots](THEORY_ILLUSTRATIONS.md) and [expanded anatomy](THEORY_FOUNDATION_ILLUSTRATIONS.md).",
  "- Selected imagery adds distinct anatomical scales or explanatory views; colour variety alone is not a reason to include an image. Pre-labelled source images are excluded from identification questions.",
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
