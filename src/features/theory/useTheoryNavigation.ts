import { useCallback, useEffect, useState } from "react";
import { BackHandler, Platform } from "react-native";
import { lessonById } from "./lessons";
import { parseTheoryRoute, theoryPath, type TheoryRoute } from "./catalogue";
import type { CourseId, Lesson } from "./types";
import { HASH_ROUTE_EVENT } from "../../navigation/browserHistory";

export function useTheoryNavigation(owner: string, initialLessonId: string | undefined, onExit: () => void) {
  const [route, setRoute] = useState<TheoryRoute>(() => {
    if (Platform.OS === "web" && typeof window !== "undefined") {
      // An explicit library URL must not reopen an earlier focused QBank lesson.
      if (window.location.hash.split("?")[0] === "#/theory") return parseTheoryRoute(window.location.hash);
    }
    const lesson = lessonById(initialLessonId);
    return { course: lesson?.course ?? null, lesson: lesson?.id ?? null };
  });
  const navigate = useCallback((next: TheoryRoute, replace = false) => {
    if (Platform.OS === "web") {
      const old = window.history.state ?? {};
      const nextState = { ...old, flashMedic: true, screen: "theory", theoryOwner: owner,
        theoryParent: !replace || Boolean(old.theoryParent), depth: (old.depth ?? 0) + (replace ? 0 : 1) };
      window.history[replace ? "replaceState" : "pushState"](nextState, "", theoryPath(next));
    }
    setRoute(next);
  }, [owner]);
  useEffect(() => {
    if (Platform.OS !== "web") return;
    const pop = () => {
      if (window.location.hash.split("?")[0] === "#/theory") setRoute(parseTheoryRoute(window.location.hash));
    };
    window.addEventListener("popstate", pop);
    window.addEventListener(HASH_ROUTE_EVENT, pop);
    return () => { window.removeEventListener("popstate", pop); window.removeEventListener(HASH_ROUTE_EVENT, pop); };
  }, []);
  const back = useCallback(() => {
    if (!route.course) { onExit(); return; }
    if (Platform.OS === "web" && window.history.state?.theoryOwner === owner &&
        window.history.state?.theoryParent && window.history.state?.depth > 0) {
      window.history.back();
    } else navigate(route.lesson ? { course: route.course, lesson: null } : { course: null, lesson: null }, true);
  }, [route, owner, onExit, navigate]);
  useEffect(() => {
    if (Platform.OS !== "android") return;
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => { back(); return true; });
    return () => subscription.remove();
  }, [back]);
  const openCourse = (course: CourseId) => navigate({ course, lesson: null });
  const openLesson = (lesson: Lesson, replace = false) => {
    // A result from global search still has a course to return to.
    if (route.course !== lesson.course) navigate({ course: lesson.course, lesson: null });
    navigate({ course: lesson.course, lesson: lesson.id }, replace);
  };
  return { course: route.course, lessonId: route.lesson, openCourse, openLesson, back };
}
