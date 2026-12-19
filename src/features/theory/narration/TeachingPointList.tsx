import React from "react";
import { StyleSheet, Text, View } from "react-native";

// Points remain visible until the section changes. Decorative marks are
// separate from the text, and the heading is rendered by the caller.
export function TeachingPointList({ points }: { points: readonly string[] }) {
  if (!points.length) return null;
  return <View accessibilityRole="list" style={s.list}>
    {points.map(text => <View role="listitem" key={text} testID="narration-teaching-point" style={s.row}>
      <View importantForAccessibility="no" style={s.dot} />
      <Text style={s.text}>{text}</Text>
    </View>)}
  </View>;
}
const s = StyleSheet.create({
  list: { gap: 7 }, row: { flexDirection: "row", alignItems: "flex-start", gap: 9 },
  dot: { height: 5, width: 5, borderRadius: 3, marginTop: 9, backgroundColor: "#73dccb" },
  text: { flex: 1, color: "#D2E7E9", fontSize: 16, lineHeight: 23 },
});
