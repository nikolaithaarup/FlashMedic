import React, { useState } from "react";
import { Image, Linking, Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ColorTokens as C } from "../../../../../constants/theme";
import { SetupDialog } from "../../../../ui/primitives";
import { MarkerLayer } from "../Illustration";
import { illustrations } from "../illustrations";
import type { IllustrationId } from "../types";
import { sceneImages, columns, rows } from "./images";
import type { Scene } from "./types";

type Props = {
  scene: Scene;
  maxHeight: number;
  question?: boolean;
  revealed?: boolean;
  preview?: boolean;
  spoken?: boolean;
};
const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));

// Keep the original pinpoint visible through the ring. A selected structure
// gets an enlarged detail, and remains centred unless it is at the image edge.
export function SceneFigure({ scene, maxHeight, question, revealed, preview, spoken }: Props) {
  const [dialog, open] = useState(false);
  const [active, select] = useState<number>();
  const [pan, setPan] = useState<[number, number]>();
  const [inlineWidth, setInlineWidth] = useState(0);
  const [dialogWidth, setDialogWidth] = useState(0);
  const [failed, setFailed] = useState(false);
  const { height } = useWindowDimensions();
  const original = scene.art.startsWith("@") ? illustrations[scene.art.slice(1) as IllustrationId] : undefined;
  const tile = sceneImages[scene.art];
  const image = original?.image ?? tile?.image;
  const ratio = original ? original.width / original.height : 2;
  const pins = question && !revealed ? [] : scene.pins ?? [];
  const selected = active === undefined ? undefined : pins[active];
  const backgroundColor = original ? original.canvasColor ?? "#FFFFFF" : "#E9F4F2";
  const change = (index: number) => {
    const next = index === active ? undefined : index;
    select(next);
    setPan(undefined);
  };
  const readings = scene.readings && <View style={s.readings}>{scene.readings.map(([label, value], i) =>
    <View key={i} style={s.reading}><Text style={s.caption}>{label}</Text>
      <Text style={s.value}>{value}</Text></View>)}</View>;
  const labels = <View style={s.labels}>
    {pins.map(([label], i) => <Pressable key={i} accessibilityRole="button"
      accessibilityLabel={"Vis " + label} accessibilityState={{ selected: i === active }}
      onPress={() => change(i)} testID={"scene-label-" + i} style={s.label}>
      <View style={[s.badge, i === active && s.chosenBadge]}><Text style={s.index}>{i+1}</Text></View>
      <Text style={[s.labelText, i === active && s.emphasis]}>{label}</Text>
    </Pressable>)}
  </View>;
  // Place the hit target on the whole surface for narrow portrait thumbnails.
  // With pins it sits beneath the marker controls in the drawing itself.
  const expand = <Pressable testID="scene-open" accessibilityRole="button"
    accessibilityLabel={"Forstør figur · " + scene.title} style={StyleSheet.absoluteFill} onPress={() => open(true)}>
    {(preview || !pins.length) && <View style={s.expand}><Feather name="maximize-2" size={preview ? 13 : 16} color="white" /></View>}
  </Pressable>;
  function frame(large: boolean) {
    const zoom = large && pan ? 2 : selected && (!preview || large) ? 1.8 : 1;
    const px = selected ? selected[1] / 360 : .5;
    const py = selected ? selected[2] / 180 : .5;
    const dx = large && pan ? pan[0] : clamp(px * zoom - .5, 0, zoom - 1);
    const dy = large && pan ? pan[1] : clamp(py * zoom - .5, 0, zoom - 1);
    // A mobile enlargement has extra height, so a wide drawing can use the
    // full phone width. All text is outside the bitmap.
    const limit = large ? Math.max(175, Math.min(470, height - 250)) : maxHeight;
    const w = large ? dialogWidth : inlineWidth;
    const h = w / ratio;
    const regions = pins.map(([label, x, y], i) => ({
      id: String(i), x: x / 3.6, y: y / 1.8, label, description: label, number: String(i + 1),
    })).filter(r => zoom === 1 || r.id === String(active));
    const showMarkers = !!regions.length && (!preview || large);
    return <View style={[s.frame, { backgroundColor, maxWidth: limit * ratio, aspectRatio: ratio }]}
      onLayout={e => (large ? setDialogWidth : setInlineWidth)(e.nativeEvent.layout.width)}>
      <Image source={image} testID={large ? "scene-detail-image" : "scene-image"}
        resizeMode="stretch" accessibilityLabel={scene.title} onError={() => setFailed(true)}
        style={{ position: "absolute", width: `${zoom * (tile ? columns : 1) * 100}%`, height: `${zoom * (tile ? rows : 1) * 100}%`,
          top: `${-(dy + (tile?.row ?? 0) * zoom) * 100}%`, left: `${-(dx + (tile?.column ?? 0) * zoom) * 100}%` }} />
      {!large && showMarkers && expand}
      {w > 0 && showMarkers && <MarkerLayer box={{ width: w, height: h, imageWidth: w }}
        frame={{ width: zoom * w, height: zoom * h, top: -dy * h, left: -dx * w }}
        regions={regions} selected={active === undefined ? undefined : String(active)}
        testIDPrefix={large ? "scene-large-pin-" : "scene-pin-"} tipPrefix={large ? "scene-large-tip-" : "scene-tip-"}
        showNames spokenRegions={spoken ? regions.map(r => r.id) : undefined}
        onSelect={id => change(Number(id))} />}
    </View>;
  }
  function direction(icon: "arrow-left" | "arrow-right" | "arrow-up" | "arrow-down", label: string, x: number, y: number) {
    if (!pan) return null;
    const dx = clamp(pan[0] + x, 0, 1), dy = clamp(pan[1] + y, 0, 1);
    const disabled = pan[0] === dx && pan[1] === dy;
    return <Pressable accessibilityRole="button" disabled={disabled} accessibilityLabel={label}
      onPress={() => setPan([dx, dy])} style={s.direction}>
      <Feather name={icon} color={disabled ? "#6B8292" : C.accent.focus} size={20} />
    </Pressable>;
  }
  if (failed || !image) return <Text accessibilityLiveRegion="polite" style={s.caption}>{scene.title} · Figuren kunne ikke vises.</Text>;
  return <View style={[s.wrap, preview && s.preview]} testID="scene-figure">
    <View style={[s.surface, { backgroundColor }]}>
      {frame(false)}
      {(preview || !pins.length) && expand}
    </View>
    {!preview && readings}
    {!preview && !question && <Text style={s.caption}>{scene.title}</Text>}
    {!preview && pins.length > 0 && <View style={s.controls}>
      {labels}
      <Pressable style={s.direction} testID="scene-enlarge" accessibilityRole="button"
        accessibilityLabel="Forstør illustration" onPress={() => open(true)}>
        <Feather name="maximize-2" size={18} color={C.accent.focus} />
      </Pressable>
    </View>}
    {dialog && <SetupDialog visible testID="scene-dialog" maxWidth={880} title={scene.title} onClose={() => { open(false); setPan(undefined); }}>
      {frame(true)}
      <View style={s.controls}>
        {direction("arrow-left", "Se længere til venstre", -.25, 0)}
        {direction("arrow-up", "Se længere oppe", 0, -.25)}
        <Pressable testID="scene-zoom" accessibilityRole="button" style={s.direction}
          accessibilityLabel={pan || selected ? "Vis hele figuren" : "Forstør to gange"}
          onPress={() => { select(undefined); setPan(pan || selected ? undefined : [.5, .5]); }}>
          <Feather name={pan || selected ? "zoom-out" : "zoom-in"} size={20} color={C.accent.focus} />
          {!pan && <Text style={s.emphasis}>{selected ? "Vis hele figuren" : "2×"}</Text>}
        </Pressable>
        {direction("arrow-down", "Se længere nede", 0, .25)}
        {direction("arrow-right", "Se længere til højre", .25, 0)}
      </View>
      {readings}
      {pins.length > 0 && labels}
      {original ? <View>
        <Text style={s.caption}>{original.attribution.creator}</Text>
        <Pressable accessibilityRole="link" style={s.reset}
          onPress={() => void Linking.openURL(original.attribution.licenseUrl).catch(() => undefined)}>
          <Text style={s.emphasis}>{original.attribution.license} ↗</Text>
        </Pressable>
        {(!question || revealed) && <Text style={s.caption}>{original.attribution.changes}</Text>}
        {(!question || revealed) && <Pressable accessibilityRole="link" style={s.reset}
          onPress={() => void Linking.openURL(original.attribution.sourceUrl).catch(() => undefined)}>
          <Text style={s.emphasis}>Original illustration ↗</Text>
        </Pressable>}
      </View> : <Text style={s.caption}>FlashMedic · Skematisk illustration</Text>}
    </SetupDialog>}
  </View>;
}
const s = StyleSheet.create({
  wrap: { gap: 5, width: "100%", alignSelf: "center", maxWidth: 800, minWidth: 0 },
  preview: { width: 92, flexShrink: 0 },
  surface: { width: "100%", minHeight: 44, overflow: "hidden", borderRadius: 12, justifyContent: "center" },
  frame: { alignSelf: "center", width: "100%", overflow: "hidden", borderRadius: 8, position: "relative" },
  expand: { right: 4, top: 4, position: "absolute", padding: 5, borderRadius: 7, backgroundColor: "#142D3BE0" },
  readings: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-evenly", gap: 8 },
  reading: { alignItems: "center", flexShrink: 1 },
  value: { fontWeight: "700", fontSize: 15, lineHeight: 20, color: C.text.primary },
  labels: { flexShrink: 1, flexDirection: "row", flexWrap: "wrap", justifyContent: "center", columnGap: 12 },
  label: { flexDirection: "row", alignItems: "center", gap: 5, minHeight: 44, maxWidth: "100%" },
  labelText: { color: C.text.primary, fontSize: 14, lineHeight: 19, fontWeight: "500", flexShrink: 1 },
  badge: { width: 22, height: 22, borderRadius: 11, backgroundColor: "#285262", alignItems: "center", justifyContent: "center" },
  chosenBadge: { backgroundColor: "#995005", borderColor: "#FFF", borderWidth: 1.5 },
  index: { color: "white", fontWeight: "700", fontSize: 14, lineHeight: 17 },
  caption: { color: C.text.secondary, textAlign: "center", fontSize: 13, lineHeight: 18 },
  emphasis: { color: C.accent.focus, fontSize: 15, fontWeight: "600", textDecorationLine: "underline" },
  controls: { flexDirection: "row", justifyContent: "center", flexWrap: "wrap" },
  direction: { minWidth: 44, minHeight: 44, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 7 },
  reset: { alignSelf: "center", minHeight: 44, flexDirection: "row", alignItems: "center", gap: 7 },
});
