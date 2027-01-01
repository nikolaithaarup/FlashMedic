import React, {useEffect, useImperativeHandle, useLayoutEffect, useRef, useState} from "react";
import {Text, View, Pressable, ScrollView, StyleSheet, useWindowDimensions} from "react-native";
import {Feather, MaterialIcons} from "@expo/vector-icons";
import {ColorTokens as C} from "../../../../constants/theme";
import {captionAt, highlightAt} from "./batchTimeline";
import {fetchRuntimeAudio, fetchRuntimeManifest, privateRuntimeEnabled, runtimeClip, type RuntimeClip, type RuntimeIdentity} from "./privateRuntime";
import NarrationSeek from "./NarrationSeek";
import {lessonTextLabels, nextLessonTextMode} from "./presentation";
import {useLessonInterruption, pausePageDelay, type PageDelay} from "./lessonInterruption";
import type {PrivateStepAudioProps} from "./PrivateStepAudio";

const seconds = (n: number) => Math.floor(n / 60) + ":" + String(Math.floor(n % 60)).padStart(2, "0");
export function PrivateStepAudio(props: PrivateStepAudioProps) {
  if (!privateRuntimeEnabled()) return null;
  // Reuse the media element that received the trusted start gesture.
  // Safari grants audible autoplay per media element, not per lesson.
  return <ClipControl {...props}/>;
}
type PreparedClip={clip:RuntimeClip; bytes:Blob};
async function loadClip(identity:RuntimeIdentity,signal:AbortSignal):Promise<PreparedClip>{
  const manifest=await fetchRuntimeManifest(signal);
  const clip=runtimeClip(manifest,identity);
  if(!clip)throw Error("Stale narration binding");
  return {clip,bytes:await fetchRuntimeAudio(clip,signal)};
}
function ClipControl({identity, nextIdentity, auto, suspended, onMode, onRegions, onAdvance, hidden, theory, controls, onPoints, onReady}: PrivateStepAudioProps) {
  const el=useRef<HTMLAudioElement>(null);
  const callbacks=useRef({onMode,onRegions,onAdvance,onPoints,onReady});
  callbacks.current={onMode,onRegions,onAdvance,onPoints,onReady};
  const identityKey=JSON.stringify(identity);
  const nextKey=nextIdentity?JSON.stringify(nextIdentity):undefined;
  const prefetch=useRef<{key:string; abort:AbortController; pending:Promise<PreparedClip>} | undefined>(undefined);
  const [source,setSource]=useState<{key:string; clip:RuntimeClip; url:string}>();
  const currentSource=source?.key===identityKey?source:undefined;
  const clip=currentSource?.clip;
  const url=currentSource?.url;
  const [playing,setPlaying]=useState(false);
  const [prepared,setPrepared]=useState(false);
  const [error,setError]=useState("");
  const [hint,setHint]=useState("");
  const [captionClock,setCaptionClock]=useState(false);
  const [time,setTime]=useState(0);
  const [localCaptions,setLocalCaptions]=useState(false);
  const [localRate,setLocalRate]=useState(1);
  const captions=theory?.captions ?? localCaptions;
  const rate=theory?.rate ?? localRate;
  const setCaptions=(shown:boolean)=>theory?theory.onCaptions(shown):setLocalCaptions(shown);
  const setRate=(value:number)=>theory?theory.onRate(value):setLocalRate(value);
  const [dwell,setDwell]=useState(false);
  const gap=useRef<PageDelay | undefined>(undefined);
  const active=useRef(false);
  const generation=useRef(0);
  const playAttempt=useRef(0);
  const resumeSuspended=useRef(false);
  const attempted=useRef(false);
  const lastRegions=useRef<readonly string[] | undefined>(undefined);
  const lastPoints=useRef<string | undefined>(undefined);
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
  useLayoutEffect(()=>{
    // Reset clip-local state before paint. Retain the media element,
    // settings and parent playback intent across displayed page changes.
    const currentGeneration=++generation.current;
    ++playAttempt.current;
    const abort=new AbortController(); let objectUrl:string|undefined;
    el.current?.pause();clearGap();active.current=false;attempted.current=false;
    resumeSuspended.current=false;lastRegions.current=undefined;lastPoints.current=undefined;
    setSource(undefined);setPrepared(false);setPlaying(false);setDwell(false);
    setCaptionClock(false);setTime(0);setError("");setHint("");
    callbacks.current.onReady?.(false);
    callbacks.current.onRegions(undefined);callbacks.current.onPoints?.(undefined);
    const isCurrent=()=>!abort.signal.aborted&&generation.current===currentGeneration;
    const candidate=prefetch.current;
    prefetch.current=undefined;
    if(candidate && candidate.key!==identityKey)candidate.abort.abort();
    const matching=candidate?.key===identityKey?candidate:undefined;
    const verified=matching?matching.pending.catch(()=>{
      if(abort.signal.aborted)throw Error("Playback changed");
      return loadClip(identity,abort.signal);
    }):loadClip(identity,abort.signal);
    verified.then(({clip,bytes})=>{
      if(!isCurrent())return;
      objectUrl=URL.createObjectURL(bytes);
      setSource({key:identityKey,clip,url:objectUrl});
    }).catch(()=>{if(isCurrent()){
      const message="Oplæsningen kunne ikke kontrolleres.";
      setError(message);callbacks.current.onMode(false);callbacks.current.onReady?.(false,message);
    }});
    const element=el.current;
    // These are generation counters, not DOM refs. Invalidate all pending
    // callbacks on cleanup, including an old native play promise.
    const invalidate=()=>{++generation.current;++playAttempt.current;};
    return ()=>{abort.abort();matching?.abort.abort();invalidate();element?.pause();clearGap();active.current=false;if(objectUrl)URL.revokeObjectURL(objectUrl);};
  },[identityKey]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(()=>{
    // Fetch and verify only the next clip while this page plays, so the two
    // seconds of intentional silence need not include another network wait.
    if(!auto||!prepared||!currentSource||!nextIdentity||!nextKey||identity.manual)return;
    if(prefetch.current?.key===nextKey)return;
    prefetch.current?.abort.abort();
    const abort=new AbortController();
    const pending=loadClip(nextIdentity,abort.signal);
    void pending.catch(()=>{}); // retry only if this clip is actually entered
    prefetch.current={key:nextKey,abort,pending};
  },[auto,prepared,nextKey]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(()=>()=>{prefetch.current?.abort.abort();prefetch.current=undefined;},[]);
  function fail(){
    prefetch.current?.abort.abort();prefetch.current=undefined;
    ++playAttempt.current;el.current?.pause();clearGap();active.current=false;
    setPlaying(false);setDwell(false);setCaptionClock(false);callbacks.current.onMode(false);
    callbacks.current.onRegions(undefined);callbacks.current.onPoints?.(undefined);
    const message="Oplæsningen kunne ikke afspilles. Fortsæt uden lyd.";
    setError(message);callbacks.current.onReady?.(false,message);
  }
  function play(){
    if(!prepared || suspended || document.hidden || !el.current || !clip || !url || el.current.src!==url || error)return false;
    const currentGeneration=generation.current;const currentAttempt=++playAttempt.current;
    attempted.current=true;setHint("");setCaptionClock(true);
    const audio=el.current;
    if(audio.ended)audio.currentTime=0;
    audio.playbackRate=rate;
    active.current=true;
    if(!identity.manual){
      callbacks.current.onMode(true);
      pointsAt(audio.currentTime);
    }
    try {
      void audio.play().catch((reason: unknown)=>{
        if (generation.current!==currentGeneration || playAttempt.current!==currentAttempt) return;
        if ((reason as {name?: string})?.name === "NotAllowedError") {
          active.current=false;setPlaying(false);setCaptionClock(false);
          setHint("Lyden kunne ikke startes. Brug afspilningsknappen for at prøve igen.");
          callbacks.current.onMode(false);
          callbacks.current.onPoints?.(undefined);
        } else if((reason as {name?: string})?.name!=="AbortError") fail();
      });
    } catch { fail(); return false; }
    return true;
  }
  useImperativeHandle(controls,()=>({play}));
  function interrupt(){
    // Also cancel a play pending metadata or the dismissal of a dialog.
    resumeSuspended.current=false;
    attempted.current=true;
    ++playAttempt.current;
    pausePageDelay(gap.current);
    active.current=!!gap.current;
    el.current?.pause();
    setPlaying(false);
    callbacks.current.onMode(false);
  }
  useLessonInterruption(interrupt);
  useEffect(()=>{
    if(!auto)return;
    if(document.hidden){interrupt();return;}
    if(prepared && !identity.manual && !attempted.current && !suspended && !hidden)play();
  },[prepared,auto,suspended,hidden,identityKey]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(()=>{if(error&&auto)callbacks.current.onMode(false);},[error,auto]);
  useEffect(()=>{
    if(suspended){
      // Opening details is a temporary pause, not a switch to reading.
      // Manual question prompts never resume automatically.
      resumeSuspended.current=!identity.manual && active.current && (playing || gap.current?.timer!==undefined);
      pausePageDelay(gap.current);
      ++playAttempt.current;el.current?.pause();setPlaying(false);
      if(identity.manual){active.current=false;clearGap();setDwell(false);setCaptionClock(false);}
    } else if(resumeSuspended.current){
      resumeSuspended.current=false;
      if(gap.current){startGap(gap.current);setPlaying(true);}
      else play();
    }
  },[suspended]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(()=>{
    if(!playing || dwell)return;
    let frame=0;
    const sync=()=>{if(el.current){setTime(el.current.currentTime);regionsAt(el.current.currentTime);}frame=requestAnimationFrame(sync);};
    frame=requestAnimationFrame(sync);
    return ()=>cancelAnimationFrame(frame);
  },[playing,dwell,clip]); // eslint-disable-line react-hooks/exhaustive-deps
  function startGap(g:NonNullable<typeof gap.current>){
    g.deadline=performance.now()+g.remaining;
    g.timer=setTimeout(()=>{
      if(gap.current!==g||!active.current)return;
      if(document.hidden){interrupt();return;}
      clearGap();setDwell(false);setPlaying(false);active.current=false;
      callbacks.current.onRegions(undefined); callbacks.current.onAdvance();
    },g.remaining);
  }
  function ended(){
    if(!active.current)return;
    if(identity.manual){active.current=false;setPlaying(false);setCaptionClock(false);callbacks.current.onRegions(undefined);return;}
    if(el.current){setTime(el.current.duration);regionsAt(el.current.duration);}
    setDwell(true);setPlaying(true);
    const g={remaining:2000,deadline:0};
    gap.current=g;startGap(g);
  }
  function toggle(){
    if(waiting){callbacks.current.onMode(false);setPlaying(false);return;}
    if(gap.current){
      if(gap.current.timer!==undefined){
        pausePageDelay(gap.current);
        setPlaying(false);callbacks.current.onMode(false);
      } else {
        startGap(gap.current);setPlaying(true);callbacks.current.onMode(true);
      }
    } else if(playing){
      ++playAttempt.current;active.current=false;el.current?.pause();setPlaying(false);
      if(!identity.manual)callbacks.current.onMode(false);
    } else play();
  }
  function seek(t:number){
    const resume=gap.current?.timer!==undefined;
    if(gap.current){clearGap();setPlaying(false);}setDwell(false);
    if(el.current){el.current.currentTime=t;setTime(t);regionsAt(t);}
    if(resume)play();
  }
  function stopForReading(){
    prefetch.current?.abort.abort();prefetch.current=undefined;
    ++playAttempt.current;active.current=false;attempted.current=true;el.current?.pause();clearGap();setPlaying(false);setDwell(false);setCaptionClock(false);setHint("");
    lastRegions.current=undefined;lastPoints.current=undefined;
    callbacks.current.onMode(false);callbacks.current.onRegions(undefined);callbacks.current.onPoints?.(undefined);
    theory?.onPanel(null);theory?.onRead();
  }
  const matching=()=>Boolean(url&&clip&&el.current?.src===url);
  const element=<audio ref={el} src={url} preload="metadata" hidden data-testid={theory?"lesson-audio":undefined}
      onLoadedMetadata={()=>{
        if(!matching()||!clip||!el.current)return;
        if(!Number.isFinite(el.current.duration)||Math.abs(el.current.duration-clip.duration)>.2)fail();
        else {setPrepared(true);callbacks.current.onReady?.(true);}
      }}
      onDurationChange={()=>{if(prepared&&matching()&&clip&&el.current&&el.current.readyState>=1&&Math.abs(el.current.duration-clip.duration)>.2)fail();}}
      onPlay={()=>{if(matching()&&!el.current?.paused)setPlaying(true);}} onPause={()=>{if(!gap.current&&el.current?.paused)setPlaying(false);}}
      onEnded={()=>{if(matching()&&el.current?.ended)ended();}} onError={()=>{if(matching())fail();}}
      onSeeked={()=>{if(matching()&&el.current){setTime(el.current.currentTime);regionsAt(el.current.currentTime);}}}/>;
  const caption=clip?captionAt(clip,time):"";
  const {fontScale}=useWindowDimensions();
  const captionScroller=useRef<ScrollView>(null);
  useEffect(()=>captionScroller.current?.scrollTo({y:0,animated:false}),[caption]);
  const waiting=auto&&!identity.manual&&!prepared&&!error&&!suspended;
  const running=playing||waiting;
  const captionView=(captionClock||(auto&&!identity.manual))&&captions? <ScrollView ref={captionScroller} testID="private-caption-area" style={{height:Math.ceil(60*Math.max(1,fontScale)),flexGrow:0}}
    keyboardShouldPersistTaps="handled" nestedScrollEnabled accessibilityLabel="Undertekster">
    {caption?<Text testID="private-timed-caption" style={s.caption}>{caption}</Text>:null}
  </ScrollView>:null;
  if(theory){
    const rates=[.5,1,1.5,2];
    const buttonStyle=[s.theoryButton];
    const buttons=<View style={s.theoryButtons}>
      <Pressable testID="lesson-play-pause" accessibilityRole="button" accessibilityLabel={running?"Sæt lyd på pause":"Afspil lyd"} disabled={(!prepared&&!waiting)||suspended} onPress={toggle} style={[buttonStyle,((!prepared&&!waiting)||suspended)&&s.unavailable]}><Feather name={running?"pause":"play"} size={20} color="#9CE8DC"/></Pressable>
      <Pressable testID="lesson-seek-toggle" accessibilityRole="button" accessibilityLabel="Lydposition" accessibilityState={{expanded:theory.panel==="seek"}} disabled={!prepared} onPress={()=>theory.onPanel(theory.panel==="seek"?null:"seek")} style={[buttonStyle,theory.panel==="seek"&&s.active,!prepared&&s.unavailable]}><MaterialIcons name="linear-scale" color="#9CE8DC" size={22}/></Pressable>
      <Pressable testID="lesson-settings-toggle" accessibilityRole="button" accessibilityLabel="Hastighed og undertekster" accessibilityState={{expanded:theory.panel==="settings"}} onPress={()=>theory.onPanel(theory.panel==="settings"?null:"settings")} style={[buttonStyle,theory.panel==="settings"&&s.active]}><Feather name="sliders" size={18} color="#9CE8DC"/></Pressable>
      <Pressable testID="lesson-text-mode" accessibilityRole="button" accessibilityLabel={`Tekstvisning: ${lessonTextLabels[theory.textMode]}`} accessibilityHint={`Skift til ${lessonTextLabels[nextLessonTextMode(theory.textMode)]}`} onPress={()=>theory.onTextMode(nextLessonTextMode(theory.textMode))} style={buttonStyle}><Feather name={theory.textMode==="full"?"file-text":theory.textMode==="points"?"list":"image"} color="#9CE8DC" size={19}/></Pressable>
    </View>;
    const panel=<>
      {error||hint?<Text accessibilityLiveRegion="polite" style={s.note}>{error||hint}</Text>:null}
      {captionView}
      {((auto&&!identity.manual)||captionClock)&&!error&&!hint ? <View style={[s.statusLine,{height:Math.ceil(18*Math.max(1,fontScale))}]}>
        {dwell?<Text accessibilityLiveRegion="polite" style={s.note}>Næste trin…</Text>:!prepared?<Text style={s.note}>Gør oplæsningen klar.</Text>:null}
      </View>:null}
      {theory.panel==="seek"&&clip?<View style={s.theoryPanel} testID="lesson-seek-panel"><Text style={s.note}>{seconds(time)} / {seconds(clip.duration)}</Text><View style={s.seek}><NarrationSeek currentTime={time} duration={clip.duration} disabled={!prepared||suspended} onSeek={seek}/></View></View>:null}
      {theory.panel==="settings"?<View style={s.theoryPanel} testID="lesson-settings-panel">
        <Pressable testID="lesson-speed" accessibilityRole="button" accessibilityLabel={`Afspilningshastighed: ${String(rate).replace(".",",")} gange`} onPress={()=>{const next=rates[(rates.indexOf(rate)+1)%rates.length];setRate(next);if(el.current)el.current.playbackRate=next;}} style={[s.strip,rate!==1&&s.active]}><Text style={s.speed}>{rate}x</Text></Pressable>
        <Pressable testID="lesson-cc" accessibilityRole="button" accessibilityLabel={captions?"Skjul undertekster":"Vis undertekster"} accessibilityState={{selected:captions}} disabled={!clip?.captions?.length} style={[s.strip,captions&&s.active]} onPress={()=>setCaptions(!captions)}><MaterialIcons name="closed-caption" color="#9CE8DC" size={21}/></Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Fortsæt uden lyd" onPress={stopForReading} style={s.strip}><Feather name="volume-x" color="#9CE8DC" size={20}/></Pressable>
      </View>:null}
    </>;
    return <View testID="private-step-narration">{element}{theory.renderFooter(hidden?undefined:buttons,hidden?undefined:panel)}</View>;
  }
  if(!clip&&!error)return <View testID="private-step-narration">{element}</View>;
  return <View style={s.wrap} testID="private-step-narration">
    {element}
    {error ? <Text style={s.note}>{error}</Text>: <>
      {hint&&<Text style={s.note}>{hint}</Text>}
      {captionView}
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
const s=StyleSheet.create({statusLine:{minHeight:18,justifyContent:"center"},theoryButtons:{flexDirection:"row",alignItems:"center",gap:3},theoryButton:{alignItems:"center",justifyContent:"center",height:46,width:44,borderWidth:1,borderColor:"#31545C",borderRadius:13,backgroundColor:"#14262E"},theoryPanel:{alignSelf:"stretch",flexDirection:"row",alignItems:"center",gap:8,paddingVertical:2,paddingHorizontal:10,marginBottom:8,borderWidth:1,borderColor:"#31545C",borderRadius:13,backgroundColor:"#14262E"},strip:{width:44,height:44,alignItems:"center",justifyContent:"center",borderRadius:9},active:{backgroundColor:"#28424D"},speed:{color:"#9CE8DC",fontSize:13,fontWeight:"700"},unavailable:{opacity:.45},wrap:{gap:4},row:{flexDirection:"row",alignItems:"center",gap:6},seek:{flex:1,minWidth:0},button:{minWidth:40,minHeight:44,alignItems:"center",justifyContent:"center"},caption:{color:C.text.primary,textAlign:"center",fontSize:15},note:{color:C.text.secondary,textAlign:"center",fontSize:13}});
