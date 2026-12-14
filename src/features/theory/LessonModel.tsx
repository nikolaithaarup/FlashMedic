import React,{useState} from "react";
import {StyleSheet,Text,View} from "react-native";
import {ColorTokens as C,Radii,Spacing,Typography} from "../../../constants/theme";
import CaseScale from "../patientCases/CaseScale";
import {modelOutput} from "../patientCases/visualModels";
import {SecondaryButton} from "../../ui/primitives";

const fmt=(n:number)=>n.toLocaleString("da-DK",{maximumFractionDigits:2});
export function LessonModel({kind}:{kind:"cardiac"|"ventilation"}){
  const cardiac=kind==="cardiac";
  const [rate,setRate]=useState(cardiac?80:12);
  const [volume,setVolume]=useState(cardiac?70:500);
  const output=modelOutput(cardiac?"co":"mv",volume,rate);
  const alveolar=modelOutput("av",volume,rate);
  return <View style={s.wrap} testID="theory-model">
    <Text style={s.caption}>INTERAKTIV REGNEMODEL</Text>
    <View style={s.result}>
      <Text style={s.label}>{cardiac?"Minutvolumen":"Minutventilation"}</Text>
      <Text testID="theory-model-output" style={s.value}>{fmt(output)} <Text style={s.unit}>l/min</Text></Text>
      {!cardiac&&<View style={s.alt}><Text style={s.label}>Alveolær ventilation</Text><Text testID="theory-model-alveolar" style={s.secondaryValue}>{fmt(alveolar)} l/min</Text></View>}
    </View>
    <Text style={s.label}>{cardiac?"Puls":"Respirationsfrekvens"}</Text>
    <CaseScale min={cardiac?40:6} max={cardiac?180:36} step={cardiac?5:1} value={rate} onChange={setRate} disabled={false} unit="/min"/>
    <Text style={s.label}>{cardiac?"Slagvolumen":"Tidalvolumen"}</Text>
    <CaseScale min={cardiac?20:150} max={cardiac?120:750} step={cardiac?5:25} value={volume} onChange={setVolume} disabled={false} unit="ml"/>
    <Text style={s.formula}>{rate} × {volume} ml / 1000 = {fmt(output)} l/min</Text>
    {!cardiac&&<Text style={s.formula}>{rate} × ({volume} − 150) ml / 1000 = {fmt(alveolar)} l/min</Text>}
    <Text style={s.caption}>{cardiac?"Puls og slagvolumen er uafhængige i modellen. I kroppen kan de påvirke hinanden.":"Fast anatomisk dødt rum på 150 ml i denne forenklede voksenmodel; værdien varierer i virkeligheden."} Undervisningsmodel, ikke et behandlingsmål.</Text>
    <SecondaryButton label="Nulstil model" onPress={()=>{setRate(cardiac?80:12);setVolume(cardiac?70:500);}}/>
  </View>;
}
const s=StyleSheet.create({wrap:{gap:Spacing.sm,paddingVertical:Spacing.md,borderTopWidth:1,borderBottomWidth:1,borderColor:C.border.divider},result:{gap:Spacing.xs,padding:Spacing.md,borderRadius:Radii.md,backgroundColor:C.surface.inverse},alt:{gap:4,paddingTop:Spacing.sm,borderTopWidth:1,borderColor:C.border.divider},label:{fontSize:Typography.sizes.label,color:C.text.primary,fontWeight:"600"},value:{fontSize:36,lineHeight:42,color:C.accent.focus,fontWeight:"700",fontVariant:["tabular-nums"]},unit:{fontSize:16,color:C.text.secondary},secondaryValue:{fontSize:22,color:C.text.primary,fontWeight:"600",fontVariant:["tabular-nums"]},formula:{fontSize:Typography.sizes.body,color:C.text.primary,lineHeight:24},caption:{fontSize:Typography.sizes.caption,color:C.text.secondary,lineHeight:18}});
