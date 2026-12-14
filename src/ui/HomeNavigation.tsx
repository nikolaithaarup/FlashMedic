import type { ComponentProps } from "react";
import { Feather } from "@expo/vector-icons";
import { useState } from "react";
import { Platform, Pressable, View, Text, useWindowDimensions } from "react-native";
import { ColorTokens } from "../../constants/theme";
import { pressMotion, useReducedMotionPreference } from "./motion";
import { useDesktopShell } from "./DesktopShell";
export const DESKTOP_NAV_WIDTH = 204;
// Legacy rail for screens rendered outside the shared desktop frame.
export function useDesktopNavigation() {
  const { width } = useWindowDimensions();
  const { isActive } = useDesktopShell();
  return Platform.OS === "web" && width >= 1100 && !isActive;
}
export type HomeTab = "home"|"stats"|"profile"|"contact";
export function HomeBottomBar({active,onSelect}:{active:HomeTab;onSelect:(tab:HomeTab)=>void}) {
  const items: {key:HomeTab;icon:ComponentProps<typeof Feather>["name"];label:string}[]=[
    {key:"home",icon:"home",label:"Hjem"},
    {key:"stats",icon:"bar-chart-2",label:"Statistik"},
    {key:"profile",icon:"settings",label:"Indstillinger"},
    {key:"contact",icon:"message-circle",label:"Kontakt"}
  ];
  const [availableWidth, setAvailableWidth] = useState(0);
  const reducedMotion = useReducedMotionPreference();
  const shell = useDesktopShell();
  const desktop = useDesktopNavigation();
  const narrow = !desktop && availableWidth > 0 && availableWidth < 340;
  if (shell.isActive) return null;
  return <View style={{width:desktop?DESKTOP_NAV_WIDTH:"100%",alignItems:"center",flexShrink:0,paddingHorizontal:desktop?12:8,paddingTop:desktop?24:5,paddingBottom:6}}>
    <View testID="flash-bottom-navigation" onLayout={event=>{const width=event.nativeEvent.layout.width;if(width>0)setAvailableWidth(old=>Math.abs(old-width)>1?width:old);}} style={{alignSelf:"center",width:"100%",maxWidth:560,minWidth:0,flexDirection:desktop?"column":"row",padding:5,gap:desktop?6:2,borderWidth:1,borderColor:ColorTokens.border.default,borderRadius:24,backgroundColor:ColorTokens.surface.toolElevated}}>
    {items.map(item=>{const selected=active===item.key;const color=selected?ColorTokens.accent.focus:ColorTokens.text.secondary;return <Pressable key={item.key} accessibilityRole="tab" accessibilityState={{selected}} accessibilityLabel={item.label} onPress={()=>onSelect(item.key)} style={({pressed})=>({flex:desktop?undefined:1,minWidth:0,minHeight:48,borderRadius:desktop?12:19,paddingHorizontal:desktop?12:2,paddingVertical:4,alignItems:"center",justifyContent:desktop?"flex-start":"center",flexDirection:desktop?"row":"column",gap:desktop?10:3,backgroundColor:selected?ColorTokens.accent.surface:"transparent",opacity:pressed?0.86:1,...pressMotion(pressed,reducedMotion)})}><Feather name={item.icon} size={narrow?19:21} color={color}/><Text numberOfLines={2} style={{fontSize:desktop?14:narrow?10:11,lineHeight:narrow?12:14,textAlign:"center",color,fontWeight:selected?"700":"500"}}>{item.label}</Text></Pressable>;})}
    </View>
  </View>;
}
