import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { ColorTokens as C, Radii, Spacing } from "../../../constants/theme";
import { TeachingDiagram } from "../theory/learning/TeachingDiagram";
import type { DrugGraphic } from "./guidedDrug";
import SyringeExercise from "./SyringeExercise";

export function DrugVisual({ graphic, spoken }: { graphic: DrugGraphic; spoken?: readonly string[] }) {
  switch (graphic.kind) {
    case "calculation":
      return <TeachingDiagram spoken={spoken?.map(field=>"item:"+["field:goal","field:units","field:math","field:check"].indexOf(field))} diagram={{
        kind: "sequence", title: "Regn med",
        items: [
          { label: "Hvad skal du finde?", detail: graphic.goal },
          { label: "Få enhederne til at passe", detail: graphic.units },
          { label: "Regn ud", detail: graphic.math },
          { label: "Giver svaret mening?", detail: graphic.check },
        ],
      }} />;
    case "tray":
      return <View style={[s.label, s.tray]} testID="drug-label-tray">
        <Text style={s.stamp}>ØVELSESETIKETTER · FIKTIVE</Text>
        {graphic.labels.map(item => <View key={item.code} style={s.vial} accessible
          accessibilityLabel={["Etiket " + item.code, item.name, item.strength].join(". ")}>
          <Text style={s.code}>{item.code}</Text>
          <Text style={s.vialName}>{item.name}</Text>
          <Text style={s.vialStrength}>{item.strength}</Text>
        </View>)}
      </View>;
    case "label":
      return <View style={s.label} testID="drug-mock-label">
        <Text style={s.stamp}>ØVELSESETIKET · FIKTIV</Text>
        <Text style={s.name}>{graphic.name}</Text>
        <Text style={s.strength}>{graphic.strength}</Text>
        <Text style={s.detail}>{graphic.detail}</Text>
      </View>;
    case "syringe":
      return <View style={s.figure}>
        <SyringeExercise spec={graphic.spec} value={graphic.volume} readOnly disabled />
        <Text style={s.caption}>Stempelkanten ved spidsen viser {graphic.volume.toLocaleString("da-DK")} mL</Text>
      </View>;
    case "mixture": {
      const total = graphic.stock + graphic.added;
      return <View style={s.figure} testID="drug-dilution">
        <Text style={s.heading}>Før blanding</Text>
        <View style={s.bar}>
          <View style={[s.segment, s.stock, { flex: graphic.stock }]}><Text style={s.amount}>{graphic.stock} mL</Text></View>
          <View style={[s.segment, { flex: graphic.added }]}><Text style={s.amount}>+ {graphic.added} mL</Text></View>
        </View>
        <Text style={s.caption}>Stamopløsning + væske uden øvelsesstof</Text>
        <Text style={[s.heading, s.after]}>Efter blanding</Text>
        <View style={s.bar}><View style={[s.segment, s.combined]}><Text style={s.amount}>{total} mL i alt</Text></View></View>
      </View>;
    }
    case "readings":
      return <View style={s.figure} testID="drug-readings">
        <Text style={s.heading}>{graphic.title}</Text>
        {graphic.rows.map(([name, value]) => <View key={name} style={s.row}>
          <Text style={s.key}>{name}</Text>
          <Text style={s.value}>{value}</Text>
        </View>)}
      </View>;
  }
}

const s = StyleSheet.create({
  figure: { width: "100%", maxWidth: 480, alignSelf: "center", gap: Spacing.xs },
  heading: { color: C.accent.focus, fontSize: 15, lineHeight: 21, fontWeight: "600" },
  row: {
    flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", flexWrap: "wrap",
    borderTopWidth: 1, borderColor: C.border.divider, paddingVertical: Spacing.xs, columnGap: Spacing.sm,
  },
  key: { color: C.text.secondary, fontSize: 15, lineHeight: 21 },
  value: { color: C.text.primary, fontSize: 17, lineHeight: 23, fontWeight: "700", fontVariant: ["tabular-nums"] },
  label: {
    width: "100%", maxWidth: 370, alignSelf: "center", backgroundColor: "#E8F4F4",
    borderRadius: Radii.sm, padding: Spacing.md, gap: 3,
  },
  tray: { padding: Spacing.sm, gap: Spacing.xs },
  vial: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", columnGap: Spacing.xs, paddingVertical: 2 },
  code: { color: "#FFFFFF", backgroundColor: "#00585B", fontSize: 15, fontWeight: "700",
    textAlign: "center", minWidth: 26, lineHeight: 26, borderRadius: 4 },
  vialName: { flexGrow: 1, color: "#163D48", fontSize: 16 },
  vialStrength: { color: "#092E39", fontWeight: "700", fontSize: 16, fontVariant: ["tabular-nums"] },
  stamp: {
    fontSize: 12, lineHeight: 17, fontWeight: "800", letterSpacing: 1, color: "#125364",
    borderBottomWidth: 1, borderColor: "#83AEB5", paddingBottom: Spacing.xs, marginBottom: 3,
  },
  name: { color: "#163D48", fontSize: 16, lineHeight: 22, fontWeight: "600" },
  strength: { color: "#092E39", fontSize: 24, lineHeight: 30, fontWeight: "700" },
  detail: { color: "#204C56", fontSize: 14, lineHeight: 19 },
  caption: { color: "#C2D5DA", fontSize: 14, lineHeight: 20 },
  bar: { flexDirection: "row", gap: 3 },
  segment: {
    paddingVertical: Spacing.sm, alignItems: "center", justifyContent: "center",
    borderColor: C.border.strong, borderWidth: 1, borderRadius: Radii.sm, backgroundColor: C.surface.tool,
  },
  amount: { color: C.text.primary, fontSize: 15, lineHeight: 21, fontWeight: "600" },
  stock: { backgroundColor: "#136259" },
  after: { marginTop: Spacing.sm },
  combined: { flex: 1, backgroundColor: "#174E57" },
});
