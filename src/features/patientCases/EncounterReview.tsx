import React,{useState} from "react";
import {Linking,Pressable,StyleSheet,Text,TextInput,View} from "react-native";
import {ColorTokens as C} from "../../../constants/theme";
import {MenuGroup,PrimaryButton,SecondaryButton,SectionHeader,Screen,ToolPageHeader} from "../../ui/primitives";
import {useExerciseExit} from "../../ui/useExerciseExit";
import {encounters,firstAction,isbar,labels,nextPhase,type Encounter} from "./encounters";
import {parseNumber} from "./caseEngine";

type Phase="arrival"|"survey"|"decision"|"recover"|"reassess"|"check"|"compare"|"handover"|"reflect";
const order:Phase[]=["arrival","survey","decision","recover","reassess","check","compare","handover","reflect"];
export function EncounterReview({onBack,onCase}:{onBack:()=>void;onCase:(id:string)=>void}){
 const [item,setItem]=useState<Encounter>();
 const [phase,setPhase]=useState<Phase>("arrival");
 const [seen,setSeen]=useState(0);
 const [actionTaken,setActionTaken]=useState<boolean>();
 const [volume,setVolume]=useState("");
 const [explain,setExplain]=useState(false);
 const requestExit=useExerciseExit(!!item&&phase!=="reflect","Vil du forlade forløbet? Denne mundtlige øvelse gemmes ikke.");
 const back=()=>item?requestExit(()=>{setItem(undefined);setPhase("arrival");setSeen(0);setActionTaken(undefined);setVolume("");setExplain(false);}):onBack();
 const reached=(p:Phase)=>order.indexOf(phase)>=order.indexOf(p);
 const i=item;
 const early=i&&phase==="survey"?firstAction(i,seen):undefined;
 const action=(label:string,to:Phase)=><PrimaryButton label={label} onPress={()=>setPhase(to)}/>;
 return <Screen testID="encounter-review" keyboardAware backgroundVariant="quiet" focusNavigation={!!item} scrollToTopKey={item?.id??"list"}>
  <ToolPageHeader compact title={i?.title??"Patientforløb"} onBack={back} backLabel={i?"Vælg forløb":"Patientcases"}/>
  <Text style={s.meta}>Simulation til faglig gennemgang · Uden point eller godkendelse af færdigheder</Text>
  {!i?<MenuGroup items={encounters.map(c=>({id:c.id,title:c.title,description:c.dispatch,onPress:()=>setItem(c)}))}/>:
   <View style={s.stack}>
    <SectionHeader compact label="MELDING"/>
    <Text style={s.body}>{i.dispatch}</Text>
    {phase==="arrival"?action("Ankom til patienten","survey"):<>
      <SectionHeader compact label="ANKOMST"/>
      <Text style={s.body}>{i.arrival}</Text>
      {i.survey.slice(0,seen).map((text,n)=><View key={n} style={s.line}><Text style={s.letter}>{"ABCDE"[n]}</Text><Text style={s.finding}>{text}</Text></View>)}
    </>}
    {early&&<>
      {actionTaken!==true&&<>
        <Text style={s.title}>Hvad skal du gøre inden næste trin?</Text>
        <MenuGroup items={early.actions.map((title,n)=>({id:String(n),title,onPress:()=>setActionTaken(n===early.immediate)}))}/>
      </>}
      {actionTaken!==undefined&&<Text accessibilityLiveRegion="polite" style={s.feedback}>{actionTaken?"Indsatsen er i gang. ":"Stop og vælg igen. "}{early.feedback}</Text>}
    </>}
    {phase==="survey"&&(!early||actionTaken===true)&&<PrimaryButton label={"Undersøg "+"ABCDE"[seen]+" · "+["Luftvej","Vejrtrækning","Kredsløb","Bevidsthed","Eksponering"][seen]}
      onPress={()=>{if(seen===4)setPhase("decision");setActionTaken(undefined);setSeen(seen+1);}}/>}
    {phase==="decision"&&<><Text style={s.title}>Hvad prioriterer du nu?</Text>
      <MenuGroup items={i.decision.map((title,n)=>({id:String(n),title,onPress:()=>setPhase(nextPhase(i,"decision",n))}))}/></>}
    {phase==="recover"&&<><Text style={s.title}>Stands op</Text><Text style={s.body}>{i.recovery}</Text>{action("Vælg prioritet igen","decision")}</>}
    {reached("reassess")&&<Text style={s.feedback}>{i.reason}</Text>}
    {phase==="reassess"&&action("Gentag ABCDE","check")}
    {reached("check")&&<><SectionHeader compact label="REVURDERING"/><Text style={s.body}>{i.change}</Text></>}
    {phase==="check"&&<MenuGroup items={i.check.map((title,n)=>({id:String(n),title,onPress:()=>setPhase(nextPhase(i,"check",n))}))}/>}
    {phase==="compare"&&<><Text style={s.feedback}>{i.rationale}</Text>{action("Sammenhold fundene igen","check")}</>}
    {reached("handover")&&<><Text style={s.feedback}>{i.rationale}</Text><SectionHeader compact label="ISBAR"/>
     <Text style={s.body}>Overlevér patienten højt. Hvad har ændret sig, og hvad vil du bede modtageren om?</Text></>}
    {phase==="handover"&&action("Sammenlign med et eksempel","reflect")}
    {phase==="reflect"&&<>
     {i.handover.map((line,n)=><View key={n}><Text style={s.title}>{labels[n]}</Text><Text style={s.body}>{line}</Text></View>)}
     {i.id==="child"&&<>
      <SectionHeader compact label="EFTER ØVELSEN · ENHEDER"/>
      <Text style={s.body}>Ren regneøvelse med et fiktivt stof. Opgaven angiver 2 mg/kg, regnevægt 16 kg og styrke 8 mg/mL. Hvor mange mL svarer det til?</Text>
      <TextInput accessibilityLabel="Volumen i mL" keyboardType="decimal-pad" style={s.field} value={volume} onChangeText={v=>{setVolume(v);setExplain(false);}}/>
      <SecondaryButton label="Tjek beregning" disabled={parseNumber(volume)===null} onPress={()=>setExplain(true)}/>
      {explain&&<Text style={s.feedback}>{parseNumber(volume)===4?"Korrekt. ":"Kontrollér enhederne. "}16 kg × 2 mg/kg = 32 mg. 32 mg / (8 mg/mL) = 4 mL. Tallene er konstrueret til øvelsen.</Text>}
     </>}
     <SectionHeader compact label="FAGLIGT GRUNDLAG"/>
     <Text style={s.meta}>U/NORD · {i.objective}. Forløbet og målingerne er fiktive. Brug gældende lokal instruks og øv procedurer med en instruktør.</Text>
     {[...i.sources,isbar].map(([label,url])=><Pressable key={url} accessibilityRole="link" onPress={()=>void Linking.openURL(url).catch(()=>{})}><Text style={s.link}>{label} ↗</Text></Pressable>)}
     <PrimaryButton label="Øv en beslægtet case" onPress={()=>onCase(i.caseId)}/>
     <SecondaryButton label="Vælg et nyt forløb" onPress={back}/>
    </>}
   </View>}
 </Screen>;
}
const s=StyleSheet.create({
 stack:{gap:10,paddingBottom:24},title:{color:C.text.primary,fontSize:16,lineHeight:22,fontWeight:"600"},
 meta:{color:C.text.secondary,fontSize:13,lineHeight:19,marginBottom:8},
 body:{color:C.text.primary,fontSize:16,lineHeight:23},
 line:{flexDirection:"row",alignItems:"flex-start",gap:12,borderBottomWidth:1,borderBottomColor:C.border.divider,paddingBottom:6},
 letter:{fontSize:16,fontWeight:"700",color:C.accent.focus},
 finding:{flex:1,fontSize:15,lineHeight:22,color:C.text.primary},
 feedback:{fontSize:15,lineHeight:22,color:C.text.secondary,paddingVertical:8},
 field:{fontSize:17,minHeight:48,color:C.text.primary,padding:10,borderWidth:1,borderColor:C.border.default,borderRadius:10},
 link:{fontSize:15,lineHeight:21,color:C.accent.focus,paddingVertical:12}
});
