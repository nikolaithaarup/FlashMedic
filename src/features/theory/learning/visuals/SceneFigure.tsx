import React, { useMemo, useState } from "react";
import { Image, Linking, Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ColorTokens as C } from "../../../../../constants/theme";
import { SetupDialog } from "../../../../ui/primitives";
import { MarkerLayer } from "../Illustration";
import { focusImage, imageBox, imageFrame, panImage, wholeImage, type ImageView } from "../imageViewport";
import { ContextChart } from "./ContextChart";
import { scenePlate, sceneRegions } from "./plates";
import type { Scene } from "./types";

type Props = {
  scene: Scene;
  maxHeight: number;
  question?: boolean;
  revealed?: boolean;
  preview?: boolean;
  spoken?: readonly string[];
};

function Readings({ scene, spoken }: Pick<Props, "scene" | "spoken">) {
  return <View style={s.readings}>{scene.readings?.map(([label, value], i) => {
    const lit = spoken?.includes("reading:" + i);
    return <View key={i} testID={lit ? "spoken-reading" : undefined} style={[s.reading, lit && s.gold]}>
      <Text style={[s.readingLabel, lit && s.dark]}>{label}</Text>
      <Text style={[s.value, lit && s.dark]}>{value}</Text>
    </View>;
  })}</View>;
}

function CaseData({ scene, preview, spoken }: Props) {
  const [dialog, open] = useState(false);
  return <View style={[s.wrap, preview && s.preview]} testID="scene-figure">
    <Pressable testID="scene-open" accessibilityRole="button" accessibilityLabel={"Vis " + scene.title}
      onPress={() => open(true)} style={s.sheet}>
      <View style={s.sheetTitle}>
        <Feather name="clipboard" color={C.accent.focus} size={16} />
        {!preview && <Text style={s.sheetName}>{scene.title}</Text>}
        <Feather name="maximize-2" color={C.accent.focus} size={16} />
      </View>
      {!preview && <Readings scene={scene} spoken={spoken} />}
    </Pressable>
    {dialog && <SetupDialog visible testID="scene-dialog" title={scene.title} maxWidth={680} onClose={() => open(false)}>
      <Readings scene={scene} spoken={spoken} />
    </SetupDialog>}
  </View>;
}

export function SceneFigure(props: Props) {
  const { scene, maxHeight, preview } = props;
  if (scene.art.startsWith("chart-")) return <ContextChart scene={scene} spoken={props.spoken} maxHeight={maxHeight} preview={preview} />;
  if (scene.art === "data") return <CaseData {...props} />;
  return <MedicalFigure key={scene.art + scene.title} {...props} />;
}

function MedicalFigure({ scene, maxHeight, question, revealed, preview, spoken }: Props) {
  const [dialog, open] = useState(false);
  const [active, select] = useState<string>();
  const [pan, setPan] = useState<ImageView>();
  const [inlineWidth, setInlineWidth] = useState(0);
  const [dialogWidth, setDialogWidth] = useState(0);
  const [failed, setFailed] = useState(false);
  const { height } = useWindowDimensions();
  const original = scenePlate(scene);
  const testing = question && !revealed;
  const pins = useMemo(() => testing ? [] : sceneRegions(scene), [testing, scene]);
  if (failed || !original) return <Text accessibilityLiveRegion="polite" style={s.caption}>{scene.title} · Figuren kunne ikke vises.</Text>;
  const selected = pins.find(p => p.id === active);
  const narrated = pins.filter(p => spoken?.includes(p.id));
  const targets = selected && !narrated.includes(selected) ? [selected, ...narrated] : narrated;
  const backgroundColor = original.canvasColor ?? "#EDF2F2";
  const change = (id: string) => {
    select(id === active ? undefined : id);
    setPan(undefined);
  };
  const labels = <View style={s.labels}>
    {pins.map((pin, i) => {
      const reading = spoken?.includes(pin.id);
      const chosen = pin.id === active;
      return <Pressable key={pin.id} accessibilityRole="button"
        accessibilityLabel={"Vis " + pin.label} accessibilityState={{ selected: chosen }}
        onPress={() => change(pin.id)} testID={"scene-label-" + i} style={[s.label, chosen && s.chosenBadge, reading && s.gold]}>
        <Text style={[s.labelText, reading && s.dark]}>{String.fromCharCode(65 + i)} · {pin.label}</Text>
      </Pressable>;
    })}
  </View>;
  const expand = <Pressable testID="scene-open" accessibilityRole="button"
    accessibilityLabel={"Forstør figur · " + scene.title} style={StyleSheet.absoluteFill} onPress={() => open(true)}>
    {(preview || !pins.length) && <View style={s.expand}><Feather name="maximize-2" size={preview ? 13 : 16} color="white" /></View>}
  </Pressable>;
  const largeBox = imageBox(original, dialogWidth || inlineWidth || 320, Math.min(480, Math.max(175, height - 250)));
  function frame(large: boolean) {
    if (!original) return null;
    const bounds = large ? largeBox : imageBox(original, inlineWidth || (preview ? 92 : 320), maxHeight);
    const show = !!pins.length && (!preview || large);
    const view = large && pan ? pan : show && targets.length ? focusImage(bounds, targets) : wholeImage;
    const rect = imageFrame(bounds, view);
    return <View style={[s.frame, { backgroundColor, height: bounds.height }]}
      onLayout={e => (large ? setDialogWidth : setInlineWidth)(e.nativeEvent.layout.width)}>
      <Image source={original.image} testID={large ? "scene-detail-image" : "scene-image"}
        resizeMode="contain" accessibilityLabel={scene.title} onError={() => setFailed(true)}
        style={[{ position: "absolute" }, rect]} />
      {!large && show && expand}
      {show && <MarkerLayer box={bounds} frame={rect} regions={pins} selected={active}
        testIDPrefix={large ? "scene-large-pin-" : "scene-pin-"} tipPrefix={large ? "scene-large-tip-" : "scene-tip-"}
        showNames spokenRegions={spoken} onSelect={change} />}
    </View>;
  }
  function direction(icon: "arrow-left" | "arrow-right" | "arrow-up" | "arrow-down", label: string, x: number, y: number) {
    if (!pan) return null;
    const next = panImage(largeBox, pan, x, y);
    const from = imageFrame(largeBox, pan), to = imageFrame(largeBox, next);
    const disabled = Math.abs(from.top - to.top) + Math.abs(from.left - to.left) < .01;
    return <Pressable accessibilityRole="button" disabled={disabled} accessibilityLabel={label}
      onPress={() => setPan(next)} style={s.direction}>
      <Feather name={icon} color={disabled ? "#6B8292" : C.accent.focus} size={20} />
    </Pressable>;
  }
  const credit = original.attribution;
  const zoomed = pan ? pan.zoom > 1 : targets.length > 0;
  return <View style={[s.wrap, preview && s.preview]} testID="scene-figure">
    <View style={[s.surface, { backgroundColor }]}>
      {frame(false)}
      {(preview || !pins.length) && expand}
    </View>
    {!preview && scene.readings && <Readings scene={scene} spoken={spoken} />}
    {!preview && !question && <Text style={s.caption}>{scene.title}</Text>}
    {!preview && pins.length > 0 && <View style={s.controls}>
      {labels}
      <Pressable style={s.direction} testID="scene-enlarge" accessibilityRole="button"
        accessibilityLabel="Forstør illustration" onPress={() => open(true)}>
        <Feather name="maximize-2" size={18} color={C.accent.focus} />
      </Pressable>
    </View>}
    {!preview && selected?.detail && <Text style={s.detail}>{selected.detail}</Text>}
    {dialog && <SetupDialog visible testID="scene-dialog" maxWidth={880} title={scene.title} onClose={() => { open(false); setPan(undefined); }}>
      {frame(true)}
      <View style={s.controls}>
        {zoomed && direction("arrow-left", "Se længere til venstre", -.25, 0)}
        {zoomed && direction("arrow-up", "Se længere oppe", 0, -.25)}
        <Pressable testID="scene-zoom" accessibilityRole="button" style={s.direction}
          accessibilityLabel={zoomed ? "Vis hele figuren" : "Forstør to gange"}
          onPress={() => { select(undefined); setPan(zoomed ? wholeImage : { ...wholeImage, zoom: 2 }); }}>
          <Feather name={zoomed ? "zoom-out" : "zoom-in"} size={20} color={C.accent.focus} />
          <Text style={s.emphasis}>{zoomed ? "Vis hele figuren" : "2×"}</Text>
        </Pressable>
        {zoomed && direction("arrow-down", "Se længere nede", 0, .25)}
        {zoomed && direction("arrow-right", "Se længere til højre", .25, 0)}
      </View>
      {scene.readings && <Readings scene={scene} spoken={spoken} />}
      {pins.length > 0 && labels}
      {selected?.detail && <Text style={s.detail}>{selected.detail}</Text>}
      <Text style={s.caption}>{testing ? credit.creator : credit.title + " · " + credit.creator}</Text>
      {!testing && <Text style={s.caption}>{credit.changes}</Text>}
      <View style={s.controls}>
        <Pressable accessibilityRole="link" style={s.reset} onPress={() => void Linking.openURL(credit.licenseUrl).catch(() => undefined)}>
          <Text style={s.emphasis}>{credit.license} ↗</Text>
        </Pressable>
        {!testing && <Pressable accessibilityRole="link" style={s.reset} onPress={() => void Linking.openURL(credit.sourceUrl).catch(() => undefined)}>
          <Text style={s.emphasis}>Original illustration ↗</Text>
        </Pressable>}
      </View>
    </SetupDialog>}
  </View>;
}
const s = StyleSheet.create({
  wrap: { gap: 5, width: "100%", alignSelf: "center", maxWidth: 800, minWidth: 0 },
  preview: { width: 92, flexShrink: 0 },
  surface: { width: "100%", minHeight: 44, overflow: "hidden", borderRadius: 12, justifyContent: "center" },
  frame: { alignSelf: "center", width: "100%", overflow: "hidden", borderRadius: 8, position: "relative" },
  expand: { right: 4, top: 4, position: "absolute", padding: 5, borderRadius: 7, backgroundColor: "#142D3BE0" },
  sheet: { padding: 10, gap: 7, borderRadius: 12, backgroundColor: "#112E3B", borderColor: "#315563", borderWidth: 1, minHeight: 44, justifyContent: "center" },
  sheetTitle: { flexDirection: "row", alignItems: "center", gap: 9, justifyContent: "space-between" },
  sheetName: { flex: 1, color: C.accent.focus, fontSize: 13, lineHeight: 17, fontWeight: "600" },
  readings: { flexDirection: "row", flexWrap: "wrap", alignItems: "stretch", gap: 5 },
  reading: { flexBasis: 80, flexGrow: 1, justifyContent: "center", paddingVertical: 5, paddingHorizontal: 6, backgroundColor: "#1C3B4B", borderRadius: 8 },
  readingLabel: { color: "#C1D4DF", fontSize: 12, lineHeight: 16 },
  value: { fontWeight: "700", fontSize: 15, lineHeight: 20, color: C.text.primary, fontVariant: ["tabular-nums"] },
  labels: { flexShrink: 1, flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 4 },
  label: { alignItems: "center", justifyContent: "center", paddingHorizontal: 6, minHeight: 44, maxWidth: "100%", minWidth: 44, borderRadius: 7, borderWidth: 1.5, borderColor: "transparent" },
  labelText: { color: C.accent.focus, fontSize: 13, lineHeight: 18, fontWeight: "600", flexShrink: 1 },
  detail: { color: "#BDCBD3", fontSize: 14, lineHeight: 21 },
  chosenBadge: { backgroundColor: C.accent.selected, borderColor: C.accent.focus },
  gold: { backgroundColor: "#FFD260", borderColor: "#FFFFFF" },
  dark: { color: "#102631" },
  caption: { color: C.text.secondary, textAlign: "center", fontSize: 13, lineHeight: 18 },
  emphasis: { color: C.accent.focus, fontSize: 15, fontWeight: "600", textDecorationLine: "underline" },
  controls: { flexDirection: "row", justifyContent: "center", flexWrap: "wrap" },
  direction: { minWidth: 44, minHeight: 44, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 7 },
  reset: { alignSelf: "center", minHeight: 44, flexDirection: "row", alignItems: "center", gap: 7 },
});
