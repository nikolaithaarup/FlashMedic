import React from "react";
import { Pressable, Text, View } from "react-native";
export type NarrationSeekProps = { currentTime: number; duration: number; onSeek: (seconds: number) => void; disabled?: boolean };
export default function NarrationSeek({ currentTime, duration, onSeek, disabled }: NarrationSeekProps) {
  return <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
    {[-5, 5].map(delta => <Pressable key={delta} accessibilityRole="button" accessibilityLabel={delta < 0 ? "Fem sekunder tilbage" : "Fem sekunder frem"}
      disabled={disabled} onPress={() => onSeek(Math.max(0, Math.min(duration, currentTime + delta)))}
      style={{ minHeight: 44, minWidth: 44, justifyContent: "center" }}><Text style={{ color: "#5eead4" }}>{delta > 0 ? "+" : ""}{delta} s</Text></Pressable>)}
  </View>;
}
