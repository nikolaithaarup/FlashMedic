import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View, type ViewStyle } from "react-native";
import { ColorTokens as C } from "../../../../constants/theme";
import {
  arrowHead, ATRIAL_ARROWS, AV_DELAY_ANNOTATION, BRANCH_PATHS, CALLOUTS, CHAMBER_LABELS,
  CONDUCTION_COLORS as colors, CONDUCTION_SIZE, CONDUCTION_STAGE_LABELS,
  CONDUCTION_TARGETS, CONTRACTION_ARROWS, conductionDescription,
  conductionLayerOpacity, HIS_PATH, PURKINJE_PATHS, QUIZ_CALLOUTS,
  type ConductionDiagramProps, type ConductionTarget, type DiagramPoint,
} from "./conductionDiagramModel";

export type { ConductionDiagramProps, ConductionTarget } from "./conductionDiagramModel";

function NativeTrace({ points, color, scale, width = 3, arrow = false, opacity = 1 }: {
  points: readonly DiagramPoint[]; color: string; scale: number; width?: number; arrow?: boolean; opacity?: number;
}) {
  const lines = arrow ? [points, arrowHead(points)] : [points];
  return <View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity }]}>
    {lines.map((line, lineIndex) => line.slice(1).map((point, index) => {
      const previous = line[index];
      const x1 = previous[0] * scale, x2 = point[0] * scale;
      const y1 = previous[1] * scale, y2 = point[1] * scale;
      const length = Math.hypot(x2 - x1, y2 - y1);
      const thickness = Math.max(1.2, width * scale);
      return <View key={`${lineIndex}-${index}`} style={{ position: "absolute", left: (x1 + x2 - length) / 2,
        top: (y1 + y2 - thickness) / 2, width: length + 0.5, height: thickness, borderRadius: thickness / 2,
        backgroundColor: color, transform: [{ rotate: Math.atan2(y2 - y1, x2 - x1) + "rad" }] }} />;
    }))}
  </View>;
}

const nativeChambers = [
  { left: 87, top: 62, width: 109, height: 84, radius: 34 },
  { left: 210, top: 65, width: 105, height: 81, radius: 32 },
  { left: 94, top: 154, width: 117, height: 109, radius: 38 },
  { left: 214, top: 154, width: 102, height: 125, radius: 45 },
] as const;

/** Readable native schematic using Views and Text, with no HTML/SVG dependency. */
export function ConductionDiagram({ stage, interactive = false, selected, onSelect, compact = false }: ConductionDiagramProps) {
  const [width, setWidth] = useState(0);
  const [focused, setFocused] = useState<ConductionTarget>();
  const scale = width / CONDUCTION_SIZE.width;
  const electrical = interactive ? colors.neutral : colors.electrical;
  const layerOpacity = (layer: typeof stage) => conductionLayerOpacity(stage, layer, interactive);
  const mechanical = !interactive && stage === "contraction";
  const activeCallout = !interactive ? CALLOUTS[stage] : undefined;
  const atPoint = (point: DiagramPoint): ViewStyle => ({ left: point[0] * scale, top: point[1] * scale });

  return <View style={[s.wrap, compact && s.compact]}>
    <View style={s.orientation} accessible={false}>
      <Text style={s.orientationText}>Patientens højre</Text>
      <Text style={s.orientationText}>Patientens venstre</Text>
    </View>
    <View style={s.figure} onLayout={event => setWidth(event.nativeEvent.layout.width)}>
      <View style={StyleSheet.absoluteFill} accessible accessibilityRole="image"
        accessibilityLabel={conductionDescription(stage, interactive, selected)} testID="narration-conduction-diagram">
        {width > 0 && <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          {nativeChambers.map((chamber, index) => <View key={index} style={{ position: "absolute",
            left: chamber.left * scale, top: chamber.top * scale, width: chamber.width * scale, height: chamber.height * scale,
            backgroundColor: colors.cavity, borderRadius: chamber.radius * scale, borderWidth: 7 * scale,
            borderColor: colors.muscle }} />)}
          <NativeTrace points={[[201, 78], [201, 142]]} scale={scale} color={colors.outline} width={2} />
          <NativeTrace points={[[199, 154], [197, 187], [209, 229], [232, 272]]} scale={scale} color={colors.outline} width={2} />
          <NativeTrace points={[[94, 150], [185, 150]]} scale={scale} color={colors.outline} width={2} />
          <NativeTrace points={[[216, 150], [310, 150]]} scale={scale} color={colors.outline} width={2} />

          {nativeChambers.slice(0, 2).map((chamber, index) => <View key={`atrial-field-${index}`} style={{ position: "absolute",
            left: chamber.left * scale, top: chamber.top * scale, width: chamber.width * scale, height: chamber.height * scale,
            borderRadius: chamber.radius * scale, borderWidth: 9 * scale, borderColor: electrical, opacity: layerOpacity("atria") * 0.28 }} />)}
          {ATRIAL_ARROWS.map((points, index) => <NativeTrace key={`atrial-${index}`} points={points} scale={scale} color={electrical}
            width={2.8} arrow opacity={layerOpacity("atria")} />)}
          <NativeTrace points={HIS_PATH} scale={scale} color={electrical} opacity={layerOpacity("his")}
            width={!interactive && stage === "his" ? 5.5 : 3.5} />
          {BRANCH_PATHS.map((points, index) => <NativeTrace key={`branch-${index}`} points={points} scale={scale} color={electrical}
            width={!interactive && stage === "branches" ? 4.5 : 3} opacity={layerOpacity("branches")} arrow={!interactive && stage === "branches"} />)}
          {PURKINJE_PATHS.map((points, index) => <NativeTrace key={`purkinje-${index}`} points={points} scale={scale} color={electrical}
            width={!interactive && stage === "purkinje" ? 3.2 : 2.4} opacity={layerOpacity("purkinje")}
            arrow={!interactive && stage === "purkinje" && index < 2} />)}

          {!interactive && CONDUCTION_TARGETS.slice(0, 2).map(target => <View key={target.id} style={[s.node,
            atPoint(target.point), { opacity: layerOpacity(target.id), backgroundColor: electrical }]}>
            {stage === target.id && <View style={[s.nodeRing, { borderColor: electrical, borderStyle: target.id === "av" ? "dashed" : "solid" }]} />}
          </View>)}

          {CHAMBER_LABELS.map(label => <Text key={label.lines.join(" ")} accessible={false}
            style={[s.chamberLabel, { left: label.point[0] * scale - 38, top: label.point[1] * scale - 12 }]}>
            {label.lines.join("\n")}
          </Text>)}

          {mechanical && <>
            {nativeChambers.slice(2).map((chamber, index) => <View key={`mechanical-field-${index}`} style={{ position: "absolute",
              left: chamber.left * scale, top: chamber.top * scale, width: chamber.width * scale, height: chamber.height * scale,
              borderRadius: chamber.radius * scale, borderWidth: 8 * scale, borderColor: C.accent.focus, opacity: 0.18 }} />)}
            {CONTRACTION_ARROWS.map((points, index) => <NativeTrace key={`contraction-${index}`} points={points}
              scale={scale} color={C.accent.focus} width={4.5} arrow />)}
          </>}

          {activeCallout && <>
            {activeCallout.leader.length > 1 && <NativeTrace points={activeCallout.leader} scale={scale} color={colors.mutedText} width={1.2} opacity={0.75} />}
            <Text accessible={false} style={[s.callout, { left: activeCallout.point[0] * scale,
              top: activeCallout.point[1] * scale - 15, color: mechanical ? C.accent.focus : electrical }]}>{CONDUCTION_STAGE_LABELS[stage]}</Text>
          </>}
          {!interactive && stage === "av" && <>
            <View style={{ position: "absolute", left: (AV_DELAY_ANNOTATION.markPoint[0] - 10) * scale,
              top: (AV_DELAY_ANNOTATION.markPoint[1] - 10) * scale, width: 20 * scale, height: 20 * scale,
              borderRadius: 4 * scale, borderWidth: 1, borderColor: electrical, backgroundColor: colors.background,
              flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 4 * scale }}>
              {[0, 1].map(bar => <View key={bar} style={{ width: 2.5 * scale, height: 9 * scale, backgroundColor: electrical }} />)}
            </View>
            <Text accessible={false} style={[s.delayLabel, { left: AV_DELAY_ANNOTATION.labelPoint[0] * scale,
              top: AV_DELAY_ANNOTATION.labelPoint[1] * scale - 11 }]}>{AV_DELAY_ANNOTATION.label}</Text>
          </>}
          {interactive && QUIZ_CALLOUTS.map(callout => <React.Fragment key={callout.target}>
            <NativeTrace points={callout.leader} scale={scale} color={colors.mutedText} width={1.2} opacity={0.75} />
            <Text accessible={false} style={[s.callout, { left: callout.point[0] * scale, top: callout.point[1] * scale - 15,
              color: selected === callout.target ? C.accent.focus : colors.text }]}>{callout.text}</Text>
          </React.Fragment>)}
        </View>}
      </View>

      {interactive && CONDUCTION_TARGETS.map(target => <Pressable key={target.id}
        testID={`narration-target-${target.id}`} accessibilityRole="button"
        accessibilityLabel={`${target.number}. ${target.label}`}
        accessibilityHint="Vælg denne struktur på hjerteskitsen"
        accessibilityState={{ selected: selected === target.id }} onPress={() => onSelect?.(target.id)}
        onFocus={() => setFocused(target.id)} onBlur={() => setFocused(undefined)}
        style={[s.target, atPoint(target.point), focused === target.id && s.focused]}>
        <View style={[s.quizMarker, selected === target.id && s.quizMarkerSelected]}>
          <Text style={s.quizMarkerText}>{target.number}</Text>
        </View>
        {selected === target.id && <View pointerEvents="none" style={s.selectionRing} />}
      </Pressable>)}
    </View>
  </View>;
}

const s = StyleSheet.create({
  wrap: { width: "100%", maxWidth: 400, minWidth: 0, alignSelf: "center", gap: 2 },
  compact: { maxWidth: 336 },
  orientation: { flexDirection: "row", justifyContent: "space-between", gap: 8, paddingHorizontal: 2 },
  orientationText: { color: colors.mutedText, fontSize: 12, lineHeight: 16, flexShrink: 1 },
  figure: { width: "100%", aspectRatio: CONDUCTION_SIZE.width / CONDUCTION_SIZE.height, position: "relative" },
  chamberLabel: { position: "absolute", width: 76, textAlign: "center", fontSize: 12, lineHeight: 14, color: colors.mutedText },
  callout: { position: "absolute", fontSize: 12, lineHeight: 16, fontWeight: "600" },
  delayLabel: { position: "absolute", fontSize: 11, lineHeight: 14, color: colors.text },
  node: { position: "absolute", width: 8, height: 8, marginLeft: -4, marginTop: -4, borderRadius: 4, alignItems: "center", justifyContent: "center" },
  nodeRing: { width: 18, height: 18, borderWidth: 1.5, borderRadius: 9 },
  target: { position: "absolute", width: 44, height: 44, minWidth: 44, minHeight: 44, marginLeft: -22, marginTop: -22,
    alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: "transparent", borderRadius: 9 },
  focused: { borderColor: C.accent.focus, backgroundColor: "rgba(94,234,212,0.12)" },
  quizMarker: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.background, borderWidth: 1.5, borderColor: colors.neutral,
    alignItems: "center", justifyContent: "center" },
  quizMarkerSelected: { borderColor: C.accent.focus },
  quizMarkerText: { color: colors.text, fontSize: 13, lineHeight: 16, fontWeight: "600" },
  selectionRing: { position: "absolute", width: 34, height: 34, borderRadius: 17, borderWidth: 1.5, borderColor: C.accent.focus },
});
