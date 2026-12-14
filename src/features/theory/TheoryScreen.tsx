import React,{useEffect,useRef,useState} from "react";
import {Linking,Pressable,StyleSheet,Text,View} from "react-native";
import {Feather} from "@expo/vector-icons";
import {ColorTokens as C,Spacing,Typography} from "../../../constants/theme";
import {MenuGroup,PrimaryButton,SecondaryButton,Screen,SectionHeader,ToolPageHeader} from "../../ui/primitives";
import {appStorage} from "../../storage/appStorage";
import {VisualExercise} from "../patientCases/VisualExercise";
import {grade,ready,type Answer} from "../patientCases/caseEngine";
import {courses,courseLessons,lessonById,lessons,type CourseId,type Lesson} from "./lessons";
import {changeReadingStatus,decodeTheoryProgress,theoryProgressKey} from "./progress";
import {LessonModel} from "./LessonModel";

type Props={owner:string;initialLessonId?:string;onBack:()=>void;onPractice:(lesson:Lesson)=>void};
function LessonCheck({lesson}:{lesson:Lesson}){
  const [answer,setAnswer]=useState<Answer>(null);
  const [submitted,setSubmitted]=useState(false);
  const step=lesson.hotspot;
  if(!step)return null;
  const correct=grade(step,answer);
  return <View style={s.section} testID="theory-visual-check">
    <SectionHeader compact label="PRØV SELV"/>
    <Text style={s.heading}>{step.prompt}</Text>
    <VisualExercise step={step} answer={answer} submitted={submitted} onChange={setAnswer}/>
    {submitted?<><Text style={[s.body,{color:correct?C.semantic.success:C.semantic.warning}]}>{correct?"Korrekt":"Ikke helt"} · {step.explanation}</Text><SecondaryButton label="Prøv igen" onPress={()=>{setAnswer(null);setSubmitted(false);}}/></>:<PrimaryButton label="Tjek placering" disabled={!ready(step,answer)} onPress={()=>setSubmitted(true)}/>}
  </View>;
}
function Recall({lesson}:{lesson:Lesson}){
  const [revealed,setRevealed]=useState(false);
  return <View style={s.section}>
    <SectionHeader compact label="FORKLAR MED EGNE ORD"/>
    <Text style={s.body}>{lesson.recall.prompt}</Text>
    <Text style={s.meta}>Prøv at forklare det højt, før du ser nøglepunkterne.</Text>
    <SecondaryButton label={revealed?"Skjul nøglepunkter":"Vis nøglepunkter"} onPress={()=>setRevealed(v=>!v)}/>
    {revealed&&<View testID="theory-recall" style={s.list}>{lesson.recall.points.map(point=><View key={point} style={s.line}><Feather name="check" size={16} color={C.accent.focus}/><Text style={[s.body,s.grow]}>{point}</Text></View>)}</View>}
  </View>;
}
export default function TheoryScreen({owner,initialLessonId,onBack,onPractice}:Props){
  const initial=lessonById(initialLessonId);
  const [course,setCourse]=useState<CourseId|null>(initial?.course??null);
  const [lessonId,setLessonId]=useState<string|null>(initial?.id??null);
  const [read,setRead]=useState<string[]>([]);
  const [status,setStatus]=useState<"loading"|"ready"|"error">("loading");
  const [retry,setRetry]=useState(0);
  const [saving,setSaving]=useState(false),[saveError,setSaveError]=useState(false);
  const mounted=useRef(false),writeLock=useRef(false);
  useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;};},[]);
  useEffect(()=>{let active=true;setStatus("loading");appStorage.getItem(theoryProgressKey(owner)).then(raw=>{if(active){setRead(decodeTheoryProgress(raw));setStatus("ready");}}).catch(()=>{if(active)setStatus("error");});return()=>{active=false;};},[owner,retry]);
  const lesson=lessonById(lessonId);
  const selectedCourse=courses.find(c=>c.id===course);
  const count=(id:CourseId)=>courseLessons(id).filter(l=>read.includes(l.id)).length;
  const back=()=>{if(lessonId){setLessonId(null);return;}if(course){setCourse(null);return;}onBack();};
  async function mark(l:Lesson,value:boolean){
    if(status!=="ready"||writeLock.current)return;
    writeLock.current=true;setSaving(true);setSaveError(false);
    try{const raw=await appStorage.updateItem(theoryProgressKey(owner),old=>changeReadingStatus(old,l.id,value));if(mounted.current)setRead(decodeTheoryProgress(raw));}
    catch{if(mounted.current)setSaveError(true);}
    finally{writeLock.current=false;if(mounted.current)setSaving(false);}
  }
  const notice=status==="error"?<View style={s.list}><Text style={s.meta}>Læsestatus kunne ikke indlæses. Dine data er ikke nulstillet.</Text><SecondaryButton label="Prøv igen" onPress={()=>setRetry(x=>x+1)}/></View>:null;
  if(lesson&&selectedCourse){
    const sequence=courseLessons(selectedCourse.id),idx=sequence.findIndex(l=>l.id===lesson.id),next=sequence[idx+1],isRead=read.includes(lesson.id);
    return <Screen key={lesson.id} backgroundVariant="quiet" testID="theory-lesson" footerPlacement="bottom" footer={<View style={s.footer}><PrimaryButton label={"Træn "+lesson.questionIds.length+" spørgsmål"} onPress={()=>onPractice(lesson)}/></View>}>
      <ToolPageHeader compact title={selectedCourse.title} backLabel="Tilbage til lektioner" onBack={back}/>
      <View style={s.page}>
        <View style={s.list}><Text style={s.meta}>Elev · Lektion {idx+1} af {sequence.length} · ca. {lesson.minutes} min.</Text><Text style={s.title}>{lesson.title}</Text><Text style={s.intro}>{lesson.objective}</Text></View>
        {lesson.sections.map(([title,body])=><View key={title} style={s.section}><Text style={s.heading}>{title}</Text><Text style={s.body}>{body}</Text></View>)}
        {lesson.flow&&<View style={s.flow}>{lesson.flow.map((step,i)=><View key={step} style={s.list}><View style={s.line}><View style={s.number}><Text style={s.numberText}>{i+1}</Text></View><Text style={[s.body,s.grow]}>{step}</Text></View>{i<lesson.flow!.length-1&&<View style={s.connector}/>}</View>)}</View>}
        {lesson.model&&<LessonModel kind={lesson.model}/>}
        {lesson.hotspot&&<LessonCheck lesson={lesson}/>}
        <View style={s.clinical}><Text style={s.accent}>PRÆHOSPITAL SAMMENHÆNG</Text><Text style={s.body}>{lesson.clinical}</Text></View>
        <Recall lesson={lesson}/>
        <View style={s.section}><SectionHeader compact label="KILDER"/>{lesson.sources.map(source=><Pressable key={source.url} accessibilityRole="link" onPress={()=>{void Linking.openURL(source.url).catch(()=>undefined);}} style={s.link}><Text style={s.linkText}>{source.title} ↗</Text></Pressable>)}<Text style={s.meta}>LUP U/NORD, 01.08.2024 · {selectedCourse.subject}, s. {selectedCourse.pages.join(", ")}. Supplerende undervisning; ikke en klinisk instruks.</Text></View>
        {notice}
        {saveError&&<Text accessibilityLiveRegion="polite" style={s.meta}>Læsestatus kunne ikke gemmes. Prøv igen.</Text>}
        <SecondaryButton label={isRead?"Markér som ulæst":"Markér som læst"} onPress={()=>{void mark(lesson,!isRead);}} disabled={status!=="ready"||saving}/>
        {next&&<MenuGroup items={[{id:next.id,title:"Næste lektion",description:next.title,onPress:()=>setLessonId(next.id)}]}/>}
      </View>
    </Screen>;
  }
  return <Screen backgroundVariant="quiet" testID="theory-library"><ToolPageHeader compact title={selectedCourse?.title??"Faglig teori"} onBack={back} backLabel={selectedCourse?"Tilbage til fag":"Til forsiden"}/>
    <View style={s.page}>
      {notice}
      {selectedCourse?<><Text style={s.meta}>Elev · {selectedCourse.subject} · {count(selectedCourse.id)}/{courseLessons(selectedCourse.id).length} læst</Text>
        <View accessibilityRole="progressbar" accessibilityValue={{min:0,max:courseLessons(selectedCourse.id).length,now:count(selectedCourse.id)}} style={s.track}><View style={[s.fill,{width:`${100*count(selectedCourse.id)/courseLessons(selectedCourse.id).length}%`}]}/></View>
        <MenuGroup items={courseLessons(selectedCourse.id).map((l,i)=>({id:l.id,title:(i+1)+". "+l.title,description:(read.includes(l.id)?"Læst · ":"")+"ca. "+l.minutes+" min.",testID:"theory-lesson-"+l.id,onPress:()=>setLessonId(l.id)}))}/>
        <Text style={s.meta}>LUP s. {selectedCourse.pages.join(", ")} · Læsestatus gemmes på denne enhed.</Text>
      </>:<><View style={s.list}><Text style={s.title}>Lær faget</Text><Text style={s.intro}>{lessons.length} lektioner · Elev</Text><Text style={s.meta}>{lessons.filter(l=>read.includes(l.id)).length} af {lessons.length} læst</Text></View><SectionHeader compact label="FAGOMRÅDER"/><MenuGroup items={courses.map(c=>({id:c.id,title:c.title,description:courseLessons(c.id).length+" lektioner · "+count(c.id)+" læst",testID:"theory-course-"+c.id,onPress:()=>setCourse(c.id)}))}/><Text style={s.meta}>Korte lektioner med modeller og spørgsmål. Emnerne tager udgangspunkt i ambulancebehandleruddannelsens LUP.</Text></>}
    </View>
  </Screen>;
}
const s=StyleSheet.create({page:{gap:Spacing.lg,paddingBottom:Spacing.md},list:{gap:Spacing.xs},section:{gap:Spacing.sm},title:{fontSize:28,lineHeight:35,color:C.text.primary,fontWeight:"700",letterSpacing:-.6},heading:{fontSize:20,lineHeight:27,color:C.text.primary,fontWeight:"600"},intro:{fontSize:Typography.sizes.body,lineHeight:24,color:C.text.secondary},body:{fontSize:Typography.sizes.body,lineHeight:24,color:C.text.primary},meta:{fontSize:Typography.sizes.caption,lineHeight:18,color:C.text.secondary},accent:{color:C.accent.focus,fontSize:Typography.sizes.caption,fontWeight:"700",letterSpacing:.5},clinical:{gap:Spacing.xs,borderLeftWidth:3,borderLeftColor:C.accent.focus,paddingLeft:Spacing.md,paddingVertical:Spacing.xs},flow:{gap:Spacing.xs,paddingVertical:Spacing.sm},line:{flexDirection:"row",alignItems:"center",gap:Spacing.sm},grow:{flex:1,minWidth:0},number:{width:28,height:28,borderRadius:14,backgroundColor:C.surface.accent,alignItems:"center",justifyContent:"center"},numberText:{fontSize:13,color:C.accent.focus,fontWeight:"700"},connector:{height:14,width:1,marginLeft:13,backgroundColor:C.border.default},link:{minHeight:44,justifyContent:"center"},linkText:{fontSize:Typography.sizes.label,color:C.accent.focus},track:{height:4,overflow:"hidden",backgroundColor:C.border.divider,borderRadius:2},fill:{height:4,backgroundColor:C.accent.focus},footer:{paddingVertical:Spacing.sm,borderTopWidth:1,borderColor:C.border.divider,backgroundColor:C.background.bottom}});
