import React from "react";
import { Image, Linking, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { illustrations } from "../learning/illustrations";
import { CONDUCTION_STAGE_LABELS, CONDUCTION_TARGETS, STAGE_FOCUS, conductionDescription, type ConductionDiagramProps } from "./conductionDiagramModel";

export type { ConductionDiagramProps, ConductionTarget } from "./conductionDiagramModel";

/** Published anatomy with independent, cue-driven highlight overlays. */
export function ConductionDiagram({ stage, ventricularActivation = false, reducedMotion = false, interactive = false, selected, onSelect, compact = false, expanded = false, maxWidth }: ConductionDiagramProps) {
  const electrical = interactive || !ventricularActivation && !["overview", "atria", "contraction"].includes(stage);
  const asset = illustrations[electrical ? "heart-conduction" : "heart-internal"];
  const description = ventricularActivation ? "Elektrisk aktivering af begge hjertekamres muskelceller." : conductionDescription(stage, interactive, selected);
  const attributes = Platform.OS === "web" ? { dataSet: { stage, interactive, motion: "static", reducedMotion } } : {};
  return <View style={[s.wrap, compact && s.compact, expanded && s.expanded, maxWidth !== undefined && { maxWidth }]}>
    <View style={s.orientation} accessible={false}><Text style={s.orientationText}>Patientens højre</Text><Text style={s.orientationText}>Patientens venstre</Text></View>
    <View {...attributes} testID="narration-conduction-diagram" accessibilityLabel={description}
      style={s.figure}>
      <Image source={asset.image} resizeMode="contain" accessibilityLabel={asset.alt} testID="narration-source-art" style={[StyleSheet.absoluteFill, { width: "100%", height: "100%" }]} />
      {!interactive && STAGE_FOCUS[ventricularActivation ? "contraction" : stage].map(({ x, y, radius }, i) => <View key={i}
        accessible={false} pointerEvents="none" testID={`narration-focus-${i}`} style={[s.focus, {
          left: `${x-radius}%`, top: `${y-radius*383/460}%`, width: `${radius*2}%`, aspectRatio: 1,
        }]}>
        <View accessible={false} testID="narration-focus-inner" style={s.focusInner} />
      </View>)}
      {interactive && CONDUCTION_TARGETS.map(target => <Pressable key={target.id} accessibilityRole="button"
        accessibilityLabel={target.number + ". " + target.label} accessibilityState={{ selected: selected === target.id }}
        testID={`narration-target-${target.id}`} onPress={() => onSelect?.(target.id)}
        style={[s.target, { left: `${target.x}%`, top: `${target.y}%` }]}>
        <View style={[s.marker, selected === target.id && s.selected]}><Text style={s.markerText}>{target.number}</Text></View>
      </Pressable>)}
    </View>
    {!interactive && <Text style={s.stageLabel}>{ventricularActivation ? "Elektrisk aktivering af hjertekamrene" : CONDUCTION_STAGE_LABELS[stage]}</Text>}
    <Pressable accessibilityRole="link" onPress={() => void Linking.openURL(asset.attribution.sourceUrl).catch(() => undefined)}>
      <Text style={s.credit}>Servier Medical Art · CC BY 4.0 ↗</Text>
    </Pressable>
  </View>;
}

const s = StyleSheet.create({
  wrap: { width: "100%", maxWidth: 250, minWidth: 0, alignSelf: "center", gap: 2 },
  compact: { maxWidth: 195 },
  expanded: { maxWidth: 375 },
  orientation: { flexDirection: "row", justifyContent: "space-between", gap: 4 },
  orientationText: { color: "#ACC5CF", fontSize: 11, lineHeight: 15, flexShrink: 1 },
  figure: { width: "100%", aspectRatio: 383 / 460, position: "relative", backgroundColor: "#FFFFFF", borderRadius: 10 },
  // Two static keylines stay visible on red tissue, pale art and dark structures.
  focus: { position: "absolute", borderWidth: 2, borderColor: "#102631", borderRadius: 999 },
  focusInner: { ...StyleSheet.absoluteFillObject, borderWidth: 2, borderColor: "#FFFFFF", borderRadius: 999, backgroundColor: "#A4FFEF26" },
  stageLabel: { color: "#E6F4F4", textAlign: "center", fontSize: 13, lineHeight: 17, fontWeight: "600" },
  credit: { color: "#ACC5CF", textAlign: "center", fontSize: 10, lineHeight: 14 },
  target: { position: "absolute", width: 44, height: 44, marginLeft: -22, marginTop: -22, alignItems: "center", justifyContent: "center", borderRadius: 22 },
  marker: { width: 26, height: 26, borderRadius: 13, alignItems: "center", justifyContent: "center", borderColor: "#C2D5DD", borderWidth: 2, backgroundColor: "#0B2630" },
  selected: { borderWidth: 3, borderColor: "#5EEAD4" },
  markerText: { color: "#FFFFFF", fontSize: 14, fontWeight: "700" },
});
