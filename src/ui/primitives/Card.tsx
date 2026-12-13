import React, { type ReactNode } from "react";
import { StyleSheet, View, type ViewStyle } from "react-native";

import {
  Borders,
  ColorTokens,
  Radii,
  Spacing,
} from "../../../constants/theme";

type CardVariant = "default" | "elevated" | "subtle" | "flat" | "section";

type CardProps = {
  children: ReactNode;
  variant?: CardVariant;
  style?: ViewStyle | ViewStyle[];
  testID?: string;
};

export function Card({
  children,
  variant = "default",
  style,
  testID,
}: CardProps) {
  return (
    <View style={[styles.base, styles[variant], style]} testID={testID}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: Radii.lg,
    borderWidth: Borders.hairline,
    padding: Spacing.md,
  },
  default: {
    backgroundColor: ColorTokens.surface.default,
    borderColor: ColorTokens.border.onSurface,
  },
  elevated: {
    backgroundColor: ColorTokens.surface.elevated,
    borderColor: ColorTokens.border.default,
  },
  flat:{backgroundColor:"transparent",borderWidth:0,borderRadius:0,paddingHorizontal:0,paddingVertical:Spacing.xs},
  section:{backgroundColor:"transparent",borderRadius:0,borderWidth:0,borderBottomWidth:Borders.hairline,borderBottomColor:ColorTokens.border.divider,paddingHorizontal:0,paddingVertical:Spacing.sm},
  subtle: {
    backgroundColor: ColorTokens.surface.subtle,
    borderColor: ColorTokens.border.divider,
  },
});
