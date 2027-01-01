import React, { useCallback, useEffect, useState } from "react";
import { BackHandler, Platform } from "react-native";
import { HASH_ROUTE_EVENT } from "../../navigation/browserHistory";
import LegacyTheoryScreen from "./LegacyTheoryScreen";
import { allFilters, categories, matchesTopic, type LibraryPosition } from "./learning/classification";
import { lessonPlaybackUrl } from "./narration/batchPreview";
import { privateRuntimeLesson } from "./narration/privateRuntime";
import { LearningLibrary } from "./learning/LearningLibrary";
import { LearningPlayer } from "./learning/LearningPlayer";
import { learningPath, parseLearningRoute, learningSubjects, subjectById, topicById, type LearningRoute } from "./learning/catalogue";
import type { useLearningProgress } from "./learning/useLearningProgress";
import type { Lesson } from "./types";
import { NarratedHeartPilot } from "./narration/NarratedHeartPilot";
import { NARRATION_PREVIEW_ENABLED, publicLearningHash } from "./availability";

import type { Flashcard } from "../../types/Flashcard";
import type { RelatedActivity } from "./learning/relatedPractice";

const safeRoute = (route: LearningRoute): LearningRoute => route.view === "narrated" && !NARRATION_PREVIEW_ENABLED ? { view: "subject", subject: "heart" } : route;


type Props = { practiceCards: readonly Flashcard[]; onRelatedPractice: (activity: RelatedActivity, origin: LearningRoute) => void; learning: ReturnType<typeof useLearningProgress>; owner: string; initialLessonId?: string; initialRoute?: LearningRoute; onBack: () => void; onPractice: (lesson: Lesson, returnTo?: LearningRoute) => void };
export default function TheoryScreen(props: Props) {
  const [route, setRoute] = useState<LearningRoute>(() => Platform.OS === "web" && typeof window !== "undefined"
    ? parseLearningRoute(publicLearningHash(window.location.hash)) : safeRoute(props.initialRoute ?? { view: props.initialLessonId ? "legacy" : "home" }));
  const { learning } = props;
  const [position, setPosition] = useState<LibraryPosition>({ area: "all", subjectOffset: 0, topics: {} });
  // Deep links, reloads and browser history should return to the page
  // containing the current lesson, including topics beyond the first page.
  useEffect(() => {
    const subject = subjectById(route.subject), topic = topicById(route.topic);
    if (!subject || !topic || !subject.topics.some(item => item.id === topic.id)) return;
    setPosition(previous => {
      if (previous.returnTo?.topic === topic.id) return previous;
      const area = previous.area === "all" || previous.area === subject.area ? previous.area : "all";
      const subjects = area === "all" ? learningSubjects : learningSubjects.filter(item => item.area === area);
      const old = previous.topics[subject.id] ?? allFilters;
      const matches = (item: typeof topic) => matchesTopic(item, old, Platform.OS === "web" && !!(lessonPlaybackUrl(item.id) || privateRuntimeLesson(item.id)));
      const keep = matches(topic);
      const topics = keep ? subject.topics.filter(matches) : subject.topics;
      return { ...previous, area, subjectOffset: subjects.indexOf(subject), topics: { ...previous.topics,
        [subject.id]: { ...(keep ? old : allFilters), offset: topics.indexOf(topic) } } };
    });
  }, [route.subject, route.topic]);
  const navigate = useCallback((requested: LearningRoute, replace = false) => {
    const next = safeRoute(requested);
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
    const update = () => {
      if (window.location.hash.split("?")[0] !== "#/theory") return;
      const hash = publicLearningHash(window.location.hash);
      if (hash !== window.location.hash) window.history.replaceState(window.history.state, "", window.location.pathname + hash);
      setRoute(parseLearningRoute(hash));
    };
    window.addEventListener("popstate", update);
    window.addEventListener(HASH_ROUTE_EVENT, update);
    return () => { window.removeEventListener("popstate", update); window.removeEventListener(HASH_ROUTE_EVENT, update); };
  }, []);
  const back = useCallback(() => {
    if (route.view === "topic" && position.returnTo?.topic === route.topic) {
      const origin = position.returnTo?.subject;
      navigate(origin ? { view: "subject", subject: origin } : { view: "home" });
    } else if (route.view === "topic" || route.view === "narrated") navigate({ view: "subject", subject: route.subject });
    else if (route.view !== "home") navigate({ view: "home" });
    else props.onBack();
  }, [route, navigate, props, position.returnTo]);
  useEffect(() => {
    if (Platform.OS !== "android" || route.view === "legacy") return;
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => { back(); return true; });
    return () => subscription.remove();
  }, [back, route.view]);
  const subject = subjectById(route.subject), topic = topicById(route.topic);
  if (NARRATION_PREVIEW_ENABLED && route.view === "narrated") return <NarratedHeartPilot key="heart-impulse" onBack={back} />;
  if (route.view === "legacy") return <LegacyTheoryScreen {...props} />;
  const backTitle = topic && position.returnTo?.topic === topic.id
    ? subjectById(position.returnTo.subject)?.title ?? categories.find(c => c.id === position.category)?.label ?? "Faglig teori"
    : undefined;
  if (route.view === "topic" && subject && topic) return <LearningPlayer practiceCards={props.practiceCards} onRelatedPractice={props.onRelatedPractice} backTitle={backTitle} key={topic.id} subject={subject} topic={topic} route={route} navigate={navigate} learning={learning} onBack={back} onPractice={props.onPractice} />;
  return <LearningLibrary practiceCards={props.practiceCards} onRelatedPractice={props.onRelatedPractice} subject={subject} navigate={navigate} learning={learning} onBack={back} position={position} onPosition={setPosition} />;
}
