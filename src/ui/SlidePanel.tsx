import React, { useEffect, useLayoutEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, View } from "react-native";
import { useReducedMotionPreference } from "./motion";
import { SLIDE_DURATION, type SlidePanelProps } from "./SlidePanel.types";

/** Native uses a directional entrance with one mounted content tree. */
export function SlidePanel({ children, identity, order, scope, style, contentStyle, testID }: SlidePanelProps) {
  const reduced = useReducedMotionPreference();
  const previous = useRef({ identity, order, scope });
  const width = useRef(0);
  const travel = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(1)).current;
  useLayoutEffect(() => {
    const old = previous.current;
    previous.current = { identity, order, scope };
    travel.stopAnimation(); opacity.stopAnimation();
    travel.setValue(0); opacity.setValue(1);
    if (reduced || old.scope !== scope || old.identity === identity || old.order === order) return;
    travel.setValue((order > old.order ? 1 : -1) * (width.current + 16));
    opacity.setValue(.7);
    const animation = Animated.parallel([
      Animated.timing(travel, { toValue: 0, duration: SLIDE_DURATION, easing: Easing.out(Easing.cubic), useNativeDriver: true, isInteraction: false }),
      Animated.timing(opacity, { toValue: 1, duration: SLIDE_DURATION, useNativeDriver: true, isInteraction: false }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [identity, order, scope, reduced, travel, opacity]);
  useEffect(() => () => { travel.stopAnimation(); opacity.stopAnimation(); }, [travel, opacity]);
  return <View testID={testID} style={[styles.viewport, style]} onLayout={event => {
    const nextWidth = event.nativeEvent.layout.width;
    if (width.current !== nextWidth) { travel.stopAnimation(); opacity.stopAnimation(); travel.setValue(0); opacity.setValue(1); width.current = nextWidth; }
  }}>
    <Animated.View testID={testID + "-current"} style={[styles.current, contentStyle, { opacity, transform: [{ translateX: travel }] }]}>{children}</Animated.View>
  </View>;
}
const styles = StyleSheet.create({ viewport: { minWidth: 0, overflow: "hidden" }, current: { minWidth: 0, width: "100%" } });
