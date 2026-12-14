import React, { type ComponentProps } from "react";
import { StyleSheet, View } from "react-native";
import { Borders, ColorTokens, Radii } from "../../../constants/theme";
import { NavigationCard } from "./NavigationCard";

export type MenuItem = Omit<ComponentProps<typeof NavigationCard>, "style" | "grouped"> & { id: string };

export function MenuGroup({ items, testID, flat = false }: { items: readonly MenuItem[]; testID?: string; flat?: boolean }) {
  return <View style={[styles.group, flat && styles.flat]} testID={testID}>
    {items.map(({id,...item},index)=><View key={id} style={index<items.length-1?styles.divider:undefined}>
      <NavigationCard {...item} grouped />
    </View>)}
  </View>;
}
const styles=StyleSheet.create({
  flat:{borderWidth:0,borderRadius:0,backgroundColor:"transparent"},
  group:{width:"100%",minWidth:0,borderWidth:Borders.hairline,borderColor:ColorTokens.border.default,borderRadius:Radii.md,backgroundColor:ColorTokens.surface.tool,overflow:"hidden"},
  divider:{borderBottomWidth:Borders.hairline,borderBottomColor:ColorTokens.border.divider},
});
