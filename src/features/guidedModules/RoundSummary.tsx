import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ColorTokens as C } from "../../../constants/theme";
import { PrimaryButton, SecondaryButton } from "../../ui/primitives";
import type { QuestionResult } from "../theory/learning/types";
import type { GuidedLesson } from "./types";
import type { Round } from "./rounds";

type Props = {
  round: Round;
  results: readonly QuestionResult[];
  lesson: GuidedLesson;
  nextLesson?: GuidedLesson;
  onRetry: (missed?: string[]) => void;
  onLearn: (lesson: GuidedLesson) => void;
  onPractice: () => void;
  onSimulation: () => void;
};

export function RoundSummary({ round, results, lesson, nextLesson, onRetry, onLearn, onPractice, onSimulation }: Props) {
  const wrong = results.filter(r => !r.correct).map(r => r.questionId);
  const hits = results.length - wrong.length;
  const title = wrong.length ? "Skal øves" : round.simulation ? "Alle trin korrekte" : round.subset ? "Fejlene er rettet" : "Mestret";
  const Continue = wrong.length ? SecondaryButton : PrimaryButton;
  const free = lesson.practice.mode === "drug"
    ? (lesson.id === "drug-parkland" ? "Fortsæt med blandet infusionstræning" : "Fortsæt med flere opgaver")
    : "Fortsæt i " + lesson.practice.label;
  return <View style={s.wrap} testID="round-summary" accessibilityLiveRegion="polite">
    <Text style={s.label}>{round.simulation ? "SIMULATION" : round.subset ? "GENTAGELSE" : "TRÆNINGSRUNDE"}</Text>
    <Text style={s.title} accessibilityRole="header">{title} · {hits} af {results.length} rigtige</Text>
    <View style={s.list}>
      {round.steps.map((step, index) => {
        const correct = results[index]?.correct;
        return <View key={step.id} style={s.row}>
          <Feather size={17} color={correct ? "#66D6A3" : "#E7B567"} name={correct ? "check-circle" : "rotate-ccw"} />
          <Text style={s.line}>{step.title}</Text>
          <Text style={s.note}>{correct ? "Rigtigt" : "Øv igen"}</Text>
        </View>;
      })}
    </View>
    {round.simulation ? <>
      <Text style={s.note}>Resultatet gælder kun denne øvelsescase.</Text>
      <PrimaryButton testID="round-retry" label="Prøv en ny case" onPress={() => onRetry()} />
    </> : <>
      {round.subset && !wrong.length && <Text style={s.note}>Svar rigtigt på alle tre opgaver i samme runde for at få markeringen Mestret.</Text>}
      {wrong.length > 0 && <PrimaryButton testID="round-retry-missed" label={"Øv igen med nye opgaver (" + wrong.length + ")"}
        onPress={() => onRetry(wrong)} />}
      {nextLesson
        ? <Continue testID="round-next-lesson" label="Fortsæt til næste lektion" onPress={() => onLearn(nextLesson)} />
        : <Continue testID="round-final" label="Prøv den afsluttende simulation" onPress={onSimulation} />}
      <SecondaryButton testID="round-free" label={free} onPress={onPractice} />
      <SecondaryButton testID="round-retry" label="Prøv alle tre igen" onPress={() => onRetry()} />
    </>}
  </View>;
}

const s = StyleSheet.create({
  wrap: { width: "100%", maxWidth: 580, alignSelf: "center", gap: 12 },
  title: { color: C.text.primary, fontSize: 24, lineHeight: 30, fontWeight: "600" },
  label: { color: C.accent.focus, fontSize: 12, letterSpacing: 0.6, fontWeight: "600" },
  list: { borderBottomWidth: 1, borderColor: C.border.divider },
  row: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 9, borderTopWidth: 1, borderColor: C.border.divider },
  line: { flex: 1, color: C.text.primary, fontSize: 15, lineHeight: 21 },
  note: { color: C.text.secondary, fontSize: 14, lineHeight: 20 },
});
