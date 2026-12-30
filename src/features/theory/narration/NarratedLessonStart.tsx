import React from "react";
import {StyleSheet, Text, View} from "react-native";
import {Feather} from "@expo/vector-icons";
import {ColorTokens as C} from "../../../../constants/theme";
import {ButtonBase} from "../../../ui/primitives/ButtonBase";

export function NarratedLessonStart({section,title,objective,resume,onStart,children,audioReady=true,audioError}: {
  section:string; title:string; objective:string; resume?:string;
  onStart:(withAudio:boolean)=>void; children?:React.ReactNode; audioReady?:boolean; audioError?:string;
}) {
  return <View style={s.startCard} testID="lesson-start-menu">
    <Text style={s.eyebrow}>{section}</Text>
    <Text accessibilityRole="header" style={s.startTitle}>{title}</Text>
    <Text style={s.startSubtitle}>{objective}</Text>
    {resume ? <Text style={s.note}>{resume}</Text> : null}
    <View style={s.startActions}>
      <ButtonBase label="Afspil med lyd" testID="lesson-start-audio" disabled={!audioReady} onPress={()=>onStart(true)}
        containerStyle={s.startPlay} pressedStyle={s.startPlayPressed} indicatorColor={C.text.onAccent}
        labelStyle={s.startPlayLabel} icon={<Feather name="play" size={18} color={C.text.onAccent} />} />
      {!audioReady && <Text accessibilityLiveRegion="polite" style={s.note}>{audioError ?? "Gør oplæsningen klar…"}</Text>}
      <ButtonBase label="Start uden lyd" testID="lesson-start-silent" onPress={()=>onStart(false)}
        containerStyle={s.startSilent} pressedStyle={s.startSilentPressed} indicatorColor={C.accent.focus}
        labelStyle={s.startSilentLabel} />
      <Text style={s.note}>Oplæsning kræver internet, hvis lyden ikke er gemt på enheden.</Text>
      {children}
    </View>
  </View>;
}

const s=StyleSheet.create({
  eyebrow:{color:C.accent.focus,fontSize:11,lineHeight:17,fontWeight:"600",letterSpacing:.7},
  note:{color:"#A4BBC8",fontSize:13,lineHeight:19},
  startCard: { alignSelf: "center", width: "100%", maxWidth: 520, gap: 14, padding: 22, borderRadius: 22, backgroundColor: "#14262E", borderWidth: 1, borderColor: "#28424D" },
  startTitle: { fontSize: 28, lineHeight: 34, fontWeight: "700", color: "#EFF7F8" },
  startSubtitle: { color: "#C2D3DB", fontSize: 16, lineHeight: 24 },
  startActions: { gap: 4, marginTop: 8 },
  startPlay: { borderWidth: 0, minHeight: 50, backgroundColor: C.accent.primary },
  startPlayPressed: { backgroundColor: C.accent.primaryPressed },
  startPlayLabel: { color: C.text.onAccent },
  startSilent: { borderWidth: 0, minHeight: 44, backgroundColor: "transparent" },
  startSilentPressed: { backgroundColor: C.interaction.pressed },
  startSilentLabel: { color: C.accent.focus, fontWeight: "600" },
});
