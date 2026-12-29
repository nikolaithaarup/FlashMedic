import React, { type ComponentProps, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { Borders, ColorTokens, Radii } from "../../../constants/theme";
import { NavigationCard } from "./NavigationCard";

export type MenuItem = Omit<ComponentProps<typeof NavigationCard>, "style" | "grouped"> & { id: string };

type GroupProps = { testID?: string; flat?: boolean };

export function GroupedRows({ children, testID, flat = false }: GroupProps & { children: ReactNode }) {
  const rows = React.Children.toArray(children);
  if (!rows.length) return null;
  return (
    <View style={[styles.group, flat && styles.flat]} testID={testID}>
      {React.Children.map(rows, (row, index) => (
        <View style={index > 0 && styles.divider}>{row}</View>
      ))}
    </View>
  );
}

export function MenuGroup({ items, ...props }: GroupProps & { items: readonly MenuItem[] }) {
  return (
    <GroupedRows {...props}>
      {items.map(({ id, ...item }) => <NavigationCard key={id} {...item} grouped />)}
    </GroupedRows>
  );
}

const styles = StyleSheet.create({
  flat: { borderWidth: 0, borderRadius: 0, backgroundColor: "transparent" },
  group: {
    width: "100%", minWidth: 0, borderWidth: Borders.hairline, borderColor: ColorTokens.border.default,
    borderRadius: Radii.md, backgroundColor: ColorTokens.surface.tool, overflow: "hidden",
  },
  divider: { borderTopWidth: Borders.hairline, borderTopColor: ColorTokens.border.divider },
});
