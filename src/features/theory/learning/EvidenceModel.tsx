import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { ColorTokens as C } from "../../../../constants/theme";
import CaseScale from "../../patientCases/CaseScale";
import { diagnosticExample, riskExample } from "./evidenceModels";

const fmt = (n: number) => n.toLocaleString("da-DK", { maximumFractionDigits: 1 });
export function EvidenceModel({ kind, task }: { kind: "diagnosticTest" | "absoluteRisk"; task: string }) {
  const [value, setValue] = useState(10);
  const diagnostic = kind === "diagnosticTest";
  const test = diagnosticExample(value);
  const risk = riskExample(Math.min(value, 40));
  return <View style={s.wrap} testID="learning-model">
    <Text style={s.task}>{task}</Text>
    {diagnostic ? <>
      <Text style={s.caption}>1.000 personer · sensitivitet og specificitet: 90 %</Text>
      <View style={s.table} testID="learning-diagnostic-table" accessible accessibilityLabel={`Positiv test: ${test.truePositive} syge og ${test.falsePositive} ikke syge. Negativ test: ${test.falseNegative} syge og ${test.trueNegative} ikke syge.`}>
        <View style={s.row}><Text style={s.rowLabel} /><Text style={s.head}>Syg</Text><Text style={s.head}>Ikke syg</Text></View>
        <View style={s.row}><Text style={s.rowLabel}>Positiv test</Text><Text style={s.cell}>{test.truePositive}</Text><Text style={s.cell}>{test.falsePositive}</Text></View>
        <View style={s.row}><Text style={s.rowLabel}>Negativ test</Text><Text style={s.cell}>{test.falseNegative}</Text><Text style={s.cell}>{test.trueNegative}</Text></View>
      </View>
      <View accessibilityLiveRegion="polite"><Text style={s.label}>Blandt de positive er syge</Text>
        <Text style={s.value} testID="learning-model-output">{fmt(test.positivePredictivePercent)} %</Text></View>
    </> : <>
      <Text style={s.caption}>Tænkt uønsket hændelse inden for ét år · samme gruppestørrelse</Text>
      <View style={s.bars}>
        {[["Uden indsats", value], ["Med indsats", risk.treatedPercent]].map(([label, percent]) => <View key={String(label)} style={s.barRow}>
          <Text style={s.barLabel}>{label}</Text><View style={s.track}><View testID={label === "Med indsats" ? "learning-risk-treated-bar" : "learning-risk-baseline-bar"} style={[s.bar, { width: `${Number(percent) / 40 * 100}%` }]} /></View><Text style={s.percent}>{fmt(Number(percent))} %</Text>
        </View>)}
      </View>
      <View accessibilityLiveRegion="polite"><Text style={s.label}>Absolut risikoreduktion</Text><Text style={s.value} testID="learning-model-output">{fmt(risk.absoluteReduction)} <Text style={s.unit}>procentpoint</Text></Text></View>
      <Text style={s.caption}>Relativ reduktion: 50 % · NNT: {risk.numberNeeded} over ét år</Text>
    </>}
    <View style={s.control}><Text style={s.label}>{diagnostic ? "Andel syge før testen" : "Risiko uden indsats"}</Text>
      <CaseScale accessibilityLabel={diagnostic ? "Andel syge før testen" : "Risiko uden indsats"} value={value} min={1} max={diagnostic ? 50 : 40} step={1} unit="%" disabled={false} onChange={setValue} compact />
    </View>
    <View style={s.bottom}><Text style={s.caption}>{diagnostic ? "Konstrueret test. Tallene er ikke en klinisk score." : "Fast relativ effekt er en antagelse. Ingen faktisk behandling vises."}</Text>
      <Pressable accessibilityRole="button" onPress={() => setValue(10)} style={s.reset}><Text style={s.link}>Nulstil</Text></Pressable></View>
  </View>;
}
const s = StyleSheet.create({
  wrap: { gap: 8, maxWidth: 620, width: "100%", alignSelf: "center" }, task: { color: "#D1DFE5", fontSize: 15, lineHeight: 21 },
  caption: { color: "#A4BBC8", fontSize: 12, lineHeight: 18, flexShrink: 1 }, label: { color: C.accent.focus, fontSize: 13, lineHeight: 20, fontWeight: "600" },
  value: { color: "#EDF6F4", fontSize: 28, lineHeight: 34, fontWeight: "600", fontVariant: ["tabular-nums"] }, unit: { fontSize: 14 },
  table: { gap: 0 }, row: { flexDirection: "row", gap: 4, paddingVertical: 5, borderBottomWidth: 1, borderColor: C.border.divider }, rowLabel: { width: 102, color: "#C2D3DB", fontSize: 13, lineHeight: 19 }, head: { flex: 1, color: C.accent.focus, textAlign: "center", fontSize: 13, lineHeight: 19 }, cell: { flex: 1, color: "#E2EDF0", textAlign: "center", fontSize: 16, lineHeight: 21, fontVariant: ["tabular-nums"] },
  bars: { gap: 10, paddingVertical: 8 }, barRow: { flexDirection: "row", alignItems: "center", gap: 8 }, barLabel: { width: 90, color: "#C2D3DB", fontSize: 13 }, track: { flex: 1, height: 10, borderRadius: 5, backgroundColor: "#203A44", overflow: "hidden" }, bar: { height: 10, backgroundColor: C.accent.focus, borderRadius: 5 }, percent: { width: 46, color: "#EDF6F4", fontSize: 13, textAlign: "right" },
  control: { gap: 2 }, bottom: { flexDirection: "row", alignItems: "center", gap: 12 }, reset: { minHeight: 44, minWidth: 54, justifyContent: "center" }, link: { color: C.accent.focus, fontSize: 13 },
});
