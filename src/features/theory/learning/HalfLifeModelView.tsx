import React, { useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { ColorTokens as C } from "../../../../constants/theme";
import CaseScale from "../../patientCases/CaseScale";
import { SetupDialog } from "../../../ui/primitives";
import { halfLifeCurve, halfLifePercent, halfLifeWindowHours } from "./halfLifeModel";

const fmt = (value: number) => value.toLocaleString("da-DK", { maximumFractionDigits: 2 });
const plotHeight = 112;
const plotWidth = 600;
const x = (hours: number) => hours / halfLifeWindowHours * plotWidth;
const y = (percent: number) => (100 - percent) / 100 * plotHeight;

/** Relative concentration after a single dose in a fixed, first-order model. */
export function HalfLifeModel({ task }: { task: string }) {
  const [hours, setHours] = useState(4);
  const [halfLife, setHalfLife] = useState(2);
  const [width, setWidth] = useState(0);
  const [details, setDetails] = useState(false);
  const percent = halfLifePercent(hours, halfLife);
  const points = halfLifeCurve(halfLife);
  const path = points.map((point, index) => `${index ? "L" : "M"}${x(point.hours)},${y(point.percent)}`).join(" ");
  return <View style={s.wrap} testID="learning-model-halfLife">
    <Text style={s.task}>{task}</Text>
    <View style={s.result}><Text style={s.label}>Tilbage efter {fmt(hours)} timer</Text><Text testID="learning-model-output" style={s.value} accessibilityLiveRegion="polite">{fmt(percent)} <Text style={s.unit}>%</Text></Text></View>
    <View style={s.graphRow}>
      <View style={s.yAxis}><Text style={s.tick}>100 %</Text><Text style={s.tick}>50 %</Text><Text style={s.tick}>0 %</Text></View>
      <View style={s.graph} testID="half-life-graph" onLayout={event => setWidth(event.nativeEvent.layout.width)} accessible accessibilityRole="image"
        accessibilityLabel={`Faldende kurve fra 100 procent ved 0 timer. Efter ${fmt(halfLife)} timer er 50 procent tilbage; efter ${fmt(halfLife * 2)} timer 25 procent. Dit valg: ${fmt(hours)} timer og ${fmt(percent)} procent.`}>
        {Platform.OS === "web" ? <svg width="100%" height="100%" viewBox={`0 0 ${plotWidth} ${plotHeight}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
          {[0, 50, 100].map(value => <line key={value} x1={0} x2={plotWidth} y1={y(value)} y2={y(value)} stroke="#58808C" strokeOpacity="0.3" />)}
          <path d={path} fill="none" stroke={C.accent.focus} strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
          <line x1={x(hours)} x2={x(hours)} y1={0} y2={plotHeight} stroke="#D7E7EB" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
        </svg> : <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          {[0, 50, 100].map(value => <View key={value} style={{ position: "absolute", left: 0, right: 0, top: y(value), height: 1, backgroundColor: "#34545F" }} />)}
          {width > 0 && points.slice(1).map((point, index) => {
            const previous = points[index];
            const ax = x(previous.hours) / plotWidth * width, bx = x(point.hours) / plotWidth * width;
            const ay = y(previous.percent), by = y(point.percent), length = Math.hypot(bx - ax, by - ay);
            return <View key={index} style={{ position: "absolute", left: (ax + bx - length) / 2, top: (ay + by) / 2 - 1,
              width: length + 0.4, height: 2, backgroundColor: C.accent.focus, transform: [{ rotate: Math.atan2(by - ay, bx - ax) + "rad" }] }} />;
          })}
          <View style={{ position: "absolute", left: hours / halfLifeWindowHours * width, top: 0, bottom: 0, width: 1, backgroundColor: "#D7E7EB" }} />
        </View>}
      </View>
    </View>
    <View style={s.xAxis}><Text style={s.tick}>0 timer</Text><Text style={s.tick}>6 timer</Text><Text style={s.tick}>12 timer</Text></View>
    <View style={s.controls}>
      <View style={s.control}><Text style={s.label}>Tid efter udgangspunkt</Text><CaseScale compact accessibilityLabel="Tid efter udgangspunkt" value={hours} min={0} max={12} step={1} unit="timer" disabled={false} onChange={setHours} /></View>
      <View style={s.control}><Text style={s.label}>Halveringstid</Text><CaseScale compact accessibilityLabel="Halveringstid" value={halfLife} min={1} max={6} step={1} unit="timer" disabled={false} onChange={setHalfLife} /></View>
    </View>
    <Text style={s.caption}>Samme andel forsvinder pr. halveringstid. Kurvens akser ændres ikke, når du ændrer modellen.</Text>
    <View style={s.actions}>
      <Pressable accessibilityRole="button" onPress={() => { setHours(4); setHalfLife(2); }} style={s.link}><Text style={s.linkText}>Nulstil</Text></Pressable>
      <Pressable accessibilityRole="button" onPress={() => setDetails(true)} style={s.link}><Text style={s.linkText}>Modellens antagelser</Text></Pressable>
    </View>
    <SetupDialog visible={details} onClose={() => setDetails(false)} title="En forenklet undervisningsmodel" testID="learning-model-details">
      <Text style={s.body}>Kurven viser 100 × ½^(tid / halveringstid). Udgangspunktet er én allerede fordelt dosis, uden nyt indtag. Fordelingsvolumen og clearance holdes konstante, og eliminationen er af første orden.</Text>
      <Text style={s.body}>Optagelse, flere vævsrum, aktive metabolitter, gentagne doser og ændringer ved forgiftning er ikke medregnet. Modellen forudsiger hverken klinisk effekt, sikker observationstid eller behandlingsbehov.</Text>
    </SetupDialog>
  </View>;
}

const s = StyleSheet.create({
  wrap: { width: "100%", maxWidth: 680, alignSelf: "center", gap: 5 },
  task: { color: "#D1DFE5", fontSize: 15, lineHeight: 21 },
  result: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" },
  label: { color: C.accent.focus, fontSize: 13, lineHeight: 19, fontWeight: "600" },
  value: { color: "#EDF6F4", fontSize: 28, fontWeight: "600", fontVariant: ["tabular-nums"] }, unit: { fontSize: 15, color: "#AFC5CE" },
  graphRow: { flexDirection: "row", gap: 6 }, yAxis: { width: 42, height: plotHeight, justifyContent: "space-between" },
  graph: { flex: 1, height: plotHeight, overflow: "hidden", backgroundColor: "#09242D", borderRadius: 4 },
  xAxis: { marginLeft: 48, flexDirection: "row", justifyContent: "space-between" }, tick: { color: "#AFC4CE", fontSize: 11, lineHeight: 14 },
  controls: { flexDirection: "row", flexWrap: "wrap", columnGap: 18, rowGap: 5 }, control: { flex: 1, minWidth: 170, gap: 2 },
  caption: { color: "#A2B8C5", fontSize: 12, lineHeight: 17 },
  actions: { flexDirection: "row", justifyContent: "space-between", gap: 8 }, link: { minHeight: 44, justifyContent: "center" },
  linkText: { color: C.accent.focus, fontSize: 13 }, body: { color: "#C2D0D8", fontSize: 16, lineHeight: 24 },
});
