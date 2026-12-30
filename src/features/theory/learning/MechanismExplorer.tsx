import React, { useEffect, useRef, useState } from "react";
import { Animated, Easing, Image, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions, type ViewStyle } from "react-native";
import { useReducedMotionPreference } from "../../../ui/motion";
import { accumulation, mechanismCanvas, mechanisms, mechanismView, palette, type FrameVisual, type MechanismFrame, type MechanismId, type Shape } from "./mechanismModels";

import { Feather } from "@expo/vector-icons";
import { SetupDialog } from "../../../ui/primitives";
import { FocusRing } from "./Illustration";
import { illustrations } from "./illustrations";
import { DanishImageTerms, danishImageTerms } from "./DanishImageTerms";

const duration = 440;

type Art = Extract<FrameVisual, { kind: "art" }>;
function SourcePicture({ visual, width, maxHeight, reduced, large = false }: { visual: Art; width: number; maxHeight: number; reduced: boolean; large?: boolean }) {
  const asset = illustrations[visual.id];
  const focus = visual.focus;
  const { x, y, diameter } = mechanismView(asset, width, maxHeight, focus, large);
  const opacity = useRef(new Animated.Value(1)).current;
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setFailed(false);
    if (reduced || large) { opacity.setValue(1); return; }
    opacity.setValue(0.55);
    const animation = Animated.timing(opacity, { toValue: 1, duration: 230, useNativeDriver: true });
    animation.start();
    return () => animation.stop();
  }, [visual.id, opacity, reduced, large]);
  return <Animated.View style={{ width: x.viewport, height: y.viewport, opacity, overflow: "hidden", backgroundColor: asset.canvasColor ?? "#FFFFFF", borderRadius: 8 }}>
    <Image source={asset.image} resizeMode="contain" accessibilityLabel={asset.alt}
      testID={`mechanism-art-${visual.id}`} onError={() => setFailed(true)}
      style={{ position: "absolute", left: x.offset, top: y.offset, width: x.size, height: y.size }} />
    {focus && <FocusRing testID="mechanism-focus" width={diameter}
      left={x.ringStart} top={y.ringStart} />}
    {failed && <View style={[StyleSheet.absoluteFill, { backgroundColor: "#102C35", justifyContent: "center", padding: 8 }]}>
      <Text style={{ color: "#FFFFFF" }}>Billedet kunne ikke indlæses. Forklaringen kan stadig læses.</Text></View>}
  </Animated.View>;
}


function ShapeLayer({ shape, scale, reduced }: { shape: Shape; scale: number; reduced: boolean }) {
  const values = useRef({
    left: new Animated.Value(shape.x * scale),
    top: new Animated.Value(shape.y * scale),
    width: new Animated.Value(shape.w * scale),
    height: new Animated.Value(shape.h * scale),
    opacity: new Animated.Value(shape.opacity ?? 1),
  }).current;
  const previousScale = useRef(scale);
  const { x, y, w, h, opacity = 1, motion } = shape;
  useEffect(() => {
    const targets = { left: x * scale, top: y * scale, width: w * scale, height: h * scale, opacity };
    const immediate = reduced || !motion || previousScale.current !== scale;
    previousScale.current = scale;
    const keys = Object.keys(targets) as (keyof typeof targets)[];
    if (immediate) {
      keys.forEach(key => values[key].setValue(targets[key]));
      return;
    }
    const animation = Animated.parallel(keys.map(key => Animated.timing(values[key], {
      toValue: targets[key], duration, easing: Easing.inOut(Easing.cubic), useNativeDriver: false,
    })));
    animation.start();
    return () => animation.stop();
  }, [x, y, w, h, opacity, motion, scale, reduced, values]);
  const geometry: ViewStyle = {
    position: "absolute", left: x * scale, top: y * scale,
    width: w * scale, height: h * scale, opacity,
  };
  if (shape.kind === "text") {
    return <View style={[geometry, s.figureText]}>
      <Text allowFontScaling={false} style={{ color: shape.fill, fontSize: (shape.font ?? 14) * scale, lineHeight: ((shape.font ?? 14) + 2) * scale, textAlign: "center", fontWeight: "600" }}>{shape.text}</Text>
    </View>;
  }
  const paint: ViewStyle = {
    backgroundColor: shape.fill, borderColor: shape.stroke,
    borderWidth: shape.stroke ? Math.max(1, scale) : 0,
    borderRadius: shape.kind === "dot" ? 999 : (shape.radius ?? 1) * scale,
    ...(shape.rotation === undefined ? {} : { transform: [{ rotate: `${shape.rotation}deg` }] }),
  };
  return motion
    ? <Animated.View testID={`mechanism-shape-${shape.id}`} style={[geometry, paint, values]} />
    : <View testID={`mechanism-shape-${shape.id}`} style={[geometry, paint]} />;
}

/** User-controlled comparison of published source figures; only the mathematical curve is generated locally. */
export function MechanismExplorer({ id, expanded, onToggle, spoken, compactDetails = false }: {
  id: MechanismId; expanded: boolean; onToggle: () => void; spoken?: readonly string[]; compactDetails?: boolean;
}) {
  const model = mechanisms[id];
  const cue = model.frames.findIndex((_, i) => spoken?.includes("frame:" + i));
  const [selected, setSelected] = useState(Math.max(cue, 0));
  // A tap may override the current cue. Only a change of narrated frame
  // (including seeking backwards) should follow the voice again.
  useEffect(() => {
    if (cue >= 0) setSelected(cue);
  }, [cue]);
  const [width, setWidth] = useState(280);
  const reduced = useReducedMotionPreference();
  const current: MechanismFrame = model.frames[selected] ?? model.frames[0];
  const visual = current.visual;
  const asset = visual.kind === "art" ? illustrations[visual.id] : undefined;
  const [showSource, setShowSource] = useState(false);
  const [dialogWidth, setDialogWidth] = useState(0);
  const [linkError, setLinkError] = useState(false);
  const { height, width: windowWidth, fontScale } = useWindowDimensions();
  const maxHeight = windowWidth >= 1000 && height >= 720 ? 260 : height < 700 ? 128 : 138;
  const scale = width / mechanismCanvas.width;
  return <View style={s.wrap} testID="learning-mechanism">
    <Text style={s.task}>{model.task}</Text>
    <View testID="mechanism-canvas" accessible accessibilityRole="image" accessibilityLabel={current.description}
      onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
      style={[s.canvas, visual.kind === "art" && { aspectRatio: undefined, height: maxHeight, alignItems: "center", justifyContent: "center" }]}>
      {visual.kind === "art" ? <SourcePicture visual={visual} width={width} maxHeight={maxHeight} reduced={reduced} /> :
        <View pointerEvents="none" style={StyleSheet.absoluteFill} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {accumulation(visual.additions).map(shape => <ShapeLayer key={shape.id} shape={shape} scale={scale} reduced={reduced} />)}
        </View>}
    </View>
    <View style={s.controls}>
      {model.frames.map((frame, i) => <Pressable key={frame.label} testID={`mechanism-control-${i}`}
        accessibilityRole="button" accessibilityState={{ selected: i === selected }}
        {...(Platform.OS === "web" && { "aria-pressed": i === selected })}
        onPress={() => { setSelected(i); setLinkError(false); }}
        style={({ pressed }) => [s.control, i === selected && s.selected, pressed && s.pressed]}>
        <Text testID={i === cue && i === selected ? "spoken-mechanism-frame" : undefined}
          style={[s.controlText, i === selected && s.selectedText]}>{frame.label}</Text>
      </Pressable>)}
    </View>
    {compactDetails ? <>
      <View style={s.compactFooter}>
        <ScrollView style={{flex:1,height:Math.ceil(66*Math.max(1,fontScale)),flexGrow:1}} nestedScrollEnabled
          keyboardShouldPersistTaps="handled" accessibilityLabel="Forklaring">
          <Text testID="mechanism-takeaway" accessibilityLiveRegion="polite" style={s.takeaway}>{current.takeaway}</Text>
        </ScrollView>
        <Pressable accessibilityRole="button" accessibilityLabel={expanded?"Skjul faglig oversigt":"Vis faglig oversigt"}
          accessibilityState={{expanded}} testID="mechanism-overview" onPress={onToggle} style={s.sourceButton}>
          <Feather name="list" size={18} color="#AFECE2"/>
        </Pressable>
        {asset && <Pressable accessibilityRole="button" accessibilityLabel="Forstør og vis kilde"
          accessibilityHint="Forklaring, illustration, danske betegnelser og licens" testID="mechanism-source"
          onPress={()=>setShowSource(true)} style={s.sourceButton}><Feather name="info" size={18} color="#AFECE2"/></Pressable>}
      </View>
      {visual.kind!=="art" && <Text style={s.note}>Tænkt regneeksempel · ingen bestemt medicin</Text>}
    </> : <>
      <Text testID="mechanism-takeaway" accessibilityLiveRegion="polite" style={s.takeaway}>{current.takeaway}</Text>
      <Text style={s.note}>{visual.kind === "art" && visual.focus?.label &&
        <Text style={s.focusLabel}>{visual.focus.label} · </Text>}{visual.kind === "art" ? visual.caption : "Tænkt regneeksempel · ingen bestemt medicin"}</Text>
      <View style={s.footer}>
        {asset && <Text style={s.credit}>{asset.attribution.creator} · {asset.attribution.license}</Text>}
        <Pressable accessibilityRole="button" accessibilityState={{ expanded }} onPress={onToggle} style={s.toggle}>
          <Text style={s.toggleText}>{expanded ? "Skjul faglig oversigt" : "Vis faglig oversigt"}</Text>
        </Pressable>
        {asset && <Pressable accessibilityRole="button" accessibilityLabel="Forstør og vis kilde" testID="mechanism-source" onPress={() => setShowSource(true)} style={s.sourceButton}>
          <Feather name="maximize-2" size={17} color="#AFECE2" /></Pressable>}
        {visual.kind === "art" && danishImageTerms[visual.id] && <Pressable accessibilityRole="button" onPress={() => setShowSource(true)} style={s.toggle}><Text style={s.toggleText}>Danske betegnelser</Text></Pressable>}
      </View>
    </>}
    {asset && visual.kind === "art" && <SetupDialog visible={showSource} title={asset.title} onClose={() => setShowSource(false)} maxWidth={850} testID="mechanism-source-dialog">
      <View onLayout={e => setDialogWidth(e.nativeEvent.layout.width)} style={{ alignItems: "center" }}>
        <SourcePicture visual={visual} width={dialogWidth || 280} maxHeight={Math.max(180, Math.min(520, height - 250))} reduced={reduced} large />
      </View>
      {visual.focus?.label && <Text style={s.focusLabel}>{visual.focus.label}</Text>}
      <Text style={s.note}>{visual.caption}</Text>
      <DanishImageTerms id={visual.id} />
      {visual.sourceNote && <Text style={s.note}>{visual.sourceNote}</Text>}
      <Text style={s.note}>{asset.attribution.title}</Text>
      <Text style={s.note}>{asset.attribution.creator} · {asset.attribution.license}</Text>
      <Text style={s.note}>{asset.attribution.changes}</Text>
      <Pressable accessibilityRole="link" onPress={() => void Linking.openURL(asset.attribution.sourceUrl).catch(() => setLinkError(true))} style={s.toggle}><Text style={s.toggleText}>Original illustration ↗</Text></Pressable>
      <Pressable accessibilityRole="link" onPress={() => void Linking.openURL(asset.attribution.licenseUrl).catch(() => setLinkError(true))} style={s.toggle}><Text style={s.toggleText}>Læs licensen ↗</Text></Pressable>
      {linkError && <Text style={s.note}>Linket kunne ikke åbnes.</Text>}
    </SetupDialog>}
  </View>;
}
const s = StyleSheet.create({
  wrap: { gap: 6, maxWidth: 450, width: "100%", alignSelf: "center" },
  task: { color: "#C9DFE5", fontSize: 14, lineHeight: 20 },
  canvas: { width: "100%", aspectRatio: mechanismCanvas.width / mechanismCanvas.height, backgroundColor: "#102C35", borderRadius: 12, overflow: "hidden" },
  figureText: { alignItems: "center", justifyContent: "center" },
  controls: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  control: { flexGrow: 1, flexBasis: 0, minWidth: 78, minHeight: 44, paddingHorizontal: 7, paddingVertical: 8, borderRadius: 9, borderWidth: 1, borderColor: "#577682", alignItems: "center", justifyContent: "center" },
  selected: { backgroundColor: "#233D46", borderColor: "#FFD260" },
  pressed: { opacity: 0.78 },
  controlText: { color: "#D6E8EE", fontSize: 13, lineHeight: 18, fontWeight: "600", textAlign: "center" },
  selectedText: { color: "#FFD260", textDecorationLine: "underline" },
  takeaway: { borderLeftWidth: 2, borderLeftColor: palette.signal, paddingLeft: 9, fontSize: 15, lineHeight: 21, color: "#E5F6F1", fontWeight: "600" },
  compactFooter: {flexDirection:"row",alignItems:"flex-start",gap:4},
  sourceButton: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  credit: { flex: 1, minWidth: 60, color: "#A9BCC4", fontSize: 10, lineHeight: 14 },
  footer: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", justifyContent: "space-between", columnGap: 4 },
  focusLabel: { color: "#FFD260", fontWeight: "600" },
  note: { color: "#ADC4CE", fontSize: 12, lineHeight: 17, flexShrink: 1 },
  toggle: { minHeight: 44, justifyContent: "center" },
  toggleText: { color: "#AFECE2", fontSize: 13, lineHeight: 18, fontWeight: "600" },
});
