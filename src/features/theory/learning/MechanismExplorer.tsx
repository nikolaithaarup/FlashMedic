import React, { useEffect, useRef, useState } from "react";
import { Animated, Easing, Pressable, StyleSheet, Text, View, type ViewStyle } from "react-native";
import { useReducedMotionPreference } from "../../../ui/motion";
import { mechanismCanvas, mechanisms, palette, type MechanismId, type Shape } from "./mechanismModels";

const duration = 440;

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

/** User-controlled, qualitative original schematic. No dosing or patient prediction. */
export function MechanismExplorer({ id, expanded, onToggle }: { id: MechanismId; expanded: boolean; onToggle: () => void }) {
  const model = mechanisms[id];
  const [selected, setSelected] = useState(0);
  const [width, setWidth] = useState(280);
  const reduced = useReducedMotionPreference();
  const current = model.frames[selected] ?? model.frames[0];
  const scale = width / mechanismCanvas.width;
  return <View style={s.wrap} testID="learning-mechanism">
    <Text style={s.task}>{model.task}</Text>
    <View testID="mechanism-canvas" accessible accessibilityRole="image" accessibilityLabel={current.description}
      onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
      style={s.canvas}>
      <View pointerEvents="none" style={StyleSheet.absoluteFill} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {current.shapes.map(shape => <ShapeLayer key={shape.id} shape={shape} scale={scale} reduced={reduced} />)}
      </View>
    </View>
    <View style={s.controls}>
      {model.frames.map((frame, i) => <Pressable key={frame.label} testID={`mechanism-control-${i}`}
        accessibilityRole="button" accessibilityState={{ selected: i === selected }}
        onPress={() => setSelected(i)}
        style={({ pressed }) => [s.control, i === selected && s.selected, pressed && s.pressed]}>
        <Text style={[s.controlText, i === selected && s.selectedText]}>{frame.label}</Text>
      </Pressable>)}
    </View>
    <Text testID="mechanism-takeaway" accessibilityLiveRegion="polite" style={s.takeaway}>{current.takeaway}</Text>
    <View style={s.footer}>
      <Text style={s.note}>{id === "accumulation" ? "Tænkt regneeksempel" : "Principdiagram · ikke til skala"}</Text>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded }} onPress={onToggle} style={s.toggle}>
        <Text style={s.toggleText}>{expanded ? "Skjul faglig oversigt" : "Vis faglig oversigt"}</Text>
      </Pressable>
    </View>
  </View>;
}
const s = StyleSheet.create({
  wrap: { gap: 6, maxWidth: 450, width: "100%", alignSelf: "center" },
  task: { color: "#C9DFE5", fontSize: 14, lineHeight: 20 },
  canvas: { width: "100%", aspectRatio: mechanismCanvas.width / mechanismCanvas.height, backgroundColor: "#102C35", borderRadius: 12, overflow: "hidden" },
  figureText: { alignItems: "center", justifyContent: "center" },
  controls: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  control: { flexGrow: 1, flexBasis: 0, minWidth: 78, minHeight: 44, paddingHorizontal: 7, paddingVertical: 8, borderRadius: 9, borderWidth: 1, borderColor: "#577682", alignItems: "center", justifyContent: "center" },
  selected: { backgroundColor: "#21616B", borderColor: "#B7F9E8" },
  pressed: { opacity: 0.78 },
  controlText: { color: "#D6E8EE", fontSize: 13, lineHeight: 18, fontWeight: "600", textAlign: "center" },
  selectedText: { color: "#FFFFFF" },
  takeaway: { borderLeftWidth: 2, borderLeftColor: palette.signal, paddingLeft: 9, fontSize: 15, lineHeight: 21, color: "#E5F6F1", fontWeight: "600" },
  footer: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", justifyContent: "space-between", columnGap: 6 },
  note: { color: "#ADC4CE", fontSize: 12, lineHeight: 17, flexShrink: 1 },
  toggle: { minHeight: 44, justifyContent: "center" },
  toggleText: { color: "#AFECE2", fontSize: 13, lineHeight: 18, fontWeight: "600" },
});
