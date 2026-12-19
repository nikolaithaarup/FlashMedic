import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { SetupDialog } from "../../../../ui/primitives";
import type { Scene } from "./types";

type Props = { scene: Scene; maxHeight: number; preview?: boolean; spoken?: readonly string[] };
type ChartProps = { data: Readings; mini: boolean; spoken?: readonly string[] };
type Readings = NonNullable<Scene["readings"]>;
const pct = (n: number): `${number}%` => `${n}%`;

// These plots are derived from observable values only. They never receive
// question keys, computed answers or a patient's data. Preserve measurement order.
const quantity = (v: string) => Number(v.replace(/\./g, "").replace(",", ".").match(/[\d.]+/)?.[0] ?? 0);
const series = (v: string) => v.split(" · ").map(quantity);
const label = (n: number) => String(n).replace(".", ",");

function Columns({ data, height, mini, spoken }: ChartProps & { height: number }) {
  const values = series(data[0][1]);
  const max = Math.max(1, ...values);
  // Only the two worked examples have a supplied reference value.
  // Never infer or display a statistic for an assessment series.
  const [stat, value] = data[1] ?? [];
  const median = stat === "Median";
  const mean = stat === "Gennemsnit";
  const ref = !mini && (mean || median);
  const lit = ref && spoken?.includes(median ? "item:0" : "item:1");
  const unit = (height - (mini ? 2 : 26)) / max;
  return <View>
    <View style={[s.columns, { height }]}>
      {ref && mean && <View style={[s.meanLine, { bottom: quantity(value) * unit }]} />}
      {values.map((n, i) => {
        const middle = median && i === Math.floor(values.length / 2);
        return <View key={i} style={s.column}>
          {!mini && <Text style={[s.value, ref && s.columnLabel, middle && s.referenceText]}>{label(n)}</Text>}
          <View style={[s.bar, { height: unit * n }, middle && s.middle]} />
        </View>;
      })}
    </View>
    {ref && <Text testID={lit ? "spoken-reading" : undefined}
      style={[s.referenceText, s.stat, lit && s.highlight]}>{stat} · {value}</Text>}
  </View>;
}

function Rows({ data, mini }: { data: Readings; mini: boolean }) {
  const values = data.map(([, v]) => quantity(v));
  const max = Math.max(...values, 1);
  return <View style={{ gap: mini ? 4 : 9 }}>
    {data.map(([key, v], i) => <View key={key} style={s.row}>
      {!mini && <Text style={[s.key, s.rowKey]}>{key}</Text>}
      <View style={s.track}><View style={[s.fill, { width: pct(100 * values[i] / max) }]} /></View>
      {!mini && <Text style={[s.value, s.rowValue]}>{v}</Text>}
    </View>)}
  </View>;
}

function Range({ data, mini, spoken }: ChartProps) {
  const [lo, centre, hi] = data.map(([, value]) => Number(value.replace("−", "-").replace("+", "")));
  const at = (n: number) => pct(100 * (n - lo) / (hi - lo));
  const quartiles = data[1][0] === "Median";
  // Narration references the original cards. The middle card is zero in
  // the confidence-interval example and absent in the two-quartile example.
  const lower = spoken?.includes("item:0");
  const upper = spoken?.includes(quartiles ? "item:1" : "item:2");
  const zero = !quartiles && spoken?.includes("item:1");
  return <View style={[s.range, mini && s.miniRange]}>
    {lo < 0 && <View style={[s.zero, { left: at(0) }]}>{!mini && <Text style={[s.zeroLabel, zero && s.highlight]}>0</Text>}</View>}
    <View style={s.interval} />
    {!mini && <View style={s.rangeLabels}>
      <Text testID={lower ? "spoken-reading" : undefined} style={[s.value, lower && s.highlight]}>{data[0][1]}</Text>
      <Text testID={upper ? "spoken-reading" : undefined} style={[s.value, upper && s.highlight]}>{data[2][1]}</Text>
    </View>}
    <View style={[s.centre, { left: at(centre) }]} />
    {!mini && <View style={[s.centreValue, { left: at(centre) }]}><Text style={s.value}>{data[1][1]}</Text></View>}
  </View>;
}

function Spread({ data, mini }: { data: Readings; mini: boolean }) {
  const sets = data.map(([, v]) => series(v));
  const all = sets.flat();
  const min = Math.min(...all), delta = Math.max(...all) - min || 1;
  return <View style={{ gap: mini ? 4 : 8 }}>
    {sets.map((values, i) => <View key={i} style={s.row}>
      {!mini && <Text style={s.key}>{data[i][0]}</Text>}
      <View style={[s.scale, { marginHorizontal: mini ? 3 : 12, marginBottom: mini ? 0 : 20 }]}>
        {values.map((n, j) => <View key={j} style={[s.dot, { left: pct(100 * (n - min) / delta) }, mini && s.miniDot]}>
          {!mini && <Text style={s.dotLabel}>{label(n)}</Text>}
        </View>)}
      </View>
    </View>)}
  </View>;
}

function Count({ data, mini, sample, spoken }: ChartProps & { sample: boolean }) {
  // Twenty selected simulations are shown without guessing a total population.
  const n = quantity(data[0][1]);
  const lit = sample && spoken?.includes("item:1");
  return <View testID={lit ? "spoken-reading" : undefined} style={[s.rows, { gap: mini ? 1 : 7 }, lit && s.highlightBox]}>
    {[0, 1].map(row => <View key={row} style={s.symbolRow}>
      {Array.from({ length: n / 2 }, (_, i) => <View key={i}
        style={[s.symbol, mini && s.miniSymbol, !sample && row === 1 && i === n / 2 - 1 && s.distinct]} />)}
    </View>)}
  </View>;
}

function Zones({ data, mini, spoken }: ChartProps) {
  const active = (i: number) => spoken?.includes("item:" + i);
  // A nested diagram of the terms, never a site plan or a suggested perimeter.
  return <View style={[s.zone, mini && s.miniZone]}>
    {!mini && <Text testID={active(0) ? "spoken-reading" : undefined} style={[s.zoneText, active(0) && s.highlight]}>{data[0][0]}</Text>}
    <View style={[s.zone, s.inside, mini && s.miniZone]}>
      {!mini && <Text testID={active(1) ? "spoken-reading" : undefined} style={[s.zoneText, active(1) && s.highlight]}>{data[1][0]}</Text>}
      <View style={[s.zone, s.hazard, mini && s.miniZone]}>
        {!mini && <Text testID={active(2) ? "spoken-reading" : undefined} style={[s.hazardText, active(2) && s.highlight]}>{data[2][0]}</Text>}
      </View>
    </View>
  </View>;
}

function Plot({ scene, maxHeight, preview, spoken }: Props) {
  const { art, readings: data = [] } = scene;
  const mini = !!preview;
  let chart: React.ReactNode;
  if (art === "chart-zones") chart = <Zones spoken={spoken} data={data} mini={mini} />;
  else if (art === "chart-spread") chart = <Spread data={data} mini={mini} />;
  else if (art === "chart-sample" || art === "chart-nnt") chart = <Count spoken={spoken} data={data} mini={mini} sample={art === "chart-sample"} />;
  else if (art === "chart-interval") chart = <Range spoken={spoken} data={data} mini={mini} />;
  else if (art === "chart-bars") chart = <Rows data={data} mini={mini} />;
  else chart = <Columns spoken={spoken} data={data} height={mini ? 30 : Math.max(54, maxHeight - 52)} mini={mini} />;
  return <View style={mini ? s.tile : s.canvas}>
    {!mini && <Text style={s.title}>{scene.title}</Text>}
    {chart}
  </View>;
}

export function ContextChart({ scene, maxHeight, preview, spoken }: Props) {
  const [expanded, open] = useState(false);
  const description = [scene.title, ...(scene.readings?.map(([k, v]) => k + " " + v) ?? [])].join(". ");
  return <View style={[s.root, preview && s.preview]} testID="scene-figure">
    <Pressable testID="scene-open" accessibilityRole="button" accessibilityLabel={"Forstør figur · " + description}
      onPress={() => open(true)} style={s.open}>
      <Plot spoken={spoken} scene={scene} maxHeight={maxHeight} preview={preview} />
      <View style={s.expand}><Feather name="maximize-2" size={preview ? 13 : 16} color="#E5FFFB" /></View>
    </Pressable>
    {expanded && <SetupDialog visible testID="scene-dialog" maxWidth={680} title={scene.title} onClose={() => open(false)}>
      <View accessible accessibilityLabel={description} accessibilityRole="image">
        <Plot spoken={spoken} scene={scene} maxHeight={230} />
      </View>
      {scene.readings?.map(([k, v]) => <View style={s.legend} key={k}>
        <Text style={s.legendText}>{k}</Text><Text style={[s.legendText, s.legendValue]}>{v}</Text>
      </View>)}
    </SetupDialog>}
  </View>;
}

const s = StyleSheet.create({
  root: { width: "100%", maxWidth: 620, alignSelf: "center" },
  preview: { width: 92, flexShrink: 0 },
  open: { minHeight: 44, justifyContent: "center", borderRadius: 12, backgroundColor: "#E9F5F5" },
  tile: { paddingLeft: 6, paddingRight: 29, paddingVertical: 6 },
  canvas: { backgroundColor: "#E9F5F5", paddingHorizontal: 13, paddingVertical: 10, borderRadius: 12, gap: 7 },
  title: { paddingRight: 24, color: "#284958", fontSize: 13, fontWeight: "600", lineHeight: 17 },
  expand: { right: 4, top: 4, position: "absolute", padding: 5, borderRadius: 7, backgroundColor: "#142D3B" },
  value: { color: "#153443", fontSize: 14, lineHeight: 18, fontWeight: "700", fontVariant: ["tabular-nums"] },
  key: { color: "#224753", fontSize: 13, lineHeight: 17, fontWeight: "600", maxWidth: "42%", flexShrink: 1 },
  legend: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 8, paddingVertical: 5 },
  legendText: { color: "#D1DFE5", fontSize: 15, lineHeight: 21, flexShrink: 1 },
  legendValue: { fontWeight: "700", color: "white" },
  columns: { flexDirection: "row", borderBottomWidth: 1, borderColor: "#38717D" },
  column: { flex: 1, justifyContent: "flex-end", alignItems: "center", gap: 3 },
  bar: { width: "66%", maxWidth: 46, backgroundColor: "#086971", borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  columnLabel: { backgroundColor: "#E9F5F5", paddingHorizontal: 2 },
  referenceText: { color: "#823208", fontSize: 14, lineHeight: 18, fontWeight: "700" },
  middle: { backgroundColor: "#B4430C", borderWidth: 2, borderColor: "#5E2709" },
  meanLine: { position: "absolute", left: 0, right: 0, borderTopColor: "#832F04", borderTopWidth: 2, borderStyle: "dashed" },
  stat: { marginTop: 4, textAlign: "center" },
  highlight: { color: "#2C1A00", backgroundColor: "#FFDA68", textDecorationLine: "underline", fontWeight: "800" },
  highlightBox: { backgroundColor: "#FFDA68", borderWidth: 2, borderColor: "#754100", borderRadius: 4 },
  rowKey: { width: "34%" },
  rowValue: { width: "28%", textAlign: "right" },
  row: { flexDirection: "row", gap: 4, alignItems: "center" },
  fill: { backgroundColor: "#086971", borderRadius: 4, height: 9 },
  track: { flex: 1, borderRadius: 4, backgroundColor: "#C9DFE1" },
  range: { height: 69, justifyContent: "center", marginHorizontal: 15 },
  miniRange: { height: 30, marginHorizontal: 3 },
  interval: { borderWidth: 2, borderRadius: 2, borderColor: "#106E75", backgroundColor: "#C4E9E8", height: 10 },
  zero: { position: "absolute", height: "64%", borderLeftColor: "#294B5A", borderLeftWidth: 1.5, borderStyle: "dashed" },
  zeroLabel: { fontSize: 12, color: "#294B5A", position: "absolute", top: -5, left: 3 },
  rangeLabels: { position: "absolute", left: -9, right: -9, bottom: 0, flexDirection: "row", justifyContent: "space-between" },
  centre: { position: "absolute", width: 14, height: 14, marginLeft: -7, borderRadius: 2, transform: [{rotate: "45deg"}], backgroundColor: "#123746" },
  centreValue: { position: "absolute", top: 0, alignItems: "center", width: 48, marginLeft: -24 },
  scale: { flex: 1, flexDirection: "row", alignItems: "center", backgroundColor: "#7EA5AE", height: 2, marginTop: 6 },
  dot: { position: "absolute", width: 10, height: 10, borderRadius: 5, backgroundColor: "#086971", marginLeft: -5 },
  miniDot: { width: 4, height: 4, marginLeft: -2 },
  dotLabel: { textAlign: "center", position: "absolute", width: 22, left: -6, top: 10, fontSize: 12, fontWeight: "600", color: "#153443" },
  rows: { width: "100%", maxWidth: 310, alignSelf: "center" },
  symbolRow: { flexDirection: "row", justifyContent: "space-between" },
  symbol: { width: 16, height: 16, borderRadius: 8, borderWidth: 2, borderColor: "#36717B" },
  miniSymbol: { width: 4, height: 4, borderWidth: 1 },
  distinct: { borderRadius: 2, backgroundColor: "#143D4C", borderColor: "#143D4C" },
  zone: { borderWidth: 1.5, borderColor: "#12626A", padding: 4, paddingHorizontal: 12, gap: 3, borderRadius: 7, alignItems: "center" },
  inside: { borderColor: "#38568D", borderStyle: "dashed", width: "91%", backgroundColor: "#DBE8F7" },
  hazard: { borderColor: "#853409", width: "88%", backgroundColor: "#FFE5C1" },
  miniZone: { padding: 3, gap: 0, borderRadius: 4, minHeight: 7 },
  zoneText: { color: "#103F57", fontSize: 12, lineHeight: 15, fontWeight: "600" },
  hazardText: { color: "#763001", fontSize: 12, lineHeight: 15, fontWeight: "700" },
});
