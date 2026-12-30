import React,{useEffect,useState} from "react";
import {Text,View,StyleSheet} from "react-native";
import {ColorTokens as C} from "../../../constants/theme";
import {MenuGroup,SectionHeader} from "../../ui/primitives";
import {appStorage} from "../../storage/appStorage";
import {decodeLearningProgress,learningProgressKey} from "../theory/learning/progress";
import {learningTopics,type LearningRoute} from "../theory/learning/catalogue";
import {flashcardLesson,questionLesson} from "../theory/learning/topicPractice";
import {THEORY_ENABLED} from "../theory/availability";
import {moduleProgressKey,isFinished} from "../guidedModules/course";
import {courses} from "../guidedModules/navigation";
import {keyForOwner} from "../auscultation/clips";
import {auscultationLessons} from "../auscultation/lessons";
import {decodeProgress as decodeBank} from "../questionBank/model";
import {decodeProgress as decodeCases,progressKey} from "../patientCases/caseProgress";
import {patientCases} from "../patientCases/cases";
import {skillsProgress} from "../skills/entry";
import {getCurrentIsoWeekInfo} from "../../utils/week";
import {scopedWeeklyLockKey,getWeeklyLockKey} from "../weekly/weeklyLockModel";
import {caseTopics,moduleTopics,stationTopics,objectiveRoute,evidence} from "./objectives";
import type {Flashcard} from "../../types/Flashcard";

type Route=LearningRoute&{title:string};
type Row={title:string;description:string;review?:Route};
type Props={owner:string;guest:boolean;cards:Flashcard[];onLesson?:(route:LearningRoute)=>void};
const fraction=(n:number,total:number)=>total?n+"/"+total+" rigtige":"Ingen bedømte svar";
async function readOverview(owner:string,guest:boolean){
 const rows:Promise<Row>[]=[];
 function row(title:string,read:()=>Promise<Omit<Row,"title">>){
  rows.push(read().then(data=>({title,...data})).catch(()=>({title,description:"Kunne ikke læse fremgangen"})));
 }
 if(THEORY_ENABLED)row("Faglig teori",async()=>{
  const data=decodeLearningProgress(await appStorage.getItem(learningProgressKey(owner)));
  const done=learningTopics.filter(t=>t.steps.every(s=>data.topics[t.id]?.completedStepIds.includes(s.id))).length;
  const {correct,total,self,missed}=evidence(data);
  const review=missed.map(r=>objectiveRoute(r.topic,r.revisitStepId)).find(Boolean);
  return {description:done+"/"+learningTopics.length+" gennemgået · "+fraction(correct,total)+(self?" · "+self+" selvvurderinger":""),review};
 });
 row("Spørgsmålsbank",async()=>{
  const data=decodeBank(await appStorage.getItem("flashmedic:question-bank:v1:"+encodeURIComponent(owner)));
  const records=Object.values(data);
  const errors=Object.keys(data).filter(id=>!data[id].lastCorrect).sort((a,b)=>data[b].due-data[a].due);
  return {description:fraction(records.reduce((n,r)=>n+r.correct,0),records.reduce((n,r)=>n+r.attempts,0))+" · "+errors.length+" til repetition",review:errors.map(questionLesson).find(Boolean)};
 });
 row("Patientcases",async()=>{
  const data=decodeCases(await appStorage.getItem(progressKey(owner)));
  const completed=patientCases.filter(c=>data[c.id]);
  const missed=completed.filter(c=>data[c.id].latest.correct<data[c.id].latest.total)
    .sort((a,b)=>Date.parse(data[b.id].completedAt)-Date.parse(data[a.id].completedAt));
  return {description:completed.length+"/"+patientCases.length+" gennemført · "+missed.length+" med fejl",review:missed.map(c=>objectiveRoute(caseTopics[c.familyId??c.id])).find(Boolean)};
 });
 for(const key of ["drug","vgas","auscultation"] as const){
  const listening=key==="auscultation";
  row(listening?"Auskultation":key==="drug"?"Lægemiddelregning":"VGAS & CRP",async()=>{
    const lessons=listening?auscultationLessons:courses[key];
    const data=decodeLearningProgress(await appStorage.getItem(listening?keyForOwner(owner):moduleProgressKey(key,owner)));
    const done=lessons.filter(l=>isFinished(l,data.topics[l.id])).length;
    const {correct,total,missed}=evidence(data);
    return {description:done+"/"+lessons.length+" lektioner gennemgået"+(listening?" · "+fraction(correct,total):""),
      review:missed.map(r=>objectiveRoute(moduleTopics[r.topic])).find(Boolean)};
  });
 }
 row("Ugens udfordringer",async()=>{
  const week=getCurrentIsoWeekInfo().weekKey;
  const locks=await Promise.all((["word","mcq","match"] as const).map(kind=>appStorage.getItem(scopedWeeklyLockKey(getWeeklyLockKey(kind,week),guest?null:owner))));
  return {description:locks.filter(l=>l==="1").length+"/3 forsøg brugt på denne enhed · "+week};
 });
 const skills=skillsProgress;
 if(skills)row("Skillsstationer · faglig gennemgang",async()=>{
  const value=await appStorage.getItem(skills.key(owner,guest));
  const stats=skills.summary(value);
  const revisit=Object.entries(skills.parse(value).cards).filter(([,v])=>v.oral.revisit.length>0);
  return {description:stats.completed+"/"+stats.total+" øvet · "+fraction(stats.correct,stats.answered)+" · "+stats.reflections+" til mundtlig repetition",review:revisit.map(([n])=>objectiveRoute(stationTopics[Number(n)])).find(Boolean)};
 });
 return Promise.all(rows);
}
export function LearningOverview({owner,guest,cards,onLesson}:Props){
 const [state,setState]=useState<{owner:string;rows:Row[]}>();
 useEffect(()=>{
  let active=true;
  void readOverview(owner,guest).then(rows=>{if(active)setState({owner,rows});});
  return ()=>{active=false;};
 },[owner,guest]);
 const rows=state?.owner===owner?state.rows:[];
 const recommendations=[...rows,{title:"Flashcards",review:cards.map(flashcardLesson).find(Boolean)}];
 const links=recommendations.flatMap(({title,review})=>review&&onLesson?[{id:title,title:review.title,description:title,onPress:()=>onLesson(review)}]:[]);
 return <View testID="learning-overview">
  <SectionHeader compact label="LÆRING PÅ DENNE ENHED"/>
  <Text style={s.note}>Gennemgang, øvelsessvar og egen vurdering vises hver for sig. Tallene dokumenterer ikke klinisk kompetence.</Text>
  <View style={s.grid}>{rows.map(row=><View key={row.title} style={s.row}>
   <Text style={s.title}>{row.title}</Text><Text style={s.note}>{row.description}</Text>
  </View>)}</View>
  {links.length>0&&<><SectionHeader compact label="GENBESØG EFTER FEJL"/><MenuGroup items={links}/></>}
 </View>;
}
const s=StyleSheet.create({
 grid:{flexDirection:"row",flexWrap:"wrap",columnGap:20},
 row:{flexGrow:1,flexShrink:1,flexBasis:320,minWidth:0,maxWidth:"100%",paddingVertical:10,gap:3,borderBottomWidth:1,borderBottomColor:C.border.divider},
 title:{fontSize:15,lineHeight:20,fontWeight:"600",color:C.text.primary},
 note:{fontSize:13,lineHeight:19,color:C.text.secondary}
});
