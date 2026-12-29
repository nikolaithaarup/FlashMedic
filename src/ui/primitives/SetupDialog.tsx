import React, { useEffect, useRef, type ReactNode } from "react";
import { Feather } from "@expo/vector-icons";
import { AccessibilityInfo, findNodeHandle, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { Borders, ColorTokens, Interaction, Radii, Spacing, Typography } from "../../../constants/theme";
import { useReducedMotionPreference } from "../motion";

type Props={visible:boolean;title:string;onClose:()=>void;children:ReactNode;footer?:ReactNode;testID:string;subtitle?:string;backdropTestID?:string;maxWidth?:number};
export function SetupDialog({visible,title,onClose,children,footer,testID,subtitle,backdropTestID,maxWidth=520}:Props){
  const {height}=useWindowDimensions();
  const reduced=useReducedMotionPreference();
  const headingRef=useRef<View>(null);
  const closeRef=useRef(onClose);
  closeRef.current=onClose;
  useEffect(()=>{
    if(!visible||Platform.OS!=="web"||typeof document==="undefined")return;
    const previous=document.activeElement instanceof HTMLElement?document.activeElement:null;
    const key=(e:KeyboardEvent)=>{if(e.key==="Escape"){e.preventDefault();e.stopPropagation();closeRef.current();}};
    document.addEventListener("keydown",key,true);
    return ()=>{document.removeEventListener("keydown",key,true);if(previous?.isConnected)previous.focus();};
  },[visible]);
  useEffect(()=>{
    if(!visible||Platform.OS==="web")return;
    const timeout=setTimeout(()=>{const node=findNodeHandle(headingRef.current);if(node)AccessibilityInfo.setAccessibilityFocus(node);},100);
    return ()=>clearTimeout(timeout);
  },[visible]);
  return <Modal visible={visible} transparent animationType={reduced?"none":"fade"} onRequestClose={onClose}>
    <View style={styles.overlay}>
      {Platform.OS==="web"&&<div aria-hidden="true" style={{position:"absolute",inset:0,backdropFilter:"blur(8px)",WebkitBackdropFilter:"blur(8px)",pointerEvents:"none"}}/>}
      <Pressable testID={backdropTestID??testID+"-backdrop"} accessible={false} importantForAccessibility="no" onPress={onClose} style={StyleSheet.absoluteFillObject}/>
      <View accessibilityViewIsModal testID={testID} style={[styles.shell,{maxWidth,maxHeight:Math.max(160,height-32)}]}>
        <View style={styles.header}>
          <View ref={headingRef} style={styles.copy}><Text accessibilityRole="header" style={styles.title}>{title}</Text>{subtitle?<Text style={styles.subtitle}>{subtitle}</Text>:null}</View>
          <Pressable accessibilityRole="button" accessibilityLabel="Luk" onPress={onClose} style={({pressed})=>[styles.close,pressed&&{opacity:Interaction.pressedOpacity}]}><Feather name="x" size={23} color={ColorTokens.text.primary}/></Pressable>
        </View>
        <ScrollView style={styles.scroll} keyboardShouldPersistTaps="handled" bounces={false} contentContainerStyle={styles.body}>{children}</ScrollView>
        {footer?<View style={styles.footer}>{footer}</View>:null}
      </View>
    </View>
  </Modal>;
}
const styles=StyleSheet.create({
 overlay:{flex:1,justifyContent:"center",alignItems:"center",padding:12,backgroundColor:"rgba(5,10,15,.70)"},
 shell:{width:"100%",maxWidth:520,flexShrink:1,zIndex:1,backgroundColor:ColorTokens.background.center,borderWidth:Borders.hairline,borderColor:ColorTokens.border.default,borderRadius:Radii.lg,overflow:"hidden"},
 header:{flexDirection:"row",alignItems:"center",paddingLeft:Spacing.md,paddingRight:Spacing.xs,borderBottomWidth:Borders.hairline,borderBottomColor:ColorTokens.border.divider},
 copy:{flex:1,minWidth:0,paddingVertical:Spacing.sm},
 title:{fontSize:Typography.sizes.sectionTitle,lineHeight:Typography.lineHeights.sectionTitle,fontWeight:Typography.weights.bold,color:ColorTokens.text.primary},
 subtitle:{fontSize:Typography.sizes.caption,lineHeight:Typography.lineHeights.caption,color:ColorTokens.text.secondary},
 close:{width:48,height:48,alignItems:"center",justifyContent:"center"},
 scroll:{flexGrow:0,flexShrink:1,minHeight:0},
 body:{padding:Spacing.md,gap:Spacing.sm},
 footer:{padding:Spacing.md,gap:Spacing.sm,borderTopWidth:Borders.hairline,borderTopColor:ColorTokens.border.divider}
});
