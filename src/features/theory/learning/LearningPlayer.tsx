import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Animated, Image, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ColorTokens as C } from "../../../../constants/theme";
import { PrimaryButton, Screen, SecondaryButton, SetupDialog } from "../../../ui/primitives";
import { SlidePanel } from "../../../ui/SlidePanel";
import { NarratedLessonStart } from "../narration/NarratedLessonStart";
import type { Answer } from "../../patientCases/caseEngine";
import type { Flashcard } from "../../../types/Flashcard";
import { RelatedPracticeMenu } from "./RelatedPracticeMenu";
import { respirationSubjectId, respirationTopic, type RelatedActivity } from "./relatedPractice";
import { topicPractice } from "./topicPractice";
import type { Lesson } from "../types";
import { answerReady, assessAnswer } from "./assessment";
import { PrivateStepAudio, type PrivateStepAudioControls } from "../narration/PrivateStepAudio";
import { privateRuntimeLesson } from "../narration/privateRuntime";
import type { LessonHighlight } from "../narration/batchTimeline";
import { LessonAudio, type LessonAudioControls } from "../narration/LessonAudio";
import { TeachingPointList } from "../narration/TeachingPointList";
import { StableCaption } from "../narration/StableCaption";
import { untimedPointsFor } from "../narration/reviewedPoints";
import { useLessonTextMode } from "../narration/useLessonTextMode";
import { LessonOpening } from "../narration/LessonOpening";
import { reviewedQuestionPrompt } from "../narration/reviewedQuestionPrompts";
import { lessonPlaybackUrl } from "../narration/batchPreview";
import { heartNarrationStages } from "../narration/content";
import { ConductionDiagram } from "../narration/ConductionDiagram";
import { useReducedMotionPreference } from "../../../ui/motion";
import { narrationTargets } from "./visuals/targets";
import { TopicFigure } from "./visuals/TopicFigure";
import { SceneFigure } from "./visuals/SceneFigure";
import { assessmentScene, scenes } from "./visuals/catalogue";
import { hasVisualPractice } from "./visualPractice";
import { VisualPractice } from "./visualPracticePanel";
import { LearningQuestionView } from "./Question";
import { PhysiologyModel } from "./PhysiologyModel";
import { EcgTeachingTrace } from "./EcgTeachingTrace";
import { TeachingDiagram } from "./TeachingDiagram";
import { ScenarioExplorer } from "./ScenarioExplorer";
import { ProgressCircle, progressLabels } from "./ProgressCircle";
import { latestFinished, revisionSteps, topicFraction, topicState, unfinishedAttempt } from "./progress";
import type { LearningRoute } from "./catalogue";
import type { LearningStep, LearningSubject, LearningTopic, QuestionResult, Source } from "./types";
import type { useLearningProgress } from "./useLearningProgress";

const sourceScopeLabels: Record<Source["scope"], string> = { anatomy: "Almen anatomi", physiology: "Almen fysiologi", clinical: "Kliniske principper", national: "National vejledning", regional: "Regional instruks", methodology: "Metode og evidens", law: "Dansk lovgivning", professional: "Professionel praksis" };

type Props = { practiceCards: readonly Flashcard[]; onRelatedPractice: (activity: RelatedActivity, origin: LearningRoute) => void; backTitle?: string; subject: LearningSubject; topic: LearningTopic; route: LearningRoute;
  navigate: (route: LearningRoute, replace?: boolean) => void; learning: ReturnType<typeof useLearningProgress>;
  onBack: () => void; onPractice: (lesson: Lesson, returnTo?: LearningRoute) => void };

export function LearningPlayer({ backTitle, subject, topic, route, navigate, learning, onBack, onPractice, practiceCards, onRelatedPractice }: Props) {
  const [relatedOpen, setRelatedOpen] = useState(false);
  const { width, height } = useWindowDimensions();
  const [stageSize, setStageSize] = useState<{ width: number; height: number } | null>(null);
  const availableWidth = stageSize?.width ?? width - 32;
  const wide = availableWidth >= 850;
  const shortStage = (stageSize?.height ?? height - 160) < 510;
  // Narrow text columns wrap earlier; retain readable text and reserve room
  // for captions/labels. The full original remains available in enlargement.
  const compactIllustration = height < 835 || availableWidth < 355 || shortStage;
  const { progress, status, saveError, save, reload } = learning;
  const saved = progress.topics[topic.id];
  const stepIndex = Math.max(0, topic.steps.findIndex(step => step.id === (route.step ?? saved?.lastStepId)));
  const step = topic.steps[stepIndex];
  // Allow the illustration to use the available space. Fall back once per
  // step/viewport if translated labels, type size or long prompts crowd it.
  const layoutId = step.id + "-" + width + "-" + height;
  const [measured, setMeasured] = useState<{ id: string; height: number }>();
  const smallFigure = !wide && measured?.id === layoutId && !!stageSize && measured.height + 16 > stageSize.height + 2;
  const assessmentMode = Boolean(route.assessment);
  const [privateAuto, setPrivateAuto] = useState(false);
  const [privateRegions, setPrivateRegions] = useState<readonly string[]>();
  const [highlight, setHighlight] = useState<LessonHighlight | null>(null);
  const narrated = Platform.OS === "web" && Boolean(lessonPlaybackUrl(topic.id));
  const segmented = Platform.OS === "web" && !narrated && privateRuntimeLesson(topic.id);
  const hasNarration = narrated || segmented;
  const [showStart, setShowStart] = useState(hasNarration && !route.step && !assessmentMode);
  const privateControls = useRef<PrivateStepAudioControls>(null);
  const [privateRate,setPrivateRate] = useState(1);
  const [privateCaptions,setPrivateCaptions] = useState(false);
  const [privateReady,setPrivateReady] = useState(false);
  const [privateLoadError,setPrivateLoadError] = useState<string>();
  const [privatePanel,setPrivatePanel] = useState<"settings"|"seek"|null>(null);
  const [privatePoints,setPrivatePoints] = useState<readonly string[]>();
  const [audioFinished, setAudioFinished] = useState(false);
  const [handoffFailed, setHandoffFailed] = useState(false);
  const handoffAttempted = useRef(false);
  const [narrateQuestions, setNarrateQuestions] = useState(false);
  const [promptPlaying, setPromptPlaying] = useState(false);
  const [textMode, setTextMode] = useLessonTextMode();
  const [audioPoints, setAudioPoints] = useState<readonly string[]>([]);
  const [pointsAvailable, setPointsAvailable] = useState<boolean | null>(null);
  const [audioActive, setAudioActive] = useState(false);
  const [audioCaption, setAudioCaption] = useState("");
  const [legacyCaptionVisible, setLegacyCaptionVisible] = useState(false);
  const [audioError, setAudioError] = useState("");
  const audioControls = useRef<LessonAudioControls>(null);
  const reduce = useReducedMotionPreference();
  const opacity = useRef(new Animated.Value(1)).current;
  const transitioning = useRef(false);
  const [opening, setOpening] = useState(false);

  const showMenu = showStart && !assessmentMode;
  const showAudioFinish = audioFinished && !assessmentMode;
  function startLesson(withAudio: boolean) {
    if (transitioning.current) return;
    if (segmented) {
      // The verified segment is prepared while the choice is visible. Start
      // directly from the trusted tap when possible, and never autoplay on entry.
      setPrivateAuto(withAudio);
      if (withAudio) privateControls.current?.play();
      setShowStart(false);
      return;
    }
    if (withAudio && !reduce && Platform.OS === "web") {
      // Begin the shared jingle/voice clock from the trusted tap for Safari.
      transitioning.current = true;
      setOpening(true);
      audioControls.current?.play(undefined, true);
      return;
    }
    if (withAudio) audioControls.current?.play();
    const enter = () => {
      setShowStart(false);
      if (!reduce) Animated.timing(opacity, { toValue: 1, duration: 180, useNativeDriver: false }).start();
      transitioning.current = false;
    };
    if (reduce) { enter(); return; }
    transitioning.current = true;
    Animated.timing(opacity, { toValue: 0, duration: 110, useNativeDriver: false }).start(({ finished }) => {
      if (finished) enter();
      else transitioning.current = false;
    });
  }
  const guideSteps = useMemo(() => Object.fromEntries(topic.steps.map(step => [step.id, step.illustration?.focus ?? []])), [topic]);
  const visualTargets = useMemo(() => narrationTargets(topic.steps), [topic.steps]);
  const guidedStep = (highlight ? topic.steps.find(item => item.id === highlight.stepId) : undefined) ?? (audioActive ? step : undefined);
  const heartStage = heartNarrationStages.find(stage => stage.id === highlight?.heartStage);
  const supplement = scenes[step.id];
  const topicFigure = !step.illustration && !step.diagram && !step.check ? supplement : undefined;
  const teachingVisual = !!(topicFigure || step.illustration || step.model || step.trace || step.diagram);
  const guidedFigure = guidedStep && (scenes[guidedStep.id] ?? (guidedStep.check?.kind === "anatomy"
    ? { art: "@" + guidedStep.check.illustration, title: guidedStep.title } : undefined));
  const hasGuidedVisual = Boolean(highlight?.heartDiagram || guidedFigure || guidedStep?.illustration ||
    guidedStep?.diagram || guidedStep?.model || guidedStep?.trace || guidedStep?.scenario);
  const hasPractice = hasVisualPractice(topic.id);
  const expandedVisual = textMode === "visual" && hasGuidedVisual;
  const guidedTitle = heartStage?.title ?? guidedStep?.title;
  const guidedIndex = guidedStep ? topic.steps.indexOf(guidedStep) : -1;
  const silentVisual = hasNarration && textMode === "visual" && teachingVisual && !step.check && !step.scenario;
  const silentPoints = hasNarration && textMode === "points" && !step.check && !step.scenario;
  const nextTopic = subject.topics[subject.topics.findIndex(item => item.id === topic.id) + 1];
  const openNext = () => {
    if (!nextTopic) return;
    audioControls.current?.stop();
    navigate({ view: "topic", subject: subject.id, topic: nextTopic.id });
  };
  useEffect(() => {
    if (assessmentMode) {
      setPrivateAuto(false);
      audioControls.current?.stop();
      setAudioFinished(false);
      handoffAttempted.current = false;
    }
  }, [assessmentMode]);
  useEffect(() => {
    if (guidedStep) scroller.current?.scrollTo({ y: 0, animated: false });
  }, [guidedStep?.id, heartStage?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const attempt = saved?.attempts.at(-1);
  const assessmentAttemptId = assessmentMode ? attempt?.id : undefined;
  const [cursor, setCursor] = useState<number | null>(null);
  const initializedAttempt = useRef<string | null>(null);
  const [answer, setAnswer] = useState<Answer>(null);
  const [submittedHere, setSubmittedHere] = useState<{ attemptId: string; questionId: string; correct: boolean } | null>(null);
  const [checkResult, setCheckResult] = useState<QuestionResult | null>(null);
  const [completedScenarioStep, setCompletedScenarioStep] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const locked = useRef(false);
  const [dialog, setDialog] = useState<"outline" | "sources" | "terms" | "practice" | null>(null);
  const [linkError, setLinkError] = useState(false);
  const scroller = useRef<ScrollView>(null);
  const heading = useRef<Text>(null);
  const currentQuestion = assessmentMode && cursor !== null && cursor < topic.assessment.length ? topic.assessment[cursor] : undefined;
  const storedResult = currentQuestion && attempt?.results.find(result => result.questionId === currentQuestion.id);
  // A second device can submit while this one has an uncommitted draft.
  // Never label that draft as the answer which earned the stored result.
  const visibleAnswer = !storedResult || (submittedHere && submittedHere.attemptId === assessmentAttemptId &&
    submittedHere.questionId === storedResult.questionId && submittedHere.correct === storedResult.correct) ? answer : null;
  const showingResult = assessmentMode && cursor === topic.assessment.length;
  const result = assessmentMode ? storedResult : checkResult;
  const question = assessmentMode ? currentQuestion : step.check;
  const moveToStep = useCallback((index: number, continuePrivate = false) => {
    if (!continuePrivate) setPrivateAuto(false);
    setPrivateRegions(undefined);
    setPrivatePoints(undefined);
    audioControls.current?.stop();
    setShowStart(false);
    setAudioFinished(false);
    handoffAttempted.current = false;
    setNarrateQuestions(false);
    navigate({ view: "topic", subject: subject.id, topic: topic.id, step: topic.steps[index].id }, true);
  }, [navigate, subject.id, topic]);
  const scenarioCompleted = useCallback((complete: boolean) => setCompletedScenarioStep(complete ? step.id : null), [step.id]);

  useEffect(() => {
    if (!assessmentMode || status !== "ready" || !attempt || initializedAttempt.current === attempt.id) return;
    initializedAttempt.current = attempt.id;
    const pending = topic.assessment.findIndex(item => !attempt.results.some(result => result.questionId === item.id));
    // A completed historical attempt is immutable, even when newer content adds questions.
    setCursor(attempt.completedAt || pending < 0 ? topic.assessment.length : pending);
  }, [assessmentMode, status, attempt, topic]);
  useEffect(() => {
    if (assessmentMode || showMenu || showAudioFinish || guidedStep || status !== "ready" || saved?.viewedStepIds.includes(step.id)) return;
    void save({ kind: "view", topicId: topic.id, stepId: step.id, now: new Date().toISOString() });
  }, [assessmentMode, showMenu, showAudioFinish, guidedStep, status, saved?.viewedStepIds, step.id, topic.id, save]);
  useEffect(() => {
    setAnswer(null); setCheckResult(null);
    scroller.current?.scrollTo({ y: 0, animated: false });
    if (Platform.OS === "web") {
      const element = heading.current as unknown as HTMLElement | null;
      element?.focus?.({ preventScroll: true });
    }
  }, [step.id, currentQuestion?.id, showingResult, assessmentMode, assessmentAttemptId]);
  const startAssessment = useCallback(async () => {
    if (locked.current || status !== "ready") return;
    audioControls.current?.stop();
    locked.current = true; setBusy(true);
    const now = new Date().toISOString();
    const id = topic.id + ":" + now + ":" + Math.random().toString(36).slice(2, 9);
    try {
      const active = unfinishedAttempt(saved);
      if (active) {
        const pending = topic.assessment.findIndex(item => !active.results.some(result => result.questionId === item.id));
        initializedAttempt.current = active.id;
        setCursor(pending < 0 ? topic.assessment.length : pending);
        setAnswer(null);
        navigate({ view: "topic", subject: subject.id, topic: topic.id, assessment: true }, true);
      } else if (await save({ kind: "start-assessment", topicId: topic.id, attemptId: id, now })) {
        initializedAttempt.current = id; setCursor(0); setAnswer(null);
        navigate({ view: "topic", subject: subject.id, topic: topic.id, assessment: true }, true);
      } else setHandoffFailed(true);
    } finally { locked.current = false; setBusy(false); }
  }, [status, saved, topic.id, topic.assessment, subject.id, navigate, save]);
  useEffect(() => {
    if (!showAudioFinish || status !== "ready" || handoffAttempted.current) return;
    handoffAttempted.current = true;
    void startAssessment();
  }, [showAudioFinish, status, startAssessment]);
  const questionClip = narrateQuestions && currentQuestion && !storedResult
    ? reviewedQuestionPrompt(topic.id, currentQuestion.id, currentQuestion.prompt) : undefined;
  useEffect(() => {
    if (!questionClip) return;
    // Wait until the question has been painted before letting its audio start.
    const controls = audioControls.current;
    let second: number | undefined;
    const first = requestAnimationFrame(() => { second = requestAnimationFrame(() => controls?.playPrompt(questionClip)); });
    return () => { cancelAnimationFrame(first); if (second !== undefined) cancelAnimationFrame(second); controls?.stop(); };
  }, [questionClip, assessmentAttemptId]);

  async function submitAnswer() {
    if (!question || !answerReady(question, answer) || locked.current) return;
    const evaluated = assessAnswer(question, answer);
    if (!assessmentMode) { setCheckResult(evaluated); return; }
    if (!attempt || status !== "ready") return;
    audioControls.current?.stop();
    locked.current = true; setBusy(true);
    try {
      setSubmittedHere({ attemptId: attempt.id, questionId: question.id, correct: evaluated.correct });
      await save({ kind: "answer", topicId: topic.id, attemptId: attempt.id, result: evaluated,
        questionIds: topic.assessment.map(item => item.id), now: new Date().toISOString() });
    } finally { locked.current = false; setBusy(false); }
  }
  async function next(continuePrivate = false) {
    if (locked.current) return;
    if (assessmentMode) {
      if (!storedResult || cursor === null) return;
      setCursor(cursor + 1); return;
    }
    if (step.check && !checkResult && !saved?.completedStepIds.includes(step.id)) return;
    if (step.scenario && completedScenarioStep !== step.id && !saved?.completedStepIds.includes(step.id)) return;
    locked.current = true; setBusy(true);
    let updated = status !== "ready";
    try {
      if (status === "ready") updated = await save({ kind: "complete-step", topicId: topic.id, stepId: step.id, now: new Date().toISOString() });
    } finally { locked.current = false; setBusy(false); }
    if (!updated) return;
    if (stepIndex < topic.steps.length - 1) moveToStep(stepIndex + 1, continuePrivate);
    else if (status === "ready") await startAssessment();
  }
  const previous = () => { if (!assessmentMode && stepIndex > 0) moveToStep(stepIndex - 1, segmented && privateAuto); };
  const nextRef = useRef(next), previousRef = useRef(previous);
  nextRef.current = () => next(segmented && privateAuto); previousRef.current = previous;
  useEffect(() => {
    if (Platform.OS !== "web") return;
    const keyboard = (event: KeyboardEvent) => {
      if (opening || showMenu || showAudioFinish || guidedStep || dialog || event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
      const element = event.target as HTMLElement | null;
      if (element?.closest('input,textarea,select,button,[role="button"],[role="checkbox"],[contenteditable="true"],[role="slider"]')) return;
      if (event.key === "ArrowRight") { event.preventDefault(); void nextRef.current(); }
      if (event.key === "ArrowLeft") { event.preventDefault(); previousRef.current(); }
    };
    window.addEventListener("keydown", keyboard);
    return () => window.removeEventListener("keydown", keyboard);
  }, [dialog, guidedStep, opening, showMenu, showAudioFinish]);
  const savedState = topicState(topic, saved);
  const finalAttempt = latestFinished(saved);
  const revisit = revisionSteps(topic, saved);
  const autoResults = finalAttempt?.results.filter(item => !item.selfAssessed) ?? [];
  const selfResults = finalAttempt?.results.filter(item => item.selfAssessed) ?? [];
  const missedSteps = topic.steps.filter(item => !saved?.completedStepIds.includes(item.id));
  const practice = useMemo(() => topicPractice(topic), [topic]);
  const termList = topic.steps.flatMap(item => item.terms ?? []).filter((item, index, all) => all.findIndex(term => term.term === item.term) === index);
  const position = showingResult ? topic.steps.length + 1 : assessmentMode ? topic.steps.length : guidedIndex >= 0 ? guidedIndex : stepIndex;
  const actionDisabled = busy || (assessmentMode ? !storedResult : Boolean(((step.check && !checkResult) || (step.scenario && completedScenarioStep !== step.id)) && !saved?.completedStepIds.includes(step.id)));
  const logo = <Image source={{ uri: "/synapsestudio-logo-white.svg" }} accessibilityLabel="Synapse Studio" style={s.studioLogo} resizeMode="contain" />;
  const onward = nextTopic && <View style={s.nextLesson}>
    <Text style={s.eyebrow}>NÆSTE LEKTION</Text><Text style={s.nextTitle}>{nextTopic.title}</Text>
    <PrimaryButton testID="lesson-open-next" label="Fortsæt til næste lektion" onPress={openNext} />
  </View>;
  const relatedAvailable = subject.id === respirationSubjectId && !!respirationTopic(topic.id);
  const practiceButton = hasPractice && !guidedStep && <SecondaryButton label="Billedøvelser" testID="open-visual-practice"
    onPress={() => setDialog("practice")} />;
  const audioVisible = hasNarration && !showMenu && !assessmentMode && !showAudioFinish;
  const mediaOnly = showMenu || showAudioFinish;
  const renderFooter = (audioButtons?: React.ReactNode, audioPanel?: React.ReactNode) => <>
    {audioPanel}
    <View testID="lesson-footer-actions" style={mediaOnly ? s.hiddenFooter : [s.footer, audioVisible && s.guidedFooter]}>
      {!mediaOnly && !assessmentMode && <Pressable accessibilityRole="button" accessibilityLabel="Forrige trin"
        disabled={!guidedStep && (stepIndex === 0 || busy)}
        onPress={() => { if (!guidedStep || !audioControls.current?.skip(-1)) previous(); }}
        style={[hasNarration && !assessmentMode ? s.smallPrevious : s.previous, !guidedStep && (stepIndex === 0 || busy) && { opacity: .35 }]}>
        <Feather name="arrow-left" size={21} color={C.text.primary} />
      </Pressable>}
      {audioButtons}
      {mediaOnly ? null : audioVisible && (audioActive || !(question && !result)) ?
        <Pressable testID="guided-audio-next" accessibilityRole="button"
          accessibilityLabel={!audioActive && stepIndex === topic.steps.length - 1 ? "Har du forstået emnet?" : "Næste trin"}
          disabled={!audioActive && (actionDisabled || (stepIndex === topic.steps.length - 1 && status !== "ready"))}
          style={({ pressed }) => [s.nextIcon, (pressed || (!audioActive && actionDisabled)) && s.nextIconPressed]}
          onPress={() => {
            if (audioActive && audioControls.current?.skip(1)) return;
            void next(segmented && privateAuto);
          }}>
          <Feather name="fast-forward" size={21} color={C.text.onAccent} />
        </Pressable> : showingResult ? <PrimaryButton label="Til emnerne" onPress={onBack} style={s.primary} /> : assessmentMode && (!attempt || cursor === null) ?
        <PrimaryButton label={unfinishedAttempt(saved) ? "Fortsæt emnetest" : "Start emnetest"} onPress={() => void startAssessment()} disabled={status !== "ready"} loading={busy} style={s.primary} /> : <>
        {question && !result ? <PrimaryButton testID="learning-submit" label={question.kind === "oral" ? "Gem egen vurdering" : "Tjek svar"} disabled={!answerReady(question, answer) || (assessmentMode && status !== "ready")} loading={busy} onPress={() => void submitAnswer()} style={s.primary} />
          : <PrimaryButton testID="learning-next" label={assessmentMode ? cursor === topic.assessment.length - 1 ? "Se resultat" : "Næste spørgsmål" : stepIndex === topic.steps.length - 1 ? "Har du forstået emnet?" : "Næste trin"} disabled={actionDisabled || (!assessmentMode && stepIndex === topic.steps.length - 1 && status !== "ready")} loading={busy} onPress={() => void next(privateAuto)} style={s.primary} />}
      </>}
    </View>
  </>;
  const privateIdentity=(item:LearningStep)=>({lessonId:topic.id,stepId:item.id,manual:!!(item.check||item.scenario),assessment:false,
    questionKey:item.check?.id,displayPrompt:item.check?.prompt,allowedRegions:visualTargets[item.id]?.map(t=>t.id)??[]});
  const privateStep = segmented && !showingResult && !assessmentMode
    ? <PrivateStepAudio identity={privateIdentity(step)} nextIdentity={topic.steps[stepIndex+1]?privateIdentity(topic.steps[stepIndex+1]):undefined}
        hidden={showMenu} controls={privateControls} onReady={(ready,error)=>{setPrivateReady(ready);setPrivateLoadError(error);}}
        theory={{rate:privateRate,captions:privateCaptions,panel:privatePanel,textMode,onTextMode:setTextMode,
          onRate:setPrivateRate,onCaptions:setPrivateCaptions,onPanel:setPrivatePanel,
          onRead:()=>{setPrivateAuto(false);setPrivateRegions(undefined);setPrivatePoints(undefined);},renderFooter}}
        auto={privateAuto} suspended={!!dialog || !!checkResult}
        onMode={setPrivateAuto} onRegions={setPrivateRegions} onPoints={setPrivatePoints}
        onAdvance={()=>void next(true)}/>
    : segmented && assessmentMode && currentQuestion && !storedResult
    ? <PrivateStepAudio identity={{lessonId:topic.id,stepId:currentQuestion.id,manual:true,assessment:true,
        questionKey:currentQuestion.id,displayPrompt:currentQuestion.prompt,allowedRegions:[]}}
        auto={false} suspended={!!dialog||busy} onMode={()=>{}} onRegions={()=>{}} onAdvance={()=>{}}/>
    : null;
  const footer = narrated ? <LessonAudio controls={audioControls} topicId={topic.id} steps={guideSteps} visualTargets={visualTargets}
    currentStepId={step.id} onRead={() => moveToStep(guidedIndex >= 0 ? guidedIndex : stepIndex)} onHighlight={setHighlight} onPoints={setAudioPoints} onPointsAvailable={setPointsAvailable} onPlaybackActive={setAudioActive} visible={audioVisible} onCaption={setAudioCaption} onCaptionVisibility={setLegacyCaptionVisible} onError={setAudioError}
    onPromptPlaying={setPromptPlaying}
    onEnded={() => {
      setOpening(false); transitioning.current = false; setShowStart(false);
      handoffAttempted.current = false; setHandoffFailed(false);
      setNarrateQuestions(true); setAudioFinished(true);
      scroller.current?.scrollTo({ y: 0, animated: false });
    }}
    textMode={textMode} onTextMode={setTextMode} renderFooter={renderFooter} /> : segmented && !assessmentMode ? privateStep : <>{privateStep}{renderFooter()}</>;
  return <Screen width="wide" scroll={false} backgroundVariant="quiet" footerPlacement="bottom" footer={footer} contentContainerStyle={s.screen} testID="learning-player">
    <View style={s.top}>
      <Pressable accessibilityRole="button" accessibilityLabel="Tilbage til emner" accessibilityHint={backTitle ?? subject.title} onPress={onBack} style={s.back}><Feather name="chevron-left" size={22} color={C.accent.focus} /><Text numberOfLines={1} style={s.backText}>{backTitle ?? subject.title}</Text></Pressable>
      <View style={s.tools}>
        {hasPractice && !guidedStep && !showMenu && !assessmentMode && <Pressable testID="visual-practice-shortcut"
          accessibilityRole="button" accessibilityLabel="Billedøvelser" style={s.icon} onPress={() => setDialog("practice")}>
          <Feather name="crosshair" size={20} color={C.accent.focus} />
        </Pressable>}
        <Pressable accessibilityRole="button" accessibilityLabel={saved?.bookmark ? "Fjern bogmærke" : "Gem emne"} disabled={status !== "ready"}
        onPress={() => void save({ kind: "bookmark", topicId: topic.id, value: !saved?.bookmark, now: new Date().toISOString() })} style={s.icon}><Feather name="bookmark" size={19} color={saved?.bookmark ? C.accent.focus : "#A4B8C5"} /></Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Emnets trin og begreber" onPress={() => setDialog("outline")} style={s.icon}><Feather name="list" size={20} color={C.accent.focus} /></Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Emnets kilder" onPress={() => setDialog("sources")} style={s.icon}><Feather name="info" size={19} color="#A4B8C5" /></Pressable></View>
    </View>
    {!mediaOnly && <><View style={s.progressInfo}><Text style={s.topicLabel}>{topic.title}</Text><Text style={s.counter}>{assessmentMode ? showingResult ? "Resultat" : `Emnetest · ${Math.min((cursor ?? 0) + 1, topic.assessment.length)}/${topic.assessment.length}` : `Trin ${position + 1}/${topic.steps.length}`}</Text></View>
    <View accessibilityRole="progressbar" accessibilityLabel="Gennemførte læringstrin i emnet" accessibilityValue={{ min: 0, max: topic.steps.length + 1, now: Math.round(topicFraction(topic, saved) * (topic.steps.length + 1)) }} aria-valuemin={0} aria-valuemax={topic.steps.length + 1} aria-valuenow={Math.round(topicFraction(topic, saved) * (topic.steps.length + 1))} style={s.segments}>
      {topic.steps.map((item, index) => <View key={item.id} style={[s.segment, saved?.completedStepIds.includes(item.id) && s.segmentDone, position === index && s.segmentActive]} />)}
      <View style={[s.segment, savedState === "complete" && s.segmentDone, assessmentMode && s.segmentActive]} />
    </View></>}
    <Animated.View style={[s.stageFrame, { opacity }]}><ScrollView ref={scroller} onLayout={event => {
      const { width, height } = event.nativeEvent.layout;
      if (width > 0 && height > 0) setStageSize(previous => previous?.width === width && previous.height === height ? previous : { width, height });
    }} style={s.scroller} keyboardShouldPersistTaps="handled" contentContainerStyle={[s.stage, wide && s.desktopStage, (!wide || shortStage || (!audioVisible && !route.assessment && step.check?.kind === "anatomy")) && s.compactStage, width <= 375 && height <= 812 && s.tightStage, mediaOnly && s.centerStage, audioVisible && !mediaOnly && s.topStage]} showsVerticalScrollIndicator>
      {(saveError || status === "error") && <View style={s.saveNotice}><Text accessibilityLiveRegion="polite" style={s.note}>Fremgangen kunne ikke gemmes. Tidligere data er bevaret. Prøv igen, før du forlader emnet.</Text><SecondaryButton label="Indlæs fremgang igen" onPress={reload} /></View>}
      {audioVisible && audioError ? <Text accessibilityLiveRegion="polite" style={s.note}>{audioError}</Text> : null}
      {showMenu ? <NarratedLessonStart section={subject.title.toLocaleUpperCase("da-DK")+" · "+topic.level}
        title={topic.title} objective={topic.objective}
        resume={segmented && stepIndex > 0 ? `Fortsæt fra trin ${stepIndex+1} af ${topic.steps.length}: ${step.title}` : undefined}
        onStart={startLesson} audioReady={!segmented||privateReady} audioError={privateLoadError}>{relatedAvailable && <SecondaryButton label="Træn emnet" testID="lesson-related-practice-open" onPress={() => setRelatedOpen(true)} />}{practiceButton}</NarratedLessonStart> : showAudioFinish ? <View style={s.result} testID="lesson-assessment-transition" accessibilityLiveRegion="polite">
        {handoffFailed || status === "error" ? <>
          <Text style={s.note}>Opgaverne kunne ikke åbnes.</Text>
          <SecondaryButton label="Gå til opgaverne" onPress={() => void startAssessment()} disabled={status !== "ready" || busy} />
        </> : <Text style={s.note}>Åbner opgaverne…</Text>}
      </View> : guidedStep && !assessmentMode ? <View testID="audio-guided-step" style={[s.lesson, !wide && s.phoneLesson]}>
        <View style={[s.guidedContent, wide && hasGuidedVisual && !expandedVisual && s.lessonColumns]}>
          {textMode === "full" ? <SlidePanel testID="audio-guide-copy" identity={guidedStep.id} order={guidedIndex} scope={topic.id + ":audio"} style={[s.copy, wide && hasGuidedVisual && s.copyColumn]}>
            <Text accessibilityRole="header" style={[s.title, !wide && s.phoneTitle]}>{guidedTitle}</Text>
            {heartStage ? <Text style={s.body}>{heartStage.transcript}</Text> : guidedStep.body.map((paragraph, index) =>
              <Text key={index} testID={guidedStep.id === "cardiac-output-units" && index === 1 ? "cardiac-output-worked-example" : undefined} style={s.body}>{paragraph}</Text>)}
            {!heartStage && guidedStep.clinical && <View style={s.clinical}><Text style={s.eyebrow}>HOS PATIENTEN</Text><Text style={s.body}>{guidedStep.clinical}</Text></View>}
          </SlidePanel> : textMode === "points" ? <View testID="audio-guide-points" style={[s.pointArea, wide && hasGuidedVisual && s.copyColumn]}>
            <Text accessibilityRole="header" style={[s.title, !wide && s.phoneTitle]}>{guidedTitle}</Text>
            <TeachingPointList points={audioPoints} stable />
            {pointsAvailable === false &&
              <Text style={s.note}>Der er endnu ingen synkroniserede punkter på dette trin.</Text>}
          </View> : <View>
            <Text testID="visual-step-title" accessibilityRole="header" style={[s.title, !wide && s.phoneTitle]}>{guidedTitle}</Text>
            {!hasGuidedVisual && <Text style={s.body}>{guidedStep.body[0]}</Text>}
          </View>}
          {hasGuidedVisual && <View testID={expandedVisual ? "audio-guide-expanded-visual" : undefined} style={[s.visual, wide && !expandedVisual && s.visualColumn, expandedVisual && s.expandedVisual]}>
            {highlight?.heartDiagram ? <ConductionDiagram stage={highlight.heartDiagram} ventricularActivation={highlight.ventricularActivation}
              compact={!wide && !expandedVisual} expanded={expandedVisual} maxWidth={expandedVisual ? Math.max(130, Math.min(375, ((stageSize?.height ?? height - 220) - 114) * 383 / 460)) : undefined} reducedMotion={reduce} />
              : guidedStep.illustration && <SlidePanel testID="audio-guide-visual" identity={guidedStep.illustration.id} order={guidedIndex} scope={topic.id + ":audio"}>
                <TopicFigure key={guidedStep.illustration.id} step={guidedStep} expanded={expandedVisual}
                  spoken={highlight?.regions ?? []} narratedLayout
                  maxHeight={expandedVisual ? Math.max(150, Math.min(520, (stageSize?.height ?? height - 220) - 118)) : wide ? 300 : compactIllustration ? 155 : 200} />
              </SlidePanel>}
            {!highlight?.heartDiagram && !guidedStep.illustration && !guidedStep.diagram && guidedFigure &&
              <SceneFigure key={guidedStep.id} scene={guidedFigure} question={!!guidedStep.check} spoken={highlight?.regions}
                maxHeight={expandedVisual ? 400 : wide ? 260 : compactIllustration ? 135 : 182} />}
            {guidedStep.diagram && <TeachingDiagram key={guidedStep.id} diagram={guidedStep.diagram} scene={guidedFigure} spoken={highlight?.regions} expandedView={expandedVisual} narratedLayout />}
            {guidedStep.scenario && <ScenarioExplorer key={guidedStep.id} scenario={guidedStep.scenario} onComplete={scenarioCompleted} />}
            {guidedStep.model && <PhysiologyModel kind={guidedStep.model.kind} task={guidedStep.model.task} />}
            {guidedStep.trace && <EcgTeachingTrace />}
          </View>}
        </View>
        <StableCaption visible={legacyCaptionVisible} caption={audioCaption} />
      </View> : assessmentMode ? <SlidePanel testID="learning-assessment-motion" identity={showingResult ? "result" : currentQuestion?.id ?? "intro"} order={cursor ?? -1} scope={topic.id + ":" + (assessmentAttemptId ?? "intro")}>
        {showingResult ? <View style={s.result} testID="learning-result">
        <View style={s.resultHeading}><ProgressCircle fraction={topicFraction(topic, saved)} state={savedState} label={topic.title} size={60} /><View style={s.flex}><Text ref={heading} {...(Platform.OS === "web" ? { tabIndex: -1 } : {})} accessibilityRole="header" style={s.title}>{progressLabels[savedState]}</Text><Text style={s.body}>{topic.title}</Text></View></View>
        {hasNarration && <>{logo}{onward}</>}
        <Text style={s.body}>{autoResults.filter(item => item.correct).length} af {autoResults.length} automatisk rettede svar er korrekte.</Text>
        {finalAttempt && topic.assessment.some(item => !finalAttempt.results.some(result => result.questionId === item.id)) && <Text style={s.note}>Emnet er opdateret siden dette forsøg. Tag emnetesten igen for at afprøve de nye spørgsmål.</Text>}
        {selfResults.length > 0 && <Text style={s.note}>Egen vurdering: {selfResults.filter(item => item.correct).length} af {selfResults.length} mundtlige forklaringer dækkede nøglepunkterne.</Text>}
        {revisit.length > 0 && <View style={s.revision}><Text style={s.eyebrow}>GENBESØG DISSE TRIN</Text>{revisit.map(id => <Pressable key={id} accessibilityRole="button" onPress={() => moveToStep(topic.steps.findIndex(item => item.id === id))} style={s.revisionRow}><Text style={s.linkText}>{topic.steps.find(item => item.id === id)?.title}</Text><Feather name="arrow-right" size={18} color={C.accent.focus} /></Pressable>)}</View>}
        {missedSteps.length > 0 && <View style={s.revision}><Text style={s.note}>Du mangler at gennemføre {missedSteps.length} læringstrin.</Text><SecondaryButton label="Fortsæt læringstrinene" onPress={() => moveToStep(topic.steps.findIndex(item => item.id === missedSteps[0].id))} /></View>}
        {practiceButton}
        <SecondaryButton label="Prøv emnetesten igen" onPress={() => void startAssessment()} disabled={status !== "ready"} loading={busy} />
        {practice && practice.advanced.length > 0 && <Text style={s.note}>Denne øvelse indeholder også spørgsmål på højere niveau ({practice.advanced.join(" og ")}).</Text>}
        {practice && <SecondaryButton label={practice.foundations ? "Træn relateret grundviden i Spørgsmålsbanken" : "Træn emnet i Spørgsmålsbanken"} onPress={() => onPractice(practice.anchor, { view: "topic", subject: subject.id, topic: topic.id, assessment: true })} />}
        {relatedAvailable && <SecondaryButton label="Andre måder at træne emnet" testID="lesson-related-practice-results" onPress={() => setRelatedOpen(true)} />}
        {saved?.attempts.some(item => item.id.startsWith("fork-")) && <Text style={s.note}>Du har svaret forskelligt på samme test på to enheder. Begge besvarelser er gemt som separate forsøg.</Text>}
        <Text style={s.note}>{saved?.attempts.filter(item => item.completedAt).length ?? 0} afsluttede forsøg er gemt. Et nyt forsøg overskriver ikke de tidligere.</Text>
      </View> : currentQuestion ? <LearningQuestionView key={currentQuestion.id} question={currentQuestion} scene={assessmentScene(currentQuestion.id)} answer={visibleAnswer} submitted={!!storedResult} correct={storedResult?.correct} onChange={setAnswer} compact={!wide}
        promptAudio={questionClip && <Pressable testID="question-prompt-audio-control" accessibilityRole="button"
          accessibilityLabel={promptPlaying ? "Stop oplæsning af spørgsmålet" : "Afspil spørgsmålet"}
          style={s.promptAudio}
          onPress={() => promptPlaying ? audioControls.current?.stop() : audioControls.current?.playPrompt(questionClip)}>
          <Feather name={promptPlaying ? "square" : "volume-2"} size={19} color={C.accent.focus} />
        </Pressable>} /> : <View style={s.result}>
        <Text ref={heading} {...(Platform.OS === "web" ? { tabIndex: -1 } : {})} accessibilityRole="header" style={s.title}>Har du forstået emnet?</Text><Text style={s.body}>{topic.objective}</Text>
        <Text style={s.body}>Afprøv din viden med {topic.assessment.length} forskellige opgaver. Bagefter kan du gå direkte tilbage til de trin, der kræver mere øvelse.</Text>
      </View>}</SlidePanel> : <View style={[s.lesson, !wide && s.phoneLesson, !wide && (step.check || step.scenario || shortStage) && s.checkLesson, wide && !silentVisual && (teachingVisual || step.scenario) && s.lessonColumns]} testID="learning-step"
        onLayout={event => {
          // The first content measurement can arrive before the ScrollView's.
          // Keep the larger height to avoid alternating between two sizes.
          // Tapping a landmark adds a description. Never shrink a teaching image
          // just as the learner zooms in. Reserve the fallback for tasks and diagrams.
          if (!wide && supplement && !topicFigure) {
            const h = event.nativeEvent.layout.height;
            setMeasured(prior => prior?.id === layoutId && prior.height >= h ? prior : { id: layoutId, height: h });
          }
        }}>
        {silentVisual && <Text testID="visual-step-title" ref={heading} {...(Platform.OS === "web" ? { tabIndex: -1 } : {})} accessibilityRole="header" style={[s.title, !wide && s.phoneTitle]}>{step.title}</Text>}
        {!silentVisual && <SlidePanel testID="learning-copy-motion" identity={step.id} order={stepIndex} scope={topic.id}
          style={wide && (teachingVisual || step.scenario) ? s.copyColumn : undefined}
          contentStyle={[s.copy, !wide && shortStage && s.compactCopy]}>
          <Text ref={heading} {...(Platform.OS === "web" ? { tabIndex: -1 } : {})} accessibilityRole="header" style={[s.title, !wide && s.phoneTitle]}>{step.title}</Text>
          {silentPoints && segmented ? <TeachingPointList stable={privateAuto||privatePoints!==undefined} points={privateAuto||privatePoints!==undefined ? privatePoints ?? [] : [...step.body,...(step.clinical?[step.clinical]:[])]} /> :
          silentPoints ? untimedPointsFor(topic.id, step.id).length
            ? <TeachingPointList points={untimedPointsFor(topic.id, step.id)} />
            : <Text style={s.note}>Der er endnu ingen punkter på dette trin. Skift til fuld tekst for at læse videre.</Text> : <>
            {step.body.map((paragraph, index) => <Text key={index} style={s.body}>{paragraph}</Text>)}
            {step.clinical && <View style={s.clinical}><Text style={s.eyebrow}>HOS PATIENTEN</Text><Text style={s.body}>{step.clinical}</Text></View>}
          </>}
        </SlidePanel>}
        {step.illustration && <SlidePanel testID="learning-visual-motion" identity={step.illustration.id} order={stepIndex} scope={topic.id}
          style={[s.visual, wide && !silentVisual && s.visualColumn, silentVisual && s.expandedVisual]}>
          <TopicFigure key={step.illustration.id} step={step} expanded={silentVisual} spoken={privateAuto||privatePoints!==undefined?privateRegions??[]:undefined} narratedLayout={segmented}
            maxHeight={silentVisual ? Math.max(150, Math.min(520, (stageSize?.height ?? height - 220) - 118))
              : wide ? Math.max(120, Math.min(390, height - 250, (stageSize?.height ?? height - 160) - 100)) : compactIllustration ? 155 : 200} />
        </SlidePanel>}
        {topicFigure && <View style={[s.visual, wide && !silentVisual && s.visualColumn, silentVisual && s.expandedVisual]}>
          <SceneFigure scene={topicFigure} key={step.id} spoken={privateRegions} maxHeight={silentVisual ? 400 : wide ? 260 : compactIllustration ? 145 : 180} />
        </View>}
        {step.model && <View style={[s.visual, wide && s.visualColumn]}><PhysiologyModel key={step.id} kind={step.model.kind} task={step.model.task} /></View>}
        {step.diagram && <View style={[s.visual, wide && s.visualColumn]}><TeachingDiagram key={step.id} diagram={step.diagram} scene={supplement} spoken={privateRegions} expandedView={silentVisual} smallFigure={smallFigure} narratedLayout={segmented} /></View>}
        {step.trace && <View style={[s.visual, wide && s.visualColumn]}><EcgTeachingTrace key={step.id} /></View>}
        {step.scenario && <View style={[s.visual, wide && s.visualColumn]}><ScenarioExplorer key={step.id} scenario={step.scenario} onComplete={scenarioCompleted} /></View>}
        {step.check && <SlidePanel testID="learning-check-motion" identity={step.check.id} order={stepIndex} scope={topic.id} style={s.inlineCheck}><LearningQuestionView key={step.check.id} question={step.check} scene={supplement} inline={!wide} smallFigure={smallFigure} answer={answer} submitted={!!checkResult} correct={checkResult?.correct} onChange={setAnswer} compact={!wide} /></SlidePanel>}
      </View>}
    </ScrollView></Animated.View>
    {relatedAvailable && <SetupDialog testID="lesson-related-practice-dialog" visible={relatedOpen} onClose={() => setRelatedOpen(false)} title="Træn emnet"><RelatedPracticeMenu cards={practiceCards} initialTopic={topic.id} onOpen={activity => { setRelatedOpen(false); onRelatedPractice(activity, { ...route }); }} /></SetupDialog>}
    {dialog === "practice" && <SetupDialog visible title="Billedøvelser" maxWidth={760} testID="visual-practice-dialog" onClose={() => setDialog(null)}>
      <VisualPractice topicId={topic.id} onClose={() => setDialog(null)} />
    </SetupDialog>}
    <SetupDialog visible={dialog !== null && dialog !== "practice"} onClose={() => setDialog(null)} title={dialog === "outline" ? topic.title : dialog === "terms" ? "Begreber" : "Kilder og faglig afgrænsning"} testID="learning-details-dialog">
      {dialog === "outline" ? <><Text style={s.body}>{topic.objective}</Text>{practiceButton}{topic.steps.map((item, index) => <Pressable key={item.id} accessibilityRole="button" onPress={() => { moveToStep(index, segmented&&privateAuto); setDialog(null); }} style={s.outlineRow}><Feather name={saved?.completedStepIds.includes(item.id) ? "check-circle" : "circle"} size={18} color={saved?.completedStepIds.includes(item.id) ? C.accent.focus : "#8DA4B2"} /><Text style={s.outlineText}>{index + 1}. {item.title}</Text></Pressable>)}
        <SecondaryButton label="Åbn emnetesten" onPress={() => { navigate({ view: "topic", subject: subject.id, topic: topic.id, assessment: true }, true); setDialog(null); }} />
        {termList.length > 0 && <SecondaryButton label="Emnets begreber" onPress={() => setDialog("terms")} />}
        <Text style={s.note}>{Platform.OS === "web" ? "Brug piletasterne mellem trin, når et felt eller en knap ikke er valgt. " : ""}Fremgangen gemmes på denne enhed.</Text></>
        : dialog === "terms" ? termList.map(term => <View key={term.term} style={s.term}><Text style={s.termTitle}>{term.term}</Text><Text style={s.body}>{term.definition}</Text></View>) : <>
          {topic.sources.map(source => <Pressable key={source.id} accessibilityRole="link" onPress={() => { setLinkError(false); void Linking.openURL(source.url).catch(() => setLinkError(true)); }} style={s.sourceLink}><Text style={s.linkText}>{source.title} ↗</Text><Text style={s.note}>{sourceScopeLabels[source.scope]} · kontrolleret {source.checked}</Text></Pressable>)}
          {linkError && <Text style={s.note}>Linket kunne ikke åbnes. Prøv igen, når der er forbindelse.</Text>}
          <Text style={s.body}>{subject.curriculum.subject} · U/NORD LUP, 01.08.2024, s. {subject.curriculum.pages.join(", ")}.</Text><Text style={s.note}>{subject.curriculum.note}</Text>
          <Text style={s.termTitle}>Uafhængig faglig gennemgang udestår</Text>{topic.review.notes.map(note => <Text key={note} style={s.note}>{note}</Text>)}
        </>}
    </SetupDialog>
    {opening && <LessonOpening readClock={() => audioControls.current?.clock() ?? 0}
      onCovered={() => setShowStart(false)}
      onDone={() => { setOpening(false); transitioning.current = false; }} />}
  </Screen>;
}
const s = StyleSheet.create({
  promptAudio: { alignSelf: "flex-start", width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  stageFrame: { flex: 1, minHeight: 0 },
  centerStage: { justifyContent: "center", paddingVertical: 20 }, topStage: {justifyContent:"flex-start"},
  nextLesson: { gap: 8, paddingTop: 12, marginTop: 4, borderTopWidth: 1, borderColor: "#31545C" },
  nextTitle: { color: "#E6F1F4", fontSize: 17, lineHeight: 23, fontWeight: "600" },
  studioLogo: { width: 140, height: 36, alignSelf: "flex-start" },
  hiddenFooter: { height: 0 },
  smallPrevious: { width: 44, height: 46, justifyContent: "center", alignItems: "center" },
  screen: { paddingVertical: 0 }, top: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8, minHeight: 50 }, back: { flexDirection: "row", alignItems: "center", gap: 2, minHeight: 44, flexShrink: 1 }, backText: { color: "#CEDFE5", fontSize: 14, lineHeight: 21, flexShrink: 1 },
  tools: { flexDirection: "row" }, icon: { width: 44, height: 44, justifyContent: "center", alignItems: "center" },
  progressInfo: { flexDirection: "row", justifyContent: "space-between", gap: 10, paddingVertical: 4, alignItems: "center" }, topicLabel: { color: C.accent.focus, fontSize: 12, lineHeight: 18, flexShrink: 1 }, counter: { color: "#ACC1CC", fontSize: 11, lineHeight: 17, fontVariant: ["tabular-nums"] },
  segments: { flexDirection: "row", gap: 4, paddingBottom: 8, paddingTop: 2 }, segment: { flex: 1, height: 4, backgroundColor: "#304650", borderRadius: 2 }, segmentDone: { backgroundColor: "#56BCA9" }, segmentActive: { backgroundColor: "#97E6D8" },
  scroller: { flex: 1, minHeight: 0 }, stage: { flexGrow: 1, paddingTop: 10, paddingBottom: 18, gap: 16 }, desktopStage: { paddingTop: 26, paddingBottom: 22, justifyContent: "center" },
  compactStage: { paddingTop: 8, paddingBottom: 8 }, tightStage: { paddingTop: 3, paddingBottom: 3 },
  lesson: { gap: 16, width: "100%", maxWidth: 1120, alignSelf: "center" }, phoneLesson: { gap: 12 }, checkLesson: { gap: 8 }, lessonColumns: { flexDirection: "row", alignItems: "center", gap: 44 }, copy: { gap: 13, minWidth: 0 }, compactCopy: { gap: 9 }, copyColumn: { flex: 1.05, maxWidth: 540 },
  title: { fontSize: 30, lineHeight: 37, fontWeight: "600", color: "#EEF4F5", letterSpacing: -.6 },
  phoneTitle: { fontSize: 23, lineHeight: 29, letterSpacing: -.3 }, body: { color: "#BCCCD5", fontSize: 16, lineHeight: 24 }, note: { color: "#A4BBC8", fontSize: 12, lineHeight: 19 }, eyebrow: { color: C.accent.focus, fontSize: 11, lineHeight: 17, fontWeight: "600", letterSpacing: .7 },
  clinical: { gap: 5, borderLeftWidth: 2, borderColor: C.accent.focus, paddingLeft: 12 }, termLink: { flexDirection: "row", gap: 8, alignItems: "center", minHeight: 40, alignSelf: "flex-start" }, linkText: { color: C.accent.focus, fontSize: 14, lineHeight: 21, flexShrink: 1 },
  guidedContent: { width: "100%", gap: 12 },
  pointArea: { gap: 10 },
  expandedVisual: { alignSelf: "center", maxWidth: 850 },
  guidedFooter: { gap: 5, flexWrap: "wrap" },
  nextIcon: { minWidth: 44, height: 46, flexGrow: 1, maxWidth: 140, alignItems: "center", justifyContent: "center", borderRadius: 13, backgroundColor: C.accent.focus },
  nextIconPressed: { opacity: 0.75 },
  visual: { minWidth: 0, width: "100%" }, visualColumn: { flex: 1, maxWidth: 520 }, inlineCheck: { paddingTop: 0, width: "100%" },
  footer: { flexDirection: "row", alignItems: "center", justifyContent: "flex-end", gap: 10, paddingVertical: 10, borderTopWidth: 1, borderColor: C.border.divider }, primary: { flex: 1, maxWidth: 520 }, previous: { width: 50, height: 48, alignItems: "center", justifyContent: "center" },
  saveNotice: { gap: 8 }, result: { width: "100%", maxWidth: 700, alignSelf: "center", gap: 16 }, resultHeading: { flexDirection: "row", alignItems: "center", gap: 16 }, flex: { flex: 1, minWidth: 0 },
  revision: { gap: 7 }, revisionRow: { minHeight: 44, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10, borderBottomWidth: 1, borderColor: C.border.divider },
  outlineRow: { minHeight: 46, flexDirection: "row", alignItems: "center", gap: 10 }, outlineText: { flex: 1, fontSize: 15, lineHeight: 22, color: "#C9DCE4" }, term: { gap: 4, paddingVertical: 5 }, termTitle: { color: C.accent.focus, fontSize: 16, lineHeight: 23, fontWeight: "600" }, sourceLink: { minHeight: 48, justifyContent: "center", gap: 3 },
});
