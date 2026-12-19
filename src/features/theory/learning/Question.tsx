import React, { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, findNodeHandle, Platform, Pressable, StyleSheet, Text, TextInput, View, useWindowDimensions } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ColorTokens as C, Radii } from "../../../../constants/theme";
import { assignPair, parseNumber, type Answer } from "../../patientCases/caseEngine";
import CaseScale from "../../patientCases/CaseScale";
import { SecondaryButton } from "../../../ui/primitives";
import { Illustration } from "./Illustration";
import { SceneFigure } from "./visuals/SceneFigure";
import type { Scene } from "./visuals/types";
import type { LearningQuestion } from "./types";
import { expectedAnswer } from "./assessment";

type Props = { question: LearningQuestion; answer: Answer; submitted: boolean; correct?: boolean; onChange: (answer: Answer) => void; compact?: boolean; promptAudio?: React.ReactNode; scene?: Scene; inline?: boolean; smallFigure?: boolean };
export function LearningQuestionView({ question: q, answer, submitted, correct, onChange, compact = false, promptAudio, scene, inline, smallFigure }: Props) {
  const { height, width } = useWindowDimensions();
  const promptRef = useRef<Text>(null);
  const numberRef = useRef<TextInput>(null);
  useEffect(() => {
    if (Platform.OS === "web") (promptRef.current as unknown as HTMLElement | null)?.focus?.({ preventScroll: true });
    else { const node = findNodeHandle(promptRef.current); if (node) AccessibilityInfo.setAccessibilityFocus(node); }
  }, [q.id]);
  const [written, setWritten] = useState(typeof answer === "string" ? answer : "");
  const [oralRevealed, setOralRevealed] = useState(submitted);
  const [checked, setChecked] = useState<string[]>([]);
  const [leftFocus, setLeftFocus] = useState<string | null>(null);
  const [previousPair, setPreviousPair] = useState<{ pairs: Record<string, string>; focus: string } | null>(null);
  const [pairNotice, setPairNotice] = useState("");
  const options = ("options" in q ? q.options : []);
  const selectedIds = Array.isArray(answer) ? answer : [];
  const pairs = answer !== null && typeof answer === "object" && !Array.isArray(answer) ? answer : {};
  const button = (id: string, text: string, selected: boolean, press: () => void, checkBox = false, extra?: { note?: string; testID?: string }) => <Pressable key={id}
    accessibilityRole={checkBox ? "checkbox" : "button"} accessibilityLabel={text}
    accessibilityHint={extra?.note}
    accessibilityState={checkBox ? { checked: selected, disabled: submitted } : { selected, disabled: submitted }}
    {...(Platform.OS === "web" ? checkBox ? { "aria-checked": selected } : { "aria-pressed": selected } : {})}
    {...(Platform.OS === "web" && extra?.note ? { "aria-describedby": "learning-choice-note-" + q.id + "-" + id } : {})}
    testID={extra?.testID}
    disabled={submitted} onPress={press} style={({ pressed }) => [s.option, compact && extra?.note && s.compactNotedOption, selected && s.selected, pressed && { opacity: .8 }]}>
    <View style={s.optionCopy}><Text style={s.optionText}>{text}</Text>{extra?.note && <Text nativeID={"learning-choice-note-" + q.id + "-" + id} style={s.optionNote}>{extra.note}</Text>}</View><Feather name={checkBox ? selected ? "check-square" : "square" : selected ? "check-circle" : "circle"} size={18} color={selected ? C.accent.focus : "#6E8797"} />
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
      const assignedCount = left.filter(item => pairs[item.id]).length;
      const pairWord = q.kind === "match" ? "par" : "fund";
      const choosePair = (rightId: string) => {
        if (!selectedLeft || pairs[selectedLeft.id] === rightId) return;
        const displaced = q.kind === "match" ? left.find(item => item.id !== selectedLeft.id && pairs[item.id] === rightId) : undefined;
        const next = q.kind === "match" ? assignPair(pairs, selectedLeft.id, rightId) : { ...pairs, [selectedLeft.id]: rightId };
        setPreviousPair({ pairs: { ...pairs }, focus: selectedLeft.id });
        setPairNotice(displaced ? "Valget blev flyttet fra " + displaced.text + "." : "");
        onChange(next);
        setLeftFocus(left.find(item => !next[item.id])?.id ?? null);
      };
      exercise = <>
        {!submitted && <Text style={s.hint}>{q.kind === "match" ? "Vælg et begreb og derefter det svar, der passer." : "Vælg et fund og derefter en kategori."}</Text>}
        <View style={[s.pairLayout, !compact && !submitted && s.pairColumns]}>
          <View style={[s.pairBoard, !compact && !submitted && { flex: 1 }]}>{left.map((item, index) => {
            const active = !submitted && selectedLeft?.id === item.id;
            const value = right.find(option => option.id === pairs[item.id])?.text;
            const correctValue = right.find(option => option.id === q.correct[item.id])?.text;
            // Historical results store the outcome, not the original draft.
            // If that draft is absent, show the key without inventing a choice.
            const hasDraft = assignedCount > 0;
            const pairCorrect = pairs[item.id] === q.correct[item.id];
            return <Pressable key={item.id} accessibilityRole="button" disabled={submitted}
              testID={"learning-pair-row-" + item.id} accessibilityLabel={submitted ? item.text + ". " + (hasDraft ? "Dit svar: " + (value ?? "Intet valg") + ". " : "") + "Korrekt: " + correctValue : "Vælg " + item.text}
              accessibilityHint={submitted ? undefined : value ? "Valgt svar: " + value + ". Tryk for at ændre." : "Vælg et svar til dette begreb."}
              accessibilityState={{ selected: active, disabled: submitted }}
              {...(Platform.OS === "web" ? { "aria-pressed": active, "aria-describedby": submitted ? undefined : "learning-pair-value-" + q.id + "-" + item.id } : {})}
              onPress={() => { setLeftFocus(item.id); setPairNotice(""); }} style={[s.pairRow, active && s.selected]}>
              <Text style={[s.pairIndex, active && { color: C.accent.focus }]}>{index + 1}</Text>
              <View style={s.optionCopy}>
                <Text style={s.pairText}>{item.text}</Text>
                <Text nativeID={"learning-pair-value-" + q.id + "-" + item.id} testID={"learning-pair-answer-" + item.id} style={[s.pairAnswer, !value && !submitted && s.unassigned]}>{submitted && !hasDraft ? "Korrekt: " + correctValue : value ?? (q.kind === "match" ? "Vælg svar" : "Vælg kategori")}</Text>
                {submitted && hasDraft && !pairCorrect && <Text style={s.pairCorrection}>Korrekt: {correctValue}</Text>}
              </View>
              <Feather name={submitted ? !hasDraft || pairCorrect ? "check-circle" : "rotate-ccw" : active ? "arrow-right" : value ? "edit-2" : "circle"} size={16} color={submitted ? !hasDraft || pairCorrect ? "#66D6A3" : "#E7B567" : active ? C.accent.focus : "#79939F"} />
            </Pressable>;
          })}</View>
          {!submitted && selectedLeft && <View style={[s.pairChoices, !compact && { flex: 1.15 }]}>
            <View style={s.pairChoiceHeading}>
              <View style={s.optionCopy} accessibilityLiveRegion="polite" {...(Platform.OS === "web" ? { "aria-atomic": true } : {})}><Text style={s.hint}>{q.kind === "match" ? "Vælg svar til" : "Vælg kategori til"}</Text><Text testID="learning-pair-active" style={s.pairPrompt}>{selectedLeft.text}</Text></View>
              {pairs[selectedLeft.id] && <Pressable accessibilityRole="button" accessibilityLabel={"Fjern valget for " + selectedLeft.text} testID="learning-pair-clear"
                onPress={() => {
                  const next = { ...pairs }; delete next[selectedLeft.id];
                  setPreviousPair({ pairs: { ...pairs }, focus: selectedLeft.id }); setPairNotice(""); onChange(next);
                }} style={s.pairAction}><Feather name="x" size={17} color={C.text.secondary} /></Pressable>}
            </View>
            <View style={s.options}>{right.map(option => {
              const assignedTo = q.kind === "match" ? left.find(item => item.id !== selectedLeft.id && pairs[item.id] === option.id) : undefined;
              return button(option.id, option.text, pairs[selectedLeft.id] === option.id, () => choosePair(option.id), false,
                { testID: "learning-pair-choice-" + option.id, note: assignedTo ? "Valgt til " + assignedTo.text + " · flyt hertil" : undefined });
            })}</View>
          </View>}
        </View>
        {!submitted && <View style={s.pairStatus}>
          <Text testID="learning-pair-status" accessibilityLiveRegion="polite" style={[s.hint, s.statusCopy]}>{pairNotice || (assignedCount === left.length ? "Alle " + pairWord + (q.kind === "match" ? " er valgt." : " er placeret.") + " Tjek dine svar." : assignedCount + " af " + left.length + " " + pairWord + (q.kind === "match" ? " valgt." : " placeret."))}</Text>
          {previousPair && <Pressable accessibilityRole="button" accessibilityLabel="Fortryd seneste valg" testID="learning-pair-undo" onPress={() => {
            onChange(previousPair.pairs); setLeftFocus(previousPair.focus); setPreviousPair(null); setPairNotice("Seneste valg er fortrudt.");
          }} style={s.undo}><Feather name="corner-up-left" size={15} color={C.accent.focus} /><Text style={s.linkText}>Fortryd</Text></Pressable>}
        </View>}
      </>;
      break;
    }
    case "number":
      exercise = <View style={s.numberRow}><Pressable testID="learning-number-sign" accessibilityRole="button" accessibilityLabel="Skift mellem plus og minus"
        accessibilityHint="Skifter tallets fortegn." accessibilityState={{ selected: written.trim().startsWith("-"), disabled: submitted }}
        {...(Platform.OS === "web" ? { "aria-pressed": written.trim().startsWith("-") } : {})}
        disabled={submitted} onPress={() => {
          const value = written.trim();
          const next = value.startsWith("-") ? value.slice(1) : "-" + value.replace(/^\+/, "");
          setWritten(next); onChange(parseNumber(next)); numberRef.current?.focus();
        }} style={s.numberSign}><Text style={s.signText}>+/−</Text></Pressable><TextInput ref={numberRef} testID="learning-number" accessibilityLabel={"Dit svar i " + q.unit} value={written} editable={!submitted}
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
      exercise = <Illustration id={q.illustration} focus={q.regions} maxHeight={compact ? 180 : 260} assessment selected={typeof answer === "string" ? answer : undefined} onSelect={onChange} onClear={() => onChange(null)} revealed={submitted} correct={q.correct} />;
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
  // Keep the board and its answer controls together. On short screens or in
  // a matching exercise, a thumbnail beside the prompt opens the same detail.
  const dense = q.kind === "match" || q.kind === "classify" || q.kind === "order" || q.kind === "multi";
  const columns = !!scene && !compact && !inline && !dense;
  const thumbnail = !!scene && !scene.readings && !columns && (height < 780 || width < 370 || dense ||
    smallFigure || (!inline && q.prompt.length > 95) || submitted);
  const picture = scene && <SceneFigure key={q.id} scene={scene} maxHeight={columns ? 225 : thumbnail ? 52 : inline ? 155 : 146}
    question revealed={submitted} preview={thumbnail} />;
  return <View style={[s.wrap, columns && s.questionColumns]} testID={"learning-question-" + q.kind}>
    {columns && <View style={s.questionSide}>{picture}</View>}
    <View style={[s.questionBody, columns && s.questionSide]}>
    <View style={[s.promptRow, thumbnail && s.promptWithArt]}>
      <View style={s.promptCopy}><Text ref={promptRef} {...(Platform.OS === "web" ? { tabIndex: -1 } : {})} accessibilityRole="header" testID="learning-question-prompt" style={[s.prompt, compact && { fontSize: 18, lineHeight: 25 }]}>{q.prompt}</Text></View>
      {thumbnail && picture}
      {promptAudio}
    </View>
    {!thumbnail && !columns && picture}
    {exercise}
    {submitted && <View testID="learning-feedback" accessibilityLiveRegion="polite" style={s.feedback}>
      <View style={s.feedbackTitle}><Feather name={correct ? "check-circle" : "rotate-ccw"} size={19} color={correct ? "#66D6A3" : "#E7B567"} /><Text style={[s.verdict, { color: correct ? "#66D6A3" : "#E7B567" }]}>{q.kind === "oral" ? correct ? "Din vurdering: punkterne er dækket" : "Din vurdering: øv forklaringen igen" : correct ? "Korrekt" : "Se sammenhængen igen"}</Text></View>
      {!correct && q.kind !== "oral" && q.kind !== "anatomy" && q.kind !== "match" && q.kind !== "classify" && <Text style={s.body}>{expectedAnswer(q)}</Text>}
      <Text style={s.body}>{q.explanation}</Text>
    </View>}
    </View>
  </View>;
}
const s = StyleSheet.create({
  promptRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  promptCopy: { flex: 1, minWidth: 0 },
  promptWithArt: { minHeight: 46 },
  questionBody: { width: "100%", gap: 10, minWidth: 0 },
  questionSide: { flex: 1, minWidth: 0 },
  questionColumns: { maxWidth: 1100, flexDirection: "row", alignItems: "center", gap: 36 },
  wrap: { gap: 12, width: "100%", maxWidth: 720, alignSelf: "center" }, prompt: { fontSize: 23, lineHeight: 31, fontWeight: "600", color: "#EEF4F5", letterSpacing: -.3 },
  body: { color: "#BFCDD5", fontSize: 16, lineHeight: 23 }, hint: { color: "#A7BBC8", fontSize: 12, lineHeight: 18 },
  options: { gap: 3 }, option: { minHeight: 48, paddingVertical: 9, paddingHorizontal: 12, flexDirection: "row", alignItems: "center", gap: 12, borderRadius: Radii.sm, borderWidth: 1, borderColor: "transparent", backgroundColor: "rgba(255,255,255,.025)" },
  compactNotedOption: { paddingVertical: 7 },
  optionCopy: { flex: 1, minWidth: 0 }, optionText: { color: "#D8E3E9", fontSize: 15, lineHeight: 21 }, optionNote: { color: "#A7BBC8", fontSize: 11, lineHeight: 16, marginTop: 1 }, selected: { backgroundColor: C.accent.selected, borderColor: "rgba(94,234,212,.45)" },
  chain: { flexDirection: "row", flexWrap: "wrap", gap: 6, alignItems: "center", minHeight: 48 }, chainItem: { flexDirection: "row", alignItems: "center", gap: 6, minHeight: 44, padding: 8, backgroundColor: C.accent.selected, borderRadius: 8, maxWidth: "100%" },
  chainIndex: { color: C.accent.focus, fontSize: 13, fontWeight: "700" }, chainText: { color: "#D8E3E9", fontSize: 14, lineHeight: 20, flexShrink: 1 },
  pairLayout: { gap: 10 }, pairColumns: { flexDirection: "row", alignItems: "flex-start", gap: 18 }, pairBoard: { gap: 3, minWidth: 0 }, pairChoices: { gap: 5, minWidth: 0 },
  pairRow: { minHeight: 48, paddingVertical: 6, paddingHorizontal: 10, flexDirection: "row", alignItems: "center", gap: 9, borderRadius: 8, borderWidth: 1, borderColor: C.border.divider },
  pairIndex: { color: "#8098A5", fontSize: 12, fontWeight: "600", minWidth: 10 }, pairText: { color: "#D2E0E7", fontSize: 13, lineHeight: 18, fontWeight: "600" }, pairAnswer: { color: "#B6CAD4", fontSize: 12, lineHeight: 18 }, unassigned: { color: "#8DA4B2" }, pairCorrection: { color: "#8EDBBC", fontSize: 12, lineHeight: 18 },
  pairChoiceHeading: { minHeight: 42, flexDirection: "row", alignItems: "center", gap: 8 }, pairPrompt: { color: C.accent.focus, fontSize: 15, lineHeight: 21, fontWeight: "600" }, pairAction: { width: 44, height: 44, alignItems: "center", justifyContent: "center", borderRadius: 8, backgroundColor: "rgba(255,255,255,.035)" },
  pairStatus: { minHeight: 44, flexDirection: "row", alignItems: "center", gap: 10 }, statusCopy: { flex: 1, minWidth: 0 }, undo: { minHeight: 44, paddingHorizontal: 9, flexDirection: "row", alignItems: "center", gap: 5 },
  input: { minHeight: 50, color: C.text.primary, padding: 12, fontSize: 18, borderWidth: 1, borderColor: C.border.default, borderRadius: Radii.sm, backgroundColor: C.surface.tool },
  numberRow: { flexDirection: "row", alignItems: "center", gap: 12 }, number: { minWidth: 120, maxWidth: 220, flex: 1 },
  numberSign: { minWidth: 48, minHeight: 50, alignItems: "center", justifyContent: "center", paddingHorizontal: 10, borderWidth: 1, borderColor: C.border.default, borderRadius: Radii.sm, backgroundColor: C.surface.tool }, signText: { color: C.accent.focus, fontSize: 18, fontWeight: "600" },
  link: { minHeight: 44, justifyContent: "center" }, linkText: { color: C.accent.focus, fontSize: 14 },
  feedback: { borderTopWidth: 1, borderColor: C.border.divider, paddingTop: 12, gap: 8 }, feedbackTitle: { flexDirection: "row", alignItems: "center", gap: 8 }, verdict: { flex: 1, fontSize: 15, lineHeight: 21, fontWeight: "600" },
});
