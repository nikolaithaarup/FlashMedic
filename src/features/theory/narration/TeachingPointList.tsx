import React, { useRef } from "react";
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";

// Reveal the original teaching points progressively, but give narration a
// stable, scrollable reading area. Earlier points remain accessible.
export function TeachingPointList({ points, stable = false }: { points: readonly string[]; stable?: boolean }) {
  const { fontScale } = useWindowDimensions();
  const scroller = useRef<ScrollView>(null);
  const lastPointY = useRef(0);
  const list = <View accessibilityRole="list" style={s.list}>
    {points.map((text, index) => <View role="listitem" key={text} testID="narration-teaching-point"
      onLayout={stable && index === points.length - 1 ? event => {lastPointY.current=event.nativeEvent.layout.y;} : undefined} style={s.row}>
      <View importantForAccessibility="no" style={s.dot} />
      <Text style={s.text}>{text}</Text>
    </View>)}
  </View>;
  return stable ? <ScrollView ref={scroller} testID="narration-point-area" accessibilityLabel="Punkter undervejs"
    style={{height:Math.ceil(110*Math.max(1,fontScale)),flexGrow:0}}
    keyboardShouldPersistTaps="handled" nestedScrollEnabled
    onContentSizeChange={()=>scroller.current?.scrollTo({y:points.length?lastPointY.current:0,animated:false})}>{list}</ScrollView>
    : points.length ? list : null;
}
const s = StyleSheet.create({
  list: { gap: 7 }, row: { flexDirection: "row", alignItems: "flex-start", gap: 9 },
  dot: { height: 5, width: 5, borderRadius: 3, marginTop: 9, backgroundColor: "#73dccb" },
  text: { flex: 1, color: "#D2E7E9", fontSize: 16, lineHeight: 23 },
});
