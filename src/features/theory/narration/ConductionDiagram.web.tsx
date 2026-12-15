import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { ColorTokens as C } from "../../../../constants/theme";
import {
  arrowHead, ATRIAL_ARROWS, AV_DELAY_ANNOTATION, BRANCH_PATHS, CALLOUTS, CHAMBER_LABELS,
  CONDUCTION_COLORS as colors, CONDUCTION_SIZE, CONDUCTION_STAGE_LABELS,
  CONDUCTION_TARGETS, CONTRACTION_ARROWS, conductionDescription,
  conductionLayerOpacity, HEART_OUTLINE, HIS_PATH, LEFT_ATRIUM,
  LEFT_VENTRICLE, pointString, PURKINJE_PATHS, QUIZ_CALLOUTS,
  RIGHT_ATRIUM, RIGHT_VENTRICLE,
  type ConductionDiagramProps, type ConductionTarget, type DiagramPoint,
} from "./conductionDiagramModel";

export type { ConductionDiagramProps, ConductionTarget } from "./conductionDiagramModel";

function Trace({ points, color, width = 3, arrow = false }: {
  points: readonly DiagramPoint[]; color: string; width?: number; arrow?: boolean;
}) {
  return <>
    <polyline points={pointString(points)} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
    {arrow && <polyline points={pointString(arrowHead(points))} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />}
  </>;
}

/** Original layered SVG. Static reveals also make reduced-motion mode complete. */
export function ConductionDiagram({ stage, reducedMotion = false, interactive = false, selected, onSelect, compact = false }: ConductionDiagramProps) {
  const [focused, setFocused] = useState<ConductionTarget>();
  const electrical = interactive ? colors.neutral : colors.electrical;
  const layerOpacity = (layer: typeof stage) => conductionLayerOpacity(stage, layer, interactive);
  const activeCallout = !interactive ? CALLOUTS[stage] : undefined;
  const mechanical = !interactive && stage === "contraction";

  return <View style={[s.wrap, compact && s.compact]}>
    <View style={s.orientation} accessible={false}>
      <Text style={s.orientationText}>Patientens højre</Text>
      <Text style={s.orientationText}>Patientens venstre</Text>
    </View>
    <View style={s.figure}>
      <svg width="100%" height="100%" viewBox={`0 0 ${CONDUCTION_SIZE.width} ${CONDUCTION_SIZE.height}`}
        role="img" aria-label={conductionDescription(stage, interactive, selected)}
        data-testid="narration-conduction-diagram" data-stage={stage}
        data-interactive={interactive} data-motion="static" data-reduced-motion={reducedMotion}
        focusable="false" style={{ display: "block", overflow: "visible" }}>
        <title>{interactive ? "Vælg en struktur i hjertets ledningssystem" : CONDUCTION_STAGE_LABELS[stage]}</title>

        <g data-layer="anatomy">
          <path d={HEART_OUTLINE} fill={colors.muscle} stroke={colors.outline} strokeWidth="1.7" />
          <path d="M 201 78 L 201 139 M 196 153 C 188 186 198 223 226 271" fill="none" stroke={colors.outline} strokeWidth="2" />
          {[RIGHT_ATRIUM, LEFT_ATRIUM, RIGHT_VENTRICLE, LEFT_VENTRICLE].map((path, index) =>
            <path key={index} d={path} fill={colors.cavity} stroke={colors.quietLine} strokeWidth="1.3" />)}
          <path d="M 93 150 L 184 150 M 217 150 L 311 150" fill="none" stroke={colors.outline} strokeWidth="2" />
        </g>

        <g data-layer="atria" data-active={!interactive && stage === "atria"} opacity={layerOpacity("atria")}>
          {[RIGHT_ATRIUM, LEFT_ATRIUM].map((path, index) =>
            <path key={index} d={path} fill="none" stroke={electrical} strokeWidth="13" strokeOpacity="0.28" strokeLinejoin="round" />)}
          {ATRIAL_ARROWS.map((points, index) => <Trace key={index} points={points} color={electrical} width={2.8} arrow />)}
        </g>

        <g data-layer="his" data-active={!interactive && stage === "his"} opacity={layerOpacity("his")}>
          <Trace points={HIS_PATH} color={electrical} width={!interactive && stage === "his" ? 5.5 : 3.5} />
        </g>
        <g data-layer="branches" data-active={!interactive && stage === "branches"} opacity={layerOpacity("branches")}>
          {BRANCH_PATHS.map((points, index) => <Trace key={index} points={points} color={electrical}
            width={!interactive && stage === "branches" ? 4.5 : 3} arrow={!interactive && stage === "branches"} />)}
        </g>
        <g data-layer="purkinje" data-active={!interactive && stage === "purkinje"} opacity={layerOpacity("purkinje")}>
          {PURKINJE_PATHS.map((points, index) => <Trace key={index} points={points} color={electrical}
            width={!interactive && stage === "purkinje" ? 3.2 : 2.4} arrow={!interactive && stage === "purkinje" && index < 2} />)}
        </g>

        {CONDUCTION_TARGETS.slice(0, 2).map(target => <g key={target.id} data-layer={target.id}
          data-active={!interactive && stage === target.id} opacity={layerOpacity(target.id)}>
          <circle cx={target.point[0]} cy={target.point[1]} r="5.5" fill={electrical} />
          {!interactive && stage === target.id && <circle cx={target.point[0]} cy={target.point[1]} r="11.5"
            fill="none" stroke={electrical} strokeWidth="2.3" strokeDasharray={target.id === "av" ? "3 3" : undefined} />}
        </g>)}

        <g data-layer="chamber-labels" fill={colors.mutedText} fontFamily="system-ui, sans-serif" fontSize="17" textAnchor="middle">
          {CHAMBER_LABELS.map(label => <text key={label.lines.join(" ")} x={label.point[0]} y={label.point[1]}>
            {label.lines[0]}<tspan x={label.point[0]} dy="18">{label.lines[1]}</tspan>
          </text>)}
        </g>

        {mechanical && <g data-layer="contraction" data-active="true">
          {[RIGHT_VENTRICLE, LEFT_VENTRICLE].map((path, index) =>
            <path key={index} d={path} fill="none" stroke={C.accent.focus} strokeWidth="10" strokeOpacity="0.18" />)}
          {CONTRACTION_ARROWS.map((points, index) => <Trace key={index} points={points} color={C.accent.focus} width={4.5} arrow />)}
        </g>}

        {activeCallout && <g data-layer="stage-label">
          {activeCallout.leader.length > 1 && <polyline points={pointString(activeCallout.leader)} fill="none"
            stroke={colors.mutedText} strokeWidth="1.5" strokeDasharray="3 4" />}
          <text x={activeCallout.point[0]} y={activeCallout.point[1]} fill={mechanical ? C.accent.focus : electrical}
            fontFamily="system-ui, sans-serif" fontSize="18" fontWeight="600">{CONDUCTION_STAGE_LABELS[stage]}</text>
        </g>}

        {!interactive && stage === "av" && <g data-layer="av-delay" data-active="true">
          <rect x={AV_DELAY_ANNOTATION.markPoint[0] - 10} y={AV_DELAY_ANNOTATION.markPoint[1] - 10}
            width="20" height="20" rx="4" fill={colors.background} stroke={electrical} strokeWidth="1.2" />
          <path d={`M ${AV_DELAY_ANNOTATION.markPoint[0] - 3} ${AV_DELAY_ANNOTATION.markPoint[1] - 4.5} v 9 M ${AV_DELAY_ANNOTATION.markPoint[0] + 3} ${AV_DELAY_ANNOTATION.markPoint[1] - 4.5} v 9`}
            fill="none" stroke={electrical} strokeWidth="2.5" />
          <text x={AV_DELAY_ANNOTATION.labelPoint[0]} y={AV_DELAY_ANNOTATION.labelPoint[1]} fill={colors.text}
            fontFamily="system-ui, sans-serif" fontSize="15">{AV_DELAY_ANNOTATION.label}</text>
        </g>}

        {interactive && <g data-layer="quiz-markers">
          {QUIZ_CALLOUTS.map(callout => <g key={callout.target}>
            <polyline points={pointString(callout.leader)} fill="none" stroke={colors.mutedText} strokeWidth="1.5" strokeDasharray="3 4" />
            <text x={callout.point[0]} y={callout.point[1]} fill={selected === callout.target ? C.accent.focus : colors.text}
              fontFamily="system-ui, sans-serif" fontSize="18" fontWeight="600">{callout.text}</text>
          </g>)}
          {CONDUCTION_TARGETS.map(target => <g key={target.id}>
            {selected === target.id && <circle cx={target.point[0]} cy={target.point[1]} r="21"
              fill="none" stroke={C.accent.focus} strokeWidth="2.5" />}
            <circle cx={target.point[0]} cy={target.point[1]} r="15" fill={colors.background}
              stroke={selected === target.id ? C.accent.focus : colors.neutral} strokeWidth="2" />
            <text x={target.point[0]} y={target.point[1] + 6} textAnchor="middle" fill={colors.text}
              fontFamily="system-ui, sans-serif" fontSize="17" fontWeight="600">{target.number}</text>
          </g>)}
        </g>}
      </svg>

      {interactive && CONDUCTION_TARGETS.map(target => <Pressable key={target.id}
        testID={`narration-target-${target.id}`} accessibilityRole="button"
        accessibilityLabel={`${target.number}. ${target.label}`}
        accessibilityHint="Vælg denne struktur på hjerteskitsen"
        accessibilityState={{ selected: selected === target.id }} aria-pressed={selected === target.id}
        onPress={() => onSelect?.(target.id)} onFocus={() => setFocused(target.id)} onBlur={() => setFocused(undefined)}
        style={[s.target, {
          left: `${target.point[0] / CONDUCTION_SIZE.width * 100}%`,
          top: `${target.point[1] / CONDUCTION_SIZE.height * 100}%`,
        }, focused === target.id && s.focused]} />)}
    </View>
  </View>;
}

const s = StyleSheet.create({
  wrap: { width: "100%", maxWidth: 400, minWidth: 0, alignSelf: "center", gap: 2 },
  compact: { maxWidth: 336 },
  orientation: { flexDirection: "row", justifyContent: "space-between", gap: 8, paddingHorizontal: 2 },
  orientationText: { color: colors.mutedText, fontSize: 12, lineHeight: 16, flexShrink: 1 },
  figure: { width: "100%", aspectRatio: CONDUCTION_SIZE.width / CONDUCTION_SIZE.height, position: "relative" },
  target: { position: "absolute", width: 44, height: 44, minWidth: 44, minHeight: 44, marginLeft: -22, marginTop: -22, borderWidth: 2, borderColor: "transparent", borderRadius: 9 },
  focused: { borderColor: C.accent.focus, backgroundColor: "rgba(94,234,212,0.12)" },
});
