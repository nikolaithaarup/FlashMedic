import React, { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { ColorTokens as C, Radii, Spacing, Typography } from "../../../constants/theme";
import CaseScale from "../patientCases/CaseScale";
import { modelOutput } from "../patientCases/visualModels";
import { SecondaryButton } from "../../ui/primitives";
import { measuredFluidBalance, relativeOxygenDelivery } from "./theoryModels";
import type { TheoryModel } from "./types";

const fmt = (value: number) => value.toLocaleString("da-DK", { maximumFractionDigits: 2 });
const initialValues: Record<TheoryModel, readonly [number, number, number]> = {
  cardiac: [80, 70, 0], ventilation: [12, 500, 0], halfLife: [4, 4, 0],
  oxygenTransport: [100, 98, 100], fluidBalance: [2000, 1700, 0],
};
export function LessonModel({ kind }: { kind: TheoryModel }) {
  const [values, setValues] = useState<readonly [number, number, number]>(initialValues[kind]);
  const [first, second, third] = values;
  const input = (index: 0 | 1 | 2, label: string, min: number, max: number, step: number, unit: string) => <View style={s.input} key={label}>
    <Text style={s.label}>{label}</Text>
    <CaseScale accessibilityLabel={label} min={min} max={max} step={step} value={values[index]} disabled={false} unit={unit} onChange={value => setValues(old => old.map((item, position) => position === index ? value : item) as [number, number, number])} />
  </View>;
  let title: string, output: number, unit: string, formula: string, note: string;
  let controls: React.ReactNode;
  switch (kind) {
    case "cardiac":
      title = "Minutvolumen"; output = modelOutput("co", second, first); unit = "l/min";
      formula = first + " × " + second + " ml / 1000 = " + fmt(output) + " l/min";
      note = "Puls og slagvolumen er uafhængige i modellen. I kroppen kan de påvirke hinanden.";
      controls = <>{input(0, "Puls", 40, 180, 5, "/min")}{input(1, "Slagvolumen", 20, 120, 5, "ml")}</>;
      break;
    case "ventilation":
      title = "Minutventilation"; output = modelOutput("mv", second, first); unit = "l/min";
      formula = first + " × " + second + " ml / 1000 = " + fmt(output) + " l/min";
      note = "Fast anatomisk dødt rum på 150 ml i denne forenklede voksenmodel. Dødt rum varierer i virkeligheden; modellen medregner ikke alveolært dødt rum.";
      controls = <>{input(0, "Respirationsfrekvens", 6, 36, 1, "/min")}{input(1, "Tidalvolumen", 150, 750, 25, "ml")}</>;
      break;
    case "halfLife":
      title = "Tilbage af udgangsmængden"; output = modelOutput("halfLife", first, second); unit = "%";
      formula = "100 % × ½^(" + first + " / " + second + ") = " + fmt(output) + " %";
      note = "Én dosis, øjeblikkelig fordeling og konstant halveringstid. Modellen forudsætter førsteordenselimination og viser hverken klinisk effekt, sikker dosis eller forgiftningsrisiko.";
      controls = <>{input(0, "Tid efter dosen", 0, 24, 1, "timer")}{input(1, "Halveringstid", 1, 12, 1, "timer")}</>;
      break;
    case "oxygenTransport":
      title = "Relativ iltlevering"; output = relativeOxygenDelivery(first, second, third); unit = "%";
      formula = first + " % × (" + second + " / 98) × (" + third + " / 100) = " + fmt(output) + " %";
      note = "Sammenligning med udgangspunktet: Hb 100 %, arteriel saturation 98 % og minutvolumen 100 %. Kun Hb-bundet ilt er medregnet. Modellen udelader opløst ilt, unormale Hb-former og vævenes iltbehov. Ingen værdi er en behandlingsgrænse.";
      controls = <>{input(0, "Hæmoglobin i forhold til udgangspunktet", 25, 125, 5, "%")}{input(1, "Arteriel iltmætning", 70, 100, 1, "%")}{input(2, "Minutvolumen i forhold til udgangspunktet", 25, 150, 5, "%")}</>;
      break;
    case "fluidBalance":
      title = "Registreret væskebalance"; output = measuredFluidBalance(first, second); unit = "ml";
      formula = first + " ml − " + second + " ml = " + (output > 0 ? "+" : "") + fmt(output) + " ml";
      note = "Indgift og målte tab i samme tidsrum. Fordampning, uregistrerede tab og væskens fordeling mellem blod og væv er ikke med. Balancen kan ikke alene afgøre dehydrering eller behovet for infusion.";
      controls = <>{input(0, "Indgift: drikke og infusion", 0, 4000, 100, "ml")}{input(1, "Målte tab: urin og øvrige tab", 0, 4000, 100, "ml")}</>;
  }
  return <View style={s.wrap} testID="theory-model">
    <Text style={s.caption}>UNDERSØG SAMMENHÆNGEN</Text>
    <View style={s.result}>
      <Text style={s.label}>{title}</Text>
      <Text accessibilityLiveRegion="polite" testID="theory-model-output" style={s.value}>{kind === "fluidBalance" && output > 0 ? "+" : ""}{fmt(output)} <Text style={s.unit}>{unit}</Text></Text>
      {kind === "ventilation" && <View style={s.alt}><Text style={s.label}>Alveolær ventilation</Text><Text testID="theory-model-alveolar" style={s.secondaryValue}>{fmt(modelOutput("av", second, first))} l/min</Text></View>}
    </View>
    {controls}
    <Text style={s.formula}>{formula}</Text>
    {kind === "ventilation" && <Text style={s.formula}>{first} × ({second} − 150) ml / 1000 = {fmt(modelOutput("av", second, first))} l/min</Text>}
    <Text style={s.caption}>{note} Undervisningsmodel, ikke et behandlingsmål.</Text>
    <SecondaryButton label="Nulstil model" onPress={() => setValues(initialValues[kind])} />
  </View>;
}
const s = StyleSheet.create({
  wrap: { gap: Spacing.sm, paddingVertical: Spacing.md, borderTopWidth: 1, borderBottomWidth: 1, borderColor: C.border.divider },
  input: { gap: Spacing.xs }, result: { gap: Spacing.xs, padding: Spacing.md, borderRadius: Radii.md, backgroundColor: C.surface.inverse },
  alt: { gap: 4, paddingTop: Spacing.sm, borderTopWidth: 1, borderColor: C.border.divider },
  label: { fontSize: Typography.sizes.label, color: C.text.primary, fontWeight: "600" },
  value: { fontSize: 36, lineHeight: 42, color: C.accent.focus, fontWeight: "700", fontVariant: ["tabular-nums"] },
  unit: { fontSize: 16, color: C.text.secondary }, secondaryValue: { fontSize: 22, color: C.text.primary, fontWeight: "600", fontVariant: ["tabular-nums"] },
  formula: { fontSize: Typography.sizes.body, color: C.text.primary, lineHeight: 24 }, caption: { fontSize: Typography.sizes.caption, color: C.text.secondary, lineHeight: 18 },
});
