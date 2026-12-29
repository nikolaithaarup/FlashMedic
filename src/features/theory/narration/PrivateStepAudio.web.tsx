import React, {useEffect, useImperativeHandle, useRef, useState} from "react";
import {Text, View, Pressable, StyleSheet} from "react-native";
import {Feather, MaterialIcons} from "@expo/vector-icons";
import {ColorTokens as C} from "../../../../constants/theme";
import {captionAt, highlightAt} from "./batchTimeline";
import {fetchRuntimeAudio, fetchRuntimeManifest, privateRuntimeEnabled, runtimeClip, type RuntimeClip} from "./privateRuntime";
import NarrationSeek from "./NarrationSeek";
import {lessonTextLabels, nextLessonTextMode} from "./presentation";
import type {PrivateStepAudioProps} from "./PrivateStepAudio";

const seconds = (n: number) => Math.floor(n / 60) + ":" + String(Math.floor(n % 60)).padStart(2, "0");
export function PrivateStepAudio(props: PrivateStepAudioProps) {
  const {identity} = props;
  if (!privateRuntimeEnabled()) return null;
  return <ClipControl key={identity.lessonId + "/" + identity.stepId + "/" + identity.assessment} {...props}/>;
}
function ClipControl({identity, auto, suspended, onMode, onRegions, onAdvance, hidden, theory, controls, onPoints}: PrivateStepAudioProps) {
  const el=useRef<HTMLAudioElement>(null);
  const callbacks=useRef({onMode,onRegions,onAdvance,onPoints});
  callbacks.current={onMode,onRegions,onAdvance,onPoints};
  const [clip,setClip]=useState<RuntimeClip>();
  const [url,setUrl]=useState<string>();
  const [playing,setPlaying]=useState(false);
  const [prepared,setPrepared]=useState(false);
  const [error,setError]=useState("");
  const [hint,setHint]=useState("");
  const [captionClock,setCaptionClock]=useState(false);
  const [time,setTime]=useState(0);
  const [localCaptions,setLocalCaptions]=useState(true);
  const [localRate,setLocalRate]=useState(1);
  const captions=theory?.captions ?? localCaptions;
  const rate=theory?.rate ?? localRate;
  const setCaptions=(shown:boolean)=>theory?theory.onCaptions(shown):setLocalCaptions(shown);
  const setRate=(value:number)=>theory?theory.onRate(value):setLocalRate(value);
  const [dwell,setDwell]=useState(false);
  const gap=useRef<{remaining:number; deadline:number; timer?:ReturnType<typeof setTimeout>} | undefined>(undefined);
  const active=useRef(false);
  const mounted=useRef(true);
  const attempted=useRef(false);
  const lastRegions=useRef<readonly string[] | undefined>(undefined);
  const lastPoints=useRef("");
  const pointsAt=(t:number)=>{
    if(!onPoints||!clip||identity.manual)return;
    const items=clip.captions??[];
    // Only the verified spoken manuscript is used. Group contiguous captions,
    // with up to five progressive points, revealed when each group is spoken.
    const size=Math.max(1,Math.ceil(items.length/5));
    const groups=[];
    for(let i=0;i<items.length;i+=size){
      const group=items.slice(i,i+size);
      if(t>=group[group.length-1].end)groups.push(group.map(c=>c.text).join(" "));
    }
    const key=groups.join("\n");
    if(key!==lastPoints.current){lastPoints.current=key;callbacks.current.onPoints?.(groups);}
  };
  const clearGap=() => {if(gap.current?.timer!==undefined) clearTimeout(gap.current.timer); gap.current=undefined;};
  const regionsAt=(t:number) => {
    const next=clip ? highlightAt(clip,t)?.regions : undefined;
    if(next!==lastRegions.current){lastRegions.current=next;callbacks.current.onRegions(next);}
    pointsAt(t);
  };
  useEffect(()=>{
    mounted.current=true;const abort=new AbortController(); let objectUrl:string|undefined;
    fetchRuntimeManifest(abort.signal).then(manifest=>{
      const verified=runtimeClip(manifest,identity);
      if(abort.signal.aborted)return;
      if(!verified)throw Error("Stale narration binding");
      setClip(verified);
      return fetchRuntimeAudio(verified,abort.signal).then(bytes=>{
        if(abort.signal.aborted)return;
        objectUrl=URL.createObjectURL(bytes);
        setUrl(objectUrl);
      });
    }).catch(()=>{if(!abort.signal.aborted){setError("Oplæsningen kunne ikke kontrolleres.");callbacks.current.onMode(false);}});
    return ()=>{mounted.current=false;abort.abort();el.current?.pause();clearGap();active.current=false;callbacks.current.onRegions(undefined);callbacks.current.onPoints?.(undefined);if(objectUrl)URL.revokeObjectURL(objectUrl);};
  },[]); // keyed by the exact displayed step/question
  function fail(){if(!mounted.current)return;el.current?.pause();clearGap();active.current=false;setPlaying(false);setDwell(false);setCaptionClock(false);callbacks.current.onMode(false);callbacks.current.onRegions(undefined);callbacks.current.onPoints?.(undefined);setError("Oplæsningen kunne ikke afspilles. Fortsæt uden lyd.");}
  function play(){
    if(!prepared || suspended || !el.current || !clip || error)return false;
    attempted.current=true;setHint("");setCaptionClock(true);
    const audio=el.current;
    if(audio.ended)audio.currentTime=0;
    audio.playbackRate=rate;
    active.current=true;
    if(!identity.manual)callbacks.current.onMode(true);
    try {
      void audio.play().catch((reason: unknown)=>{
        if (!mounted.current) return;
        if ((reason as {name?: string})?.name === "NotAllowedError") {
          active.current=false;setPlaying(false);setCaptionClock(false);
          setHint("Lyden kunne ikke startes. Brug afspilningsknappen for at prøve igen.");
          callbacks.current.onMode(false);
        } else fail();
      });
    } catch { fail(); return false; }
    return true;
  }
  useImperativeHandle(controls,()=>({play}));
  useEffect(()=>{if(prepared && auto && !identity.manual && !attempted.current && !suspended && !hidden){play();}},[prepared,auto,suspended,hidden]);
  useEffect(()=>{if(error&&auto)callbacks.current.onMode(false);},[error,auto]);
  useEffect(()=>{if(suspended){setCaptionClock(false);active.current=false;el.current?.pause();clearGap();setDwell(false);setPlaying(false);callbacks.current.onRegions(undefined);if(!identity.manual)callbacks.current.onMode(false);}},[suspended]);
  useEffect(()=>{
    if(!playing || dwell)return;
    let frame=0;
    const sync=()=>{if(el.current){setTime(el.current.currentTime);regionsAt(el.current.currentTime);}frame=requestAnimationFrame(sync);};
    frame=requestAnimationFrame(sync);
    return ()=>cancelAnimationFrame(frame);
  },[playing,dwell,clip]);
  function startGap(g:NonNullable<typeof gap.current>){
    g.deadline=performance.now()+g.remaining;
    g.timer=setTimeout(()=>{
      if(gap.current!==g||!active.current)return;
      clearGap();setDwell(false);setPlaying(false);active.current=false;
      callbacks.current.onRegions(undefined); callbacks.current.onAdvance();
    },g.remaining);
  }
  function ended(){
    if(!active.current)return;
    if(identity.manual){active.current=false;setPlaying(false);setCaptionClock(false);callbacks.current.onRegions(undefined);return;}
    setDwell(true);setPlaying(true);
    const g={remaining:2000,deadline:0};
    gap.current=g;startGap(g);
  }
  function toggle(){
    if(gap.current){
      if(gap.current.timer!==undefined){clearTimeout(gap.current.timer);gap.current.timer=undefined;gap.current.remaining=Math.max(0,gap.current.deadline-performance.now());setPlaying(false);}
      else{startGap(gap.current);setPlaying(true);}
    } else if(playing)el.current?.pause();else play();
  }
  function seek(t:number){
    if(gap.current){clearGap();setPlaying(false);}setDwell(false);
    if(el.current){el.current.currentTime=t;setTime(t);regionsAt(t);}
  }
  function stopForReading(){
    active.current=false;attempted.current=true;el.current?.pause();clearGap();setPlaying(false);setDwell(false);setCaptionClock(false);setHint("");
    lastRegions.current=undefined;lastPoints.current="";
    callbacks.current.onMode(false);callbacks.current.onRegions(undefined);callbacks.current.onPoints?.(undefined);
    theory?.onPanel(null);theory?.onRead();
  }
  const element=url && <audio ref={el} src={url} preload="metadata" hidden data-testid={theory?"lesson-audio":undefined}
      onLoadedMetadata={()=>{if(!clip || !el.current || Math.abs(el.current.duration-clip.duration)>.2)fail();else setPrepared(true);}}
      onDurationChange={()=>{if(prepared&&clip&&el.current&&Math.abs(el.current.duration-clip.duration)>.2)fail();}}
      onPlay={()=>setPlaying(true)} onPause={()=>{if(!gap.current)setPlaying(false);}}
      onEnded={ended} onError={fail} onSeeked={()=>{if(el.current){setTime(el.current.currentTime);regionsAt(el.current.currentTime);}}}/>;
  if(theory){
    const rates=[.5,1,1.5,2];
    const buttonStyle=[s.theoryButton];
    const buttons=<View style={s.theoryButtons}>
      <Pressable testID="lesson-play-pause" accessibilityRole="button" accessibilityLabel={playing?"Sæt lyd på pause":"Afspil lyd"} disabled={!prepared||suspended} onPress={toggle} style={[buttonStyle,(!prepared||suspended)&&s.unavailable]}><Feather name={playing?"pause":"play"} size={20} color="#9CE8DC"/></Pressable>
      <Pressable testID="lesson-seek-toggle" accessibilityRole="button" accessibilityLabel="Lydposition" accessibilityState={{expanded:theory.panel==="seek"}} disabled={!prepared} onPress={()=>theory.onPanel(theory.panel==="seek"?null:"seek")} style={[buttonStyle,theory.panel==="seek"&&s.active,!prepared&&s.unavailable]}><MaterialIcons name="linear-scale" color="#9CE8DC" size={22}/></Pressable>
      <Pressable testID="lesson-settings-toggle" accessibilityRole="button" accessibilityLabel="Hastighed og undertekster" accessibilityState={{expanded:theory.panel==="settings"}} onPress={()=>theory.onPanel(theory.panel==="settings"?null:"settings")} style={[buttonStyle,theory.panel==="settings"&&s.active]}><Feather name="sliders" size={18} color="#9CE8DC"/></Pressable>
      <Pressable testID="lesson-text-mode" accessibilityRole="button" accessibilityLabel={`Tekstvisning: ${lessonTextLabels[theory.textMode]}`} accessibilityHint={`Skift til ${lessonTextLabels[nextLessonTextMode(theory.textMode)]}`} onPress={()=>theory.onTextMode(nextLessonTextMode(theory.textMode))} style={buttonStyle}><Feather name={theory.textMode==="full"?"file-text":theory.textMode==="points"?"list":"image"} color="#9CE8DC" size={19}/></Pressable>
    </View>;
    const panel=<>
      {error||hint?<Text accessibilityLiveRegion="polite" style={s.note}>{error||hint}</Text>:null}
      {!clip&&!error?<Text style={s.note}>Gør oplæsningen klar…</Text>:null}
      {captionClock&&captions&&clip&&captionAt(clip,time)?<Text testID="private-timed-caption" style={s.caption}>{captionAt(clip,time)}</Text>:null}
      {dwell&&<Text style={s.note}>Næste trin…</Text>}
      {theory.panel==="seek"&&clip?<View style={s.theoryPanel} testID="lesson-seek-panel"><Text style={s.note}>{seconds(time)} / {seconds(clip.duration)}</Text><View style={s.seek}><NarrationSeek currentTime={time} duration={clip.duration} disabled={!prepared||suspended} onSeek={seek}/></View></View>:null}
      {theory.panel==="settings"?<View style={s.theoryPanel} testID="lesson-settings-panel">
        <Pressable testID="lesson-speed" accessibilityRole="button" accessibilityLabel={`Afspilningshastighed: ${String(rate).replace(".",",")} gange`} onPress={()=>{const next=rates[(rates.indexOf(rate)+1)%rates.length];setRate(next);if(el.current)el.current.playbackRate=next;}} style={[s.strip,rate!==1&&s.active]}><Text style={s.speed}>{rate}x</Text></Pressable>
        <Pressable testID="lesson-cc" accessibilityRole="button" accessibilityLabel={captions?"Skjul undertekster":"Vis undertekster"} accessibilityState={{selected:captions}} disabled={!clip?.captions?.length} style={[s.strip,captions&&s.active]} onPress={()=>setCaptions(!captions)}><MaterialIcons name="closed-caption" color="#9CE8DC" size={21}/></Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Fortsæt uden lyd" onPress={stopForReading} style={s.strip}><Feather name="volume-x" color="#9CE8DC" size={20}/></Pressable>
      </View>:null}
    </>;
    return <View testID="private-step-narration">{element}{theory.renderFooter(hidden?undefined:buttons,hidden?undefined:panel)}</View>;
  }
  if(!clip && !error)return null;
  return <View style={s.wrap} testID="private-step-narration">
    {element}
    {error ? <Text style={s.note}>{error}</Text>: <>
      {hint&&<Text style={s.note}>{hint}</Text>}
      {captionClock && captions && clip && captionAt(clip,time) ? <Text testID="private-timed-caption" style={s.caption}>{captionAt(clip,time)}</Text>:null}
      <View style={s.row}>
        <Pressable testID="private-narration-play" accessibilityRole="button" accessibilityLabel={playing?"Sæt oplæsning på pause":identity.manual?"Afspil opgaven":"Afspil oplæsning"}
          disabled={!prepared||suspended} onPress={toggle} style={s.button}><Feather name={playing?"pause":"play"} size={20} color={C.accent.focus}/></Pressable>
        <View style={s.seek}><NarrationSeek currentTime={time} duration={clip?.duration??0} disabled={!prepared||suspended} onSeek={t=>{
          seek(t);
        }}/></View>
        <Text style={s.note}>{seconds(time)}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Afspilningshastighed" onPress={()=>{const next=rate===2?.5:rate+.5;setRate(next);if(el.current)el.current.playbackRate=next;}} style={s.button}><Text style={s.note}>{rate}×</Text></Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Vis eller skjul undertekster" onPress={()=>setCaptions(!captions)} style={s.button}><Feather name="message-square" size={18} color={captions?C.accent.focus:C.text.secondary}/></Pressable>
      </View>
      {dwell && <Text style={s.note}>Næste trin…</Text>}
    </>}
  </View>;
}
const s=StyleSheet.create({theoryButtons:{flexDirection:"row",alignItems:"center",gap:3},theoryButton:{alignItems:"center",justifyContent:"center",height:46,width:44,borderWidth:1,borderColor:"#31545C",borderRadius:13,backgroundColor:"#14262E"},theoryPanel:{alignSelf:"stretch",flexDirection:"row",alignItems:"center",gap:8,paddingVertical:2,paddingHorizontal:10,marginBottom:8,borderWidth:1,borderColor:"#31545C",borderRadius:13,backgroundColor:"#14262E"},strip:{width:44,height:44,alignItems:"center",justifyContent:"center",borderRadius:9},active:{backgroundColor:"#28424D"},speed:{color:"#9CE8DC",fontSize:13,fontWeight:"700"},unavailable:{opacity:.45},wrap:{gap:4},row:{flexDirection:"row",alignItems:"center",gap:6},seek:{flex:1,minWidth:0},button:{minWidth:40,minHeight:44,alignItems:"center",justifyContent:"center"},caption:{color:C.text.primary,textAlign:"center",fontSize:15},note:{color:C.text.secondary,textAlign:"center",fontSize:13}});
