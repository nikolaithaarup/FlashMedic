import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { courses, lessons } from "../src/features/theory/lessons";
import { learningSubjects, learningTopics } from "../src/features/theory/learning/catalogue";

import { mechanisms } from "../src/features/theory/learning/mechanismModels";

const target = "docs/THEORY_COURSE_COVERAGE.md";
const allQuestions = learningTopics.flatMap(topic => [...topic.assessment, ...topic.steps.flatMap(step => step.check ? [step.check] : [])]);
const sources = new Set(learningTopics.flatMap(topic => topic.sources.map(source => source.url)));
const diagramCount = learningTopics.reduce((sum, topic) => sum + topic.steps.filter(step => step.diagram).length, 0);
const mechanismCount = learningTopics.flatMap(topic => topic.steps).filter(step => step.diagram?.mechanism).length;
const imageCount = learningTopics.filter(topic => topic.steps.some(step => step.illustration || (step.diagram?.mechanism && mechanisms[step.diagram.mechanism].frames.some(frame => frame.visual.kind === "art"))) || [...topic.assessment, ...topic.steps.flatMap(step => step.check ? [step.check] : [])].some(q => q.kind === "anatomy")).length;
const richVisualCount = learningTopics.filter(topic => topic.steps.some(step => step.illustration || step.model || step.scenario || step.trace || step.diagram?.mechanism) || [...topic.assessment, ...topic.steps.flatMap(step => step.check ? [step.check] : [])].some(q => q.kind === "anatomy")).length;
const monitorCount = learningTopics.flatMap(topic => topic.steps).filter(step =>
  step.scenario?.nodes.some(node => node.kind === "decision" && node.choices.some(choice => choice.trend))).length;
const levels = ["Elev", "Behandler", "Paramediciner"].map(level => learningTopics.filter(topic => topic.level === level).length + " " + level).join(", ");
const scenarioCount = learningTopics.reduce((sum, topic) => sum + topic.steps.filter(step => step.scenario).length, 0);
const modelKinds = [...new Set(learningTopics.flatMap(topic => topic.steps.flatMap(step => step.model ? [step.model.kind] : [])))].sort();
const unmappedLessons = lessons.filter(lesson => !learningTopics.some(topic => topic.legacyLessonIds.includes(lesson.id)));
const supportingSkinLinks = new Set(["clinical-trauma-pattern", "clinical-temperature", "clinical-burns"]);
const supportingOnly = lessons.filter(lesson => supportingSkinLinks.has(lesson.id) && !learningSubjects.some(subject => subject.id === lesson.course && subject.topics.some(topic => topic.legacyLessonIds.includes(lesson.id))));
const remainingDedicated = [...new Map([...unmappedLessons, ...supportingOnly].map(lesson => [lesson.id, lesson])).values()];
const lines = [
  "# Faglig teori: checklist for the redesigned courses", "",
  "Generated from the actual course data by `npm run report:theory-learning`. See the [U/NORD objective audit](LUP_OBJECTIVES.md) for missing and partial material and the [legacy inventory](CURRICULUM_COVERAGE.md) for the original lessons.", "",
  "## Release boundary", "",
  "- [x] Public navigation and old/direct theory URLs are disabled by default.",
  "- [x] Local/isolated preview builds retain the original library and the new courses.",
  "- [x] Production Vercel web builds reject an enabled theory preview flag.",
  "- [x] All original lesson IDs, questions and read flags remain available without migration.",
  "- [x] Selected illustrations have individual reuse/attribution records.",
  "- [ ] Independent anatomy, ambulance-educator and clinical review.",
  "- [x] Owner reviewed the two pilots and approved continued development on 14 December 2026; requested more visual variety and clearer matching interactions.",
  "- [ ] Wider learner evaluation of the expanded courses on phone and desktop.",
  "- [ ] Owner approval for the new review changes before merging into the released library.", "",
  "## Implemented guided material", "",
  `${learningSubjects.length} subjects, ${learningTopics.length} topics (${levels}), ${learningTopics.reduce((sum, topic) => sum + topic.steps.length, 0)} learning steps, ${new Set(allQuestions.map(q => q.id)).size} distinct questions, ${sources.size} source URLs. Counts describe authored material, not proof of educational or clinical approval.`, "",
  `${diagramCount} accessible mechanism/comparison diagrams and ${scenarioCount} branching teaching cases including ${monitorCount} with selectable monitor trends. Case exploration is separate from graded questions. Interactive model families: ${modelKinds.join(", ")}. Anatomical images, clinical photographs and original graph assets are listed separately in the illustration registers.`, "",
  `${mechanismCount} source-backed interactive mechanism explorers (including one calculated graph); ${imageCount}/${learningTopics.length} topics contain licensed imagery and ${richVisualCount}/${learningTopics.length} contain imagery, a drawn/interactive model, ECG trace or scenario. ${learningTopics.length-richVisualCount} rely on text-based diagrams rather than those richer visuals. See [visual mechanism scope and sources](THEORY_PHARMACOLOGY_MECHANISMS.md).`, "",
  "| Subject / topic | Steps | Final tasks | Formats, including formative checks | Visuals | Review |",
  "| --- | ---: | ---: | --- | --- | --- |",
  ...learningSubjects.flatMap(subject => subject.topics.map(topic => {
    const questions = [...topic.assessment, ...topic.steps.flatMap(step => step.check ? [step.check] : [])];
    const formats = [...new Set(questions.map(question => question.kind))].sort().join(", ");
    const visualRefs = [...new Set([
      ...topic.steps.flatMap(step => step.illustration ? [step.illustration.id] : step.model ? [`model: ${step.model.kind}`] : step.trace ? [`trace: ${step.trace}`] : []),
      ...questions.flatMap(question => question.kind === "anatomy" ? [question.illustration] : []),
    ])];
    for (const step of topic.steps) if (step.diagram?.mechanism) {
      visualRefs.push("interactive: " + step.diagram.mechanism);
      for (const frame of mechanisms[step.diagram.mechanism].frames) if (frame.visual.kind === "art" && !visualRefs.includes(frame.visual.id)) visualRefs.push(frame.visual.id);
    }
    const diagrams = topic.steps.filter(step => step.diagram).length;
    if (diagrams) visualRefs.push(`${diagrams} diagrams`);
    const cases = topic.steps.filter(step => step.scenario).length;
    if (cases) visualRefs.push(`${cases} branching cases / observation panels`);
    const art = visualRefs.join(", ") || "—";
    return `| ${subject.title} / ${topic.title} | ${topic.steps.length} | ${topic.assessment.length} | ${formats} | ${art} | Independent review required |`;
  })), "",
  "## Separate narrated teaching pilot", "",
  "[Fra impuls til hjerteslag](THEORY_NARRATED_HEART_SCRIPT.md) adds eight transient visual stages and one unscored location check. It reuses the heart objective and does not add course topics, scored questions or saved progress. The licensed Servier anatomy with cue-based overlays, script, source ledger and provider-neutral playback implementation remain in protected review. The public cardiac-cycle lesson uses a separate, verified owner recording for the conduction sequence. The stand-alone pilot remains isolated. See [pilot integration](THEORY_NARRATION_PILOT.md).", "",
  "## Remaining curriculum", "",
  "A mapped lesson is not proof that every LUP learning objective is covered. All original material remains available in the retained library, including Behandler and Paramediciner material. Clinical procedure and practical-skill review are separate from step-based teaching coverage.", "",
  `Background links to related subjects are distinguished from dedicated guided courses. There are ${unmappedLessons.length} lessons without any guided link and ${supportingOnly.length} additional clinical lessons awaiting dedicated subject coverage/integration: ${remainingDedicated.length} topics across ${new Set(remainingDedicated.map(lesson => lesson.course)).size} subjects still need that work.`, "",
  "| Existing subject | Retained lessons | Lessons linked to guided topics | Unmapped lessons | Next work |",
  "| --- | ---: | ---: | --- | --- |",
  ...courses.map(course => {
    const existing = lessons.filter(lesson => lesson.course === course.id);
    const mapped = existing.filter(lesson => learningTopics.some(topic => topic.legacyLessonIds.includes(lesson.id)));
    const unmapped = existing.filter(lesson => !mapped.includes(lesson));
    const next = supportingOnly.some(lesson => lesson.course === course.id) ? "Develop the dedicated clinical course, including background-linked lessons" : unmapped.length ? "Develop the remaining lesson mappings and check LUP objectives" : "Independent review and check depth against LUP objectives";
    return `| ${course.title} | ${existing.length} | ${mapped.length}/${existing.length} | ${unmapped.map(lesson => lesson.title).join("; ") || "—"} | ${next} |`;
  }), "",
  "## Depth and practical review still required", "",
  "- The requested minimum subject areas now have guided teaching. Some advanced material intentionally retains its Behandler or Paramediciner placement; this is not a claim that every objective is covered at Elev level.",
  "- A further 12 Elev topics now deepen abdominal disease mechanisms, developmental communication, descriptive statistics and airway/cardiorenal pharmacology. These additions address the previously named depth priorities; they do not establish exhaustive coverage of every learning objective.",
  "- The U/NORD pass adds 21 Elev topics. New cases cover respiratory failure, triage, meningitis, suspected adrenal crisis, illness during chemotherapy and a head injury with anticoagulant use. Each choice reveals authored feedback. No case predicts a treatment response.",
  "- [Guided progress](THEORY_PROGRESS_SYNC.md) retains local evidence, with separate owner-only Firestore records for verified accounts in preview. The server rules require a separate deployment.",
  "- Regional treatment instructions, the adopted triage/radio procedures and supervised practical skills require separate local verification and assessment.",
  "- An educator must assess the depth of every U/NORD LUP objective. Zero unmapped legacy lessons establishes traceability, not curriculum approval or competence.", "",
  "## Evidence and limits", "",
  "- Clinical review notes for [meningitis and haematology](theory-meningitis-haematology-sources.md), [endocrine and renal emergencies](theory-endocrine-renal-depth-sources.md), [clinical pharmacology](theory-clinical-pharmacology-sources.md), [respiratory failure and monitor interpretation](theory-respiratory-emergencies-sources.md), [bariatric trauma](theory-bariatric-trauma-sources.md) and [triage and health](theory-triage-health-sources.md).",
  "- Further teaching notes on [care preferences](theory-rituals-sources.md), [access and cultural assumptions](theory-access-culture-sources.md), [psychology and research methods](theory-psychology-methods-sources.md) and [presentations](theory-research-sources.md).",
  "- Source/claim and review records: [skin](theory-pilot-skin-sources.md), [heart](theory-pilot-heart-sources.md), [foundations](theory-foundations-sources.md), [musculoskeletal](theory-musculoskeletal-sources.md), [respiration](theory-respiration-sources.md), [nervous system](theory-neuro-sources.md), [endocrine](theory-endocrine-sources.md), [renal](theory-renal-sources.md), [digestion](theory-digestion-sources.md), [patient assessment](theory-assessment-sources.md), [acute cardiac illness](theory-cardiology-sources.md), [respiratory emergencies](theory-respiratory-emergencies-sources.md), [resuscitation](theory-resuscitation-sources.md), [infection and hygiene](theory-infection-sources.md), [trauma](theory-trauma-sources.md), [environmental injury](theory-environment-sources.md), [pharmacology](theory-pharmacology-sources.md), [poisoning](theory-poisoning-sources.md), [paediatrics](theory-paediatrics-sources.md), [pregnancy and birth](theory-obstetrics-sources.md), [older patients, psychiatry and communication](theory-complex-care-sources.md), [consent and patient rights](theory-law-sources.md), [incident response and transport](theory-preparedness-transport-sources.md), [research and quality](theory-research-sources.md).",
  "- Illustration licences, original hashes, overlay coordinates and limitations: [original pilots](THEORY_ILLUSTRATIONS.md), [expanded anatomy](THEORY_FOUNDATION_ILLUSTRATIONS.md), [pregnancy and newborn anatomy](THEORY_MATERNAL_CHILD_ILLUSTRATIONS.md) [external medical and molecular originals](THEORY_EXTERNAL_ILLUSTRATIONS.md) and [clinical photographs](THEORY_CLINICAL_PHOTOS.md).",
  "- Selected imagery adds distinct anatomical scales or explanatory views; colour variety alone is not a reason to include an image. Pre-labelled source images are excluded from identification questions.",
  "- Data model, exact completion semantics, local storage/sync boundary and test commands: [implementation](THEORY_REDESIGN.md).",
  "- Technical checks and AI-assisted answer-key review are separate from independent professional review. Clinical procedures, regional instructions and practical competencies remain subject to their own education and governance.", "",
  "- The scope and limitations of the additional AI-assisted cross-reading are recorded in [the expansion review](theory-expansion-cross-review.md).", "",
  "- Integrated case sources, authored patient values and interaction limits: [branching assessment cases](theory-scenarios-sources.md).", "",
  "- The third depth pass is recorded in [the curriculum-depth review](theory-curriculum-depth-review.md), with source ledgers for [abdominal disease](theory-abdominal-depth-sources.md), [developmental communication](theory-development-sources.md), [descriptive statistics](theory-statistics-depth-sources.md) and [medicine groups](theory-medicine-breadth-sources.md).", "",
  "- The second Elev-depth pass and AI-assisted cross-reading are recorded in [the depth review](theory-depth-cross-review.md); additional source ledgers cover [neurology](theory-neuro-depth-sources.md) and [acute cardiac illness](theory-cardiology-depth-sources.md).", "",
];
const report = lines.join("\n");
if (process.argv.includes("--check")) {
  assert.equal(readFileSync(target, "utf8"), report, "Regenerate the theory course coverage checklist");
  console.log("Theory course coverage checklist matches the implemented curriculum.");
} else {
  writeFileSync(target, report);
  console.log("Updated " + target);
}
