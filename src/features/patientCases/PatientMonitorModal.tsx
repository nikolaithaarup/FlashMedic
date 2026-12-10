import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { createTimeline, ecgAmplitude, getRhythm, pulseAmplitude, type RhythmId } from '../ekgTraining/game/rhythmModel';
import { measuredRate, monitorReadings } from './patientMonitorModel';

const colors = { ecg:'#89ed72', spo:'#f3dc65', co2:'#dc98f2', bp:'#67d5f6', text:'#dce4e8' };
type Props = { vitals: Record<string,string>; rhythm?: RhythmId; seed: number; onClose: () => void };
type TraceProps = { rhythm?: RhythmId; seed:number; paused:boolean; pleth:boolean; breaths?:number; };

function Traces({rhythm,seed,paused,pleth,breaths}:TraceProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const elapsed = useRef(0);
  useEffect(() => { elapsed.current=0; }, [rhythm,seed,breaths]);
  useEffect(() => {
    const canvas=ref.current, ctx=canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const def=rhythm ? getRhythm(rhythm) : undefined;
    let end=185, trace=def?createTimeline(def,seed,-18,end):undefined;
    let frame=0, previous=0, lastPaint=-Infinity;
    const render=(now:number)=>{
      if(previous&&!paused) elapsed.current+=Math.min(.1,(now-previous)/1000);
      previous=now;
      if(now-lastPaint>=32){
        lastPaint=now;
        const w=Math.max(1,canvas.clientWidth), h=186, dpr=Math.min(2,window.devicePixelRatio||1);
        if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
          canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
        }
        ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#060908';ctx.fillRect(0,0,w,h);
        const t=elapsed.current, start=t-4.8;
        if(def&&t+8>=end){end=t+185;trace=createTimeline(def,seed,-18,end);}
        const visible=trace?{beats:trace.beats.filter(b=>b.time>=start-1.2&&b.time<=t+.7),pTimes:trace.pTimes.filter(p=>p.time>=start-.2&&p.time<=t+.2)}:undefined;
        const lane=(i:number,label:string,color:string,fn?:((time:number)=>number))=>{
          const top=i*62;
          ctx.strokeStyle='#25322d';ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(0,top+61);ctx.lineTo(w,top+61);ctx.stroke();
          ctx.font='10px sans-serif';ctx.fillStyle=color;ctx.fillText(label,5,top+12);
          if(!fn){ctx.fillStyle='#87938e';ctx.font='11px sans-serif';ctx.fillText('Kurve ikke angivet',5,top+39);return;}
          ctx.save();ctx.beginPath();ctx.rect(0,top+15,w,46);ctx.clip();
          ctx.strokeStyle=color;ctx.lineWidth=1.5;ctx.lineJoin='round';ctx.beginPath();
          const samples=Math.max(1200,Math.ceil(w*4));
          for(let j=0;j<=samples;j++){
            const x=j/samples*w, v=fn(start+j/samples*4.8);
            const y=top+44-Math.max(-1,Math.min(1.3,v))*23;
            if(j===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
          }
          ctx.stroke();ctx.restore();
        };
        lane(0,'EKG · II',colors.ecg,def&&visible?(x)=>ecgAmplitude(x,visible,def):undefined);
        lane(1,'SpO₂ · pleth',colors.spo,pleth&&def&&visible?(x)=>pulseAmplitude(x,visible,def):undefined);
        lane(2,'CO₂ · kapnografi',colors.co2,breaths?(x)=>{
          const phase=((x*breaths/60)%1+1)%1;
          return phase<.12?0:phase<.22?(phase-.12)*8:phase<.66?.8+(phase-.22)*.2:phase<.73?(.73-phase)*12.6:0;
        }:undefined);
      }
      if(!paused)frame=window.requestAnimationFrame(render);
    };
    frame=window.requestAnimationFrame(render);
    const observer=typeof ResizeObserver==='undefined'?undefined:new ResizeObserver(()=>{if(paused){window.cancelAnimationFrame(frame);lastPaint=-Infinity;frame=window.requestAnimationFrame(render);}});
    observer?.observe(canvas);
    return ()=>{observer?.disconnect();window.cancelAnimationFrame(frame);};
  },[rhythm,seed,paused,pleth,breaths]);
  return <canvas ref={ref} role="img" aria-label="Syntetiske kurver; ikke diagnostiske målinger" style={{width:'100%',height:186,display:'block'}}/>;
}

function Reading({label,value,color}:{label:string;value?:string;color:string}){
  // Keep the original value and unit, including qualifiers such as "mellem episoder".
  return <View style={s.reading} accessible accessibilityLabel={label+': '+(value??'Ikke angivet')}>
    <Text style={[s.label,{color}]}>{label}</Text>
    <Text style={[s.value,{color}]}>{value??'—'}</Text>
  </View>;
}

export default function PatientMonitorModal({vitals,rhythm,seed,onClose}:Props){
  const [paused,setPaused]=useState(()=>Platform.OS==='web'&&typeof window!=='undefined'&&typeof window.matchMedia==='function'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const {height}=useWindowDimensions();
  const values=monitorReadings(vitals);
  const definition=rhythm?getRhythm(rhythm):undefined;
  const pleth=Boolean(definition?.pulse==='assumed'&&measuredRate(values.pulse)&&values.saturation&&/^\d+(?:[.,]\d+)?\s*%$/.test(values.saturation));
  const breaths=values.co2&&/^\d+(?:[.,]\d+)?\s*(mmHg|kPa)$/i.test(values.co2)?measuredRate(values.respiration):undefined;
  useEffect(()=>{
    if(Platform.OS==='web')return;
    let active=true;
    AccessibilityInfo.isReduceMotionEnabled().then(v=>{if(active&&v)setPaused(true);}).catch(()=>{});
    const sub=AccessibilityInfo.addEventListener('reduceMotionChanged',v=>{if(v)setPaused(true);});
    return()=>{active=false;sub.remove();};
  },[]);
  return <Modal transparent animationType="fade" visible onRequestClose={onClose}>
    <View style={s.overlay}>
      {Platform.OS==='web'&&<div aria-hidden="true" style={{position:'absolute',inset:0,backdropFilter:'blur(8px)',WebkitBackdropFilter:'blur(8px)',pointerEvents:'none'}}/>}
      <View testID="patient-monitor-shell" style={[s.shell,{maxHeight:Math.max(180,height-28)}]} accessibilityViewIsModal>
        <View style={s.header}>
          <Feather name="activity" size={20} color={colors.bp}/>
          <Text style={s.title}>Patientmonitor</Text>
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Luk Defi" style={s.action}><Feather name="x" size={23} color={colors.text}/></Pressable>
        </View>
        <ScrollView bounces={false} contentContainerStyle={s.body}>
          <View style={s.screen}>
            <View style={s.top}><Text style={s.caption}>FLASHMEDIC · SIMULATION</Text><Text style={s.caption}>{paused?'PAUSE':'CASE'}</Text></View>
            <View style={s.main}>
              <View style={s.traces}>
                {Platform.OS==='web'?<Traces rhythm={rhythm} seed={seed} paused={paused} pleth={pleth} breaths={breaths}/>:<View style={s.nativeNote}><Text style={s.caption}>Animerede kurver vises i webappen.</Text></View>}
              </View>
              <View style={s.side}>
                <Reading label="Puls" value={values.pulse} color={colors.ecg}/>
                <Reading label="SpO₂" value={values.saturation} color={colors.spo}/>
                <Reading label="EtCO₂" value={values.co2} color={colors.co2}/>
              </View>
            </View>
            <View style={s.bottom}>
              <Reading label="NIBP" value={values.pressure} color={colors.bp}/>
              <Reading label="RF" value={values.respiration} color={colors.co2}/>
              <Reading label="Temp" value={values.temperature} color={colors.text}/>
            </View>
          </View>
          <Text style={s.caption}>Kun værdier fra den aktuelle case. — = ikke angivet. Kurver er skematiske rytmeeksempler, ikke præcise målinger eller bevis for perfusion.</Text>
          {Platform.OS==='web'&&<Pressable onPress={()=>setPaused(v=>!v)} accessibilityRole="button" accessibilityLabel={paused?'Afspil kurver':'Sæt kurver på pause'} style={s.pause}>
            <Feather name={paused?'play':'pause'} color={colors.text} size={16}/><Text style={s.controlText}>{paused?'Afspil':'Pause'}</Text>
          </Pressable>}
        </ScrollView>
      </View>
    </View>
  </Modal>;
}

const s=StyleSheet.create({
 overlay:{flex:1,backgroundColor:'rgba(5,10,15,.70)',justifyContent:'center',alignItems:'center',padding:12},
 shell:{width:'100%',maxWidth:680,backgroundColor:'#252c32',borderColor:'#4b555e',borderWidth:1,borderRadius:18,overflow:'hidden'},
 header:{flexDirection:'row',alignItems:'center',gap:9,paddingLeft:14,paddingRight:5},
 title:{flex:1,color:'#f2f6f7',fontSize:16,fontWeight:'700'},action:{width:48,height:48,alignItems:'center',justifyContent:'center'},
 body:{padding:10,gap:10},screen:{backgroundColor:'#060908',borderColor:'#50585d',borderWidth:1,borderRadius:8,overflow:'hidden'},
 top:{flexDirection:'row',justifyContent:'space-between',padding:8,gap:4},caption:{fontSize:11,lineHeight:15,color:'#aeb9c1'},
 main:{flexDirection:'row',alignItems:'stretch',minWidth:0},traces:{flex:1,minWidth:0},side:{width:'32%',minWidth:94,maxWidth:168,borderLeftWidth:1,borderColor:'#25322d'},
 reading:{flex:1,minWidth:0,paddingHorizontal:7,paddingVertical:5,justifyContent:'center',gap:2},label:{fontSize:11,fontWeight:'600'},
 value:{fontSize:20,fontWeight:'800',fontVariant:['tabular-nums'],flexShrink:1},
 bottom:{flexDirection:'row',flexWrap:'wrap',borderTopWidth:1,borderColor:'#25322d'},nativeNote:{height:186,justifyContent:'center',padding:8},
 pause:{minHeight:44,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:8,borderRadius:9,backgroundColor:'#414b54'},
 controlText:{fontSize:13,fontWeight:'600',color:colors.text},
});
