import { coreCourses, coreLessons } from "./coreContent";
import { foundationCourses, foundationLessons } from "./foundationsContent";
import { clinicalCourses, clinicalLessons } from "./clinicalContent";
import { professionalCourses, professionalLessons } from "./professionalContent";
import type { Course, CourseId, Lesson } from "./types";
export type { Course, CourseId, Lesson, LearningStage, TheoryModel } from "./types";

export const courses: readonly Course[] = [...foundationCourses.slice(0, 2), ...coreCourses, ...foundationCourses.slice(2), ...clinicalCourses, ...professionalCourses];
const allLessons: readonly Lesson[] = [...coreLessons, ...foundationLessons, ...clinicalLessons, ...professionalLessons];
export const lessons: readonly Lesson[] = courses.flatMap(course => allLessons.filter(lesson => lesson.course === course.id));
export const lessonById = (id: string | null | undefined) => lessons.find(lesson => lesson.id === id);
export const courseLessons = (id: CourseId) => lessons.filter(lesson => lesson.course === id);
