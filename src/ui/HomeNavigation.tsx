import type { ComponentProps } from "react";
import { Feather } from "@expo/vector-icons";
import { Pressable, View, Text } from "react-native";
import { ColorTokens } from "../../constants/theme";
export type HomeTab = "home"|"stats"|"profile"|"contact";
export function HomeBottomBar({active,onSelect}:{active:HomeTab;onSelect:(tab:HomeTab)=>void}) {
  const items: {key:HomeTab;icon:ComponentProps<typeof Feather>["name"];label:string}[]=[
    {key:"home",icon:"home",label:"Hjem"},
    {key:"stats",icon:"bar-chart-2",label:"Statistik"},
    {key:"profile",icon:"settings",label:"Indstillinger"},
    {key:"contact",icon:"message-circle",label:"Kontakt"}
  ];
  return <View testID="flash-bottom-navigation" style={{alignSelf:"center",width:"100%",maxWidth:600,flexShrink:0,flexDirection:"row",paddingVertical:5,borderTopWidth:1,borderTopColor:ColorTokens.border.default,backgroundColor:ColorTokens.background.base}}>
    {items.map(item=>{const selected=active===item.key;const color=selected?ColorTokens.accent.focus:ColorTokens.text.secondary;return <Pressable key={item.key} accessibilityRole="tab" accessibilityState={{selected}} accessibilityLabel={item.label} onPress={()=>onSelect(item.key)} style={({pressed})=>({flex:1,minHeight:50,alignItems:"center",justifyContent:"center",gap:4,opacity:pressed?0.7:1})}><Feather name={item.icon} size={22} color={color}/><Text numberOfLines={1} adjustsFontSizeToFit style={{fontSize:11,color,fontWeight:selected?"700":"500"}}>{item.label}</Text></Pressable>;})}
  </View>;
}
