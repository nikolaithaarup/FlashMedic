import React, { useEffect, useRef, useState } from "react";
import { Linking, StyleSheet, Text, View } from "react-native";
import { ColorTokens, Spacing, Typography } from "../../../constants/theme";
import { PrimaryButton, SecondaryButton, SelectableChoice, Screen, Surface, ToolPageHeader, ProgressHeader } from "../../ui/primitives";
import { appStorage } from "../../storage/appStorage";
import { categories, questions, type Category, type Level } from "./questions";
import { lupSubjects } from "./lupSubjects";
import { applyAnswers, decodeProgress, eligible, makeSession, type Answer, type Mode, type Progress, type SessionQuestion } from "./model";

const keyFor=(owner:string)=>"flashmedic:question-bank:v1:"+encodeURIComponent(owner);
const levels=["Alle","Elev","Behandler","Paramediciner"] as const;
const counts=[10,20,50,100];
const modes: {id:Mode;label:string;description:string}[]=[
  {id:"training",label:"Træning",description:"Forklaring efter hvert svar"},
  {id:"exam",label:"Eksamen",description:"Samlet gennemgang til sidst"},
  {id:"review",label:"Repetition",description:"Spørgsmål du sidst svarede forkert på"}
];
export default function QuestionBankScreen({owner,onBack}:{owner:string;onBack:()=>void}){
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
    appStorage.getItem(keyFor(owner)).then(raw=>{if(mounted){setProgress(decodeProgress(raw));setReady(true);}}).catch(()=>{if(mounted)setError(true);});
    return()=>{mounted=false;};
  },[owner,retry]);
  const pool=eligible(selected,level,mode,progress);
  const current=deck[index];
  const total=Object.values(progress).reduce((sum,p)=>sum+p.attempts,0);
  const correct=Object.values(progress).reduce((sum,p)=>sum+p.correct,0);
  const reset=()=>{setDeck([]);setIndex(0);setAnswers([]);setSelectedAnswer(null);setConfirmed(false);setDone(false);setReviewIndex(null);setSaveError(false);};
  const start=(quick=false)=>{
    if(!ready||lock.current)return;
    const nextMode=quick?"training":mode;
    const list=makeSession(quick?eligible([...categories],"Alle",nextMode,progress):pool,quick?10:count,nextMode,progress);
    if(!list.length)return;
    reset();setMode(nextMode);setDeck(list);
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
  const source=(q:SessionQuestion)=><SecondaryButton label="Åbn faglig kilde" onPress={()=>{void Linking.openURL(q.reference).catch(()=>undefined);}}/>;
  const feedback=(q:SessionQuestion,isCorrect:boolean)=><Surface tone="elevated" style={styles.stack}><View testID="question-bank-feedback"><Text style={styles.heading}>{isCorrect?"Korrekt":"Ikke korrekt"}</Text><Text style={styles.body}>{q.explanation}</Text></View>{source(q)}</Surface>;
  if(!ready)return <Screen><ToolPageHeader title="Spørgsmålsbank" onBack={onBack}/><Text style={styles.body}>{error?"Statistik kunne ikke indlæses. Dine data er ikke nulstillet.":"Indlæser din træning…"}</Text>{error?<PrimaryButton label="Prøv igen" onPress={()=>setRetry(x=>x+1)}/>:null}</Screen>;
  if(done){
    const n=answers.filter(a=>a.correct).length;
    const q=reviewIndex===null?null:deck[reviewIndex];
    return <Screen><ToolPageHeader title="Resultat" onBack={reset}/><View style={styles.stack}>
      <Surface tone="elevated" style={styles.stack}><Text style={styles.heading}>{n} / {deck.length} korrekte</Text><Text style={styles.body}>{Math.round(100*n/deck.length)} % · {mode==="exam"?"Eksamen":"Træning"}</Text></Surface>
      <PrimaryButton label="Ny træning" onPress={reset}/>
      <Text style={styles.heading}>Gennemgå svar</Text>
      {deck.map((question,i)=><SelectableChoice key={question.id} label={question.prompt} description={answers[i]?.correct?"Korrekt":"Forkert"} state={reviewIndex===i?"selected":"default"} onPress={()=>setReviewIndex(reviewIndex===i?null:i)}/>)}
      {q&&reviewIndex!==null?<View style={styles.stack}><Text style={styles.heading}>{q.prompt}</Text><Text style={styles.body}>Dit svar: {q.choices[answers[reviewIndex].option]}</Text><Text style={styles.body}>Korrekt svar: {q.choices[q.correct]}</Text>{feedback(q,answers[reviewIndex].correct)}</View>:null}
    </View></Screen>;
  }
  if(current)return <Screen key={current.id} testID="question-bank-session"><ToolPageHeader title={mode==="exam"?"Eksamen":"Spørgsmålsbank"} onBack={()=>{if(!busy)reset();}} backLabel="Tilbage til opsætning"/>
    <View style={styles.stack}>
      <ProgressHeader current={index+1} total={deck.length} label="SPØRGSMÅL"/>
      <Text style={styles.meta}>{current.category} · {current.level}</Text>
      <Surface tone="elevated"><Text style={styles.heading}>{current.prompt}</Text></Surface>
      {current.order.map((option,i)=><SelectableChoice key={option} testID={"question-bank-choice-"+i} label={current.choices[option]} indicator={String.fromCharCode(65+i)} disabled={confirmed||busy} dimWhenDisabled={false} state={confirmed?(option===current.correct?"correct":option===selectedAnswer?"incorrect":"default"):option===selectedAnswer?"selected":"default"} onPress={()=>setSelectedAnswer(option)}/>)}
      {saveError?<Text style={styles.body}>Svaret kunne ikke gemmes. Prøv igen.</Text>:null}
      {confirmed?feedback(current,selectedAnswer===current.correct):null}
      {confirmed?<PrimaryButton label={index+1===deck.length?"Se resultat":"Næste spørgsmål"} onPress={next}/>:<PrimaryButton label={mode==="exam"?(index+1===deck.length?"Afslut eksamen":"Næste spørgsmål"):"Tjek svar"} onPress={()=>{void submit();}} disabled={selectedAnswer===null||busy}/>}
      <SecondaryButton label="Afslut træning" onPress={reset} disabled={busy}/>
      {mode==="exam"?<Text style={styles.meta}>Resultater gemmes først, når eksamen gennemføres.</Text>:null}
    </View></Screen>;
  return <Screen testID="question-bank-setup"><ToolPageHeader title="Spørgsmålsbank" onBack={onBack} backLabel="Til forsiden"/><View style={styles.stack}>
    <Surface tone="elevated" style={styles.stack}>
      <Text style={styles.heading}>{questions.length} faglige spørgsmål</Text>
      <Text style={styles.body}>{Object.keys(progress).length} / {questions.length} prøvet · {total?Math.round(100*correct/total)+" % korrekte":"Ingen besvarelser endnu"}</Text>
      <PrimaryButton label="Hurtig træning · 10 spørgsmål" onPress={()=>start(true)}/>
    </Surface>
    <Text style={styles.heading}>Niveau</Text>
    <View style={styles.wrap}>{levels.map(v=><SelectableChoice key={v} label={v} state={v===level?"selected":"default"} onPress={()=>setLevel(v)} style={styles.chip}/>)}</View>
    <Text style={styles.heading}>Emner</Text><Text style={styles.meta}>Emnerne tager udgangspunkt i ambulancebehandleruddannelsens LUP (U/NORD, 2024). Supplerende klinisk viden indgår også.</Text>
    <SecondaryButton label={selected.length===categories.length?"Fravælg alle":"Vælg alle"} onPress={()=>setSelected(selected.length===categories.length?[]:[...categories])}/>
    <View style={styles.wrap}>{categories.map(v=><SelectableChoice key={v} label={v} description={lupSubjects[v].focus} state={selected.includes(v)?"selected":"default"} onPress={()=>setSelected(old=>old.includes(v)?old.filter(x=>x!==v):[...old,v])} style={styles.chip}/>)}</View>
    <Text style={styles.heading}>Tilstand</Text>
    {modes.map(m=><SelectableChoice key={m.id} label={m.label} description={m.description} state={mode===m.id?"selected":"default"} onPress={()=>setMode(m.id)}/>)}
    <Text style={styles.heading}>Antal spørgsmål</Text>
    <View style={styles.wrap}>{counts.map(v=><SelectableChoice key={v} label={String(v)} state={count===v?"selected":"default"} onPress={()=>setCount(v)} disabled={v>pool.length} style={styles.chip}/>)}</View>
    <Text style={styles.meta}>{pool.length} tilgængelige · {Math.min(count,pool.length)} i næste træning</Text>
    <PrimaryButton label={pool.length?"Start "+Math.min(count,pool.length)+" spørgsmål":"Ingen spørgsmål til valget"} disabled={!pool.length} onPress={()=>start()}/>
    <Text style={styles.heading}>Dine emner</Text>{categories.map(category=>{const items=questions.filter(q=>q.category===category);const entries=items.map(q=>progress[q.id]).filter(Boolean);const attempts=entries.reduce((n,p)=>n+p.attempts,0);const correct=entries.reduce((n,p)=>n+p.correct,0);return <Text key={category} style={styles.meta}>{category} · {entries.length}/{items.length} prøvet{attempts?" · "+Math.round(100*correct/attempts)+" % korrekte":""}</Text>;})}<Text style={styles.meta}>Niveauer angiver faglig kompleksitet. Statistik gemmes lokalt for din profil. Faglige kilder følger spørgsmålene; lokale instrukser har forrang.</Text>
  </View></Screen>;
}
const styles=StyleSheet.create({stack:{gap:Spacing.md},wrap:{flexDirection:"row",flexWrap:"wrap",gap:Spacing.sm},chip:{flexGrow:1,flexShrink:1},heading:{color:ColorTokens.text.primary,fontSize:Typography.sizes.sectionTitle,fontWeight:Typography.weights.bold,lineHeight:Typography.lineHeights.sectionTitle},body:{color:ColorTokens.text.primary,fontSize:Typography.sizes.label,lineHeight:Typography.lineHeights.label},meta:{color:ColorTokens.text.secondary,fontSize:Typography.sizes.caption,lineHeight:Typography.lineHeights.caption}});
