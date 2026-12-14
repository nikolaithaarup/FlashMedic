import type { Level } from "../questionBank/questions";
import { courses, lessons, lessonById } from "./lessons";
import type { CourseId, LearningStage, Lesson } from "./types";

export const learningStages: readonly { id: LearningStage; title: string; description: string }[] = [
  { id: "foundation", title: "Kroppen og dens funktion", description: "Anatomi og fysiologi" },
  { id: "assessment", title: "Undersøgelse og behandling", description: "Vurdering, lægemidler og genoplivning" },
  { id: "clinical", title: "Sygdomme og patientgrupper", description: "Fra mekanisme til kliniske fund" },
  { id: "practice", title: "Det præhospitale arbejde", description: "Samarbejde, sikkerhed og fagligt ansvar" },
];
export type TheoryFilter = { level: Level | "Alle"; reading: "all" | "unread" | "read" };
export const defaultTheoryFilter: TheoryFilter = { level: "Elev", reading: "all" };
const normalise = (text: string) => text.toLocaleLowerCase("da-DK").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
export function matchingLessons(query: string, filter: TheoryFilter, read: readonly string[]): readonly Lesson[] {
  const words = normalise(query).trim().split(/\s+/).filter(Boolean);
  return lessons.filter(lesson => {
    if (filter.level !== "Alle" && (lesson.level ?? "Elev") !== filter.level) return false;
    if (filter.reading === "read" && !read.includes(lesson.id)) return false;
    if (filter.reading === "unread" && read.includes(lesson.id)) return false;
    const course = courses.find(item => item.id === lesson.course);
    const text = normalise([course?.title, lesson.title, lesson.objective, ...lesson.sections.flat(), lesson.clinical, lesson.recall.prompt, ...lesson.recall.points].join(" "));
    return words.every(word => text.includes(word));
  });
}
export type TheoryRoute = { course: CourseId | null; lesson: string | null };
export function parseTheoryRoute(hash: string): TheoryRoute {
  const empty = { course: null, lesson: null };
  if (hash.split("?")[0] !== "#/theory") return empty;
  const params = new URLSearchParams(hash.split("?")[1] ?? "");
  const lesson = lessonById(params.get("lesson"));
  if (lesson) return { course: lesson.course, lesson: lesson.id };
  const course = courses.find(item => item.id === params.get("course"));
  return { course: course?.id ?? null, lesson: null };
}
export function theoryPath(route: TheoryRoute): string {
  const params = new URLSearchParams();
  if (!route.course && !route.lesson) params.set("archive", "1");
  if (route.course) params.set("course", route.course);
  if (route.lesson) params.set("lesson", route.lesson);
  return "/#/theory" + (params.size ? "?" + params.toString() : "");
}
export function questionBankLessonFromHash(hash: string): Lesson | undefined {
  if (hash.split("?")[0] !== "#/question-bank") return undefined;
  return lessonById(new URLSearchParams(hash.split("?")[1] ?? "").get("lesson"));
}
export function lessonPracticePath(lesson: Lesson): string {
  return "/#/question-bank?" + new URLSearchParams({ lesson: lesson.id }).toString();
}
