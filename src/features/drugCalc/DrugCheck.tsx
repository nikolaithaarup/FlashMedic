import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { ColorTokens as C, Spacing } from "../../../constants/theme";
import { Chip, NumberInput } from "../../ui/primitives";
import type { Answer } from "../patientCases/caseEngine";
import { drugTaskResult, precisionHint, type DrugTask } from "./drugCheckModel";
import { parseDrugNumber } from "./drugCalcVariants";
import SyringeExercise from "./SyringeExercise";

type Props = {
  task: DrugTask;
  answer: Answer;
  submitted: boolean;
  onChange: (answer: Answer) => void;
};

export function DrugCheck({ task, answer, submitted, onChange }: Props) {
  const result = submitted ? drugTaskResult(task, answer) : null;
  const fields = answer && typeof answer === "object" && !Array.isArray(answer) ? answer : {};
  const { value = "", unit = "" } = fields;
  const malformed = value.trim() !== "" && parseDrugNumber(value) === null && !/^\d*[.,]$/.test(value.trim());
  return <View style={s.wrap} testID={"drug-check-" + task.kind}>
    <Text accessibilityRole="header" style={s.prompt}>{task.prompt}</Text>
    {task.kind === "syringe" ? (
      <SyringeExercise spec={task.spec} value={typeof answer === "number" ? answer : 0} onChange={onChange} disabled={submitted} />
    ) : <>
      <NumberInput
        label="Dit svar"
        value={value}
        unit={unit}
        clearable
        readOnly={submitted}
        onChangeText={value => onChange({ value, unit })}
        helperText={submitted ? undefined : precisionHint(task.decimals)}
        error={malformed ? "Skriv et tal med komma eller punktum. Vælg enheden nedenfor." : undefined}
        inputProps={{ placeholder: "Indtast tal", inputMode: "decimal" }}
      />
      {!submitted && <View style={s.units}>
        <Text style={s.body}>Vælg enhed</Text>
        {task.units.map(option => <Chip key={option} selected={unit === option} label={option}
          onPress={() => onChange({ value, unit: option })} />)}
      </View>}
    </>}
    {result && <View accessibilityLiveRegion="polite" testID="learning-feedback" style={s.feedback}>
      <Text style={[s.verdict, { color: result.correct ? "#66D6A3" : "#E7B567" }]}>
        {result.correct ? "Korrekt" : "Gennemgå beregningen"}
      </Text>
      <Text style={s.body}>{result.feedback}</Text>
    </View>}
  </View>;
}

const s = StyleSheet.create({
  wrap: { alignSelf: "center", width: "100%", maxWidth: 560, gap: Spacing.sm },
  prompt: { color: C.text.primary, fontSize: 18, lineHeight: 25, fontWeight: "600" },
  units: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: Spacing.xs },
  feedback: { borderTopWidth: 1, borderColor: C.border.divider, paddingTop: Spacing.sm, gap: Spacing.xs },
  verdict: { fontSize: 15, lineHeight: 21, fontWeight: "600" },
  body: { color: "#BFCDD5", fontSize: 16, lineHeight: 23 },
});
