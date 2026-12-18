import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { ColorTokens as C } from "../../../../constants/theme";
import CaseScale from "../../patientCases/CaseScale";
import { modelOutput } from "../../patientCases/visualModels";
import { relativeOxygenDelivery } from "../theoryModels";
import { SetupDialog } from "../../../ui/primitives";
import { BalanceModels } from "./BalanceModels";
import { HalfLifeModel } from "./HalfLifeModelView";
import { EvidenceModel } from "./EvidenceModel";
import { PerfusionModel } from "./PerfusionModelView";
import { DistributionModel } from "./DistributionModel";
import type { LearningModelKind } from "./types";

const fmt = (value: number) => value.toLocaleString("da-DK", { maximumFractionDigits: 2 });
export function PhysiologyModel({ kind, task }: { kind: LearningModelKind; task: string }) {
  if (kind === "distribution") return <DistributionModel task={task} />;
  if (kind === "pressureFlow") return <PerfusionModel task={task} />;
  if (kind === "halfLife") return <HalfLifeModel task={task} />;
  if (kind === "diagnosticTest" || kind === "absoluteRisk") return <EvidenceModel key={kind} kind={kind} task={task} />;
  return kind === "ventilation" || kind === "fluidBalance" ? <BalanceModels key={kind} kind={kind} task={task} /> : <CirculationModel key={kind} kind={kind} task={task} />;
}
function CirculationModel({ kind, task }: { kind: "cardiac" | "oxygenTransport"; task: string }) {
  const [values, setValues] = useState(kind === "cardiac" ? [80, 70] : [100, 100]);
  const [details, setDetails] = useState(false);
  const cardiac = kind === "cardiac";
  const baseline = cardiac ? 5.6 : 100;
  // Both bars share a fixed scale across the full permitted input range.
  const maximum = cardiac ? 160 * 120 / 1000 : 125 * 150 / 100;
  const output = cardiac ? modelOutput("co", values[1], values[0]) : relativeOxygenDelivery(values[0], 98, values[1]);
  const difference = (output / baseline - 1) * 100;
  const control = (index: number, label: string, min: number, max: number, step: number, unit: string) => <View style={s.control} key={label}>
    <Text style={s.label}>{label}</Text><CaseScale accessibilityLabel={label} value={values[index]} min={min} max={max} step={step} unit={unit} disabled={false}
      onChange={value => setValues(old => old.map((item, position) => position === index ? value : item))} />
  </View>;
  return <View style={s.wrap} testID="learning-model">
    <Text style={s.task}>{task}</Text>
    <View style={s.output}>
      <View style={s.outputHeading}><Text style={s.label}>{cardiac ? "Minutvolumen" : "Relativ iltlevering"}</Text>
        <Text testID="learning-model-output" accessibilityLiveRegion="polite" style={s.value}>{fmt(output)} <Text style={s.unit}>{cardiac ? "l/min" : "%"}</Text></Text></View>
      <View style={s.bars}>
        <View style={s.barRow}><Text style={s.barLabel}>Udgangspunkt</Text><View style={s.barTrack}><View testID="learning-model-reference-bar" style={[s.bar, { width: `${baseline / maximum * 100}%`, backgroundColor: "#698591" }]} /></View></View>
        <View style={s.barRow}><Text style={s.barLabel}>Dit valg</Text><View testID="learning-model-bar-track" style={s.barTrack}><View testID="learning-model-value-bar" style={[s.bar, { width: `${output / maximum * 100}%` }]} /></View></View>
      </View>
      <Text style={s.caption}>{difference === 0 ? "Samme som udgangspunktet" : `${fmt(Math.abs(difference))} % ${difference > 0 ? "højere" : "lavere"} end udgangspunktet`}</Text>
    </View>
    <View style={s.controls}>{cardiac ? <>{control(0, "Puls", 40, 160, 5, "/min")}{control(1, "Slagvolumen", 20, 120, 5, "ml")}</>
      : <>{control(0, "Hæmoglobin", 25, 125, 5, "%")}{control(1, "Minutvolumen", 25, 150, 5, "%")}</>}</View>
    <Text style={s.formula}>{cardiac ? `${values[0]} slag/min × ${values[1]} ml/slag ÷ 1000 = ${fmt(output)} l/min`
      : `Hb ${values[0]} % × flow ${values[1]} % ÷ 100 = ${fmt(output)} %`}</Text>
    <View style={s.actions}><Pressable accessibilityRole="button" onPress={() => setValues(cardiac ? [80, 70] : [100, 100])} style={s.link}><Text style={s.linkText}>Nulstil</Text></Pressable>
      <Pressable accessibilityRole="button" onPress={() => setDetails(true)} style={s.link}><Text style={s.linkText}>Modellens antagelser</Text></Pressable></View>
    <Text style={s.caption}>{cardiac ? "Puls og slagvolumen ændres uafhængigt her. I kroppen påvirker de hinanden." : "Arteriel iltmætning er fastholdt på 98 %. Normal saturation alene betyder ikke normal iltlevering."}</Text>
    <SetupDialog visible={details} onClose={() => setDetails(false)} title="En forenklet undervisningsmodel" testID="learning-model-details">
      <Text style={s.body}>{cardiac
        ? "Minutvolumen er puls gange slagvolumen. Modellen lader dig ændre én størrelse ad gangen og viser kun denne beregning. Den beregner ikke venøst tilbageløb, fyldningstid, kontraktilitet eller modstand. En høj puls kan derfor ikke uden videre oversættes til et højt minutvolumen hos en patient."
        : "Iltleveringen afhænger af blodets iltindhold og minutvolumen. Her holdes arteriel iltmætning konstant, og kun Hb-bundet ilt er medregnet. Hb og minutvolumen angives i procent af udgangspunktet. Modellen medregner ikke opløst ilt, unormale Hb-former eller vævenes iltbehov."}</Text>
      <Text style={s.body}>Modellen viser en sammenhæng. Værdierne er ikke behandlingsmål eller en patientsimulation.</Text>
    </SetupDialog>
  </View>;
}
const s = StyleSheet.create({
  wrap: { gap: 10, maxWidth: 680, width: "100%", alignSelf: "center" }, task: { color: "#D1DFE5", fontSize: 16, lineHeight: 23 },
  output: { borderBottomWidth: 1, borderColor: C.border.divider, paddingVertical: 8, gap: 8 }, outputHeading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" },
  label: { color: C.accent.focus, fontSize: 13, lineHeight: 20, fontWeight: "600" }, value: { color: "#EDF6F4", fontSize: 32, fontWeight: "600", fontVariant: ["tabular-nums"] }, unit: { fontSize: 16, color: "#AFC5CE" },
  bars: { gap: 7 }, barRow: { flexDirection: "row", alignItems: "center", gap: 10 }, barLabel: { width: 96, color: "#B2C7D0", fontSize: 12 }, barTrack: { flex: 1, height: 7, borderRadius: 4, backgroundColor: "#203A44", overflow: "hidden" }, bar: { height: 7, backgroundColor: C.accent.focus, borderRadius: 4 },
  controls: { flexDirection: "row", flexWrap: "wrap", gap: 18 }, control: { flex: 1, minWidth: 125, gap: 4 }, formula: { color: "#D4E1E5", fontSize: 14, lineHeight: 22 },
  actions: { flexDirection: "row", justifyContent: "space-between", gap: 8 }, link: { minHeight: 44, justifyContent: "center" }, linkText: { color: C.accent.focus, fontSize: 13 }, caption: { color: "#A2B8C5", fontSize: 12, lineHeight: 18 }, body: { color: "#C2D0D8", fontSize: 16, lineHeight: 24 },
});
