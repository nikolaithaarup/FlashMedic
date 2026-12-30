import React, { useEffect, useRef } from "react";
import { ScrollView, StyleSheet, Text, useWindowDimensions } from "react-native";
import { ColorTokens as C } from "../../../../constants/theme";

// Captions may contain different lengths or natural speech gaps. Keep their
// scrollable space stable until the learner explicitly changes the CC setting.
export function StableCaption({ caption, visible }: { caption: string; visible: boolean }) {
  const scroller = useRef<ScrollView>(null);
  const { fontScale } = useWindowDimensions();
  useEffect(() => { scroller.current?.scrollTo({ y: 0, animated: false }); }, [caption]);
  if (!visible) return null;
  return <ScrollView ref={scroller} testID="timed-caption-area" accessibilityLabel="Undertekster"
    nestedScrollEnabled keyboardShouldPersistTaps="handled" style={[s.slot, { height: Math.ceil(60 * Math.max(1, fontScale)) }]}>
    {!!caption && <Text testID="timed-lesson-caption" style={s.text}>{caption}</Text>}
  </ScrollView>;
}
const s = StyleSheet.create({
  slot: { flexGrow: 0, alignSelf: "center", width: "100%", maxWidth: 680, backgroundColor: "#14262E", borderRadius: 9 },
  text: { color: C.text.primary, paddingHorizontal: 10, paddingVertical: 6, fontSize: 15, lineHeight: 21, textAlign: "center" },
});
