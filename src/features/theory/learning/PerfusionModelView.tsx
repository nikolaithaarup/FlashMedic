import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { ColorTokens as C } from "../../../../constants/theme";
import CaseScale from "../../patientCases/CaseScale";
import { SetupDialog } from "../../../ui/primitives";
import { perfusionPlotMaximum, relativePressureDifference } from "./perfusionModel";

const fmt = (value: number) => value.toLocaleString("da-DK", { maximumFractionDigits: 2 });
export function PerfusionModel({ task }: { task: string }) {
  const [flow, setFlow] = useState(100);
  const [resistance, setResistance] = useState(100);
  const [details, setDetails] = useState(false);
  const pressure = relativePressureDifference(flow, resistance);
  const rows = [{ label: "Flow", value: flow }, { label: "Modstand", value: resistance }, { label: "Trykforskel", value: pressure }];
  return <View style={s.wrap} testID="learning-model-pressureFlow">
    <Text style={s.task}>{task}</Text>
    <Text accessibilityLiveRegion="polite" testID="learning-model-output" style={s.result}>Flow {fmt(flow)} % · trykforskel {fmt(pressure)} %</Text>
    <View style={s.graph} accessibilityLabel="Alle størrelser er procent af deres eget udgangspunkt. Fælles akse fra nul til 250 procent.">
      {rows.map(row => <View key={row.label} style={s.row}>
        <Text style={s.label}>{row.label}</Text>
        <View style={s.track} testID={"perfusion-track-" + row.label}>
          <View style={[s.bar, { width: `${row.value / perfusionPlotMaximum * 100}%` }]} testID={"perfusion-bar-" + row.label} />
          <View style={s.reference} />
        </View>
        <Text style={s.value}>{fmt(row.value)} %</Text>
      </View>)}
      <Text style={s.caption}>Stregen viser udgangspunktet 100 %. Skalaen er fast: 0–250 %.</Text>
    </View>
    <View style={s.controls}>
      <View style={s.control}><Text style={s.controlLabel}>Relativt flow</Text><CaseScale compact accessibilityLabel="Relativt flow" value={flow} min={25} max={125} step={25} unit="%" disabled={false} onChange={setFlow} /></View>
      <View style={s.control}><Text style={s.controlLabel}>Relativ karmodstand</Text><CaseScale compact accessibilityLabel="Relativ karmodstand" value={resistance} min={50} max={200} step={25} unit="%" disabled={false} onChange={setResistance} /></View>
    </View>
    <Pressable accessibilityRole="button" onPress={() => { setFlow(50); setResistance(200); }} style={s.preset}>
      <Text style={s.linkText}>Prøv halvt flow og dobbelt modstand</Text>
    </Pressable>
    <View style={s.actions}>
      <Pressable accessibilityRole="button" onPress={() => { setFlow(100); setResistance(100); }} style={s.link}><Text style={s.linkText}>Nulstil</Text></Pressable>
      <Pressable accessibilityRole="button" onPress={() => setDetails(true)} style={s.link}><Text style={s.linkText}>Modellens antagelser</Text></Pressable>
    </View>
    <Text style={s.caption}>Trykforskel = flow × modstand. Det er en relativ sammenhæng, ikke beregning af en patients blodtryk.</Text>
    <SetupDialog visible={details} onClose={() => setDetails(false)} title="Tryk og flow er forskellige størrelser" testID="learning-model-details">
      <Text style={s.body}>Modellen bruger sammenhængen ΔP = Q × R. Hver størrelse måles i procent af sit eget udgangspunkt. 50 % flow gange 200 % modstand giver 100 % trykforskel.</Text>
      <Text style={s.body}>Det er en stationær, samlet kredsløbsmodel. Den beregner ikke systolisk/diastolisk blodtryk, ændret venetryk, pulsationer, autoregulation eller fordeling mellem organer. Modstand og flow kan ændres uafhængigt her, selv om de påvirker hinanden i kroppen.</Text>
      <Text style={s.body}>Bevaret tryk garanterer ikke tilstrækkelig vævsperfusion. Modellen angiver hverken en patients tilstand eller et behandlingsmål.</Text>
    </SetupDialog>
  </View>;
}
const s = StyleSheet.create({
  wrap: { width: "100%", maxWidth: 680, alignSelf: "center", gap: 7 },
  task: { color: "#D1DFE5", fontSize: 15, lineHeight: 21 },
  result: { color: "#E2F2EE", fontSize: 17, lineHeight: 25, fontWeight: "600", fontVariant: ["tabular-nums"] },
  graph: { gap: 9, paddingVertical: 6 }, row: { flexDirection: "row", alignItems: "center", gap: 8 },
  label: { color: "#C2D3DC", fontSize: 12, lineHeight: 18, width: 66 }, value: { color: "#D9E7EB", fontSize: 12, lineHeight: 18, width: 52, textAlign: "right", fontVariant: ["tabular-nums"] },
  track: { flex: 1, minWidth: 0, height: 12, backgroundColor: "#203A44", borderRadius: 3 },
  bar: { height: 12, borderRadius: 3, backgroundColor: C.accent.focus },
  reference: { position: "absolute", top: -3, bottom: -3, left: "40%", width: 2, backgroundColor: "#EBF4F7" },
  controls: { flexDirection: "row", flexWrap: "wrap", columnGap: 18, rowGap: 5 }, control: { flex: 1, minWidth: 170, gap: 2 },
  controlLabel: { color: C.accent.focus, fontSize: 13, lineHeight: 19, fontWeight: "600" },
  caption: { color: "#A4BBC8", fontSize: 12, lineHeight: 18 },
  preset: { minHeight: 44, justifyContent: "center", paddingHorizontal: 10, borderWidth: 1, borderColor: "#37535F", borderRadius: 8 },
  actions: { flexDirection: "row", justifyContent: "space-between", gap: 8 }, link: { minHeight: 44, justifyContent: "center" },
  linkText: { color: C.accent.focus, fontSize: 13, lineHeight: 19 }, body: { color: "#C2D0D8", fontSize: 16, lineHeight: 24 },
});
