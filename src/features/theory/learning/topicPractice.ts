import type { Flashcard } from "../../../types/Flashcard";
import { questions } from "../../questionBank/questions";
import { lessonById } from "../lessons";
import type { Lesson } from "../types";
import { learningSubjects, topicById, type LearningRoute } from "./catalogue";
import { validatedPracticeReturn } from "./practiceNavigation";
import { topicExercises } from "./topicExercises";
import type { LearningTopic } from "./types";

const byId = new Map(questions.map(q => [q.id, q]));
const lessons = new Map(learningSubjects.flatMap(subject => subject.topics.map(topic => [
  topic.id, { view: "topic" as const, subject: subject.id, topic: topic.id, title: topic.title },
] as const)));
const questionTopics = new Map(Object.entries(topicExercises)
  .filter(([, exercise]) => exercise.kind === "direct")
  .flatMap(([topic, exercise]) => exercise.ids.map(id => [id, topic] as const)));

export function questionLesson(questionId: string) {
  return lessons.get(questionTopics.get(questionId) ?? "");
}

// Map narrow objectives and individual exceptions. Broad decks such as mixed
// pathophysiology and driver training have no automatic clinical destination.
const cardTopics = new Map(Object.entries({
  "lo.akutte-tilstande.akut-abdomen.grundlag": "digest-abdominal-assessment",
  "lo.akutte-tilstande.akut-binyrebarkinsufficiens.grundlag": "endo-adrenal-crisis",
  "lo.akutte-tilstande.akut-cerebral-apopleksi.grundlag": "neuro-stroke-networks",
  "lo.akutte-tilstande.akut-koronart-syndrom.grundlag": "cardiology-acs",
  "lo.akutte-tilstande.akutte-obstetriske-tilstande.grundlag": "obs-complications",
  "lo.akutte-tilstande.anafylaksi.grundlag": "acute-resp-anaphylaxis",
  "lo.akutte-tilstande.aortaaneurisme.grundlag": "cardiology-aortic-syndromes",
  "lo.akutte-tilstande.diabetes-mellitus.grundlag": "endo-glucose",
  "lo.akutte-tilstande.forgiftninger.grundlag": "tox-systematic-assessment",
  "lo.akutte-tilstande.hovedtraume.grundlag": "trauma-head",
  "lo.akutte-tilstande.kramper.grundlag": "neuro-seizures",
  "lo.akutte-tilstande.meningitis-og-meningokoksyndrom.grundlag": "infection-meningitis",
  "lo.anatomi-fysiologi.celler-og-v-v.grundlag": "body-cells",
  "lo.anatomi-fysiologi.endokrine-system.grundlag": "endo-hormones",
  "lo.anatomi-fysiologi.ford-jelse.grundlag": "digest-food-route",
  "lo.anatomi-fysiologi.nervesystemet.grundlag": "neuro-structure",
  "lo.farmakologi.administration.grundlag": "pharm-safe-administration",
  "lo.farmakologi.farmakodynamik.grundlag": "pharm-receptors",
  "lo.farmakologi.farmakokinetik.grundlag": "pharm-drug-journey",
  "lo.farmakologi.l-gemiddelregning.grundlag": "pharm-safe-administration",
  "lo.kliniske-parametre.shock.grundlag": "cardiology-shock",
  "lo.mikrobiologi.bakterier.grundlag": "infection-microbes",
  "lo.mikrobiologi.sepsis-og-immunrespons.grundlag": "infection-sepsis",
  "lo.mikrobiologi.smitteveje-og-isolation.grundlag": "infection-control",
  "lo.mikrobiologi.virus.grundlag": "infection-microbes",
  "lo.psykologi.angst.grundlag": "psy-fear-methods",
  "lo.psykologi.identitet-og-udviklingspsykologi.grundlag": "com-development",
  "lo.psykologi.krise-og-sorg.grundlag": "com-crisis",
  "lo.sygdomslaere.p-diatri.grundlag": "child-assessment",
  "lo.traumatologi-itls.itls-primary-survey.grundlag": "assessment-abcde",
  "lo.traumatologi-itls.shock-og-cirkulation-i-traume.grundlag": "trauma-haemorrhage",
  "lo.traumatologi-itls.skademekanisme-energi.grundlag": "trauma-mechanisms",
  "lo.traumatologi-itls.thoraxtraumer.grundlag": "trauma-thorax",
  "lo.traumatologi-itls.traumatisk-hjerneskade-og-neurologi.grundlag": "trauma-head",
}));
const specificCards = new Map(Object.entries({
  hjst_001: "resuscitation-recognition",
  hjst_002: "resuscitation-recognition",
  hjst_003: "resuscitation-cpr-quality",
  hjst_004: "resuscitation-cpr-quality",
  hjst_010: "resuscitation-rhythms",
  hjst_011: "resuscitation-rhythms",
  hjst_015: "resuscitation-rhythms",
  hjst_018: "resuscitation-rosc",
  hjst_020: "resuscitation-recognition",
  hjst_021: "resuscitation-rhythms",
  hjst_022: "resuscitation-rhythms",
  bivirkning_006: "tox-opioid-breathing",
  bivirkning_007: "pharm-ace-arb",
  bivirkning_009: "pharm-inhalers",
  bivirkning_010: "pharm-ketorolac-paracetamol",
  bivirkning_019: "ger-medication",
  farmakodynamik_012: "pharm-adrenergic",
  farmakodynamik_013: "pharm-adrenergic",
  farmakodynamik_014: "pharm-ace-arb",
  farmakodynamik_020: "pharm-fentanyl-naloxone",
  farmakokinetik_015: "pharm-clearance",
  farmakokinetik_016: "pharm-clearance",
}));

export function flashcardLesson(card: Pick<Flashcard, "id" | "learningObjectiveId">) {
  const medication = /^pharm-clinical-(metoprolol|furosemid|apixaban|metformin|empagliflozin|semaglutid|salbutamol|sertralin)-(pd|pk|clinical)$/.exec(card.id);
  if (medication) {
    const byDrug: Record<string, string> = {
      metoprolol: "pharm-beta-blockers", furosemid: "pharm-kidney-perfusion",
      apixaban: "pharm-antithrombotics", salbutamol: "pharm-inhalers",
      metformin: "pharm-diabetes-medicines", empagliflozin: "pharm-diabetes-medicines",
      semaglutid: "pharm-diabetes-medicines", sertralin: "pharm-psychotropics",
    };
    return lessons.get(byDrug[medication[1]]);
  }
  return lessons.get(specificCards.get(card.id) ?? cardTopics.get(card.learningObjectiveId ?? "") ?? "");
}

// A related archive lesson still anchors the compatible URL. It never picks
// the questions for a guided topic, even when several share the same anchor.
export function topicPractice(topic: LearningTopic) {
  const exercise = topicExercises[topic.id];
  if (!exercise?.ids.length) return undefined;
  const ids = exercise.ids;
  const anchors = topic.legacyLessonIds.map(id => lessonById(id)).filter((item): item is Lesson => !!item);
  const score = (lesson: Lesson) => lesson.questionIds.filter(id => ids.includes(id)).length;
  const anchor = anchors.sort((a, b) => score(b) - score(a) || a.id.localeCompare(b.id))[0];
  if (!anchor) return undefined;
  const levelOrder = ["Elev", "Behandler", "Paramediciner"];
  const levels = levelOrder.filter(level => ids.some(id => byId.get(id)?.level === level));
  const advanced = levels.filter(level => levelOrder.indexOf(level) > levelOrder.indexOf(topic.level));
  return { anchor, ids, foundations: exercise.kind === "foundations", advanced };
}

export function resolvePracticeFocus(lesson: Lesson | undefined, route?: LearningRoute) {
  const origin = validatedPracticeReturn(lesson?.id, route);
  const topic = origin && topicById(origin.topic);
  const exercise = topic && topicPractice(topic);
  if (!lesson || !topic || !exercise) return lesson;
  const levels = new Set(exercise.ids.map(id => byId.get(id)?.level));
  return {
    id: topic.id,
    title: exercise.foundations ? "Relateret grundviden · " + topic.title : topic.title,
    level: levels.size === 1 ? byId.get(exercise.ids[0])?.level : undefined,
    questionIds: exercise.ids,
  };
}
