import React, { type ReactNode, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { pressMotion, useReducedMotionPreference } from "../motion";

import {
  Borders,
  ColorTokens,
  Interaction,
  Radii,
  Spacing,
  Typography,
} from "../../../constants/theme";

type ToolPageHeaderProps = {
  title: string;
  subtitle?: string;
  onBack: () => void;
  hideBack?: boolean;
  backLabel?: string;
  action?: ReactNode;
  testID?: string;
};

export function ToolPageHeader({
  title,
  subtitle,
  onBack,
  hideBack = false,
  backLabel = "Tilbage",
  action,
  testID,
}: ToolPageHeaderProps) {
  const [focused, setFocused] = useState(false);
  const reducedMotion = useReducedMotionPreference();
  return (
    <View style={styles.container} testID={testID}>
      {!hideBack && <Pressable
        accessibilityLabel={backLabel}
        accessibilityRole="button"
        hitSlop={Spacing.xs}
        onPress={onBack}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={({ pressed }) => [
          styles.backButton,
          focused && styles.backButtonFocused,
          pressed && styles.backButtonPressed,
          pressMotion(pressed, reducedMotion),
        ]}
      >
        <Text style={styles.backSymbol} accessibilityElementsHidden>
          ‹
        </Text>
      </Pressable>}

      <View style={styles.titleGroup}>
        <Text accessibilityRole="header" style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>

      {action ? <View style={styles.action}>{action}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: Interaction.minimumTouchTarget,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Spacing.sm,
    paddingBottom: Spacing.sm,
    borderBottomWidth: Borders.hairline,
    borderBottomColor: ColorTokens.border.divider,
    marginBottom: Spacing.md,
  },
  backButton: {
    width: Interaction.minimumTouchTarget,
    height: Interaction.minimumTouchTarget,
    borderRadius: Radii.control,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: ColorTokens.surface.inverse,
    borderWidth: Borders.hairline,
    borderColor: ColorTokens.border.divider,
  },
  backButtonFocused: { borderColor: ColorTokens.accent.focus },
  backButtonPressed: {
    opacity: Interaction.pressedOpacity,
  },
  backSymbol: {
    color: ColorTokens.text.primary,
    fontFamily: Typography.families.sans,
    fontSize: 34,
    lineHeight: 36,
  },
  titleGroup: {
    flex: 1,
    minWidth: 0,
    paddingTop: 4,
  },
  title: {
    color: ColorTokens.text.primary,
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.pageTitle,
    lineHeight: Typography.lineHeights.pageTitle,
    letterSpacing: -0.5,
    fontWeight: Typography.weights.bold,
  },
  subtitle: {
    color: ColorTokens.text.secondary,
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.label,
    lineHeight: Typography.lineHeights.label,
    marginTop: 2,
  },
  action: {
    minWidth: Interaction.minimumTouchTarget,
    minHeight: Interaction.minimumTouchTarget,
    alignItems: "flex-end",
    justifyContent: "center",
  },
});
