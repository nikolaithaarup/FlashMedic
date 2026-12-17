import React, { useEffect, useRef, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ColorTokens as C } from "../../../../constants/theme";
import { SecondaryButton } from "../../../ui/primitives";
import { initialScenarioState, reduceScenario, scenarioNode, type ScenarioAction } from "./scenario";
import type { LearningScenario } from "./types";

// Match the patient-case monitor. Colours identify channels, never correctness.
const channelColor = { pulse: "#89ed72", saturation: "#f3dc65", respiration: "#dc98f2" };

export function ScenarioExplorer({ scenario, onComplete }: { scenario: LearningScenario; onComplete: (complete: boolean) => void }) {
  const [state, setState] = useState(initialScenarioState);
  const [editing, setEditing] = useState(false);
  const observation = useRef<Text>(null);
  const feedback = useRef<Text>(null);
  const choiceRefs = useRef<Record<string, View | null>>({});
  const mounted = useRef(false);
  const node = scenarioNode(scenario, state);
  const done = node.kind === "summary";
  const monitor = node.kind === "decision" && !!node.choices[0].trend;
  const selected = node.kind === "decision" ? node.choices.find(choice => choice.id === state.selectedId) : undefined;
  const showFeedback = !!selected && !editing;
  const dispatch = (action: ScenarioAction) => { setEditing(false); setState(current => reduceScenario(scenario, current, action)); };
  useEffect(() => onComplete(done), [done, onComplete]);
  useEffect(() => {
    if (Platform.OS === "web" && mounted.current) (observation.current as unknown as HTMLElement | null)?.focus?.();
    mounted.current = true;
  }, [node.id]);
  useEffect(() => {
    if (Platform.OS === "web" && editing && selected) (choiceRefs.current[selected.id] as unknown as HTMLElement | null)?.focus?.();
  }, [editing, selected]);
  useEffect(() => {
    if (Platform.OS === "web" && showFeedback) (feedback.current as unknown as HTMLElement | null)?.focus?.({ preventScroll: true });
  }, [showFeedback, selected?.id]);
  return <View style={s.wrap} testID="learning-scenario">
    <View style={s.top}>
      <Text style={s.eyebrow}>FIKTIV PATIENTCASE</Text>
      <Text style={s.stage} testID="scenario-stage">{done ? "Gennemgået" : `Valg ${node.stage} af ${scenario.decisions}`}</Text>
    </View>
    <Text ref={observation} {...(Platform.OS === "web" ? { tabIndex: -1 } : {})} style={s.observation} testID="scenario-observation">{node.observation}</Text>
    {node.readings && <View style={s.readings} testID="scenario-readings" accessibilityLabel="Casens observerede værdier">
      {node.readings.map(reading => <View key={reading.label} style={s.reading}>
        <Text style={s.readingLabel}>{reading.label}</Text><Text style={s.value}>{reading.value}</Text>
        {reading.unit && <Text style={s.unit}>{reading.unit}</Text>}
      </View>)}
    </View>}
    {node.kind === "decision" ? <>
      {!showFeedback ? <>
        <Text style={s.prompt}>{node.prompt}</Text>
        <View style={[s.choices, monitor && s.monitor]} testID={monitor ? "scenario-monitor" : undefined}>
          {monitor && <Text style={s.timeLabel}>MONITOR  ·  Før → nu</Text>}
          {node.choices.map((choice, index) => <Pressable key={choice.id} ref={element => { choiceRefs.current[choice.id] = element; }} accessibilityRole="button"
            accessibilityLabel={choice.trend ? choice.label + ", fra før til nu, " + choice.trend.values.join(", ") + " " + choice.trend.unit : choice.label}
            accessibilityState={{ selected: choice.id === state.selectedId }} onPress={() => dispatch({ kind: "select", choiceId: choice.id })}
            testID={"scenario-choice-" + choice.id} style={({ pressed }) => [s.choice, (index > 0 || monitor) && s.choiceDivider, pressed && s.pressed]}>
            {choice.trend ? <View style={s.channel}>
              <Text style={[s.signalName, { color: channelColor[choice.trend.field] }]}>{choice.label} · {choice.trend.unit}</Text>
              <View style={s.values}>
                <Text style={s.history}>{choice.trend.values[0]} → {choice.trend.values[1]} →</Text>
                <Text style={[s.current, { color: channelColor[choice.trend.field] }]}>{choice.trend.values[2]}</Text>
              </View>
            </View> : <>
              <Text style={s.letter}>{String.fromCharCode(65 + index)}</Text><Text style={s.choiceText}>{choice.label}</Text>
            </>}
            {choice.id === state.selectedId && <Feather name="check" size={17} color={C.accent.focus} />}
          </Pressable>)}
        </View>
        <Text style={s.note}>{monitor ? "Vælg en række på monitoren." : "Vælg en mulighed for at se begrundelsen."}</Text>
      </> : <View style={s.feedback} testID="scenario-feedback">
        <View style={s.selection}><Feather name="info" size={17} color={C.accent.focus} /><Text style={s.selectedText}>Dit valg: {selected!.label}{selected!.trend && " · " + selected!.trend.values.join(" → ") + " " + selected!.trend.unit}</Text></View>
        <Text ref={feedback} {...(Platform.OS === "web" ? { tabIndex: -1 } : {})} accessibilityLiveRegion="polite" style={s.explanation}>{selected!.feedback}</Text>
        <View style={s.answerActions}>
          <Pressable accessibilityRole="button" accessibilityLabel="Ændr dit valg" onPress={() => setEditing(true)} style={s.textButton}><Text style={s.link}>Ændr valg</Text></Pressable>
          <SecondaryButton label="Fortsæt casen" testID="scenario-continue" onPress={() => dispatch({ kind: "continue" })} style={s.continue} />
        </View>
      </View>}
    </> : <View style={s.summary} testID="scenario-summary">
      {node.points.map(point => <View key={point} style={s.point}><Feather name="check" size={17} color={C.accent.focus} /><Text style={s.explanation}>{point}</Text></View>)}
      <Text style={s.note}>Casen er gennemgået. Du kan gå til næste læringstrin.</Text>
    </View>}
    <View style={s.tools}>
      <Pressable accessibilityRole="button" accessibilityLabel="Fortryd seneste valg i casen" disabled={!state.trail.length}
        onPress={() => dispatch({ kind: "undo" })} style={[s.textButton, !state.trail.length && s.disabled]}>
        <Feather name="corner-up-left" size={16} color={C.accent.focus} /><Text style={s.link}>Forrige valg</Text>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Start casen forfra" disabled={!state.trail.length && !selected}
        onPress={() => dispatch({ kind: "reset" })} style={[s.textButton, !state.trail.length && !selected && s.disabled]}>
        <Feather name="rotate-ccw" size={16} color={C.accent.focus} /><Text style={s.link}>Start forfra</Text>
      </Pressable>
    </View>
  </View>;
}
const s = StyleSheet.create({
  wrap: { gap: 10, width: "100%", maxWidth: 560, alignSelf: "center" },
  top: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  eyebrow: { color: C.accent.focus, fontSize: 11, lineHeight: 17, fontWeight: "600", letterSpacing: .5 },
  stage: { color: "#ACC1CC", fontSize: 12, lineHeight: 18 },
  observation: { color: "#DBE8EC", fontSize: 15, lineHeight: 22 },
  readings: { flexDirection: "row", backgroundColor: "#0C252D", borderWidth: 1, borderColor: "#31515D", borderRadius: 10, paddingVertical: 8, paddingHorizontal: 2 },
  reading: { flex: 1, minWidth: 0, alignItems: "center", paddingHorizontal: 3 },
  readingLabel: { color: "#ADCAD5", fontSize: 12, lineHeight: 18, textAlign: "center" },
  value: { color: "#D1F1EC", fontSize: 23, lineHeight: 30, fontWeight: "600", fontVariant: ["tabular-nums"], textAlign: "center" },
  unit: { color: "#9AB4C1", fontSize: 11, lineHeight: 16, textAlign: "center" },
  prompt: { color: "#E2EDF0", fontSize: 15, lineHeight: 22, fontWeight: "600" },
  choices: { borderWidth: 1, borderColor: "#38535F", borderRadius: 9, overflow: "hidden" },
  choice: { flexDirection: "row", alignItems: "center", gap: 9, paddingHorizontal: 11, paddingVertical: 9, minHeight: 48 },
  pressed: { backgroundColor: "#24474E" },
  monitor: { backgroundColor: "#071820", overflow: "visible" },
  timeLabel: { color: "#AFC5CE", fontSize: 12, lineHeight: 18, paddingHorizontal: 11, paddingVertical: 6 },
  channel: { flex: 1, flexDirection: "row", alignItems: "center", flexWrap: "wrap", justifyContent: "space-between", gap: 6 },
  signalName: { fontSize: 14, lineHeight: 22, fontWeight: "600", flexShrink: 1 },
  values: { flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" },
  history: { color: "#B0CDD7", fontSize: 16, lineHeight: 24, fontVariant: ["tabular-nums"] },
  current: { fontSize: 24, lineHeight: 30, fontWeight: "600", fontVariant: ["tabular-nums"] },
  choiceDivider: { borderTopWidth: 1, borderTopColor: "#38535F" },
  letter: { color: C.accent.focus, fontSize: 12, fontWeight: "600", width: 15 },
  choiceText: { flex: 1, minWidth: 0, color: "#D6E4EA", fontSize: 14, lineHeight: 21 },
  note: { color: "#A4BBC8", fontSize: 12, lineHeight: 18 },
  feedback: { gap: 9 }, selection: { flexDirection: "row", alignItems: "center", gap: 7 },
  selectedText: { flex: 1, minWidth: 0, color: C.accent.focus, fontSize: 13, lineHeight: 19 },
  explanation: { flexShrink: 1, color: "#C2D3DC", fontSize: 14, lineHeight: 21 },
  answerActions: { flexDirection: "row", alignItems: "center", gap: 10 }, continue: { flex: 1 },
  summary: { gap: 12 }, point: { flexDirection: "row", gap: 8, alignItems: "flex-start" },
  tools: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  textButton: { minHeight: 44, flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 2, flexShrink: 1 },
  link: { color: C.accent.focus, fontSize: 13, lineHeight: 19 }, disabled: { opacity: .4 },
});
