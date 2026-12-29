import React, {useEffect, useRef, useState} from "react";
import {Text, View, Pressable, StyleSheet} from "react-native";
import {Feather} from "@expo/vector-icons";
import {ColorTokens as C} from "../../../../constants/theme";
import {captionAt, highlightAt} from "./batchTimeline";
import {fetchRuntimeAudio, fetchRuntimeManifest, privateRuntimeEnabled, runtimeClip, type RuntimeClip} from "./privateRuntime";
import NarrationSeek from "./NarrationSeek";
import type {PrivateStepAudioProps} from "./PrivateStepAudio";

const seconds = (n: number) => Math.floor(n / 60) + ":" + String(Math.floor(n % 60)).padStart(2, "0");
export function PrivateStepAudio(props: PrivateStepAudioProps) {
  const {identity} = props;
  if (!privateRuntimeEnabled()) return null;
  return <ClipControl key={identity.lessonId + "/" + identity.stepId + "/" + identity.assessment} {...props}/>;
}
function ClipControl({identity, auto, suspended, onMode, onRegions, onAdvance}: PrivateStepAudioProps) {
  const el=useRef<HTMLAudioElement>(null);
  const callbacks=useRef({onMode,onRegions,onAdvance});
  callbacks.current={onMode,onRegions,onAdvance};
  const [clip,setClip]=useState<RuntimeClip>();
  const [url,setUrl]=useState<string>();
  const [playing,setPlaying]=useState(false);
  const [prepared,setPrepared]=useState(false);
  const [error,setError]=useState("");
  const [time,setTime]=useState(0);
  const [captions,setCaptions]=useState(true);
  const [rate,setRate]=useState(1);
  const [dwell,setDwell]=useState(false);
  const gap=useRef<{remaining:number; deadline:number; timer?:ReturnType<typeof setTimeout>} | undefined>(undefined);
  const active=useRef(false);
  const mounted=useRef(true);
  const autoStart=useRef(auto && !identity.manual);
  const attempted=useRef(false);
  const lastRegions=useRef<readonly string[] | undefined>(undefined);
  const clearGap=() => {if(gap.current?.timer!==undefined) clearTimeout(gap.current.timer); gap.current=undefined;};
  const regionsAt=(t:number) => {
    const next=clip ? highlightAt(clip,t)?.regions : undefined;
    if(next!==lastRegions.current){lastRegions.current=next;callbacks.current.onRegions(next);}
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
    return ()=>{mounted.current=false;abort.abort();el.current?.pause();clearGap();active.current=false;callbacks.current.onRegions(undefined);if(objectUrl)URL.revokeObjectURL(objectUrl);};
  },[]); // keyed by the exact displayed step/question
  function fail(){if(!mounted.current)return;el.current?.pause();clearGap();active.current=false;setPlaying(false);setDwell(false);callbacks.current.onMode(false);callbacks.current.onRegions(undefined);setError("Oplæsningen kunne ikke afspilles. Fortsæt uden lyd.");}
  function play(){
    if(!prepared || suspended || !el.current || !clip || error)return;
    const audio=el.current;
    if(audio.ended)audio.currentTime=0;
    audio.playbackRate=rate;
    active.current=true;
    if(!identity.manual)callbacks.current.onMode(true);
    try {
      void audio.play().catch((reason: unknown)=>{
        if (!mounted.current) return;
        if ((reason as {name?: string})?.name === "NotAllowedError") {
          active.current=false;setPlaying(false);
          callbacks.current.onMode(false);
        } else fail();
      });
    } catch { fail(); }
  }
  useEffect(()=>{if(prepared && autoStart.current && !attempted.current && !suspended){attempted.current=true;play();}},[prepared,suspended]);
  useEffect(()=>{if(suspended){active.current=false;el.current?.pause();clearGap();setDwell(false);setPlaying(false);callbacks.current.onRegions(undefined);if(!identity.manual)callbacks.current.onMode(false);}},[suspended]);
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
    if(identity.manual){active.current=false;setPlaying(false);callbacks.current.onRegions(undefined);return;}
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
  if(!clip && !error)return null;
  return <View style={s.wrap} testID="private-step-narration">
    {url && <audio ref={el} src={url} preload="metadata"
      onLoadedMetadata={()=>{if(!clip || !el.current || Math.abs(el.current.duration-clip.duration)>.2)fail();else setPrepared(true);}}
      onDurationChange={()=>{if(prepared&&clip&&el.current&&Math.abs(el.current.duration-clip.duration)>.2)fail();}}
      onPlay={()=>setPlaying(true)} onPause={()=>{if(!gap.current)setPlaying(false);}}
      onEnded={ended} onError={fail} onSeeked={()=>{if(el.current){setTime(el.current.currentTime);regionsAt(el.current.currentTime);}}}/>}
    {error ? <Text style={s.note}>{error}</Text>: <>
      {captions && clip && captionAt(clip,time) ? <Text testID="private-timed-caption" style={s.caption}>{captionAt(clip,time)}</Text>:null}
      <View style={s.row}>
        <Pressable testID="private-narration-play" accessibilityRole="button" accessibilityLabel={playing?"Sæt oplæsning på pause":identity.manual?"Afspil opgaven":"Afspil oplæsning"}
          disabled={!prepared||suspended} onPress={toggle} style={s.button}><Feather name={playing?"pause":"play"} size={20} color={C.accent.focus}/></Pressable>
        <View style={s.seek}><NarrationSeek currentTime={time} duration={clip?.duration??0} disabled={!prepared||suspended} onSeek={t=>{
          if(gap.current){clearGap();setPlaying(false);}setDwell(false);if(el.current){el.current.currentTime=t;setTime(t);regionsAt(t);}
        }}/></View>
        <Text style={s.note}>{seconds(time)}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Afspilningshastighed" onPress={()=>{const next=rate===2?.5:rate+.5;setRate(next);if(el.current)el.current.playbackRate=next;}} style={s.button}><Text style={s.note}>{rate}×</Text></Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Vis eller skjul undertekster" onPress={()=>setCaptions(v=>!v)} style={s.button}><Feather name="message-square" size={18} color={captions?C.accent.focus:C.text.secondary}/></Pressable>
      </View>
      {dwell && <Text style={s.note}>Næste trin…</Text>}
    </>}
  </View>;
}
const s=StyleSheet.create({wrap:{gap:4},row:{flexDirection:"row",alignItems:"center",gap:6},seek:{flex:1,minWidth:0},button:{minWidth:40,minHeight:44,alignItems:"center",justifyContent:"center"},caption:{color:C.text.primary,textAlign:"center",fontSize:15},note:{color:C.text.secondary,textAlign:"center",fontSize:13}});
