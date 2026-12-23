import React from "react";
import { Image, StyleSheet, View, type ViewStyle } from "react-native";

// Original SynapseStudio artwork: same visual dimensions as AmbuAssist home.
const infinityMark = require("../../../assets/synapse-icon.png");
const wordmark = require("../../../public/icons/flashmedic-wordmark-trim.png");

type BrandLockupProps = {
  compact?: boolean;
  testID?: string;
  style?: ViewStyle | ViewStyle[];
};

export function BrandLockup({ compact = false, testID, style }: BrandLockupProps) {
  return (
    <View accessible accessibilityLabel="FlashMedic" testID={testID} style={[styles.container, style]}>
      <Image
        testID="home-brand-icon"
        accessibilityElementsHidden
        resizeMode="cover"
        source={infinityMark}
        style={compact ? styles.markCompact : styles.mark}
      />
      <Image
        testID="home-brand-wordmark"
        accessibilityElementsHidden
        resizeMode="contain"
        source={wordmark}
        style={compact ? styles.wordmarkCompact : styles.wordmark}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: "100%", alignItems: "center", gap: 0 },
  mark: { width: 136, height: 68, overflow: "hidden" },
  markCompact: { width: 112, height: 56, overflow: "hidden" },
  wordmark: { width: "100%", maxWidth: 312, height: 43, marginTop: -4 },
  wordmarkCompact: { width: "100%", maxWidth: 274, height: 38, marginTop: -4 },
});
