import React, { useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { ColorTokens as C } from "../../../../constants/theme";
import { createTeachingTrace, type EcgComponent } from "./ecgTeachingModel";

const trace = createTeachingTrace();
const logicalWidth = 640;
const logicalHeight = 160;
const x = (time: number) => 16 + (time - trace.from) / (trace.to - trace.from) * (logicalWidth - 32);
const y = (amplitude: number) => 116 - amplitude * 72;
const pathFor = (points: typeof trace.points) => points.map((point, index) => `${index ? "L" : "M"}${x(point.time).toFixed(2)},${y(point.amplitude).toFixed(2)}`).join(" ");
const fullPath = pathFor(trace.points);
const traceLabel = "Modelleret sinusrytme i én afledning: en lille P-tak før et smalt QRS-kompleks og en bredere T-tak efter det. Vælg P, QRS eller T under kurven for en forklaring. De fremhævede felter er ikke diagnostiske målegrænser.";

/** Static, uncalibrated teaching excerpt; reuses the ECG game's exact signal. */
export function EcgTeachingTrace({ narrationRegion }: { narrationRegion?: EcgComponent | null } = {}) {
  const [manual, setSelected] = useState<EcgComponent>("p");
  const [width, setWidth] = useState(0);
  const selected = narrationRegion === undefined ? manual : narrationRegion;
  const active = trace.regions.find(region => region.id === selected);
  const height = width >= 480 ? 138 : 112;
  const part = trace.points.filter(point => active && point.time >= active.start && point.time <= active.end);

  return <View style={s.wrap} testID="ecg-teaching-trace">
    <Text style={s.caption}>Skematisk én afledning · ikke et patient-EKG</Text>
    <View style={[s.plot, { height }]} onLayout={event => setWidth(event.nativeEvent.layout.width)}
      accessible accessibilityRole="image" accessibilityLabel={traceLabel}>
      {Platform.OS === "web" ? <svg width="100%" height="100%" viewBox={`0 0 ${logicalWidth} ${logicalHeight}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
        {Array.from({ length: 33 }, (_, index) => <line key={"v" + index} x1={index * 20} x2={index * 20} y1={0} y2={logicalHeight} stroke="#58808C" strokeOpacity={index % 5 === 0 ? 0.2 : 0.09} strokeWidth="1" />)}
        {Array.from({ length: 9 }, (_, index) => <line key={"h" + index} x1={0} x2={logicalWidth} y1={index * 20} y2={index * 20} stroke="#58808C" strokeOpacity={index % 5 === 0 ? 0.2 : 0.09} strokeWidth="1" />)}
        {active && <rect x={x(active.start)} y="25" width={x(active.end) - x(active.start)} height="125" rx="8" fill={C.accent.focus} fillOpacity="0.13" />}
        <path d={fullPath} fill="none" stroke="#8CA9B4" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />
        {active && <path d={pathFor(part)} fill="none" stroke={C.accent.focus} strokeWidth="3" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />}
      </svg> : <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        {Array.from({ length: 9 }, (_, index) => <View key={index} style={{ position: "absolute", left: 0, right: 0, top: index * height / 8, height: 1, backgroundColor: "rgba(88,128,140,.13)" }} />)}
        {active && <View style={{ position: "absolute", left: x(active.start) / logicalWidth * width, top: 25 / logicalHeight * height,
          width: (x(active.end) - x(active.start)) / logicalWidth * width, height: 125 / logicalHeight * height, borderRadius: 6, backgroundColor: "rgba(94,234,212,.13)" }} />}
        {width > 0 && trace.points.slice(1).map((point, index) => {
          const previous = trace.points[index];
          const ax = x(previous.time) / logicalWidth * width, bx = x(point.time) / logicalWidth * width;
          const ay = y(previous.amplitude) / logicalHeight * height, by = y(point.amplitude) / logicalHeight * height;
          const length = Math.hypot(bx - ax, by - ay);
          const highlighted = active && point.time >= active.start && point.time <= active.end;
          return <View key={index} style={{ position: "absolute", left: (ax + bx - length) / 2, top: (ay + by) / 2 - 1,
            width: length + 0.4, height: 2, borderRadius: 1, backgroundColor: highlighted ? C.accent.focus : "#8CA9B4", transform: [{ rotate: Math.atan2(by - ay, bx - ax) + "rad" }] }} />;
        })}
      </View>}
      {narrationRegion === undefined && trace.regions.map(region => <Pressable key={"hit-" + region.id} accessible={false} importantForAccessibility="no-hide-descendants" focusable={false} tabIndex={-1}
        onPress={() => setSelected(region.id)} testID={"ecg-teaching-region-" + region.id}
        style={{ position: "absolute", top: 0, bottom: 0, minWidth: 44, left: `${x(region.start) / logicalWidth * 100}%`, width: `${(x(region.end) - x(region.start)) / logicalWidth * 100}%` }} />)}
      {trace.regions.map(region => <View key={region.id} pointerEvents="none" style={[s.plotLabel, { left: `${x(region.peak) / logicalWidth * 100}%` }]}>
        <Text style={[s.plotLabelText, selected === region.id && { color: C.accent.focus }]}>{region.label}</Text>
      </View>)}
    </View>
    {narrationRegion === undefined && <View style={s.selectors}>
      {trace.regions.map(region => <Pressable key={region.id} accessibilityRole="button" accessibilityLabel={region.label + (region.id === "qrs" ? "-kompleks" : "-tak")}
        {...(Platform.OS === "web" ? { "aria-pressed": selected === region.id } : {})}
        accessibilityState={{ selected: selected === region.id }} onPress={() => setSelected(region.id)}
        style={[s.selector, selected === region.id && s.selected]} testID={"ecg-teaching-select-" + region.id}>
        <Text style={[s.selectorText, selected === region.id && { color: C.accent.focus }]}>{region.label}</Text>
      </Pressable>)}
    </View>}
    {active && <Text style={s.explanation} accessibilityLiveRegion="polite" testID="ecg-teaching-explanation">{active.explanation}</Text>}
  </View>;
}

const s = StyleSheet.create({
  wrap: { width: "100%", maxWidth: 680, alignSelf: "center", gap: 4 },
  caption: { color: "#AFC4CE", fontSize: 12, lineHeight: 16 },
  plot: { width: "100%", overflow: "hidden", borderRadius: 8, backgroundColor: "#09242D", position: "relative" },
  plotLabel: { position: "absolute", width: 48, marginLeft: -24, top: 4, alignItems: "center" },
  plotLabelText: { color: "#ABC0CA", fontSize: 12, lineHeight: 16, fontWeight: "600" },
  selectors: { flexDirection: "row", gap: 6 },
  selector: { flex: 1, minHeight: 44, alignItems: "center", justifyContent: "center", borderRadius: 7 },
  selected: { backgroundColor: C.accent.selected },
  selectorText: { color: "#B5C9D1", fontSize: 14, fontWeight: "600" },
  explanation: { color: "#C2D3DA", fontSize: 14, lineHeight: 20, minHeight: 40 },
});
