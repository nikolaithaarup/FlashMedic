import { useExerciseExit } from "../../ui/useExerciseExit";
import React, { useEffect, useRef, useState } from "react";
import { Feather } from "@expo/vector-icons";
import { Keyboard, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { ColorTokens as C } from "../../../constants/theme";
import { PrimaryButton, Screen, SecondaryButton, SetupDialog } from "../../ui/primitives";
import { SlidePanel } from "../../ui/SlidePanel";
import { SceneFigure } from "../theory/learning/visuals/SceneFigure";
import { moduleScenes } from "./moduleScenes";
import { GasPrintout } from "../bloodGasTraining/GasPrintout";
import { DrugCheck } from "../drugCalc/DrugCheck";
import { DrugVisual } from "../drugCalc/DrugVisual";
import type { Answer } from "../patientCases/caseEngine";
import { LearningQuestionView } from "../theory/learning/Question";
import { ProgressCircle } from "../theory/learning/ProgressCircle";
import type { useProgressRecord } from "../theory/learning/useLearningProgress";
import { checkResult, resumeIndex } from "./course";
import { outcome, progressLabel, uniqueSuffix, type Round } from "./rounds";
import { RoundSummary } from "./RoundSummary";
import { PrivateStepAudio, type PrivateStepAudioControls } from "../theory/narration/PrivateStepAudio";
import { NarratedLessonStart } from "../theory/narration/NarratedLessonStart";
import { useLessonTextMode } from "../theory/narration/useLessonTextMode";
import type { LessonTextMode } from "../theory/narration/presentation";
import { TeachingPointList } from "../theory/narration/TeachingPointList";
import { privateRuntimeLesson } from "../theory/narration/privateRuntime";
import type { GuidedLesson, GuidedStep } from "./types";

type Props = {
  moduleTitle: string;
  lesson: GuidedLesson;
  nextLesson?: GuidedLesson;
  learning: ReturnType<typeof useProgressRecord>;
  onBack: () => void;
  onLearn: (lesson: GuidedLesson) => void;
  onPractice: () => void;
  onRound: () => void;
  onSimulation: () => void;
  onRetry: (missed?: string[]) => void;
  onResult: (correct: boolean) => void;
  round?: Round;
  notice?: React.ReactNode;
  visualForStep?: (step: GuidedStep) => React.ReactNode;
  finishActions?: React.ReactNode;
};

function LessonStep({ lesson, step, wide, answer, submitted, onChange, visualForStep, spoken, textMode, points }: {
  visualForStep?: Props["visualForStep"];
  lesson: GuidedLesson; step: GuidedStep; wide: boolean; answer: Answer;
  spoken?: readonly string[]; textMode?: LessonTextMode; points?: readonly string[]; submitted: boolean; onChange: (answer: Answer) => void;
}) {
  const q = step.check;
  const printout = q?.kind === "printout" ? q : undefined;
  const correct = q && submitted ? checkResult(q, answer) === true : undefined;
  const heading = useRef<Text>(null);
  useEffect(() => {
    if (Platform.OS === "web") (heading.current as unknown as HTMLElement | null)?.focus({ preventScroll: true });
  }, [step.id]);
  // Fixed examples belong only to the authored lesson. A practice round
  // can change the numbers even if the topic and task type stay the same.
  const scene = lesson.steps.includes(step) ? moduleScenes[step.id] : undefined;
  const visual = visualForStep?.(step) ?? (step.gas ? <GasPrintout chart={step.gas} spoken={q ? undefined : spoken} selected={typeof answer === "string" && printout ? answer : undefined}
    onSelect={printout && !submitted ? onChange : undefined} correct={submitted ? printout?.correct : undefined} />
    : step.drug ? <DrugVisual graphic={step.drug} spoken={q ? undefined : spoken} />
    : scene ? <SceneFigure scene={scene} maxHeight={wide ? 215 : 108} question revealed={submitted} /> : null);
  const visualOnly = !q && textMode === "visual" && !!visual;
  const split = wide && !!visual && !visualOnly;
  const question = !q ? null : q.kind === "printout" ? <>
    <Text style={s.prompt}>{q.prompt}</Text>
    {submitted && <View accessibilityLiveRegion="polite" testID="learning-feedback" style={s.feedback}>
      <Text style={[s.verdict, !correct && s.retry]}>{correct ? "Korrekt" : "Find " + step.gas?.rows.find(row => row.id === q.correct)?.label + " på udskriften"}</Text>
      <Text style={s.body}>{q.explanation}</Text>
    </View>}
  </> : q.kind === "numeric" || q.kind === "syringe" ?
    <DrugCheck task={q} answer={answer} submitted={submitted} onChange={onChange} /> :
    <LearningQuestionView question={{ ...q, concept: step.title, revisitStepId: step.id, sourceIds: lesson.sources.map(source => source.url) }}
      answer={answer} submitted={submitted} correct={correct} compact={!wide || split} onChange={onChange} />;

  return <View testID={"module-step-" + step.id} style={[s.step, split && s.split]}>
    <View style={[s.copy, split && s.column]}>
      {step.example && <Text style={s.eyebrow}>EKSEMPEL</Text>}
      <Text ref={heading} testID={visualOnly?"visual-step-title":undefined} {...(Platform.OS === "web" ? { tabIndex: -1 } : {})} accessibilityRole="header"
        style={[s.title, !wide && s.phoneTitle]}>{step.title}</Text>
      {!q && textMode === "points" ? <TeachingPointList points={points??step.body} stable={points!==undefined} /> :
        !visualOnly && step.body.map((paragraph, i) => <Text style={s.body} key={i}>{paragraph}</Text>)}
      {!wide && visual && !printout && visual}
      {question}
    </View>
    {visual && (wide || printout) && <View style={split && s.column}>{visual}</View>}
  </View>;
}

export function ModulePlayer({ moduleTitle, lesson, nextLesson, learning, onBack, onLearn, onPractice, onRound, onSimulation, onRetry, onResult, round, notice, visualForStep, finishActions }: Props) {
  const { progress, status, save } = learning;
  const { width } = useWindowDimensions();
  const [availableWidth, setAvailableWidth] = useState(width - 32);
  const [sources, setSources] = useState(false);
  const saved = progress.topics[lesson.id];
  const steps = round?.steps ?? lesson.steps;
  const [index, setIndex] = useState(() => round?.start ?? resumeIndex(lesson, saved));
  const [results, setResults] = useState(() => saved?.attempts.find(a => a.id === round?.id)?.results ?? []);
  const backLabel = !steps[index] && finishActions ? "Tilbage til oversigten" : round && !round.simulation ? "Tilbage til lektionen" : "Tilbage til " + moduleTitle;
  const narrated=Platform.OS==="web"&&!round&&!visualForStep&&privateRuntimeLesson(lesson.id);
  const [showStart,setShowStart]=useState(narrated&&!!steps[index]);
  const privateControls=useRef<PrivateStepAudioControls>(null);
  const [privateAuto,setPrivateAuto]=useState(false);
  const [privateRate,setPrivateRate]=useState(1);
  const [privateCaptions,setPrivateCaptions]=useState(false);
  const [privateReady,setPrivateReady]=useState(false);
  const [privateLoadError,setPrivateLoadError]=useState<string>();
  const [privatePanel,setPrivatePanel]=useState<"settings"|"seek"|null>(null);
  const [privatePoints,setPrivatePoints]=useState<readonly string[]>();
  const [textMode,setTextMode]=useLessonTextMode();
  function startLesson(withAudio:boolean){
    setPrivateAuto(withAudio);
    if(withAudio)privateControls.current?.play();
    setShowStart(false);
  }
  const [privateRegions,setPrivateRegions]=useState<readonly string[]>();
  const [answer, setAnswer] = useState<Answer>(null);
  const [submitted, setSubmitted] = useState(false);
  useExerciseExit(!submitted && answer!==null);
  const [busy, setBusy] = useState(false);
  const locked = useRef(false);
  const scroller = useRef<ScrollView>(null);
  const step = steps[index];
  const check = step?.check;
  const total = steps.length;
  const wide = availableWidth >= 850;
  const count = Math.min(index + 1, total);

  useEffect(() => {
    scroller.current?.scrollTo({ y: 0, animated: false });
    if (!round && step && status === "ready" && !showStart) {
      void save({ kind: "view", topicId: lesson.id, stepId: step.id, now: new Date().toISOString() });
    }
  }, [lesson.id, step, save, status, round, showStart]);

  useEffect(() => {
    if (!submitted || check?.kind === "printout") return;
    const frame = requestAnimationFrame(() => scroller.current?.scrollToEnd({ animated: false }));
    return () => cancelAnimationFrame(frame);
  }, [submitted, check]);

  function move(to: number, continuePrivate = false) {
    if (!continuePrivate) setPrivateAuto(false);
    setPrivateRegions(undefined);
    setPrivatePoints(undefined);
    setAnswer(null);
    setSubmitted(false);
    setIndex(to);
  }
  async function advance(continuePrivate = false) {
    if (!step || locked.current) return;
    if (check && !submitted) {
      if (checkResult(check, answer) === null) return;
      Keyboard.dismiss();
      setSubmitted(true);
      return;
    }
    locked.current = true;
    setBusy(true);
    try {
      const now = new Date().toISOString();
      const topicId = lesson.id;
      const result = check ? outcome(step, checkResult(check, answer) === true) : undefined;
      if (round && result) {
        const attemptId = round.id;
        if (status === "ready") {
          if (!index && !(await save({ kind: "start-assessment", topicId, attemptId, now }))) return;
          if (!(await save({ kind: "answer", topicId, attemptId, result, priorAnswers: results, questionIds: steps.map(s => s.id), now }))) return;
        }
        setResults(previous => [...previous, result]);
        onResult(result.correct);
      } else if (status === "ready") {
        if (!(await save({ kind: "complete-step", topicId, stepId: step.id, now,
          check: result ? { id: "t-" + uniqueSuffix(), result } : undefined }))) return;
      }
      move(index + 1, continuePrivate);
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }

  const actions=(audioButtons?:React.ReactNode,audioPanel?:React.ReactNode)=><>
    {audioPanel}
    {!showStart && <View style={[s.footer,narrated&&step&&s.guidedFooter]}>
      {step ? <>
        {!round && <Pressable accessibilityRole="button" accessibilityLabel="Forrige trin" testID="module-previous"
          disabled={index === 0 || busy} style={[s.icon, (index === 0 || busy) && s.disabled]} onPress={() => move(index - 1,privateAuto)}>
          <Feather name="arrow-left" size={21} color={C.text.primary} />
        </Pressable>}
        {audioButtons}
        {check && !submitted
          ? <PrimaryButton testID="module-submit" label="Tjek svar" disabled={checkResult(check, answer) === null}
              onPress={()=>void advance(privateAuto)} style={s.action} />
          : narrated ? <Pressable testID="module-next" accessibilityRole="button" accessibilityLabel="Næste trin" disabled={busy}
              onPress={()=>void advance(privateAuto)} style={[s.nextIcon,busy&&s.disabled]}><Feather name="fast-forward" size={21} color={C.text.onAccent}/></Pressable>
          : <PrimaryButton testID="module-next" label="Næste trin" onPress={()=>void advance(privateAuto)} loading={busy} style={s.action} />}
      </> : finishActions ?? <SecondaryButton label={round ? backLabel : "Tilbage til oversigten"} onPress={onBack} style={s.action} />}
    </View>}
  </>;
  const privateIdentity=(item:GuidedStep)=>({lessonId:lesson.id,stepId:item.id,manual:!!item.check,assessment:false,
    questionKey:item.check ? (("id" in item.check ? item.check.id : undefined) ?? item.id) : undefined,displayPrompt:item.check?.prompt,
    allowedRegions: item.check ? [] : [...(item.gas?.rows.slice(0,item.gas.reveal).map(r=>"row:"+r.id) ?? []),
      ...(item.drug?.kind==="calculation"?["field:goal","field:units","field:math","field:check"]:[])]});
  const privateClip = narrated && step ? <PrivateStepAudio
    identity={privateIdentity(step)} nextIdentity={steps[index+1]?privateIdentity(steps[index+1]):undefined}
    hidden={showStart} controls={privateControls} onReady={(ready,error)=>{setPrivateReady(ready);setPrivateLoadError(error);}}
    theory={{rate:privateRate,captions:privateCaptions,panel:privatePanel,textMode,onTextMode:setTextMode,
      onRate:setPrivateRate,onCaptions:setPrivateCaptions,onPanel:setPrivatePanel,renderFooter:actions,
      onRead:()=>{setPrivateAuto(false);setPrivateRegions(undefined);setPrivatePoints(undefined);}}}
    auto={privateAuto} suspended={sources||submitted} onMode={setPrivateAuto} onRegions={setPrivateRegions} onPoints={setPrivatePoints}
    onAdvance={()=>void advance(true)}/> : null;
  const footer=privateClip??actions();

  return <Screen testID="module-player" width="wide" backgroundVariant="quiet" scroll={false}
    contentContainerStyle={s.screen} footerPlacement="bottom" footer={footer}>
    <View style={s.bar}>
      <Pressable accessibilityRole="button" accessibilityLabel={backLabel} testID="module-exit" style={s.back} onPress={onBack}>
        <Feather name="chevron-left" size={22} color={C.accent.focus} />
        <Text style={s.link}>{!step && finishActions ? "Oversigt" : round && !round.simulation ? "Tilbage til lektionen" : moduleTitle}</Text>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Lektionens mål og kilder" style={s.icon} onPress={() => setSources(true)}>
        <Feather name="info" size={20} color={C.accent.focus} />
      </Pressable>
    </View>
    {!showStart && (step || !finishActions) && <><View style={s.progressInfo}>
      <Text style={s.topic}>{lesson.title}</Text>
      <Text style={s.counter}>{step ? (round ? "Opgave " : "Trin ") + count + "/" + total : "Gennemført"}</Text>
    </View>
    <View accessibilityRole="progressbar" accessibilityLabel="Trin i lektionen" accessibilityValue={{ min: 0, now: count, max: total }}
      aria-valuemin={0} aria-valuemax={total} aria-valuenow={count} style={s.segments}>
      {steps.map((item, i) => <View key={item.id} style={[s.segment, i < index && s.done, i === index && s.current]} />)}
    </View></>}
    <ScrollView ref={scroller} style={s.scroller} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets
      onLayout={event => setAvailableWidth(event.nativeEvent.layout.width)}
      contentContainerStyle={[s.stage, (wide || showStart) && s.desktop, narrated&&!showStart&&s.topStage]}>
      {notice}
      {showStart && step ? <NarratedLessonStart section={moduleTitle.toLocaleUpperCase("da-DK")}
        title={lesson.title} objective={lesson.objective}
        resume={index>0?`Fortsæt fra trin ${index+1} af ${total}: ${step.title}`:undefined}
        onStart={startLesson} audioReady={privateReady} audioError={privateLoadError}/> : step ? <SlidePanel identity={step.id} order={index} scope={lesson.id} testID="module-slide">
        <LessonStep textMode={narrated?textMode:undefined} points={privateAuto||privatePoints!==undefined?privatePoints??[]:undefined} spoken={privateRegions} visualForStep={visualForStep} key={step.id} step={step} wide={wide} answer={answer} submitted={submitted} onChange={setAnswer} lesson={lesson} />
      </SlidePanel> : round ? <RoundSummary round={round} results={results} lesson={lesson} nextLesson={nextLesson}
        onLearn={onLearn} onPractice={onPractice} onRetry={onRetry} onSimulation={onSimulation} /> : <View style={[s.result, finishActions ? s.compactResult : undefined]} testID="module-finish" accessibilityLiveRegion="polite">
        <View style={s.finished}>
          <ProgressCircle state="complete" fraction={1} label="Lektion" size={54} />
          <View style={s.column}>
            <Text style={s.eyebrow}>LEKTION GENNEMFØRT</Text>
            <Text accessibilityRole="header" style={[s.title, !wide && s.phoneTitle]}>{lesson.title}</Text>
          </View>
        </View>
        {!finishActions && <>
        <Text style={s.body}>{progressLabel(lesson, saved)} · Prøv tre opgaver om emnet. Du får svar efter hver opgave.</Text>
        <PrimaryButton testID="module-round" label={lesson.practice.label} onPress={onRound} />
        <SecondaryButton testID="module-practice" label={lesson.practice.mode === "drug"
          ? (lesson.id === "drug-parkland" ? "Fri træning · Infusion" : "Fri træning · " + lesson.title)
          : "Fri træning · " + lesson.practice.label} onPress={onPractice} />
        </>}
        {nextLesson && (finishActions ? <Pressable testID="module-next-lesson" accessibilityRole="button"
          accessibilityLabel={"Næste lektion · " + nextLesson.title} onPress={() => onLearn(nextLesson)} style={s.back}>
          <Feather name="arrow-right" size={18} color={C.accent.focus} />
          <Text style={s.link}>Næste lektion · {nextLesson.title}</Text>
        </Pressable> : <View style={s.onward}>
          <Text style={s.eyebrow}>NÆSTE LEKTION</Text>
          <Text style={s.prompt}>{nextLesson.title}</Text>
          <SecondaryButton label="Fortsæt til næste lektion" testID="module-next-lesson" onPress={() => onLearn(nextLesson)} />
        </View>)}
        {!finishActions && !nextLesson && <SecondaryButton testID="module-final" label="Prøv den afsluttende simulation" onPress={onSimulation} />}
        <Pressable accessibilityRole="button" testID="module-replay" style={s.back} onPress={() => {move(0);setShowStart(narrated);}}>
          <Feather name="rotate-ccw" size={17} color={C.accent.focus} />
          <Text style={s.link}>Gentag lektionen</Text>
        </Pressable>
      </View>}
    </ScrollView>
    <SetupDialog visible={sources} title="Mål og kilder" testID="module-sources" onClose={() => setSources(false)}>
      <Text style={s.body}>{lesson.objective}</Text>
      <Text style={s.note}>Fiktive øvelser til undervisning. Følg lokale instrukser i praksis.</Text>
      {lesson.sources.map(source => <Pressable accessibilityRole="link" key={source.url} style={s.source}
        onPress={() => void Linking.openURL(source.url).catch(() => undefined)}>
        <Text style={s.link}>{source.title} ↗</Text>
      </Pressable>)}
    </SetupDialog>
  </Screen>;
}

const s = StyleSheet.create({
  screen: { paddingVertical: 0 },
  bar: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8, minHeight: 50 },
  back: { flexDirection: "row", alignItems: "center", gap: 6, minHeight: 44, flexShrink: 1 },
  icon: { width: 46, height: 46, alignItems: "center", justifyContent: "center" },
  disabled: { opacity: 0.35 },
  link: { fontSize: 15, lineHeight: 21, color: C.accent.focus, flexShrink: 1 },
  progressInfo: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10, paddingVertical: 4 },
  topic: { fontSize: 13, lineHeight: 18, color: C.accent.focus, flexShrink: 1 },
  counter: { fontSize: 12, lineHeight: 18, fontVariant: ["tabular-nums"], color: "#ACC1CC" },
  segments: { flexDirection: "row", gap: 4, paddingBottom: 8, paddingTop: 2 },
  segment: { flex: 1, height: 4, borderRadius: 2, backgroundColor: "#304650" },
  done: { backgroundColor: "#56BCA9" }, current: { backgroundColor: "#97E6D8" },
  scroller: { flex: 1, minHeight: 0 },
  stage: { flexGrow: 1, paddingTop: 10, paddingBottom: 18, gap: 14 },
  desktop: { justifyContent: "center", paddingVertical: 22 }, topStage:{justifyContent:"flex-start"},
  step: { gap: 12, width: "100%", maxWidth: 720, alignSelf: "center" },
  split: { flexDirection: "row", alignItems: "center", gap: 40, maxWidth: 1100 },
  column: { flex: 1, minWidth: 0 },
  copy: { gap: 11 },
  title: { fontSize: 30, lineHeight: 37, fontWeight: "600", color: "#EEF4F5", letterSpacing: -0.6 },
  phoneTitle: { fontSize: 23, lineHeight: 29, letterSpacing: -0.3 },
  prompt: { fontSize: 18, lineHeight: 25, fontWeight: "600", color: "#EEF4F5" },
  body: { color: "#BCCCD5", fontSize: 16, lineHeight: 24 },
  eyebrow: { color: C.accent.focus, fontSize: 11, lineHeight: 17, fontWeight: "600", letterSpacing: 0.7 },
  note: { color: "#A4BBC8", fontSize: 13, lineHeight: 19 },
  feedback: { borderTopWidth: 1, borderColor: C.border.divider, paddingTop: 10, gap: 6 },
  verdict: { fontSize: 16, fontWeight: "600", color: "#66D6A3" },
  retry: { color: "#E7B567" },
  footer: { flexDirection: "row", alignItems: "center", justifyContent: "flex-end", gap: 10, borderTopWidth: 1,
    borderColor: C.border.divider, paddingVertical: 10 },
  guidedFooter:{gap:5,flexWrap:"wrap"},
  nextIcon:{width:44,height:46,alignItems:"center",justifyContent:"center",borderRadius:13,backgroundColor:C.accent.primary},
  action: { flex: 1, maxWidth: 520 },
  result: { width: "100%", maxWidth: 580, alignSelf: "center", gap: 18 },
  compactResult: { gap: 6, marginVertical: "auto" },
  finished: { flexDirection: "row", gap: 15, alignItems: "center" },
  onward: { borderTopWidth: 1, borderColor: C.border.divider, gap: 10, paddingTop: 15 },
  source: { minHeight: 46, justifyContent: "center" },
});
