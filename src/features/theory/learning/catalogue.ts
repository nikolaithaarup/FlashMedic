import { skinSubject } from "./skinContent";
import { heartSubject } from "./heartContent";
import { foundationsLearningSubject } from "./foundationsLearningContent";
import { musculoskeletalSubject } from "./musculoskeletalContent";
import { respirationSubject } from "./respirationContent";
import { neuroSubject } from "./neuroContent";
import { endocrineSubject } from "./endocrineContent";
import { renalSubject } from "./renalContent";
import { digestionSubject } from "./digestionContent";
import { assessmentSubject } from "./assessmentContent";
import { cardiologySubject } from "./cardiologyContent";
import { respiratoryEmergenciesSubject } from "./respiratoryEmergenciesContent";
import { resuscitationSubject } from "./resuscitationContent";
import { infectionSubject } from "./infectionContent";
import { traumaSubject } from "./traumaContent";
import { environmentSubject } from "./environmentContent";
import { pharmacologySubject } from "./pharmacologyContent";
import { poisoningSubject } from "./poisoningContent";
import { paediatricsSubject } from "./paediatricsContent";
import { obstetricsSubject } from "./obstetricsContent";
import { geriatricsSubject } from "./geriatricsContent";
import { psychiatrySubject } from "./psychiatryContent";
import { communicationSubject } from "./communicationContent";
import { lawSubject } from "./lawContent";
import { preparednessSubject } from "./preparednessContent";
import { transportSubject } from "./transportContent";
import { researchSubject } from "./researchContent";
import type { LearningSubject } from "./types";

export const learningSubjects: readonly LearningSubject[] = [
  foundationsLearningSubject, skinSubject, heartSubject, musculoskeletalSubject,
  respirationSubject, neuroSubject, endocrineSubject, renalSubject, digestionSubject,
  assessmentSubject, cardiologySubject, respiratoryEmergenciesSubject,
  resuscitationSubject, infectionSubject, traumaSubject, environmentSubject,
  pharmacologySubject, poisoningSubject, paediatricsSubject, obstetricsSubject,
  geriatricsSubject, psychiatrySubject, communicationSubject, lawSubject,
  preparednessSubject, transportSubject,
  researchSubject,
];
export const learningTopics = learningSubjects.flatMap(subject => subject.topics);
export const subjectById = (id?: string | null) => learningSubjects.find(subject => subject.id === id);
export const topicById = (id?: string | null) => learningTopics.find(topic => topic.id === id);
export type LearningRoute = { view: "home" | "legacy" | "subject" | "topic" | "narrated"; subject?: string; topic?: string; step?: string; assessment?: boolean };
export function parseLearningRoute(hash: string): LearningRoute {
  const params = new URLSearchParams(hash.split("?")[1] ?? "");
  if (params.get("pilot") === "heart-impulse") return { view: "narrated", subject: "heart" };
  if (params.has("lesson") || params.has("course") || params.has("archive")) return { view: "legacy" };
  const subject = subjectById(params.get("subject"));
  if (!subject) return { view: "home" };
  const topic = subject.topics.find(item => item.id === params.get("topic"));
  if (!topic) return { view: "subject", subject: subject.id };
  const step = topic.steps.find(item => item.id === params.get("step"));
  return { view: "topic", subject: subject.id, topic: topic.id, ...(step ? { step: step.id } : {}), ...(params.get("test") === "1" ? { assessment: true } : {}) };
}
export function learningPath(route: LearningRoute): string {
  const params = new URLSearchParams();
  if (route.view === "narrated") return "/#/theory?pilot=heart-impulse";
  if (route.view === "legacy") params.set("archive", "1");
  if (route.subject) params.set("subject", route.subject);
  if (route.topic) params.set("topic", route.topic);
  if (route.step) params.set("step", route.step);
  if (route.assessment) params.set("test", "1");
  return "/#/theory" + (params.size ? "?" + params.toString() : "");
}
