import React, { useCallback, useEffect, useState } from "react";
import { BackHandler, Platform } from "react-native";
import { HASH_ROUTE_EVENT } from "../../navigation/browserHistory";
import LegacyTheoryScreen from "./LegacyTheoryScreen";
import { LearningLibrary } from "./learning/LearningLibrary";
import { LearningPlayer } from "./learning/LearningPlayer";
import { learningPath, parseLearningRoute, subjectById, topicById, type LearningRoute } from "./learning/catalogue";
import type { useLearningProgress } from "./learning/useLearningProgress";
import type { Lesson } from "./types";
import { NarratedHeartPilot } from "./narration/NarratedHeartPilot";

type Props = { learning: ReturnType<typeof useLearningProgress>; owner: string; initialLessonId?: string; initialRoute?: LearningRoute; onBack: () => void; onPractice: (lesson: Lesson, returnTo?: LearningRoute) => void };
export default function TheoryScreen(props: Props) {
  const [route, setRoute] = useState<LearningRoute>(() => Platform.OS === "web" && typeof window !== "undefined"
    ? parseLearningRoute(window.location.hash) : props.initialRoute ?? { view: props.initialLessonId ? "legacy" : "home" });
  const { learning } = props;
  const navigate = useCallback((next: LearningRoute, replace = false) => {
    if (Platform.OS === "web" && typeof window !== "undefined") {
      const old = window.history.state ?? {};
      const url = learningPath(next);
      const same = window.location.pathname + window.location.hash === url;
      window.history[replace || same ? "replaceState" : "pushState"]({ ...old, flashMedic: true, screen: "theory", theoryOwner: props.owner,
        depth: (old.depth ?? 0) + (replace || same ? 0 : 1) }, "", url);
    }
    setRoute(next);
  }, [props.owner]);
  useEffect(() => {
    if (Platform.OS !== "web") return;
    const update = () => { if (window.location.hash.split("?")[0] === "#/theory") setRoute(parseLearningRoute(window.location.hash)); };
    window.addEventListener("popstate", update);
    window.addEventListener(HASH_ROUTE_EVENT, update);
    return () => { window.removeEventListener("popstate", update); window.removeEventListener(HASH_ROUTE_EVENT, update); };
  }, []);
  const back = useCallback(() => {
    if (route.view === "topic" || route.view === "narrated") navigate({ view: "subject", subject: route.subject });
    else if (route.view !== "home") navigate({ view: "home" });
    else props.onBack();
  }, [route, navigate, props]);
  useEffect(() => {
    if (Platform.OS !== "android" || route.view === "legacy") return;
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => { back(); return true; });
    return () => subscription.remove();
  }, [back, route.view]);
  const subject = subjectById(route.subject), topic = topicById(route.topic);
  if (route.view === "narrated") return <NarratedHeartPilot key={props.owner + ":heart-impulse"} onBack={back} />;
  if (route.view === "legacy") return <LegacyTheoryScreen {...props} />;
  if (route.view === "topic" && subject && topic) return <LearningPlayer key={props.owner + ":" + topic.id} subject={subject} topic={topic} route={route} navigate={navigate} learning={learning} onBack={back} onPractice={props.onPractice} />;
  return <LearningLibrary subject={subject} navigate={navigate} learning={learning} onBack={back} />;
}
