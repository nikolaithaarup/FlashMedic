import React, { useState } from "react";
import { pressMotion, useReducedMotionPreference } from "../motion";

import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from "react-native";

import {
  Borders,
  ColorTokens,
  Interaction,
  Radii,
  Spacing,
  Typography,
} from "../../../constants/theme";

type NavigationCardProps = {
  accessibilityLabel?: string;
  title: string;
  accentLine?: string;
  leadingIcon?: React.ReactNode;
  description?: string;
  eyebrow?: string;
  onPress: () => void;
  onLongPress?: () => void;
  delayLongPress?: number;
  disabled?: boolean;
  secondary?: boolean;
  trailing?: string;
  style?: ViewStyle | ViewStyle[];
  testID?: string;
  grouped?: boolean;
};

export function NavigationCard({
  accessibilityLabel,
  title,
  accentLine,
  leadingIcon,
  description,
  eyebrow,
  onPress,
  onLongPress,
  delayLongPress,
  disabled = false,
  secondary = false,
  trailing = "›",
  style,
  testID,
  grouped = false,
}: NavigationCardProps) {
  const reducedMotion = useReducedMotionPreference();
  const [focused, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel ?? [title, description].filter(Boolean).join(". ")}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      delayLongPress={delayLongPress}
      disabled={disabled}
      onBlur={() => setFocused(false)}
      onFocus={() => setFocused(true)}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      onLongPress={onLongPress}
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => [
        styles.base,
        description ? styles.withDescription : styles.compact,
        secondary && styles.secondary,
        grouped && styles.grouped,
        (hovered || focused) && !disabled && styles.interactive,
        focused && !disabled && styles.focused,
        pressed && !disabled && styles.pressed,
        pressMotion(pressed && !disabled, reducedMotion, Interaction.cardPressedScale),
        disabled && styles.disabled,
        style,
      ]}
    >
      {accentLine ? <View pointerEvents="none" accessibilityElementsHidden style={{position:"absolute",left:7,top:8,bottom:8,width:3,borderRadius:2,backgroundColor:accentLine}} /> : null}
      {leadingIcon ? <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[styles.leadingIcon, accentLine ? {marginLeft:5} : undefined]}>{leadingIcon}</View> : null}
      <View style={[styles.copy, accentLine && !leadingIcon ? {paddingLeft:5} : undefined]}>
        {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
        <Text style={styles.title}>{title}</Text>
        {description ? <Text style={styles.description}>{description}</Text> : null}
      </View>
      <Text accessibilityElementsHidden style={styles.trailing}>
        {trailing}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    overflow: "hidden",
    borderRadius: Radii.md,
    borderWidth: Borders.hairline,
    borderColor: ColorTokens.border.default,
    backgroundColor: ColorTokens.surface.tool,
    paddingLeft: Spacing.md,
    paddingRight: Spacing.md,
    gap: Spacing.md,
  },
  grouped: { borderWidth: 0, borderRadius: 0, minHeight: 48, paddingVertical: Spacing.xs },
  compact: { minHeight: Interaction.minimumTouchTarget },
  withDescription: { minHeight: 68, paddingVertical: Spacing.sm },
  secondary: {
    backgroundColor: ColorTokens.surface.tool,
  },
  interactive: { backgroundColor: "rgba(15,63,74,0.94)" },
  focused: { borderColor: ColorTokens.accent.focus, borderWidth: 2 },
  pressed: {
    backgroundColor: ColorTokens.interaction.pressed,
    opacity: Interaction.pressedOpacity,
    transform: [{ scale: 0.995 }],
  },
  disabled: { opacity: Interaction.disabledOpacity },
  leadingIcon: { width: 22, flexShrink: 0, alignItems: "center", justifyContent: "center" },
  copy: { flex: 1, minWidth: 0 },
  eyebrow: {
    color: ColorTokens.accent.focus,
    fontSize: Typography.sizes.caption,
    lineHeight: Typography.lineHeights.caption,
    fontWeight: Typography.weights.bold,
    letterSpacing: 0.65,
  },
  title: {
    color: ColorTokens.text.primary,
    fontSize: Typography.sizes.body,
    lineHeight: 22,
    fontWeight: Typography.weights.bold,
  },
  description: {
    color: ColorTokens.text.secondary,
    fontSize: Typography.sizes.label,
    lineHeight: Typography.lineHeights.label,
    marginTop: 2,
  },
  trailing: {
    color: ColorTokens.accent.focus,
    fontSize: 26,
    lineHeight: 28,
    fontWeight: Typography.weights.medium,
  },
});
