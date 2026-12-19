import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { ColorTokens as C } from "../../../constants/theme";
import { Screen, SecondaryButton } from "../../ui/primitives";
import { useProgressRecord } from "../theory/learning/useLearningProgress";
import { moduleProgressKey } from "./course";
import { ModuleHome } from "./ModuleHome";
import { ModulePlayer } from "./ModulePlayer";
import { courses } from "./navigation";
import type { GuidedLesson } from "./types";

type Props = {
  owner: string;
  lesson?: GuidedLesson;
  onBack: () => void;
  onLearn: (lesson: GuidedLesson) => void;
  onPractice: (lesson: GuidedLesson) => void;
  onReference: () => void;
} & (
  | { moduleId: "vgas"; onValues: () => void; onPatterns: () => void }
  | { moduleId: "drug"; onTrain: () => void }
);

export function GuidedModule(props: Props) {
  const { moduleId, owner, onLearn, onBack, onPractice } = props;
  const lessons = courses[moduleId];
  const learning = useProgressRecord(moduleProgressKey(moduleId, owner));
  const pending = learning.status === "loading";
  const notice = learning.status === "error" || learning.saveError ? <View style={s.notice}>
    <Text accessibilityLiveRegion="polite" style={s.text}>Fremgangen kunne ikke gemmes. Tidligere data er bevaret.</Text>
    <SecondaryButton label="Indlæs fremgang igen" onPress={learning.reload} />
  </View> : null;
  if (!props.lesson) return <ModuleHome {...props} lessons={lessons} progress={learning.progress} pending={pending} notice={notice} />;
  if (pending) return <Screen backgroundVariant="quiet"><Text style={s.text}>Henter lektion…</Text></Screen>;
  const lesson = props.lesson;
  return <ModulePlayer key={lesson.id} lesson={lesson} moduleTitle={moduleId === "drug" ? "Lægemiddelregning" : "VGAS & CRP"}
    nextLesson={lessons[lessons.indexOf(lesson) + 1]} learning={learning} notice={notice}
    onLearn={onLearn} onBack={onBack} onPractice={() => onPractice(lesson)} />;
}

const s = StyleSheet.create({
  text: { color: C.text.secondary, fontSize: 15, lineHeight: 21 },
  notice: { gap: 8 },
});
