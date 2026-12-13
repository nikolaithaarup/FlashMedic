import { LinearGradient } from "expo-linear-gradient";
import React, { type PropsWithChildren } from "react";
import {
  Platform,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { ColorTokens } from "../../../constants/theme";

type BackgroundProps = PropsWithChildren<{
  variant?: "default" | "home" | "quiet";
  style?: StyleProp<ViewStyle>;
}>;

export function Background({
  children,
  variant = "default",
  style,
}: BackgroundProps) {
  return (
    <View style={[styles.root, style]}>
      <LinearGradient
        colors={[
          variant === "quiet" ? ColorTokens.background.center : ColorTokens.background.top,
          variant === "quiet" ? ColorTokens.background.base : ColorTokens.background.center,
          ColorTokens.background.bottom,
        ]}
        end={{ x: 0.82, y: 1 }}
        start={{ x: 0, y: 0 }}
        style={[StyleSheet.absoluteFillObject, styles.decorativeLayer]}
      />
      {variant !== "quiet" && <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[styles.swirlLayer, variant === "home" && styles.homeSwirls]}
      >
        <View style={[styles.swirl, styles.swirlOne]} />
        <View style={[styles.swirl, styles.swirlTwo]} />
        <View style={[styles.swirl, styles.swirlThree]} />
      </View>}
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: ColorTokens.background.base,
    // Adapt on fold/unfold and keyboard/viewport changes without extending
    // the gradient beyond the available safe-area content height.
    ...(Platform.OS === "web"
      ? ({
          width: "100%",
          minWidth: 0,
          minHeight: "calc(100dvh - max(env(safe-area-inset-top, 0px), env(titlebar-area-height, 0px)) - env(safe-area-inset-bottom, 0px))",
        } as any)
      : null),
  },
  content: { flex: 1, backgroundColor: "transparent" },
  decorativeLayer: { pointerEvents: "none" },
  swirlLayer: {
    ...StyleSheet.absoluteFillObject,
    overflow: "hidden",
    opacity: 0.72,
    pointerEvents: "none",
  },
  homeSwirls: { opacity: 0.82 },
  swirl: {
    position: "absolute",
    borderWidth: 1,
    borderColor: "rgba(77,171,247,0.14)",
    borderRadius: 999,
  },
  swirlOne: {
    width: 620,
    height: 170,
    top: 64,
    left: -170,
    transform: [{ rotate: "12deg" }],
  },
  swirlTwo: {
    width: 560,
    height: 150,
    top: 108,
    right: -230,
    borderColor: "rgba(14,145,168,0.15)",
    transform: [{ rotate: "-17deg" }],
  },
  swirlThree: {
    width: 470,
    height: 115,
    top: 150,
    left: -40,
    borderColor: "rgba(77,171,247,0.10)",
    transform: [{ rotate: "5deg" }],
  },
});
