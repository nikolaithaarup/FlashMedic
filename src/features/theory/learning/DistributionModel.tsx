import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { ColorTokens as C, Typography } from "../../../../constants/theme";
import CaseScale from "../../patientCases/CaseScale";
import {
  DISTRIBUTION_AXIS_MAX, DISTRIBUTION_INITIAL, DISTRIBUTION_MAX, DISTRIBUTION_MIN,
  distributionExample,
} from "./descriptiveStatistics";

const fmt = (value: number) => value.toLocaleString("da-DK", { maximumFractionDigits: 1 });
const GRAPH_HEIGHT = 112;

export function DistributionModel({ task }: { task: string }) {
  const [lastObservation, setLastObservation] = useState(DISTRIBUTION_INITIAL);
  const { fontScale } = useWindowDimensions();
  const textScale = Math.max(1, fontScale);
  const graphHeight = GRAPH_HEIGHT * textScale;
  const { values, summary } = distributionExample(lastObservation);
  return <View style={s.wrap} testID="learning-model">
    <Text style={s.task}>{task}</Text>
    <View accessible accessibilityRole="image"
      accessibilityLabel={`Syv fiktive øvelsestider i minutter: ${values.join(", ")}. Øvelse 7 er markeret og kan ændres nedenfor. Søjlerne bruger altid skalaen 0 til 40 minutter.`}
      testID="distribution-chart" style={[s.chart, { paddingTop: 16 * textScale, paddingBottom: 21 * textScale }]}>
      <View style={[s.axis, { height: graphHeight, width: 25 * textScale }]}>
        <Text style={s.axisText}>40</Text><Text style={s.axisText}>20</Text><Text style={s.axisText}>0</Text>
      </View>
      <View style={[s.plot, { height: graphHeight }]}>
        <View pointerEvents="none" style={[s.gridLine, { bottom: graphHeight }]} />
        <View pointerEvents="none" style={[s.gridLine, { bottom: graphHeight / 2 }]} />
        <View pointerEvents="none" style={[s.gridLine, { bottom: 0 }]} />
        {values.map((value, index) => <View key={index} style={s.column}>
          <Text style={[s.barValue, index === 6 && s.selectedText]}>{value}</Text>
          <View testID={`distribution-bar-${index + 1}`}
            style={[s.bar, index === 6 && s.selectedBar, { height: value / DISTRIBUTION_AXIS_MAX * graphHeight }]} />
          <Text style={[s.observation, index === 6 && s.selectedText]}>{index + 1}</Text>
        </View>)}
      </View>
    </View>
    <Text style={s.caption}>Øvelse 1–7 · minutter · fast skala 0–40</Text>
    <View accessibilityLiveRegion="polite" style={s.metrics} testID="learning-model-output">
      <View style={s.metric}><Text style={s.label}>Gennemsnit</Text><Text style={s.value} testID="distribution-mean">{fmt(summary.mean)} min</Text></View>
      <View style={s.metric}><Text style={s.label}>Median</Text><Text style={s.value} testID="distribution-median">{fmt(summary.median)} min</Text></View>
    </View>
    <View style={s.control}>
      <Text style={s.label}>Ændr øvelse 7 · søjlen med ramme</Text>
      <CaseScale accessibilityLabel="Tid for øvelse 7" value={lastObservation}
        min={DISTRIBUTION_MIN} max={DISTRIBUTION_MAX} step={1} unit="min" disabled={false}
        onChange={setLastObservation} compact />
    </View>
    <View style={s.bottom}>
      <Text style={[s.caption, s.limit]}>Fiktive tider. De øvrige seks målinger er uændrede.</Text>
      <Pressable accessibilityRole="button" accessibilityLabel="Nulstil øvelsestider" onPress={() => setLastObservation(DISTRIBUTION_INITIAL)} style={s.reset}>
        <Text style={s.link}>Nulstil</Text>
      </Pressable>
    </View>
  </View>;
}

const s = StyleSheet.create({
  wrap: { gap: 6, maxWidth: 620, width: "100%", alignSelf: "center" },
  task: { color: C.text.primary, fontFamily: Typography.families.sans, fontSize: 15, lineHeight: 21 },
  chart: { flexDirection: "row", gap: 5 },
  axis: { justifyContent: "space-between" },
  axisText: { color: C.text.secondary, fontSize: 12, lineHeight: 14, fontVariant: ["tabular-nums"] },
  plot: { flex: 1, minWidth: 0, flexDirection: "row", alignItems: "flex-end", justifyContent: "space-around", gap: 4 },
  gridLine: { position: "absolute", left: 0, right: 0, borderTopWidth: 1, borderColor: C.border.divider },
  column: { flex: 1, minWidth: 0, alignItems: "center", justifyContent: "flex-end" },
  bar: { width: "75%", maxWidth: 34, backgroundColor: "#698591", borderTopLeftRadius: 3, borderTopRightRadius: 3 },
  selectedBar: { backgroundColor: C.accent.focus, borderColor: C.text.primary, borderWidth: 2 },
  barValue: { color: C.text.primary, fontSize: 12, lineHeight: 16, fontVariant: ["tabular-nums"] },
  observation: { position: "absolute", top: "100%", paddingTop: 3, color: C.text.secondary, fontSize: 12, lineHeight: 16 },
  selectedText: { color: C.text.primary, fontWeight: "700" },
  caption: { color: C.text.secondary, fontSize: 12, lineHeight: 18 },
  metrics: { flexDirection: "row", flexWrap: "wrap", gap: 16, paddingVertical: 5, borderBottomWidth: 1, borderColor: C.border.divider },
  metric: { flex: 1, minWidth: 106 },
  label: { color: C.accent.focus, fontSize: 13, lineHeight: 20, fontWeight: "600" },
  value: { color: C.text.primary, fontSize: 25, lineHeight: 31, fontWeight: "600", fontVariant: ["tabular-nums"] },
  control: { gap: 2 },
  bottom: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 6 },
  limit: { flex: 1 },
  reset: { minHeight: 44, minWidth: 58, justifyContent: "center", alignItems: "center" },
  link: { color: C.accent.focus, fontSize: 13, lineHeight: 20 },
});
