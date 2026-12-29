import React, { useEffect, useRef, useState } from "react";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { Borders, ColorTokens, Radii, Spacing, Typography } from "../../../constants/theme";
import { Accordion, Chip, MenuGroup, PrimaryButton, SecondaryButton, SelectableChoice, Screen, SectionHeader, SetupDialog, ToolPageHeader } from "../../ui/primitives";
import { appStorage } from "../../storage/appStorage";
import { categories, questions, type Category, type Level } from "./questions";
import { applyAnswers, decodeProgress, eligible, makeSession, type Answer, type Mode, type Progress, type SessionQuestion } from "./model";

const keyFor=(owner:string)=>"flashmedic:question-bank:v1:"+encodeURIComponent(owner);
const levels=["Alle","Elev","Behandler","Paramediciner"] as const;
const counts=[10,20,50,100];
const modes: {id:Mode;label:string;description:string}[]=[
  {id:"training",label:"Træning",description:"Forklaring efter hvert svar"},
  {id:"exam",label:"Eksamen",description:"Samlet gennemgang til sidst"},
  {id:"review",label:"Repetition",description:"Spørgsmål du sidst svarede forkert på"}
];
type Recommendation = "ekg" | "vgas" | "flashcards";
type LessonFocus={id:string;title:string;questionIds:readonly string[];level?:Level};
export default function QuestionBankScreen({owner,onBack,onOpenTraining,lessonFocus}:{owner:string;onBack:()=>void;onOpenTraining?:(module:Recommendation)=>void;lessonFocus?:LessonFocus}){
  const [dialog,setDialog]=useState<"setup"|"topics"|"stats"|null>(null);
  const [showReview,setShowReview]=useState(false);
  const [progress,setProgress]=useState<Progress>({});
  const [ready,setReady]=useState(false),[error,setError]=useState(false),[retry,setRetry]=useState(0);
  const [selected,setSelected]=useState<Category[]>([...categories]);
  const [level,setLevel]=useState<Level|"Alle">("Alle");
  const [count,setCount]=useState(20),[mode,setMode]=useState<Mode>("training");
  const [deck,setDeck]=useState<SessionQuestion[]>([]),[index,setIndex]=useState(0);
  const [answers,setAnswers]=useState<(Answer & { option: number })[]>([]),[selectedAnswer,setSelectedAnswer]=useState<number|null>(null);
  const [confirmed,setConfirmed]=useState(false),[done,setDone]=useState(false),[reviewIndex,setReviewIndex]=useState<number|null>(null);
  const [busy,setBusy]=useState(false),[saveError,setSaveError]=useState(false);
  const lock=useRef(false),active=useRef(true);
  useEffect(()=>{active.current=true;return()=>{active.current=false;};},[]);
  useEffect(()=>{let mounted=true;setReady(false);setError(false);
    appStorage.getItem(keyFor(owner)).then(raw=>{if(mounted){const saved=decodeProgress(raw);setProgress(saved);if(lessonFocus){const scoped=questions.filter(q=>lessonFocus.questionIds.includes(q.id));setMode("training");setDeck(makeSession(scoped,scoped.length,"training",saved));}setReady(true);}}).catch(()=>{if(mounted)setError(true);});
    return()=>{mounted=false;};
  },[owner,retry,lessonFocus]);
  const pool=eligible(selected,level,mode,progress);
  const current=deck[index];
  const total=Object.values(progress).reduce((sum,p)=>sum+p.attempts,0);
  const correct=Object.values(progress).reduce((sum,p)=>sum+p.correct,0);
  const reset=()=>{setDeck([]);setIndex(0);setAnswers([]);setSelectedAnswer(null);setConfirmed(false);setDone(false);setReviewIndex(null);setShowReview(false);setSaveError(false);};
  const start=(quick=false)=>{
    if(!ready||lock.current)return;
    const nextMode=quick||lessonFocus?"training":mode;
    const scoped=lessonFocus?questions.filter(q=>lessonFocus.questionIds.includes(q.id)):null;
    const list=makeSession(scoped??(quick?eligible([...categories],"Alle",nextMode,progress):pool),scoped?scoped.length:quick?10:count,nextMode,progress);
    if(!list.length)return;
    reset();setDialog(null);setMode(nextMode);setDeck(list);
  };
  async function persist(items:Answer[]){
    const raw=await appStorage.updateItem(keyFor(owner),old=>JSON.stringify(applyAnswers(decodeProgress(old),items)));
    if(active.current)setProgress(decodeProgress(raw));
  }
  async function submit(){
    if(!current||selectedAnswer===null||confirmed||lock.current)return;
    lock.current=true;setBusy(true);setSaveError(false);
    const item={id:current.id,correct:selectedAnswer===current.correct,option:selectedAnswer};
    const next=[...answers,item];
    try{
      if(mode!=="exam")await persist([item]);
      else if(index===deck.length-1)await persist(next);
      if(!active.current)return;
      setAnswers(next);
      if(mode==="exam"){
        if(index===deck.length-1){setDone(true);setSelectedAnswer(null);}
        else{setIndex(index+1);setSelectedAnswer(null);}
      }else setConfirmed(true);
    }catch{if(active.current)setSaveError(true);}
    finally{lock.current=false;if(active.current)setBusy(false);}
  }
  function next(){if(!confirmed||lock.current)return;if(index===deck.length-1){setDone(true);return;}setIndex(index+1);setSelectedAnswer(null);setConfirmed(false);}
  const source=(q:SessionQuestion)=><Pressable accessibilityRole="button" accessibilityLabel="Åbn faglig kilde" onPress={()=>{void Linking.openURL(q.reference).catch(()=>undefined);}} style={({pressed})=>[styles.textAction,pressed&&styles.textPressed]}><Text style={styles.sourceLink}>Faglig kilde ↗</Text></Pressable>;
  const feedback=(q:SessionQuestion,isCorrect:boolean)=><View testID="question-bank-feedback" accessibilityLiveRegion="polite" style={[styles.feedback,{borderLeftColor:isCorrect?ColorTokens.semantic.success:ColorTokens.semantic.danger}]}><Text style={[styles.feedbackTitle,{color:isCorrect?ColorTokens.semantic.success:ColorTokens.semantic.danger}]}>{isCorrect?"✓ Korrekt":"× Ikke korrekt"}</Text><Text style={styles.explanation}>{q.explanation}</Text>{source(q)}</View>;
  if(!ready)return <Screen backgroundVariant="quiet"><ToolPageHeader compact title="Spørgsmålsbank" onBack={onBack}/><Text style={styles.body}>{error?"Statistik kunne ikke indlæses. Dine data er ikke nulstillet.":"Indlæser din træning…"}</Text>{error?<PrimaryButton label="Prøv igen" onPress={()=>setRetry(x=>x+1)}/>:null}</Screen>;
  if(done){
    const n=answers.filter(a=>a.correct).length;
    const bySubject=categories.map(category=>{const items=deck.map((question,i)=>({question,answer:answers[i]})).filter(x=>x.question.category===category);return {category,total:items.length,correct:items.filter(x=>x.answer?.correct).length};}).filter(x=>x.total>0);
    const targets: {category:Category;module:Recommendation;title:string}[]=[{category:"EKG",module:"ekg",title:"EKG-træning"},{category:"VGAS og biokemi",module:"vgas",title:"VGAS & CRP"},{category:"Farmakologi",module:"flashcards",title:"Flashcards"}];
    const recommendations=targets.filter(t=>bySubject.some(x=>x.category===t.category&&x.correct<x.total));
    return <Screen backgroundVariant="quiet"><ToolPageHeader compact title="Resultat" onBack={lessonFocus?onBack:reset} backLabel={lessonFocus?"Forlad resultat":"Tilbage"}/><View style={styles.stack}>
      <View style={styles.scoreBlock}><Text style={styles.score}>{Math.round(100*n/deck.length)}<Text style={styles.scoreUnit}> %</Text></Text><Text style={styles.body}>{n} af {deck.length} korrekte · {mode==="exam"?"Eksamen":"Træning"}</Text></View>
      <PrimaryButton label={lessonFocus?"Tilbage til lektion":"Ny træning"} onPress={lessonFocus?onBack:reset}/>
      {lessonFocus&&<SecondaryButton label="Træn igen" onPress={()=>start()}/> }
      <SectionHeader compact label="RESULTAT PR. EMNE"/>
      <View style={styles.statsList}>{bySubject.map(x=><View key={x.category} style={styles.statRow}><Text style={[styles.body,styles.grow]}>{x.category}</Text><Text style={styles.meta}>{x.correct}/{x.total} korrekte</Text></View>)}</View>
      {onOpenTraining&&recommendations.length>0?<><SectionHeader compact label="TRÆN VIDERE"/><MenuGroup items={recommendations.map(r=>({id:r.module,title:r.title,description:r.category,onPress:()=>onOpenTraining(r.module)}))}/></>:null}
      <SecondaryButton label={showReview?"Skjul gennemgang":"Gennemgå svar"} onPress={()=>{setShowReview(v=>!v);setReviewIndex(null);}}/>
      {showReview&&deck.map((question,i)=><Accordion key={question.id} title={question.prompt} subtitle={answers[i]?.correct?"Korrekt":"Forkert"} expanded={reviewIndex===i} onToggle={()=>setReviewIndex(reviewIndex===i?null:i)}>
        <View style={styles.stack}><Text style={styles.body}>Dit svar: {question.choices[answers[i].option]}</Text>{!answers[i].correct?<Text style={styles.body}>Korrekt svar: {question.choices[question.correct]}</Text>:null}<Text style={styles.body}>{question.explanation}</Text>{source(question)}</View>
      </Accordion>)}
    </View></Screen>;
  }
  if(current)return <Screen key={current.id} testID="question-bank-session" backgroundVariant="quiet" footerPlacement="bottom"
    footer={<View style={styles.sessionFooter} testID="question-bank-actions">
      {confirmed?<PrimaryButton label={index+1===deck.length?"Se resultat":"Næste spørgsmål"} onPress={next}/>:<PrimaryButton label={mode==="exam"?(index+1===deck.length?"Afslut eksamen":"Næste spørgsmål"):"Tjek svar"} onPress={()=>{void submit();}} disabled={selectedAnswer===null||busy}/>}
      {saveError?<Text style={styles.body}>Svaret kunne ikke gemmes. Prøv igen.</Text>:null}
    </View>}>
    <ToolPageHeader compact title={mode==="exam"?"Eksamen":"Spørgsmålsbank"} onBack={()=>{if(!busy)reset();}} backLabel="Tilbage til opsætning" action={<Pressable accessibilityRole="button" accessibilityLabel="Afslut træning" disabled={busy} onPress={reset} style={({pressed})=>[styles.textAction,pressed&&styles.textPressed]}><Text style={styles.meta}>Afslut</Text></Pressable>}/>
    <View style={styles.session}>
      {lessonFocus&&<Text style={styles.meta} testID="question-bank-lesson-focus">{lessonFocus.title}</Text>}
      <View style={styles.progress} accessibilityRole="progressbar" accessibilityLabel={"Spørgsmål "+(index+1)+" af "+deck.length} accessibilityValue={{min:0,max:deck.length,now:index+1}}>
        <View style={styles.progressLabels}><Text style={[styles.meta,styles.grow]}>{current.category} · {current.level}</Text><Text style={styles.counter}>{index+1}<Text style={styles.meta}> / {deck.length}</Text></Text></View>
        <View style={styles.progressTrack}><View style={[styles.progressFill,{width:`${(index+1)/deck.length*100}%`}]}/></View>
      </View>
      <Text accessibilityRole="header" style={styles.question} testID="question-bank-prompt">{current.prompt}</Text>
      <View style={styles.answerGroup} testID="question-bank-options">
        {current.order.map((option,i)=><View key={option} style={i<current.order.length-1?styles.answerDivider:undefined}><SelectableChoice variant="row" testID={"question-bank-choice-"+i} label={current.choices[option]} indicator={String.fromCharCode(65+i)} disabled={confirmed||busy} dimWhenDisabled={false} state={confirmed?(option===current.correct?"correct":option===selectedAnswer?"incorrect":"default"):option===selectedAnswer?"selected":"default"} onPress={()=>setSelectedAnswer(option)}/></View>)}
      </View>
      {confirmed?feedback(current,selectedAnswer===current.correct):null}
      {mode==="exam"?<Text style={styles.meta}>Resultater gemmes først, når eksamen gennemføres.</Text>:null}
    </View>
  </Screen>;
  if(lessonFocus)return <Screen testID="question-bank-lesson-setup" backgroundVariant="quiet"><ToolPageHeader compact title={lessonFocus.title} onBack={onBack} backLabel="Tilbage til lektion"/><View style={styles.stack}><Text style={styles.heading}>Træn lektionen</Text><Text style={styles.body}>{lessonFocus.questionIds.length} spørgsmål · {lessonFocus.level ?? "Elev"}</Text><PrimaryButton label="Start træning" onPress={()=>start()}/></View></Screen>;
  return <Screen testID="question-bank-setup" backgroundVariant="quiet"><ToolPageHeader compact title="Spørgsmålsbank" onBack={onBack} backLabel="Til forsiden"/><View style={styles.stack}>
    <View style={styles.scoreBlock}>
      <Text style={styles.score}>{questions.length}</Text><Text style={styles.heading}>Faglige spørgsmål</Text>
      <Text style={styles.body}>{Object.keys(progress).length} / {questions.length} prøvet · {total?Math.round(100*correct/total)+" % korrekte":"Ingen besvarelser endnu"}</Text>
      <PrimaryButton label="Hurtig træning · 10 spørgsmål" onPress={()=>start(true)}/>
    </View>
    <MenuGroup items={[
      {id:"setup",title:"Tilpas træning",onPress:()=>setDialog("setup")},
      {id:"stats",title:"Dine emner",description:Object.keys(progress).length+" / "+questions.length+" prøvet",onPress:()=>setDialog("stats")},
    ]}/>
    <SetupDialog visible={dialog==="setup"||dialog==="topics"} title={dialog==="topics"?"Vælg emner":"Tilpas træning"} onClose={()=>setDialog(null)} testID="question-bank-dialog" footer={dialog==="topics"?<PrimaryButton label="Bekræft emner" onPress={()=>setDialog("setup")}/>:<PrimaryButton label={pool.length?"Start "+Math.min(count,pool.length)+" spørgsmål":"Ingen spørgsmål til valget"} disabled={!pool.length} onPress={()=>start()}/>}>
      {dialog==="topics"?<>
        <SecondaryButton label={selected.length===categories.length?"Fravælg alle":"Vælg alle"} onPress={()=>setSelected(selected.length===categories.length?[]:[...categories])}/>
        <View style={styles.wrap}>{categories.map(v=><Chip key={v} label={v} selected={selected.includes(v)} onPress={()=>setSelected(old=>old.includes(v)?old.filter(x=>x!==v):[...old,v])}/>)}</View>
      </>:<>
        <Text style={styles.meta}>Niveau</Text>
        <View style={styles.wrap}>{levels.map(v=><Chip key={v} label={v} selected={v===level} onPress={()=>setLevel(v)}/>)}</View>
        <MenuGroup items={[{id:"topics",title:"Emner",description:selected.length===categories.length?"Alle emner":selected.length+" af "+categories.length+" valgt",onPress:()=>setDialog("topics")}]}/>
        <Text style={styles.meta}>Tilstand</Text>
        <View style={styles.wrap}>{modes.map(m=><Chip key={m.id} label={m.label} selected={mode===m.id} onPress={()=>setMode(m.id)}/>)}</View>
        <Text style={styles.meta}>{modes.find(m=>m.id===mode)?.description}</Text>
        <Text style={styles.meta}>Antal spørgsmål</Text>
        <View style={styles.wrap}>{counts.map(v=><Chip key={v} label={String(v)} selected={count===v} onPress={()=>setCount(v)} disabled={v>pool.length}/>)}</View>
        <Text style={styles.meta}>{pool.length} tilgængelige</Text>
      </>}
    </SetupDialog>
    <SetupDialog visible={dialog==="stats"} title="Dine emner" onClose={()=>setDialog(null)} testID="question-bank-stats-dialog">
      <View style={styles.statsList}>{categories.map(category=>{const items=questions.filter(q=>q.category===category);const entries=items.map(q=>progress[q.id]).filter(Boolean);const attempts=entries.reduce((n,p)=>n+p.attempts,0);const correct=entries.reduce((n,p)=>n+p.correct,0);return <View key={category} style={styles.statRow}><Text style={[styles.body,styles.grow]}>{category}</Text><Text style={styles.meta}>{entries.length}/{items.length}{attempts?" · "+Math.round(100*correct/attempts)+" %":""}</Text></View>;})}</View>
      <Text style={styles.meta}>Baseret på LUP (U/NORD, 2024). Statistik gemmes lokalt.</Text>
    </SetupDialog>
  </View></Screen>;
}
const styles=StyleSheet.create({
session:{gap:Spacing.md,paddingBottom:Spacing.sm},
progress:{gap:Spacing.xs},
progressLabels:{flexDirection:"row",alignItems:"center",gap:Spacing.sm},
counter:{color:ColorTokens.text.primary,fontSize:Typography.sizes.body,fontWeight:Typography.weights.semibold,fontVariant:["tabular-nums"]},
progressTrack:{height:3,borderRadius:Radii.circular,backgroundColor:ColorTokens.border.divider,overflow:"hidden"},
progressFill:{height:"100%",borderRadius:Radii.circular,backgroundColor:ColorTokens.accent.focus},
question:{color:ColorTokens.text.primary,fontSize:22,lineHeight:29,fontWeight:Typography.weights.semibold,letterSpacing:-0.35,marginVertical:Spacing.xs},
answerGroup:{borderRadius:Radii.md,backgroundColor:ColorTokens.surface.inverse,overflow:"hidden",borderWidth:Borders.hairline,borderColor:ColorTokens.border.divider},
answerDivider:{borderBottomWidth:Borders.hairline,borderBottomColor:ColorTokens.border.divider},
sessionFooter:{paddingTop:Spacing.sm,paddingBottom:Spacing.md,gap:Spacing.xs,backgroundColor:ColorTokens.background.bottom,borderTopWidth:Borders.hairline,borderTopColor:ColorTokens.border.divider},
textAction:{minHeight:44,justifyContent:"center",alignSelf:"flex-start",paddingHorizontal:Spacing.xs},
textPressed:{opacity:0.65},
sourceLink:{color:ColorTokens.accent.focus,fontSize:Typography.sizes.label,fontWeight:Typography.weights.medium},
feedback:{borderLeftWidth:3,paddingLeft:Spacing.md,paddingVertical:Spacing.xs,gap:Spacing.xs},
feedbackTitle:{fontSize:Typography.sizes.body,fontWeight:Typography.weights.bold,lineHeight:Typography.lineHeights.body},
explanation:{color:ColorTokens.text.primary,fontSize:Typography.sizes.body,lineHeight:Typography.lineHeights.body},
scoreBlock:{gap:Spacing.xs,paddingVertical:Spacing.sm},
score:{fontSize:48,lineHeight:56,fontWeight:Typography.weights.bold,color:ColorTokens.text.primary,letterSpacing:-1.5,fontVariant:["tabular-nums"]},
scoreUnit:{fontSize:Typography.sizes.sectionTitle,letterSpacing:0,color:ColorTokens.accent.focus},
stack:{gap:Spacing.md},wrap:{flexDirection:"row",flexWrap:"wrap",gap:Spacing.sm},grow:{flex:1,minWidth:0},statsList:{gap:Spacing.xs},statRow:{flexDirection:"row",alignItems:"center",gap:Spacing.sm,paddingVertical:Spacing.xs},heading:{color:ColorTokens.text.primary,fontSize:Typography.sizes.sectionTitle,fontWeight:Typography.weights.bold,lineHeight:Typography.lineHeights.sectionTitle},body:{color:ColorTokens.text.primary,fontSize:Typography.sizes.label,lineHeight:Typography.lineHeights.label},meta:{color:ColorTokens.text.secondary,fontSize:Typography.sizes.caption,lineHeight:Typography.lineHeights.caption}});
