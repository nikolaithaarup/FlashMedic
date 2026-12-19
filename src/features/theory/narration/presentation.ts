export type LessonTextMode = "full" | "points" | "visual";
export const lessonTextModes = ["full", "points", "visual"] as const;
export const lessonTextLabels: Record<LessonTextMode, string> = {
  full: "Fuld tekst", points: "Punkter undervejs", visual: "Kun illustration",
};

export function nextLessonTextMode(mode: LessonTextMode) {
  return lessonTextModes[(lessonTextModes.indexOf(mode) + 1) % lessonTextModes.length];
}
