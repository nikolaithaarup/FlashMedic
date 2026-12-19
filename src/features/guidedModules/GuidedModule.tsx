import React, { useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { ColorTokens as C } from "../../../constants/theme";
import { auth, db } from "../../firebase/firebase";
import { Screen, SecondaryButton } from "../../ui/primitives";
import { useProgressRecord } from "../theory/learning/useLearningProgress";
import { moduleProgressKey } from "./course";
import { moduleConnector } from "./moduleSync";
import { ModuleHome } from "./ModuleHome";
import { ModulePlayer } from "./ModulePlayer";
import { courses } from "./navigation";
import { buildRound, simulationLesson } from "./rounds";
import type { GuidedLesson } from "./types";

type Props = {
  owner: string;
  signedIn: boolean;
  mode: "learn" | "round" | "final";
  lesson?: GuidedLesson;
  onBack: () => void;
  onLearn: (lesson: GuidedLesson) => void;
  onPractice: (lesson: GuidedLesson) => void;
  onRound: (lesson: GuidedLesson) => void;
  onSimulation: () => void;
  onReference: () => void;
  onResult: (correct: boolean) => void;
} & (
  | { moduleId: "vgas"; onValues: () => void; onPatterns: () => void }
  | { moduleId: "drug"; onTrain: () => void }
);

type SessionProps = Props & {
  learning: ReturnType<typeof useProgressRecord>;
  notice: React.ReactNode;
};

function Session({ moduleId, lesson, learning, notice, mode, onLearn, onBack, onPractice,
  onRound, onSimulation, onResult }: SessionProps) {
  const lessons = courses[moduleId];
  const topic = lesson ?? simulationLesson(moduleId, lessons);
  const saved = learning.progress.topics[topic.id];
  // Pin the case throughout the round, including while a second device syncs.
  const [round, setRound] = useState(() => mode === "learn" ? undefined : buildRound(moduleId, lesson, saved));
  return <ModulePlayer key={round?.id ?? topic.id} lesson={topic} round={round}
    moduleTitle={moduleId === "drug" ? "Lægemiddelregning" : "VGAS & CRP"}
    nextLesson={lesson ? lessons[lessons.indexOf(lesson) + 1] : undefined}
    learning={learning} notice={notice} onLearn={onLearn} onBack={onBack} onSimulation={onSimulation}
    onRound={() => onRound(topic)} onPractice={() => onPractice(topic)} onResult={onResult}
    onRetry={missed => setRound(buildRound(moduleId, lesson, saved, missed ?? []))} />;
}

export function GuidedModule(props: Props) {
  const { moduleId, owner, signedIn } = props;
  const connector = useMemo(() => signedIn ? moduleConnector(auth, db, moduleId) : undefined, [moduleId, signedIn]);
  const learning = useProgressRecord(moduleProgressKey(moduleId, owner), connector, owner);
  const pending = learning.status === "loading";
  const notice = learning.status === "error" || learning.saveError ? <View style={s.notice}>
    <Text accessibilityLiveRegion="polite" style={s.text}>Fremgangen kunne ikke gemmes. Tidligere data er bevaret.</Text>
    <SecondaryButton label="Indlæs fremgang igen" onPress={learning.reload} />
  </View> : null;
  if (!props.lesson && props.mode !== "final") return <ModuleHome {...props} lessons={courses[moduleId]}
    progress={learning.progress} pending={pending} notice={notice} syncStatus={learning.syncStatus} />;
  if (pending) return <Screen backgroundVariant="quiet"><Text style={s.text}>Henter lektion…</Text></Screen>;
  return <Session {...props} key={props.mode + ":" + props.lesson?.id} learning={learning} notice={notice} />;
}

const s = StyleSheet.create({
  text: { color: C.text.secondary, fontSize: 15, lineHeight: 21 },
  notice: { gap: 8 },
});
