import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { ColorTokens as C } from "../../../../constants/theme";
import CaseScale from "../../patientCases/CaseScale";
import { measuredFluidBalance } from "../theoryModels";
import { SetupDialog } from "../../../ui/primitives";
import { ventilationVolumes } from "./modelCalculations";

const fmt = (value: number) => value.toLocaleString("da-DK", { maximumFractionDigits: 2 });
const initial = { ventilation: [12, 500, 150], fluidBalance: [1500, 1000, 300] };
export function BalanceModels({ kind, task }: { kind: keyof typeof initial; task: string }) {
  const [values, setValues] = useState(initial[kind]);
  const [details, setDetails] = useState(false);
  const breathing = kind === "ventilation";
  const ventilation = ventilationVolumes(values[0], values[1], values[2]);
  const fluid = measuredFluidBalance(values[0], values[1] + values[2]);
  const change = (index: number, value: number) => setValues(old => old.map((item, i) => i === index ? value : item));
  const control = (index: number, label: string, min: number, max: number, step: number, unit: string) => <View key={label} style={s.control}><Text style={s.label}>{label}</Text><CaseScale compact accessibilityLabel={label} value={values[index]} min={min} max={max} step={step} unit={unit} disabled={false} onChange={value => change(index, value)} /></View>;
  const row = (label: string, value: number, maximum: number, color: string, testId: string) => <View style={s.barRow}><Text style={s.barLabel}>{label}</Text><View style={s.track}><View testID={testId} style={[s.bar, { width: `${value / maximum * 100}%`, backgroundColor: color }]} /></View><Text style={s.barNumber}>{fmt(value)}</Text></View>;
  return <View style={s.wrap} testID={"learning-model-" + kind}>
    <Text style={s.task}>{task}</Text>
    <View style={s.output}>
      <View style={s.outputHeading}><Text style={s.label}>{breathing ? "Alveolær ventilation" : "Målt væskebalance"}</Text><Text testID="learning-model-output" accessibilityLiveRegion="polite" style={s.value}>{!breathing && fluid > 0 ? "+" : ""}{fmt(breathing ? ventilation.alveolar : fluid)} <Text style={s.unit}>{breathing ? "l/min" : "ml"}</Text></Text></View>
      {breathing ? <>
        {row("Alveolær", ventilation.alveolar, 40, C.accent.focus, "learning-ventilation-alveolar-bar")}
        {row("Dødt rum", ventilation.deadSpace, 40, "#8B9AAF", "learning-ventilation-deadspace-bar")}
        <Text style={s.caption}>Samlet minutventilation: {fmt(ventilation.minute)} l/min. Bjælkerne viser l/min på samme skala.</Text>
      </> : <>
        {row("Ind", values[0], 5000, C.accent.focus, "learning-fluid-input-bar")}
        {row("Ud", values[1] + values[2], 5000, "#65ACD7", "learning-fluid-output-bar")}
        <Text style={s.caption}>{fluid === 0 ? "Registreret indgift og tab er lige store." : fluid > 0 ? "Der er registreret mere væske ind end ud." : "Der er registreret mere væske ud end ind."}</Text>
      </>}
    </View>
    <View style={s.controls}>{breathing ? <>{control(0, "Respirationsfrekvens", 4, 40, 1, "/min")}{control(1, "Tidalvolumen", 100, 1000, 25, "ml")}{control(2, "Dødt rum", 50, 300, 25, "ml")}</> : <>{control(0, "Væske ind", 0, 3000, 100, "ml")}{control(1, "Urin", 0, 3000, 100, "ml")}{control(2, "Andre målte tab", 0, 2000, 100, "ml")}</>}</View>
    <Text style={s.formula}>{breathing ? `${values[0]}/min × maks(0, ${values[1]} − ${values[2]}) ml ÷ 1000 = ${fmt(ventilation.alveolar)} l/min` : `${values[0]} − (${values[1]} + ${values[2]}) = ${fmt(fluid)} ml`}</Text>
    <View style={s.actions}><Pressable accessibilityRole="button" onPress={() => setValues(initial[kind])} style={s.link}><Text style={s.linkText}>Nulstil</Text></Pressable><Pressable accessibilityRole="button" onPress={() => setDetails(true)} style={s.link}><Text style={s.linkText}>Modellens antagelser</Text></Pressable></View>
    <Text style={s.caption}>{breathing ? "En voksenmodel med ens åndedrag. Den beregner ikke SpO₂, PaCO₂ eller behov for behandling." : "Vælg samme tidsrum for indgift og tab. Umålte tab og væskens fordeling i kroppen er ikke medregnet."}</Text>
    <SetupDialog visible={details} onClose={() => setDetails(false)} title="En forenklet undervisningsmodel" testID="learning-model-details">
      <Text style={s.body}>{breathing ? "Minutventilation er respirationsfrekvens gange tidalvolumen. I den alveolære ventilation trækkes fysiologisk dødt rum fra hvert åndedrag: luft, der ikke bidrager til gasudveksling, både i de ledende luftveje og i alveoler uden tilstrækkelig perfusion. Dødt rum er et undervisningsvalg her, ikke et målt tal fra patienten. Modellen forudsætter ens åndedrag. Ved tidalvolumen under dødt rum sættes den beregnede alveolære ventilation til nul; modellen beskriver ikke blanding mellem åndedrag, luftvejsmodstand, udtrætning eller den enkelte alveoles blodgennemstrømning." : "Balancen er summen af registreret indgift minus registreret urin og andre målte tab over samme tidsrum. Modellen mangler blandt andet fordampning gennem hud og luftveje. En positiv balance siger ikke i sig selv, hvor væsken befinder sig, om kredsløbet er tilstrækkeligt fyldt, eller om patienten behøver væske. Urinproduktion afhænger også af nyrefunktion og hormonel regulering."}</Text>
      <Text style={s.body}>Værdierne er regneeksempler. Brug ikke modellen til behandlingsvalg.</Text>
    </SetupDialog>
  </View>;
}
const s = StyleSheet.create({
  wrap: { gap: 9, maxWidth: 680, width: "100%", alignSelf: "center" }, task: { color: "#D1DFE5", fontSize: 16, lineHeight: 23 },
  output: { borderBottomWidth: 1, borderColor: C.border.divider, paddingVertical: 6, gap: 7 }, outputHeading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" },
  label: { color: C.accent.focus, fontSize: 13, lineHeight: 20, fontWeight: "600" }, value: { color: "#EDF6F4", fontSize: 29, fontWeight: "600", fontVariant: ["tabular-nums"] }, unit: { fontSize: 15, color: "#AFC5CE" },
  controls: { flexDirection: "row", flexWrap: "wrap", gap: 12 }, control: { flex: 1, minWidth: 160, gap: 3 },
  barRow: { flexDirection: "row", alignItems: "center", gap: 8 }, barLabel: { width: 82, color: "#B2C7D0", fontSize: 12 }, barNumber: { width: 42, color: "#B2C7D0", fontSize: 12, textAlign: "right", fontVariant: ["tabular-nums"] }, track: { flex: 1, height: 7, borderRadius: 4, backgroundColor: "#203A44", overflow: "hidden" }, bar: { height: 7, borderRadius: 4 },
  formula: { color: "#D4E1E5", fontSize: 13, lineHeight: 21 }, actions: { flexDirection: "row", justifyContent: "space-between", gap: 8 }, link: { minHeight: 44, justifyContent: "center" }, linkText: { color: C.accent.focus, fontSize: 13 }, caption: { color: "#A2B8C5", fontSize: 12, lineHeight: 18 }, body: { color: "#C2D0D8", fontSize: 16, lineHeight: 24 },
});
