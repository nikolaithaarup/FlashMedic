import React, { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, findNodeHandle, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ColorTokens as C, Radii } from "../../../../constants/theme";
import { assignPair, parseNumber, type Answer } from "../../patientCases/caseEngine";
import CaseScale from "../../patientCases/CaseScale";
import { SecondaryButton } from "../../../ui/primitives";
import { Illustration } from "./Illustration";
import type { LearningQuestion } from "./types";
import { expectedAnswer } from "./assessment";

type Props = { question: LearningQuestion; answer: Answer; submitted: boolean; correct?: boolean; onChange: (answer: Answer) => void; compact?: boolean };
export function LearningQuestionView({ question: q, answer, submitted, correct, onChange, compact = false }: Props) {
  const promptRef = useRef<Text>(null);
  useEffect(() => {
    if (Platform.OS === "web") (promptRef.current as unknown as HTMLElement | null)?.focus?.({ preventScroll: true });
    else { const node = findNodeHandle(promptRef.current); if (node) AccessibilityInfo.setAccessibilityFocus(node); }
  }, [q.id]);
  const [written, setWritten] = useState(typeof answer === "string" ? answer : "");
  const [oralRevealed, setOralRevealed] = useState(submitted);
  const [checked, setChecked] = useState<string[]>([]);
  const [leftFocus, setLeftFocus] = useState<string | null>(null);
  const options = ("options" in q ? q.options : []);
  const selectedIds = Array.isArray(answer) ? answer : [];
  const pairs = answer !== null && typeof answer === "object" && !Array.isArray(answer) ? answer : {};
  const button = (id: string, text: string, selected: boolean, press: () => void, checkBox = false) => <Pressable key={id}
    accessibilityRole={checkBox ? "checkbox" : "button"} accessibilityLabel={text}
    accessibilityState={checkBox ? { checked: selected, disabled: submitted } : { selected, disabled: submitted }}
    disabled={submitted} onPress={press} style={({ pressed }) => [s.option, selected && s.selected, pressed && { opacity: .8 }]}>
    <Text style={s.optionText}>{text}</Text><Feather name={checkBox ? selected ? "check-square" : "square" : selected ? "check-circle" : "circle"} size={18} color={selected ? C.accent.focus : "#6E8797"} />
  </Pressable>;
  let exercise: React.ReactNode;
  switch (q.kind) {
    case "choice":
      exercise = <View style={s.options}>{options.map(option => button(option.id, option.text, answer === option.id, () => onChange(option.id)))}</View>;
      break;
    case "multi":
      exercise = <><Text style={s.hint}>Vælg alle relevante svar.</Text><View style={s.options}>{options.map(option => button(option.id, option.text, selectedIds.includes(option.id), () => onChange(selectedIds.includes(option.id) ? selectedIds.filter(id => id !== option.id) : [...selectedIds, option.id]), true))}</View></>;
      break;
    case "order":
      exercise = <>
        <Text style={s.hint}>Vælg leddene i rækkefølge. Tryk på et valgt led for at fjerne det.</Text>
        <View style={s.chain}>{selectedIds.map((id, index) => <Pressable key={id} accessibilityRole="button" disabled={submitted}
          accessibilityLabel={"Fjern trin " + (index + 1) + ": " + options.find(option => option.id === id)?.text}
          onPress={() => onChange(selectedIds.filter(item => item !== id))} style={s.chainItem}>
          <Text style={s.chainIndex}>{index + 1}</Text><Text style={s.chainText}>{options.find(option => option.id === id)?.text}</Text>
        </Pressable>)}{!submitted && selectedIds.length < options.length && <Text style={s.hint}>{selectedIds.length + 1}. …</Text>}</View>
        {!submitted && <View style={s.options}>{options.filter(option => !selectedIds.includes(option.id)).map(option => button(option.id, option.text, false, () => onChange([...selectedIds, option.id])))}</View>}
      </>;
      break;
    case "match":
    case "classify": {
      const left = q.kind === "match" ? q.left : q.items;
      const right = q.kind === "match" ? q.right : q.categories;
      const selectedLeft = left.find(item => item.id === leftFocus) ?? left.find(item => !pairs[item.id]);
      exercise = <>
        <Text style={s.hint}>{q.kind === "match" ? "Knyt hvert begreb til én forklaring." : "Vælg en kategori for hvert fund."}</Text>
        <View style={s.pairTabs}>{left.map(item => <Pressable key={item.id} accessibilityRole="button" disabled={submitted}
          accessibilityLabel={"Vælg " + item.text} accessibilityState={{ selected: selectedLeft?.id === item.id }}
          onPress={() => setLeftFocus(item.id)} style={[s.pairTab, selectedLeft?.id === item.id && s.selected]}>
          <Text style={s.pairText}>{item.text}{pairs[item.id] ? " ✓" : ""}</Text>
        </Pressable>)}</View>
        {!submitted && selectedLeft && <View style={s.options}>
          <Text style={s.pairPrompt}>{selectedLeft.text}</Text>
          {right.map(option => button(option.id, option.text, pairs[selectedLeft.id] === option.id, () => {
            const next = q.kind === "match" ? assignPair(pairs, selectedLeft.id, option.id) : { ...pairs, [selectedLeft.id]: option.id };
            onChange(next); setLeftFocus(left.find(item => !next[item.id])?.id ?? null);
          }))}
        </View>}
        {(submitted || !selectedLeft) && <View style={s.pairs}>{left.map(item => <Text style={s.body} key={item.id}>{item.text} → {right.find(option => option.id === pairs[item.id])?.text ?? "—"}</Text>)}</View>}
      </>;
      break;
    }
    case "number":
      exercise = <View style={s.numberRow}><TextInput testID="learning-number" accessibilityLabel={"Dit svar i " + q.unit} value={written} editable={!submitted}
        onChangeText={value => { setWritten(value); onChange(parseNumber(value)); }} keyboardType="decimal-pad" inputMode="decimal" style={[s.input, s.number]} placeholder="0" placeholderTextColor="#8FA5B4" />
        <Text style={s.body}>{q.unit}</Text></View>;
      break;
    case "short":
      exercise = <><TextInput testID="learning-short" accessibilityLabel="Dit svar" value={typeof answer === "string" ? answer : ""} editable={!submitted}
        autoCapitalize="none" autoCorrect={false} onChangeText={onChange} style={s.input} placeholder="Skriv begrebet" placeholderTextColor="#8FA5B4" />
        <Text style={s.hint}>Korte fagudtryk vurderes mod angivne synonymer. Længere forklaringer vurderer du selv.</Text></>;
      break;
    case "scale":
      exercise = <CaseScale accessibilityLabel="Indstil dit svar" value={typeof answer === "number" ? answer : null} min={q.min} max={q.max} step={q.step} unit={q.unit} disabled={submitted} onChange={onChange} />;
      break;
    case "anatomy":
      exercise = <Illustration id={q.illustration} focus={q.regions} maxHeight={compact ? 180 : 260} assessment selected={typeof answer === "string" ? answer : undefined} onSelect={onChange} revealed={submitted} correct={q.correct} />;
      break;
    case "oral":
      exercise = <>
        <Text style={s.hint}>Forklar højt eller for dig selv. Der optages ingen lyd.</Text>
        {!oralRevealed && <SecondaryButton label="Vis vurderingspunkter" onPress={() => setOralRevealed(true)} />}
        {oralRevealed && <>
          <Text style={s.hint}>Markér de punkter, din forklaring dækkede.</Text>
          <View style={s.options}>{q.points.map((point, index) => button(String(index), point, checked.includes(point), () => {
            const next = checked.includes(point) ? checked.filter(item => item !== point) : [...checked, point];
            setChecked(next); onChange(next.length === q.points.length ? "covered" : "practice");
          }, true))}</View>
          {!submitted && <Pressable accessibilityRole="button" onPress={() => { setChecked([]); onChange("practice"); }} style={s.link}><Text style={s.linkText}>Det skal jeg øve igen</Text></Pressable>}
          <Text style={s.hint}>Egen vurdering · vurderes separat fra automatisk rettede svar.</Text>
        </>}
      </>;
      break;
  }
  return <View style={s.wrap} testID={"learning-question-" + q.kind}>
    <Text ref={promptRef} {...(Platform.OS === "web" ? { tabIndex: -1 } : {})} accessibilityRole="header" testID="learning-question-prompt" style={[s.prompt, compact && { fontSize: 18, lineHeight: 25 }]}>{q.prompt}</Text>
    {exercise}
    {submitted && <View testID="learning-feedback" accessibilityLiveRegion="polite" style={s.feedback}>
      <View style={s.feedbackTitle}><Feather name={correct ? "check-circle" : "rotate-ccw"} size={19} color={correct ? "#66D6A3" : "#E7B567"} /><Text style={[s.verdict, { color: correct ? "#66D6A3" : "#E7B567" }]}>{q.kind === "oral" ? correct ? "Din vurdering: punkterne er dækket" : "Din vurdering: øv forklaringen igen" : correct ? "Korrekt" : "Se sammenhængen igen"}</Text></View>
      {!correct && q.kind !== "oral" && q.kind !== "anatomy" && <Text style={s.body}>{expectedAnswer(q)}</Text>}
      <Text style={s.body}>{q.explanation}</Text>
    </View>}
  </View>;
}
const s = StyleSheet.create({
  wrap: { gap: 12, width: "100%", maxWidth: 720, alignSelf: "center" }, prompt: { fontSize: 23, lineHeight: 31, fontWeight: "600", color: "#EEF4F5", letterSpacing: -.3 },
  body: { color: "#BFCDD5", fontSize: 16, lineHeight: 23 }, hint: { color: "#A7BBC8", fontSize: 12, lineHeight: 18 },
  options: { gap: 3 }, option: { minHeight: 48, paddingVertical: 9, paddingHorizontal: 12, flexDirection: "row", alignItems: "center", gap: 12, borderRadius: Radii.sm, borderWidth: 1, borderColor: "transparent", backgroundColor: "rgba(255,255,255,.025)" },
  optionText: { flex: 1, minWidth: 0, color: "#D8E3E9", fontSize: 15, lineHeight: 21 }, selected: { backgroundColor: C.accent.selected, borderColor: "rgba(94,234,212,.45)" },
  chain: { flexDirection: "row", flexWrap: "wrap", gap: 6, alignItems: "center", minHeight: 48 }, chainItem: { flexDirection: "row", alignItems: "center", gap: 6, minHeight: 44, padding: 8, backgroundColor: C.accent.selected, borderRadius: 8, maxWidth: "100%" },
  chainIndex: { color: C.accent.focus, fontSize: 13, fontWeight: "700" }, chainText: { color: "#D8E3E9", fontSize: 14, lineHeight: 20, flexShrink: 1 },
  pairTabs: { flexDirection: "row", flexWrap: "wrap", gap: 5 }, pairTab: { minHeight: 44, padding: 9, borderRadius: 8, borderWidth: 1, borderColor: C.border.divider, justifyContent: "center" },
  pairText: { color: "#C8D9E1", fontSize: 13, lineHeight: 19 }, pairPrompt: { color: C.accent.focus, fontSize: 16, lineHeight: 23, fontWeight: "600", marginBottom: 4 }, pairs: { gap: 7 },
  input: { minHeight: 50, color: C.text.primary, padding: 12, fontSize: 18, borderWidth: 1, borderColor: C.border.default, borderRadius: Radii.sm, backgroundColor: C.surface.tool },
  numberRow: { flexDirection: "row", alignItems: "center", gap: 12 }, number: { minWidth: 120, maxWidth: 220, flex: 1 },
  link: { minHeight: 44, justifyContent: "center" }, linkText: { color: C.accent.focus, fontSize: 14 },
  feedback: { borderTopWidth: 1, borderColor: C.border.divider, paddingTop: 12, gap: 8 }, feedbackTitle: { flexDirection: "row", alignItems: "center", gap: 8 }, verdict: { flex: 1, fontSize: 15, lineHeight: 21, fontWeight: "600" },
});
