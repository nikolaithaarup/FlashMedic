import React, { useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { StatusBar } from "expo-status-bar";
import { Feather } from "@expo/vector-icons";
import { ColorTokens as C, Spacing } from "../../../constants/theme";
import { MenuGroup, Screen, SectionHeader, SetupDialog, ToolPageHeader } from "../../ui/primitives";
import { ProgressCircle } from "../theory/learning/ProgressCircle";
import type { LearningProgress } from "../theory/learning/types";
import { completedCount, courseSummary, resumeIndex } from "./course";
import { pendingRound, progressLabel, simulationTitle } from "./rounds";
import type { SyncStatus } from "../theory/learning/learningSync";
import type { GuidedLesson } from "./types";

type Props = {
  lessons: GuidedLesson[];
  progress: LearningProgress;
  onBack: () => void;
  onLearn: (lesson: GuidedLesson) => void;
  onReference: () => void;
  onRound: (lesson: GuidedLesson) => void;
  onSimulation: () => void;
  syncStatus: SyncStatus;
  pending: boolean;
  notice?: React.ReactNode;
} & (
  | { moduleId: "vgas"; onValues: () => void; onPatterns: () => void }
  | { moduleId: "drug"; onTrain: () => void }
);

function icon(name: React.ComponentProps<typeof Feather>["name"]) {
  return <Feather name={name} size={19} color={C.text.disabled} />;
}

export function ModuleHome(props: Props) {
  const { lessons, progress, onBack, onLearn, onReference, pending } = props;
  const [outline, setOutline] = useState(false);
  const { width } = useWindowDimensions();
  const desktop = Platform.OS === "web" && width >= 1100;
  const drug = props.moduleId === "drug";
  const { next, count, started, fraction, complete } = courseSummary(lessons, progress);
  const lessonIndex = lessons.indexOf(next);
  const stepIndex = resumeIndex(next, progress.topics[next.id]);
  const start = () => complete ? setOutline(true) : onLearn(next);
  const summary = <View style={s.summary} testID="module-progress">
    <ProgressCircle fraction={fraction} size={40} label="Teori" state={complete ? "complete" : started ? "learning" : "not-started"} />
    <View style={s.flex}>
      <Text style={s.detail}>{pending ? "Henter fremgang…" : count + " af " + lessons.length + " lektioner gennemført"}</Text>
      <Text style={s.title}>{complete ? "Alle lektioner gennemført" : (lessonIndex + 1) + ". " + next.title}</Text>
      {!complete && <Text style={s.detail}>{stepIndex > 0 ? "Fortsæt fra trin " + (stepIndex + 1) + " af " + next.steps.length : next.objective}</Text>}
    </View>
  </View>;
  const practice = lessons.find(l => pendingRound(progress.topics[l.id]));
  const review = lessons.filter(l => progressLabel(l, progress.topics[l.id]) === "Skal øves");
  const mastered = lessons.filter(l => progressLabel(l, progress.topics[l.id]) === "Mestret").length;
  const finalSaved = progress.topics[props.moduleId + "-final"];
  const latest = finalSaved?.attempts.filter(a => a.completedAt).at(-1);
  const syncCopy = {
    local: "Gemt på denne enhed", synced: "Synkroniseret", pending: "Afventer synkronisering",
    partial: "Delvist synkroniseret", unavailable: "Synkronisering er midlertidigt utilgængelig",
  }[props.syncStatus];
  const theory = <MenuGroup items={[{
    id: "start", title: complete ? "Gentag teori" : started ? "Fortsæt teori" : "Lær teorien",
    leadingIcon: icon(started ? "play-circle" : "book-open"), testID: "module-start", disabled: pending, onPress: start,
  }, {
    id: "outline", title: "Alle lektioner", leadingIcon: icon("list"), testID: "module-outline", onPress: () => setOutline(true),
  }, ...(practice ? [{
    id: "continue", title: "Fortsæt øvelser", description: practice.title, leadingIcon: icon("play-circle"),
    testID: "module-continue-round", onPress: () => props.onRound(practice),
  }] : review.length ? [{
    id: "review", title: "Øv igen", description: review[0].title, leadingIcon: icon("rotate-ccw"),
    testID: "module-review", onPress: () => props.onRound(review[0]),
  }] : [])]} />;
  const simulation = {
    id: "final", title: simulationTitle(props.moduleId), leadingIcon: icon("clipboard"),
    testID: "module-simulation", onPress: props.onSimulation,
    description: pendingRound(finalSaved) ? "Fortsæt simulationen" : latest
      ? "Ny simulation · Sidst " + latest.results.filter(r => r.correct).length + " af " + latest.results.length + " rigtige"
      : "Selvstændig simulation med en fiktiv case",
  };
  return <Screen backgroundVariant="quiet" width={desktop ? "wide" : "reading"} contentContainerStyle={s.content}
    testID={drug ? "drug-calc-home-screen" : "blood-gas-training-screen"}>
    <StatusBar style="light" />
    <ToolPageHeader compact title={drug ? "Lægemiddelregning" : "VGAS & CRP"} onBack={onBack} backLabel="Tilbage til forsiden" />
    {props.notice}
    <View style={[s.groups, desktop && s.columns]}>
      <View style={[s.group, desktop && s.column]}>
        <SectionHeader compact label="TEORI" style={s.heading} />
        {theory}
        {summary}
        {!!count && <Text style={s.detail}>{mastered} mestret · {review.length} skal øves · {syncCopy}</Text>}
      </View>
      <View style={[s.group, desktop && s.column]}>
        <SectionHeader compact label="TRÆNING" style={s.heading} />
        <MenuGroup testID={drug ? "drug-training-menu" : "vgas-training-menu"} items={[
          ...(drug ? [
            { id: "practice", title: "Træn beregninger", leadingIcon: icon("edit-3"), testID: "drug-open-training", onPress: props.onTrain },
          ] : [
            { id: "value", title: "Tolk en blodgas", description: "Værdier og kliniske fund", leadingIcon: icon("activity"),
              testID: "start-blood-gas-value-trainer", onPress: props.onValues },
            { id: "pattern", title: "Forudsig værdier", description: "Syre-base-forstyrrelser", leadingIcon: icon("trending-up"),
              testID: "start-blood-gas-pattern-trainer", onPress: props.onPatterns },
          ]),
          simulation,
        ]} />
        <SectionHeader compact label="SLÅ OP" style={s.reference} />
        <MenuGroup testID={drug ? "drug-reference-menu" : "vgas-theory-menu"} items={[{
          id: "reference", title: drug ? "Formler og eksempler" : "Opslagsværk", leadingIcon: icon("search"),
          description: drug ? undefined : "Værdier, mønstre og prøvens begrænsninger", onPress: onReference,
        }]} />
      </View>
    </View>
    <SetupDialog visible={outline} title="Alle lektioner" testID="module-outline-dialog" onClose={() => setOutline(false)}
      subtitle={drug ? "Lægemiddelregning" : "VGAS & CRP · Syre-base-metoden"}>
      <Text style={s.detail}>Gennemgået betyder, at du har set alle trin. Mestret kræver tre rigtige i én træningsrunde. {syncCopy}.</Text>
      {lessons.map((lesson, i) => {
        const saved = progress.topics[lesson.id];
        const done = completedCount(lesson, saved);
        const finished = done === lesson.steps.length;
        const state = finished ? progressLabel(lesson, saved) : done + " af " + lesson.steps.length + " trin";
        return <Pressable key={lesson.id} accessibilityRole="button" disabled={pending}
          testID={"module-lesson-" + lesson.id} onPress={() => { setOutline(false); onLearn(lesson); }}
          accessibilityLabel={lesson.title + ". " + state}
          style={({ pressed }) => [s.row, pressed && { backgroundColor: C.interaction.pressed }]}>
          <Text style={s.index}>{i + 1}</Text>
          <View style={s.flex}>
            <Text style={s.lesson}>{lesson.title}</Text>
            <Text style={s.detail}>{state}</Text>
          </View>
          <Feather name={state === "Mestret" ? "award" : state === "Skal øves" ? "rotate-ccw" : finished ? "check-circle" : "chevron-right"} size={19} color={C.accent.focus} />
        </Pressable>;
      })}
    </SetupDialog>
  </Screen>;
}

const s = StyleSheet.create({
  content: { paddingTop: Spacing.xs, paddingBottom: Spacing.xl, gap: Spacing.sm },
  groups: { gap: Spacing.sm },
  columns: { flexDirection: "row", alignItems: "flex-start", gap: Spacing.xl },
  group: { minWidth: 0, gap: Spacing.sm },
  column: { flex: 1 },
  heading: { marginTop: 0, marginBottom: 0 },
  reference: { marginTop: Spacing.sm, marginBottom: 0 },
  flex: { flex: 1, minWidth: 0, gap: 4 },
  summary: { flexDirection: "row", gap: Spacing.sm, alignItems: "center", paddingVertical: Spacing.xs },
  title: { color: C.text.primary, fontWeight: "600", fontSize: 16, lineHeight: 22 },
  detail: { color: C.text.secondary, fontSize: 14, lineHeight: 20 },
  row: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 7, borderBottomWidth: 1, borderColor: C.border.divider },
  index: { width: 24, textAlign: "center", fontSize: 14, color: C.accent.focus },
  lesson: { color: C.text.primary, fontSize: 16, lineHeight: 21, fontWeight: "600" },
});
