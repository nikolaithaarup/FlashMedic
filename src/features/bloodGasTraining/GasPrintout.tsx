import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { ColorTokens as C, Interaction, Radii, Spacing, Typography } from "../../../constants/theme";
import type { GasChart } from "./guidedGas";

type Props = {
  chart: GasChart;
  selected?: string;
  onSelect?: (id: string) => void;
  correct?: string;
  spoken?: readonly string[];
};

/** Original training slip. Concealed observations are absent from the accessibility tree too. */
export function GasPrintout({ chart, selected, onSelect, correct, spoken }: Props) {
  const interactive = !!onSelect || !!correct;
  return (
    <View testID="gas-printout" style={s.slip}>
      <View style={s.header}>
        <Text style={s.heading}>SYNTETISK ANALYSEUDSKRIFT</Text>
        <Text style={s.sample}>{chart.sample}</Text>
      </View>
      <View style={s.columns}>
        <Text style={[s.legend, s.name]}>Analyse</Text>
        <Text style={[s.legend, s.value]}>Svar</Text>
        <Text style={[s.legend, s.range]}>Reference</Text>
      </View>
      {chart.rows.map((row, index) => {
        const hidden = correct !== row.id && index >= (chart.reveal ?? chart.rows.length);
        const focus = !interactive && !hidden && spoken !== undefined ? spoken.includes("row:"+row.id) : chart.focus?.includes(row.id);
        const chosen = selected === row.id;
        const right = correct === row.id;
        const wrong = chosen && !!correct && !right;
        const marker = right ? "✓" : wrong ? "×" : chosen ? "●" : focus ? "›" : interactive ? "○" : "";
        const status = right ? "Korrekt række" : wrong ? "Dit valg, forkert" : chosen ? "Dit valg" : focus ? "I fokus" : "";
        const result = [hidden ? "Svar vises senere" : row.value, row.unit || "uden enhed", "Reference " + row.range].join(", ");
        const description = [status, row.label, result].filter(Boolean).join(". ");
        const style = [
          s.row, interactive && s.target,
          (focus || chosen || right) && s.highlight, wrong && s.wrong,
        ];
        const cells = <>
          <Text style={[s.name, s.analyte]}><Text style={s.marker}>{marker}</Text>{marker && " "}{row.label}</Text>
          <View style={s.value}>
            <Text style={s.number}>{hidden ? "···" : row.value}</Text>
            {row.unit ? <Text style={s.unit}>{row.unit}</Text> : null}
          </View>
          <Text style={[s.range, s.interval]}>{row.range}</Text>
        </>;
        if (!onSelect) return (
          <View key={row.id} accessible accessibilityLabel={description} style={style} testID={"gas-row-" + row.id}>
            {cells}
          </View>
        );
        return (
          <Pressable key={row.id} testID={"gas-row-" + row.id} accessibilityRole="button"
            accessibilityLabel={description} accessibilityState={{ selected: chosen }}
            onPress={() => onSelect(row.id)} style={({ pressed }) => [style, pressed && s.pressed]}>
            {cells}
          </Pressable>
        );
      })}
      <Text style={s.note}>Voksen · Intervallerne gælder kun for øvelsen.</Text>
    </View>
  );
}

const s = StyleSheet.create({
  slip: {
    width: "100%", maxWidth: 480, alignSelf: "center", backgroundColor: "#F3F9F7",
    borderRadius: Radii.sm, padding: Spacing.sm, gap: 2,
  },
  header: { gap: 3, paddingBottom: 8, borderBottomWidth: 1, borderColor: "#96B9B8" },
  heading: { color: "#00585B", fontWeight: "800", letterSpacing: 1, fontSize: 12 },
  sample: { color: C.text.onSurface, fontSize: 16, fontWeight: "700" },
  columns: { flexDirection: "row", alignItems: "center", paddingVertical: 5, paddingHorizontal: 6 },
  legend: { color: "#36575F", fontSize: 12, fontWeight: "700", textTransform: "uppercase" },
  row: {
    flexDirection: "row", minHeight: 34, alignItems: "center", gap: 2,
    paddingHorizontal: 4, paddingVertical: 3, borderWidth: 2, borderRadius: 5, borderColor: "transparent",
  },
  target: { minHeight: Interaction.minimumTouchTarget, borderColor: "#94AEAE" },
  highlight: { backgroundColor: "#CFF5EB", borderColor: "#036059" },
  wrong: { backgroundColor: C.semantic.dangerSurface, borderColor: C.semantic.dangerStrong },
  pressed: { opacity: Interaction.pressedOpacity },
  name: { flex: 1.1 },
  analyte: { color: C.text.onSurface, fontSize: 15, fontWeight: "700" },
  marker: { fontWeight: "800", fontSize: 17 },
  value: { flex: 1.2, flexDirection: "row", alignItems: "baseline", gap: 3, flexWrap: "wrap" },
  number: { color: C.text.onSurface, fontSize: 15, fontFamily: Typography.families.mono, fontWeight: "700" },
  unit: { color: "#36575F", fontSize: 12 },
  range: { flex: 1, textAlign: "right" },
  interval: { fontSize: 13, fontVariant: ["tabular-nums"], color: "#274753" },
  note: { marginTop: 6, paddingTop: 7, borderTopWidth: 1, borderColor: "#96B9B8", fontSize: 12, lineHeight: 16, color: "#36575F" },
});
