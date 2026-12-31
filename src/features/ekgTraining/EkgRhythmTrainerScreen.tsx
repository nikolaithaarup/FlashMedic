import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import { Image, Linking, Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { ColorTokens as C } from "../../../constants/theme";
import { GroupedRows, PrimaryButton, Screen, SecondaryButton, SelectableChoice, SetupDialog, ToolPageHeader } from "../../ui/primitives";
import FullscreenEkgImageModal from "../flashcards/components/FullscreenEkgImageModal";
import { ekgRhythmExamples, ekgRhythmSteps, type EkgRhythmExample, type EkgRhythmStepKey } from "./ekgRhythmExamples";
import { ekgRhythmVisuals } from "./ekgRhythmVisuals";
import { TeachingPointList } from "../theory/narration/TeachingPointList";
import { useExerciseExit } from "../../ui/useExerciseExit";
import { EkgNarration, ekgStepMap, useEkgNarrationTimeline } from "./EkgNarration";

const rhythmNarrationSteps = ekgStepMap(["intro", ...ekgRhythmSteps.map(step => step.key), "outro"]);

type Response = { selected?: number; revealed?: boolean };
const clinicalSources = [
  ["Lægehåndbogen · EKG, tjekliste", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/hjerte-kar/undersoegelser/ekg-tjekliste/"],
  ["Lægehåndbogen · EKG, hjerterytmer", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/hjerte-kar/undersoegelser/ekg-hjerterytmer/"],
  ["Lægehåndbogen · Ledningsforstyrrelser", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/hjerte-kar/undersoegelser/ekg-ledningsforstyrrelser/"],
  ["Lægehåndbogen · Atrieflimren og -flagren", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/hjerte-kar/tilstande-og-sygdomme/arytmier/atrieflimren-og-flagren/"],
  ["OpenStax · Cardiac muscle and electrical activity", "https://openstax.org/books/anatomy-and-physiology-2e/pages/19-2-cardiac-muscle-and-electrical-activity"],
  ["ERC · Adult Advanced Life Support 2025", "https://www.erc.edu/media/vedoa2ga/gl2025-05-als-e.pdf"],
];

function RhythmPicture({ example, step, compact, short, narrated = false }: { example: EkgRhythmExample; step: EkgRhythmStepKey | "summary"; compact: boolean; short: boolean; narrated?: boolean }) {
  const visual = ekgRhythmVisuals[example.id];
  const measureStep = step === "p" || step === "pr" || step === "qrs";
  const twelveLead = example.id === "lbbb" || example.id === "rbbb";
  const preferDetail = Boolean(visual.detail && (example.id === "av-block" ? step !== "summary" : twelveLead ? step === "rate" || step === "regularity" || step === "p" || step === "pr" : measureStep));
  const [detailChoice, setDetailChoice] = useState<boolean | undefined>(undefined);
  const showingDetail = detailChoice ?? preferDetail;
  const [enlarged, setEnlarged] = useState(false);
  const [details, setDetails] = useState(false);
  const [guides, setGuides] = useState(narrated);
  const raster = showingDetail && visual.detail ? visual.detail : visual;
  const rr = !showingDetail && step === "regularity" && visual.peaks && visual.peaks.length >= 3;
  const count = !showingDetail && step === "rate" && visual.peaks;
  const measure = measureStep && raster.measures?.[step];
  const hasGuides = Boolean(rr || count || measure);
  const markY = measure ? "82%" : "12%";
  const maxHeight = compact ? (short ? 120 : 198) : short ? 210 : 365;

  return <View style={s.picture} testID="ekg-guided-picture">
    <Pressable testID="ekg-guided-enlarge" accessibilityRole="button" accessibilityLabel="Forstør EKG" accessibilityHint="Åbner den viste strimmel med zoom"
      onPress={() => setEnlarged(true)} style={s.imageFrame}>
      <View style={{ width:"100%", maxWidth: maxHeight * raster.ratio, aspectRatio:raster.ratio, position:"relative" }}>
        <Image source={raster.source} accessibilityLabel={showingDetail ? "Nærbillede af EKG-kurven og gitteret" : "EKG til rytmeanalyse. Tryk for at forstørre."} resizeMode="contain" style={s.image} testID="ekg-guided-image" />
        {guides && count && visual.peaks?.map((x,i) => <View pointerEvents="none" key={x} style={[s.peak, {left:`${x*100}%`}]}>
          <Text style={s.peakText}>{i+1}</Text>
        </View>)}
        {guides && rr && visual.peaks?.slice(0,2).map((x,i) => <View pointerEvents="none" key={x}
          style={[s.bracket,{left:`${x*100}%`,width:`${(visual.peaks![i+1]-x)*100}%`,top:markY}]}>
          <Text style={s.bracketLabel}>RR</Text>
        </View>)}
        {guides && measure && <View pointerEvents="none" style={[s.bracket,{left:`${measure[0]*100}%`,width:`${(measure[1]-measure[0])*100}%`,top:markY}]}>
          <Text style={s.bracketLabel}>{step === "qrs" ? "QRS" : step === "pr" ? "PR" : "P"}</Text>
        </View>}
      </View>
      <View style={s.zoom}><Feather name="maximize-2" size={18} color="#183E48" /></View>
    </Pressable>
    <View style={s.imageMeta}>
      <Text style={s.caption}>{visual.caption}{showingDetail ? " · nærbillede" : ""}</Text>
      <View style={s.actions}>
        {visual.detail && <Pressable accessibilityRole="button" testID="ekg-guided-detail" onPress={() => {setDetailChoice(!showingDetail);setGuides(false);}} style={s.textButton}>
          <Feather name={showingDetail ? "maximize" : "zoom-in"} size={15} color={C.accent.focus}/><Text style={s.link}>{showingDetail ? "Hele EKG" : "Nærbillede"}</Text>
        </Pressable>}
        {hasGuides && <Pressable accessibilityRole="button" accessibilityState={{selected:guides}} testID="ekg-guided-guide" onPress={() => setGuides(v => !v)} style={s.textButton}>
          <Feather name={guides?"eye-off":"eye"} size={16} color={C.accent.focus}/><Text style={s.link}>{guides ? "Skjul markeringer" : "Vis målepunkter"}</Text>
        </Pressable>}
      </View>
    </View>
    {guides && hasGuides && <Text style={s.caption} accessibilityLiveRegion="polite" testID="ekg-guided-guide-caption">{count ? "Numrene viser de ventrikulære slag (QRS)." : rr ? "Sammenlign de markerede RR-intervaller." : "Markering viser den omtrentlige afgrænsning; brug gitteret."}</Text>}
    {narrated ? <Pressable accessibilityRole="button" accessibilityLabel="Billedkilde og licens" style={s.textButton} onPress={() => setDetails(true)}><Feather name="info" color={C.accent.focus} size={18}/></Pressable> : <Text style={s.credit}>{visual.credit}</Text>}
    {details && <SetupDialog visible testID="ekg-picture-source-dialog" title="Billedkilde og licens" onClose={() => setDetails(false)}>
      <Text style={s.body}>{visual.credit}</Text>
      <Pressable accessibilityRole="link" style={s.textButton} onPress={() => void Linking.openURL(visual.sourceUrl).catch(()=>undefined)}><Text style={s.link}>Originalt EKG / illustration ↗</Text></Pressable>
      <Pressable accessibilityRole="link" style={s.textButton} onPress={() => void Linking.openURL(visual.licenseUrl).catch(()=>undefined)}><Text style={s.link}>Billedlicens ↗</Text></Pressable>
    </SetupDialog>}
    {enlarged && <FullscreenEkgImageModal visible imageSource={raster.source} rotate={false} onClose={() => setEnlarged(false)}/>}
  </View>;
}

export function EkgRhythmTrainerScreen({ onBack }: { onBack: () => void }) {
  const {width,height} = useWindowDimensions();
  const wide = width >= 980;
  const [exampleIndex,setExampleIndex] = useState(0);
  const [stepIndex,setStepIndex] = useState(0);
  const [answers,setAnswers] = useState<Partial<Record<EkgRhythmStepKey,Response>>>({});
  const [sources,setSources] = useState(false);
  const [narration, setNarration] = useState<"intro" | "exercise" | "replay">("intro");
  const example = ekgRhythmExamples[exampleIndex];
  const isSummary = stepIndex === ekgRhythmSteps.length;
  const step = ekgRhythmSteps[stepIndex];
  const task = step ? example.checks[step.key] : undefined;
  const response = step ? answers[step.key] : undefined;
  const correct = task && response?.selected === task.correct;
  const revealed = Boolean(response?.revealed);
  const canAdvance = Boolean(correct || revealed || isSummary);
  const feedback = task && (correct || revealed) ? <Text style={s.feedback} accessibilityLiveRegion="polite" testID="ekg-guided-feedback">{revealed?"Forklaring. ":"Korrekt. "}{task.explanation}</Text>
    : task && response?.selected!==undefined ? <Text style={[s.feedback,s.wrong]} accessibilityLiveRegion="polite" testID="ekg-guided-feedback">Prøv igen. {task.hint}</Text> : null;
  const feedbackAbove = !wide && height < 740;
  const last = exampleIndex === ekgRhythmExamples.length-1;
  const next = () => {
    if (isSummary) {
      setNarration("exercise");
      setExampleIndex(i=>(i+1)%ekgRhythmExamples.length);
      setStepIndex(0);setAnswers({});
    } else if (canAdvance) setStepIndex(i=>i+1);
  };
  const setAnswer = (selected: number) => {
    if (!step) return;
    setAnswers(a => ({...a,[step.key]:{selected}}));
  };
  const reveal = () => {
    if (!step) return;
    setAnswers(a=>({...a,[step.key]:{...a[step.key],revealed:true}}));
  };
  const reset = () => {setStepIndex(0);setAnswers({});};
  const source = ekgRhythmVisuals[example.id];

  const requestExit = useExerciseExit(!isSummary && Object.keys(answers).length > 0,
    "Dine svar i denne øvelse gemmes ikke, hvis du forlader den. Vil du fortsætte?");
  const { timeline, offer, unavailable } = useEkgNarrationTimeline("ekg-" + example.id, rhythmNarrationSteps);
  if (narration !== "exercise" && offer) return <EkgNarration
    onBack={narration === "intro" ? onBack : undefined} unavailable={unavailable}
    id={"ekg-" + example.id} title="Guidet rytmeanalyse"
    steps={rhythmNarrationSteps} timeline={timeline} onClose={() => setNarration("exercise")}
    introduction="Følg én rytmestrimmel fra frekvens til samlet vurdering. Oplæsningen forklarer svarene. Vælg uden lyd for at prøve selv først."
    renderStep={(id, _regions, mode, points) => {
      const current = ekgRhythmSteps.find(item => item.key === id);
      const heading = current?.title ?? (id === "outro" ? example.title : "Se på strimlen");
      return <View style={[s.lesson, wide && mode !== "visual" && s.wide]}>
        {mode === "visual" && <Text testID="visual-step-title" accessibilityRole="header" style={s.heading}>{heading}</Text>}
        <View style={wide && mode !== "visual" ? s.visualColumn : undefined}><RhythmPicture key={id} example={example} step={current?.key ?? "summary"} compact={!wide && mode !== "visual"} short={height < 700} narrated /></View>
        {mode !== "visual" && <View style={[s.copy, wide && s.copyColumn]}>
          {mode === "full" ? <><Text accessibilityRole="header" style={s.heading}>{heading}</Text>
            <Text style={s.body}>{current ? example.checks[current.key].explanation : id === "outro" ? example.commonPitfall : "Følg hvordan frekvens, regelmæssighed og kurvens form bruges i gennemgangen."}</Text></>
            : <View testID="ekg-audio-points"><Text accessibilityRole="header" style={s.heading}>{heading}</Text><TeachingPointList points={points} stable /></View>}
        </View>}
      </View>;
    }} />;
  return <Screen width="wide" backgroundVariant="quiet" testID="ekg-rhythm-trainer-screen" contentContainerStyle={s.content} scrollToTopKey={example.id+"-"+stepIndex}
    footerPlacement="bottom" footer={<View style={s.footer}>
      <SecondaryButton label="Forrige" onPress={()=>setStepIndex(i=>Math.max(0,i-1))} disabled={stepIndex===0} testID="ekg-guided-prev" style={s.prev}/>
      <PrimaryButton label={isSummary ? last?"Start forfra":"Næste EKG" : stepIndex === ekgRhythmSteps.length-1?"Se opsummering":"Næste trin"} disabled={!canAdvance}
        testID={isSummary?"ekg-next-rhythm-button":"ekg-step-action-button"} onPress={next} style={s.mainAction}/>
    </View>}>
    <ToolPageHeader compact title={width<360?"Rytmeanalyse":"Guidet rytmeanalyse"} backLabel="Tilbage til EKG-træning" onBack={() => requestExit(onBack)}
      action={<Pressable accessibilityRole="button" accessibilityLabel="Kilder og faglig afgrænsning" testID="ekg-guided-sources" onPress={()=>setSources(true)} style={s.iconButton}>
        <Feather name="info" size={22} color={C.accent.focus}/>
      </Pressable>}/>
    {timeline && <SecondaryButton label="Lyt til gennemgangen" onPress={() => setNarration("replay")} testID="ekg-open-narration" />}
    <View style={s.progressRow}>
      <Text style={s.caseTitle} testID="ekg-guided-case">EKG {exampleIndex+1} af {ekgRhythmExamples.length}</Text>
      <Text style={s.caption}>{isSummary?"Opsummering":`Trin ${stepIndex+1}/${ekgRhythmSteps.length}`}</Text>
    </View>
    <View accessibilityRole="progressbar" accessibilityValue={{min:0,max:ekgRhythmSteps.length,now:stepIndex}} style={s.progress}>
      {ekgRhythmSteps.map((item,i)=><View key={item.key} style={[s.segment,i<=stepIndex&&s.activeSegment]}/>)}
    </View>
    <View style={[s.lesson, wide&&s.wide]} testID={isSummary?"ekg-guided-summary":"ekg-guided-step-"+step.key}>
      <View style={wide?s.visualColumn:undefined}>
        <RhythmPicture key={example.id+"-"+stepIndex} example={example} step={step?.key??"summary"} compact={!wide} short={height<700}/>
      </View>
      <View style={[s.copy,wide&&s.copyColumn]}>
        {isSummary ? <>
          <Text accessibilityRole="header" style={s.heading}>{example.title}</Text>
          <View style={s.findingList}>
          {ekgRhythmSteps.slice(0,5).map(item => <View key={item.key} style={s.finding}><Text style={s.findingLabel}>{item.title}</Text><Text style={s.findingText}>{example.checks[item.key].options[example.checks[item.key].correct]}</Text></View>)}
          </View>
          <Text style={s.body}>{example.checks.clinical.explanation}</Text>
          <Text style={s.pitfall}>{example.commonPitfall}</Text>
          <SecondaryButton label="Gentag dette EKG" onPress={reset} testID="ekg-guided-retry"/>
        </> : <>
          <Text accessibilityRole="header" style={s.heading}>{step.title}</Text>
          <Text style={s.body}>{step.key==="clinical" ? example.context + " " + step.prompt : task?.prompt ?? step.prompt}</Text>
          {feedbackAbove && feedback}
          {task && <GroupedRows flat>
            {task.options.map((option,i)=><SelectableChoice variant="row" key={i} label={option} testID={"ekg-guided-answer-"+i}
              state={(response?.selected===i||revealed&&i===task.correct) ? i===task.correct?"correct":"incorrect":"default"}
              onPress={()=>setAnswer(i)} style={s.choice}/>)}
          </GroupedRows>}
          {!feedbackAbove && feedback}
          {!canAdvance && <Pressable accessibilityRole="button" onPress={reveal} testID="ekg-guided-reveal" style={s.reveal}><Text style={s.link}>Vis forklaring</Text></Pressable>}
        </>}
      </View>
    </View>
    <SetupDialog visible={sources} title="Kilder og faglig afgrænsning" onClose={()=>setSources(false)} testID="ekg-guided-source-dialog">
      <Text style={s.body}>Rytmeanalyse hos voksne. Eksemplerne er til træning uden scoring, ikke en behandlingsinstruks. EKG-fund kan ikke stå alene. Faglig godkendelse afventer uafhængig klinisk gennemgang.</Text>
      <Text style={s.body}>{source.credit}. De viste nærbilleder er beskårne; illustrationerne er rasteriseret.</Text>
      {([["Originalt EKG / illustration",source.sourceUrl],["Billedlicens",source.licenseUrl],...clinicalSources]).map(([label,url])=><Pressable accessibilityRole="link" key={url} onPress={()=>void Linking.openURL(url).catch(()=>undefined)} style={s.textButton}><Text style={s.link}>{label} ↗</Text></Pressable>)}
    </SetupDialog>
  </Screen>;
}

export default EkgRhythmTrainerScreen;
const s = StyleSheet.create({
  content:{paddingVertical:6,flexGrow:1},
  progressRow:{flexDirection:"row",alignItems:"center",justifyContent:"space-between",gap:8},
  caseTitle:{fontSize:13,fontWeight:"700",color:C.accent.focus},
  caption:{fontSize:12,lineHeight:16,color:C.text.secondary,flexShrink:1},
  progress:{flexDirection:"row",gap:3,marginTop:6,marginBottom:12},
  segment:{height:4,flex:1,borderRadius:2,backgroundColor:"#587681"},
  activeSegment:{backgroundColor:C.accent.focus},
  lesson:{flexGrow:1,justifyContent:"center",gap:12,paddingVertical:4},
  wide:{flexDirection:"row",alignItems:"center",gap:24},
  visualColumn:{flex:1.45,minWidth:0},
  copyColumn:{flex:1,minWidth:0},
  picture:{alignItems:"stretch",gap:4,minWidth:0},
  imageFrame:{backgroundColor:"#fff",borderRadius:8,overflow:"hidden",alignItems:"center",justifyContent:"center",width:"100%"},
  image:{width:"100%",height:"100%"},
  zoom:{position:"absolute",right:0,bottom:0,backgroundColor:"#F3FFFFFF",borderTopLeftRadius:8,width:34,height:34,alignItems:"center",justifyContent:"center"},
  peak:{position:"absolute",top:"15%",alignItems:"center",width:15,marginLeft:-7.5},
  peakText:{fontSize:10,lineHeight:14,color:"#07505A",backgroundColor:"#F1FFFE",fontWeight:"700",textAlign:"center"},
  bracket:{position:"absolute",borderColor:"#075E66",borderLeftWidth:2,borderRightWidth:2,borderBottomWidth:2,height:8,alignItems:"center"},
  bracketLabel:{position:"absolute",top:8,width:28,fontSize:10,lineHeight:13,textAlign:"center",fontWeight:"700",color:"#07505A",backgroundColor:"#F1FFFE"},
  imageMeta:{gap:2},
  actions:{flexDirection:"row",flexWrap:"wrap",alignItems:"center",gap:12},
  textButton:{flexDirection:"row",alignItems:"center",gap:5,minHeight:36},
  link:{color:C.accent.focus,fontWeight:"700",fontSize:13,lineHeight:17},
  credit:{color:C.text.secondary,fontSize:10,lineHeight:13},
  copy:{gap:7,minWidth:0},
  heading:{fontSize:22,lineHeight:27,fontWeight:"700",color:C.text.primary},
  body:{fontSize:15,lineHeight:21,color:C.text.primary},
  choice:{minHeight:44},
  feedback:{fontSize:14,lineHeight:19,color:C.text.primary,borderLeftWidth:3,borderLeftColor:"#69DBA7",paddingLeft:8},
  wrong:{borderLeftColor:"#EF9B89"},
  reveal:{minHeight:44,alignSelf:"flex-start",justifyContent:"center"},
  iconButton:{minWidth:44,minHeight:44,alignItems:"center",justifyContent:"center"},
  footer:{flexDirection:"row",alignItems:"center",justifyContent:"flex-end",gap:8,paddingVertical:8,
    borderTopWidth:1,borderTopColor:C.border.divider},
  prev:{flex:.55,minHeight:48,maxWidth:180,paddingHorizontal:8},
  mainAction:{flex:1,minHeight:48,maxWidth:520,paddingHorizontal:8},
  findingList:{gap:0},
  finding:{flexDirection:"row",gap:8,borderBottomWidth:StyleSheet.hairlineWidth,borderBottomColor:C.border.divider,paddingVertical:5,alignItems:"center"},
  findingLabel:{color:C.accent.focus,fontWeight:"700",fontSize:12,flex:.75},
  findingText:{color:C.text.primary,fontSize:13,lineHeight:17,flex:1.25},
  pitfall:{color:C.text.secondary,fontSize:13,lineHeight:18},
});
