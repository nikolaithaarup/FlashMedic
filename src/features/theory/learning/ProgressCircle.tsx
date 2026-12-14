import React from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ColorTokens as C } from "../../../../constants/theme";
import type { ProgressState } from "./types";

export const progressLabels: Record<ProgressState, string> = {
  "not-started": "Ikke startet", learning: "I gang", practice: "Øv videre", complete: "Gennemført",
};
export const progressColors: Record<ProgressState, string> = {
  "not-started": "#82939F", learning: C.accent.focus, practice: "#E7B567", complete: "#66D6A3",
};
export function ProgressCircle({ fraction, state, size = 44, label }: { fraction: number; state: ProgressState; size?: number; label: string }) {
  const value = Math.max(0, Math.min(1, fraction)), color = progressColors[state];
  const radius = (size - 7) / 2, length = 2 * Math.PI * radius;
  return <View accessibilityRole="progressbar" accessibilityLabel={label + ": " + progressLabels[state]}
    accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100), text: progressLabels[state] }}
    aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value * 100)} aria-valuetext={progressLabels[state]}
    style={{ width: size, height: size, alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
    {Platform.OS === "web" ? <svg aria-hidden="true" width={size} height={size} style={{ position: "absolute", inset: 0 }}>
      <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgba(180,200,211,.17)" strokeWidth="3" />
      <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round"
        strokeDasharray={length} strokeDashoffset={length * (1 - value)} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
    </svg> : Array.from({ length: 12 }, (_, index) => {
      const angle = index * Math.PI / 6 - Math.PI / 2;
      return <View key={index} style={{ position: "absolute", width: 4, height: 4, borderRadius: 2,
        left: size / 2 + Math.cos(angle) * radius - 2, top: size / 2 + Math.sin(angle) * radius - 2,
        backgroundColor: index < Math.round(value * 12) ? color : "#34434D" }} />;
    })}
    {state === "complete" ? <Feather name="check" size={size * .4} color={color} />
      : state === "practice" ? <Feather name="rotate-ccw" size={size * .36} color={color} />
      : <Text style={[s.number, { color }]}>{value > 0 ? Math.round(value * 100) : "—"}</Text>}
  </View>;
}
const s = StyleSheet.create({ number: { fontSize: 12, fontWeight: "600", fontVariant: ["tabular-nums"] } });
