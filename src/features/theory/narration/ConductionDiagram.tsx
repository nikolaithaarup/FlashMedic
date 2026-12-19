import React, { useState } from "react";
import { Image, Linking, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { illustrations } from "../learning/illustrations";
import { FocusRing, MarkerLayer } from "../learning/Illustration";
import { imageBox, imageFrame, wholeImage } from "../learning/imageViewport";
import { CONDUCTION_STAGE_LABELS, CONDUCTION_TARGETS, STAGE_FOCUS, conductionDescription, type ConductionDiagramProps } from "./conductionDiagramModel";

export type { ConductionDiagramProps, ConductionTarget } from "./conductionDiagramModel";

const targets = CONDUCTION_TARGETS.map(target => ({
  ...target, description: target.label, label: target.number + ". " + target.label,
}));

/** Published anatomy with independent, cue-driven highlight overlays. */
export function ConductionDiagram({ stage, ventricularActivation = false, reducedMotion = false, interactive = false, selected, onSelect, compact = false, expanded = false, maxWidth }: ConductionDiagramProps) {
  const electrical = interactive || !ventricularActivation && !["overview", "atria", "contraction"].includes(stage);
  const asset = illustrations[electrical ? "heart-conduction" : "heart-internal"];
  const [width, setWidth] = useState(0);
  const box = imageBox(asset, width || (compact ? 195 : 250), 460);
  const description = ventricularActivation ? "Elektrisk aktivering af begge hjertekamres muskelceller." : conductionDescription(stage, interactive, selected);
  const attributes = Platform.OS === "web" ? { dataSet: { stage, interactive, motion: "static", reducedMotion } } : {};
  return <View style={[s.wrap, compact && s.compact, expanded && s.expanded, maxWidth !== undefined && { maxWidth }]}>
    <View style={s.orientation} accessible={false}><Text style={s.orientationText}>Patientens højre</Text><Text style={s.orientationText}>Patientens venstre</Text></View>
    <View {...attributes} testID="narration-conduction-diagram" accessibilityLabel={description}
      onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
      style={s.figure}>
      <Image source={asset.image} resizeMode="contain" accessibilityLabel={asset.alt} testID="narration-source-art" style={[StyleSheet.absoluteFill, { width: "100%", height: "100%" }]} />
      {!interactive && STAGE_FOCUS[ventricularActivation ? "contraction" : stage].map(({ x, y, radius }, i) =>
        <FocusRing key={i} testID={`narration-focus-${i}`} innerID="narration-focus-inner"
          left={`${x-radius}%`} top={`${y-radius*383/460}%`} width={`${radius*2}%`} />)}
      {interactive && <MarkerLayer box={box} frame={imageFrame(box, wholeImage)} regions={targets}
        showNames selected={selected} testIDPrefix="narration-target-" tipPrefix="narration-tip-"
        onSelect={key => {
          const target = targets.find(t => t.id === key);
          if (target) onSelect?.(target.id);
        }} />}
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
  stageLabel: { color: "#FFD260", textAlign: "center", fontSize: 13, lineHeight: 17, fontWeight: "600" },
  credit: { color: "#ACC5CF", textAlign: "center", fontSize: 10, lineHeight: 14 },
});
