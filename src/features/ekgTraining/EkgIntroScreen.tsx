import React, { useEffect, useRef, useState } from "react";
import { Image, Linking, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ColorTokens as C } from "../../../constants/theme";
import { GroupedRows, PrimaryButton, SecondaryButton, Screen, SelectableChoice, SetupDialog } from "../../ui/primitives";
import { ConductionDiagram } from "../theory/narration/ConductionDiagram";
import { heartNarrationStages } from "../theory/narration/content";
import { EcgTeachingTrace } from "../theory/learning/EcgTeachingTrace";
import FullscreenEkgImageModal from "../flashcards/components/FullscreenEkgImageModal";
import { ekgIntroSteps, ekgIntroSources, type IntroVisual } from "./ekgIntroContent";
import { ekgIntroVisuals } from "./ekgIntroVisuals";
import { TeachingPointList } from "../theory/narration/TeachingPointList";
import { useExerciseExit } from "../../ui/useExerciseExit";
import { EkgNarration, ekgStepMap, useEkgNarrationTimeline } from "./EkgNarration";

const introNarrationSteps = ekgStepMap(["intro", ...ekgIntroSteps.map(step => step.id), "outro"], { conduction: ["sinus", "contraction"], waves: ["qrs"] });

function ConductionWalkthrough({ compact, narratedStage }: { compact: boolean; narratedStage?: "overview" | "sinus" | "contraction" }) {
  const [index, setIndex] = useState(0);
  const stage = (narratedStage && heartNarrationStages.find(item => item.id === narratedStage)) || heartNarrationStages[index];
  return <View style={s.visual} testID="ekg-intro-conduction">
    <ConductionDiagram stage={stage.id} compact={compact} reducedMotion />
    <Text style={s.caption}>Skematisk forløb · ikke i virkelig tid</Text>
    <Text style={s.takeaway} accessibilityLiveRegion="polite">{stage.takeaway}</Text>
    {!narratedStage && <View style={s.controls}>
      <SecondaryButton label="‹" accessibilityHint="Forrige del af ledningssystemet" disabled={index === 0} onPress={() => setIndex(i => i - 1)} testID="ekg-conduction-prev" style={s.smallButton} />
      <Text style={s.counter}>{index + 1} / {heartNarrationStages.length}</Text>
      <SecondaryButton label={index === heartNarrationStages.length - 1 ? "Gentag" : "Følg impulsen ›"} onPress={() => setIndex(i => (i + 1) % heartNarrationStages.length)} testID="ekg-conduction-next" style={s.flexButton} />
    </View>}
  </View>;
}

// Source-coordinate brackets on the reviewed raster, not inferred diagnostic
// calipers. Dimensions match the exact derivatives recorded in the source doc.
const guideRegions: Record<string, { from: number; to: number; y: number; label: string }[]> = {
  grid: [{ from: 8/491, to: 59/491, y: 0.48, label: "5 små tern" }],
  "p-wave": [{ from: 199/491, to: 229/491, y: 0.53, label: "P" }],
  pr: [{ from: 199/491, to: 242/491, y: 0.83, label: "PR" }],
  qrs: [{ from: 242/491, to: 269/491, y: 0.83, label: "QRS" }],
  regularity: [{ from: 81/1598, to: 274/1598, y: 0.15, label: "RR" }, { from: 274/1598, to: 467/1598, y: 0.15, label: "RR" }],
};

function PublishedVisual({ kind, compact, stepId, narrated = false }: { kind: Exclude<IntroVisual, "conduction" | "waves">; compact: boolean; stepId: string; narrated?: boolean }) {
  const asset = ekgIntroVisuals[kind];
  const [enlarged, setEnlarged] = useState(false);
  const [details, setDetails] = useState(false);
  const [guide, setGuide] = useState(narrated);
  const regions = guideRegions[stepId];
  const count = stepId === "rate";
  const maxHeight = compact ? (kind === "detail" ? 144 : 200) : 325;
  return <View style={s.visual}>
    <Pressable accessibilityRole="button" accessibilityLabel="Forstør EKG" accessibilityHint={asset.alt} onPress={() => setEnlarged(true)}
      testID="ekg-intro-enlarge" style={s.imageFrame}>
      <View style={{ width: "100%", maxWidth: maxHeight * asset.ratio, aspectRatio: asset.ratio, position: "relative" }}>
        <Image source={asset.source} resizeMode="contain" accessibilityLabel={asset.alt}
          style={{ width: "100%", height: "100%" }} testID={"ekg-intro-image-" + kind} />
        {guide && regions?.map(region => <View key={region.from} pointerEvents="none" style={[s.bracket, { left: `${region.from * 100}%`, width: `${(region.to-region.from)*100}%`, top: `${region.y*100}%` }]}>
          <Text style={[s.bracketLabel, { width: region.label.length > 4 ? 56 : 26 }]}>{region.label}</Text>
        </View>)}
        {guide && count && [81,274,467,660,853,1046,1240,1434].map((x, i) => <View pointerEvents="none" key={x} style={[s.peak, { left: `${x/1598*100}%` }]}><Text style={s.peakText}>{i+1}</Text></View>)}
      </View>
      <View style={s.enlarge}><Feather name="maximize-2" size={17} color="#173842" /></View>
    </Pressable>
    <View style={s.creditRow}>
      <Text style={s.caption}>{kind === "twelve" || kind === "leadII" ? "Optaget EKG · 25 mm/s · 10 mm/mV" : kind === "strip" ? "Illustreret strimmel · 6 sek. · 25 mm/s" : "Nærbillede · 25 mm/s"}</Text>
      {narrated ? <Pressable accessibilityRole="button" accessibilityLabel="Billedkilde og licens" onPress={() => setDetails(true)} style={s.creditLink}><Feather name="info" size={18} color={C.accent.focus} /></Pressable> : <>
      <Pressable accessibilityRole="link" onPress={() => void Linking.openURL(asset.url).catch(() => undefined)} style={s.creditLink}><Text style={s.credit}>{asset.credit} ↗</Text></Pressable>
      <Pressable accessibilityRole="link" onPress={() => void Linking.openURL(asset.licenseUrl).catch(() => undefined)} style={s.creditLink}><Text style={s.credit}>Licens ↗</Text></Pressable></>}
    </View>
    {(regions || count) && <Pressable accessibilityRole="button" accessibilityState={{ selected: guide }} onPress={() => setGuide(v => !v)} style={s.guideAction} testID="ekg-intro-measure-guide"><Feather name={guide ? "eye-off" : "eye"} size={16} color={C.accent.focus} /><Text style={s.link}>{guide ? "Skjul markeringer" : count ? "Vis QRS-markeringer" : "Vis målepunkter"}</Text></Pressable>}
    {guide && (regions || count) && <Text accessibilityLiveRegion="polite" style={s.caption}>{count ? "Otte R-takker er markeret." : stepId === "grid" ? "Ét stort tern spænder over fem små." : stepId === "regularity" ? "RR: fra R-tak til næste R-tak." : stepId === "p-wave" ? "P-takken ligger før QRS." : stepId === "pr" ? "PR: fra P-takkens start til QRS-start." : "QRS: fra kompleksets start til slut."} Markeringerne er skematiske.</Text>}
    {details && <SetupDialog visible testID="ekg-picture-source-dialog" title="Billedkilde og licens" onClose={() => setDetails(false)}>
      <Pressable accessibilityRole="link" onPress={() => void Linking.openURL(asset.url).catch(() => undefined)} style={s.creditLink}><Text style={s.link}>{asset.credit} ↗</Text></Pressable>
      <Pressable accessibilityRole="link" onPress={() => void Linking.openURL(asset.licenseUrl).catch(() => undefined)} style={s.creditLink}><Text style={s.link}>Licens ↗</Text></Pressable>
    </SetupDialog>}
    {enlarged && <FullscreenEkgImageModal visible imageSource={asset.source} rotate={false} onClose={() => setEnlarged(false)} />}
  </View>;
}

export function EkgIntroScreen({ onBack, onStartRhythmTrainer }: { onBack: () => void; onStartRhythmTrainer: () => void }) {
  const { width, height } = useWindowDimensions();
  const wide = width >= 980;
  const compact = !wide || height < 740;
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [sources, setSources] = useState(false);
  const [narration, setNarration] = useState<"intro" | "exercise" | "replay">("intro");
  const scroller = useRef<ScrollView>(null);
  useEffect(() => { scroller.current?.scrollTo({ y: 0, animated: false }); }, [index]);
  const done = index === ekgIntroSteps.length;
  const step = ekgIntroSteps[index];
  const answer = step ? answers[step.id] : undefined;
  const selected = answer === undefined ? undefined : step?.check?.options[answer];
  const canAdvance = !step?.check || selected?.correct === true;
  const next = () => { if (!done && canAdvance) setIndex(i => i + 1); };
  const requestExit = useExerciseExit(!done && (index > 0 || Object.keys(answers).length > 0),
    "Dine svar i denne øvelse gemmes ikke, hvis du forlader den. Vil du fortsætte?");
  const { timeline, offer, unavailable } = useEkgNarrationTimeline("ekg-grundlaeggende", introNarrationSteps);
  if (narration !== "exercise" && offer) return <EkgNarration
    onBack={narration === "intro" ? onBack : undefined} unavailable={unavailable}
    id="ekg-grundlaeggende" title="Grundlæggende EKG"
    steps={introNarrationSteps} timeline={timeline} onClose={() => setNarration("exercise")}
    introduction="Følg impulsen gennem hjertet, og lær at måle på en kurve. Svar selv på spørgsmålene efter gennemgangen."
    renderStep={(id, regions, mode, points) => {
      const current = ekgIntroSteps.find(item => item.id === id);
      if (!current) return <View style={s.lesson}>
        <Text accessibilityRole="header" style={s.title}>{id === "outro" ? "Prøv selv" : "Introduktion"}</Text>
        {mode === "visual" ? <Text style={s.caption}>Ingen illustration på dette trin</Text>
          : mode === "points" ? <TeachingPointList points={points} stable />
          : <Text style={s.body}>{id === "outro" ? "Klar til at prøve selv? Gå tilbage til spørgsmålene." : "Følg gennemgangen af EKG trin for trin."}</Text>}
      </View>;
      return <View style={[s.lesson, wide && mode !== "visual" && s.wideLesson]}>
        {mode !== "visual" && <View style={[s.copy, wide && s.column]}>
          {mode === "full" ? <><Text accessibilityRole="header" style={s.title}>{current.title}</Text><Text style={s.body}>{current.body}</Text></>
            : <View testID="ekg-audio-points"><Text accessibilityRole="header" style={s.title}>{current.title}</Text><TeachingPointList points={points} stable /></View>}
        </View>}
        {mode === "visual" && <Text testID="visual-step-title" accessibilityRole="header" style={s.title}>{current.title}</Text>}
        <View style={[s.picture, wide && mode !== "visual" && s.column]}>
          {current.visual === "conduction" ? <ConductionWalkthrough compact={compact} narratedStage={regions?.[0] === "sinus" ? "sinus" : regions?.[0] === "contraction" ? "contraction" : "overview"} /> : current.visual === "waves" ? <EcgTeachingTrace narrationRegion={regions?.[0] === "qrs" ? "qrs" : null} /> : <PublishedVisual key={id} kind={current.visual} compact={compact} stepId={id} narrated />}
        </View>
      </View>;
    }} />;
  const nextLabel = done ? "Til EKG-træning" : index === ekgIntroSteps.length - 1 ? "Afslut" : "Næste trin";
  return <Screen width="wide" scroll={false} backgroundVariant="quiet" testID="ekg-intro-screen" contentContainerStyle={s.content}
    footerPlacement="bottom" footer={<View style={s.footer}>
      <Pressable accessibilityRole="button" accessibilityLabel="Forrige trin" accessibilityState={{ disabled: index === 0 }}
        disabled={index === 0} onPress={() => setIndex(i => Math.max(0, i - 1))} testID="ekg-intro-prev"
        style={[s.iconButton, index === 0 && s.inactive]}>
        <Feather name="arrow-left" size={22} color={C.text.primary} />
      </Pressable>
      {timeline && !done && <Pressable accessibilityRole="button" accessibilityLabel="Lyt til gennemgangen"
        onPress={() => setNarration("replay")} testID="ekg-open-narration" style={s.audioButton}>
        <Feather name="headphones" size={20} color={C.accent.focus} />
        {wide && <Text style={s.topicLabel}>Lyt til gennemgangen</Text>}
      </Pressable>}
      {done ? <PrimaryButton label={nextLabel} onPress={onBack} testID="ekg-intro-next" style={s.next} />
        : <Pressable accessibilityRole="button" accessibilityLabel={nextLabel} accessibilityState={{ disabled: !canAdvance }}
          onPress={next} disabled={!canAdvance} testID="ekg-intro-next" style={[s.next, s.nextIcon, !canAdvance && s.inactive]}>
          <Feather name={index === ekgIntroSteps.length - 1 ? "check" : "fast-forward"} size={22} color={C.text.onAccent} />
        </Pressable>}
    </View>}>
    <View style={s.header}>
      <Pressable accessibilityRole="button" accessibilityLabel="Tilbage til EKG-træning" onPress={() => requestExit(onBack)} style={s.back}>
        <Feather name="chevron-left" size={22} color={C.accent.focus} />
        <Text numberOfLines={1} style={s.backText}>EKG-træning</Text>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Kilder og faglig afgrænsning" style={s.iconButton}
        onPress={() => setSources(true)}><Feather name="info" color="#A4B8C5" size={21} /></Pressable>
    </View>
    <View style={s.progressRow}><Text style={s.topicLabel}>Grundlæggende EKG</Text><Text style={s.counter}>{done ? "Gennemgået" : "Trin " + (index + 1) + "/" + ekgIntroSteps.length}</Text></View>
    <View accessibilityRole="progressbar" accessibilityLabel="Trin i Grundlæggende EKG"
      accessibilityValue={{ min: 0, max: ekgIntroSteps.length, now: Math.min(index + 1, ekgIntroSteps.length) }}
      aria-valuemin={0} aria-valuemax={ekgIntroSteps.length} aria-valuenow={Math.min(index + 1, ekgIntroSteps.length)} style={s.progress}>
      {ekgIntroSteps.map((item, i) => <View key={item.id} style={[s.segment, i < index && s.completedSegment, i === index && s.activeSegment]} />)}
    </View>
    <ScrollView ref={scroller} style={s.scroller} contentContainerStyle={s.stage} keyboardShouldPersistTaps="handled" testID="ekg-intro-reading-stage">
    {done ? <View style={s.summary} testID="ekg-intro-summary">
      <Text accessibilityRole="header" style={[s.title, !wide && s.phoneTitle]}>Din faste rytmeanalyse</Text>
      {["Kontrollér signal, hastighed og kalibrering.", "Bestem frekvens og regelmæssighed.", "Se efter P-takker og P-QRS-relation.", "Mål PR-interval og QRS-bredde.", "Beskriv rytmen og vurder patienten."].map((line, i) => <View key={line} style={s.summaryRow}><Text style={s.number}>{i + 1}</Text><Text style={s.body}>{line}</Text></View>)}
      <Text style={s.caption}>Gennemgangen giver ikke dokumentation for klinisk kompetence.</Text>
      <PrimaryButton label="Prøv guidet rytmeanalyse" onPress={onStartRhythmTrainer} testID="ekg-intro-game" />
      <SecondaryButton label="Gentag gennemgangen" onPress={() => { setAnswers({}); setIndex(0); }} testID="ekg-intro-restart" />
    </View> : <View style={[s.lesson, wide && s.wideLesson]} testID={"ekg-intro-step-" + step.id}>
      <View style={[s.copy, wide && s.column]}>
        <Text accessibilityRole="header" style={[s.title, !wide && s.phoneTitle]}>{step.title}</Text>
        <Text style={s.body}>{step.body}</Text>
        {wide && step.check && <Check step={step} selected={answer} setAnswer={i => setAnswers(a => ({ ...a, [step.id]: i }))} />}
      </View>
      <View style={[s.picture, wide && s.column]}>
        {step.visual === "conduction" ? <ConductionWalkthrough compact={compact} /> : step.visual === "waves" ? <EcgTeachingTrace /> : <PublishedVisual key={step.id} kind={step.visual} compact={compact} stepId={step.id} />}
      </View>
      {!wide && step.check && <Check step={step} selected={answer} setAnswer={i => setAnswers(a => ({ ...a, [step.id]: i }))} />}
    </View>}
    </ScrollView>
    <SetupDialog visible={sources} title="Kilder og faglig afgrænsning" onClose={() => setSources(false)} testID="ekg-intro-sources">
      <Text style={s.body}>Voksen-EKG · grundprincipper for rytmeanalyse, ikke en lokal behandlingsinstruks. Materialet er kildekontrolleret, men afventer uafhængig klinisk og pædagogisk vurdering.</Text>
      {ekgIntroSources.map(source => <Pressable style={s.creditLink} key={source.url} accessibilityRole="link" onPress={() => void Linking.openURL(source.url).catch(() => undefined)}><Text style={s.link}>{source.title} ↗</Text></Pressable>)}
    </SetupDialog>
  </Screen>;
}

function Check({ step, selected, setAnswer }: { step: (typeof ekgIntroSteps)[number]; selected?: number; setAnswer: (i: number) => void }) {
  const check = step.check!;
  const option = selected === undefined ? undefined : check.options[selected];
  return <View style={s.check} testID="ekg-intro-check">
    <Text style={s.prompt}>{check.prompt}</Text>
    <GroupedRows flat>
      {check.options.map((answer, i) => <SelectableChoice key={i} variant="row" label={answer.label} state={selected === i ? answer.correct ? "correct" : "incorrect" : "default"}
        onPress={() => setAnswer(i)} testID={"ekg-intro-answer-" + i} style={s.choice} />)}
    </GroupedRows>
    {option && <Text accessibilityLiveRegion="polite" testID="ekg-intro-feedback" style={[s.feedback, !option.correct && s.retry]}>{option.correct ? "Korrekt. " : "Prøv igen. "}{option.feedback}</Text>}
  </View>;
}

const s = StyleSheet.create({
  content: { flex: 1, minHeight: 0, paddingVertical: 0 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8, minHeight: 48 },
  back: { flexDirection: "row", alignItems: "center", minHeight: 44, gap: 4, flexShrink: 1 },
  backText: { color: "#C2D3DB", fontSize: 17, flexShrink: 1 },
  progressRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 10, paddingVertical: 4 },
  topicLabel: { color: C.accent.focus, fontSize: 13, lineHeight: 19, flexShrink: 1 },
  caption: { color: C.text.secondary, fontSize: 12, lineHeight: 16 },
  progress: { flexDirection: "row", gap: 4, paddingTop: 2, paddingBottom: 8 },
  segment: { flex: 1, height: 4, backgroundColor: "#304650", borderRadius: 2 },
  completedSegment: { backgroundColor: "#56BCA9" },
  activeSegment: { backgroundColor: "#97E6D8" },
  scroller: { flex: 1, minHeight: 0 },
  stage: { flexGrow: 1, paddingTop: 10, paddingBottom: 14 },
  lesson: { gap: 14, width: "100%" },
  wideLesson: { flexDirection: "row", alignItems: "flex-start", gap: 24 },
  column: { flex: 1, minWidth: 0 },
  copy: { gap: 8 },
  picture: { minWidth: 0 },
  title: { color: "#EEF4F5", fontSize: 30, lineHeight: 37, fontWeight: "600", letterSpacing: -.6 },
  phoneTitle: { fontSize: 23, lineHeight: 29, letterSpacing: -.3 },
  body: { color: "#BCCCD5", fontSize: 16, lineHeight: 24, flexShrink: 1 },
  visual: { gap: 4, width: "100%", alignSelf: "center", alignItems: "center" },
  takeaway: { color: C.text.primary, textAlign: "center", fontSize: 14, lineHeight: 19, minHeight: 38 },
  controls: { flexDirection: "row", gap: 8, width: "100%", alignItems: "center" },
  smallButton: { width: 48, minHeight: 44, paddingHorizontal: 0 },
  counter: { color: C.text.secondary, fontSize: 13 },
  flexButton: { flex: 1, minHeight: 48 },
  imageFrame: { width: "100%", backgroundColor: "#FFFFFF", borderRadius: 14, overflow: "hidden", alignItems: "center", justifyContent: "center" },
  bracket: { position: "absolute", borderBottomWidth: 2, borderLeftWidth: 2, borderRightWidth: 2, borderColor: "#075E66", height: 9, alignItems: "center" },
  bracketLabel: { position: "absolute", top: 9, textAlign: "center", fontSize: 10, lineHeight: 13, fontWeight: "700", color: "#07505A", backgroundColor: "#F1FFFE" },
  peak: { position: "absolute", top: "6%", marginLeft: -9, width: 18, height: 18, borderRadius: 9, backgroundColor: "#07505A", alignItems: "center", justifyContent: "center" },
  peakText: { color: "white", fontWeight: "700", fontSize: 10 },
  guideAction: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 7, minHeight: 44, alignSelf: "stretch" },
  enlarge: { position: "absolute", bottom: 3, right: 3, width: 32, height: 32, borderRadius: 6, alignItems: "center", justifyContent: "center", backgroundColor: "#ECF5F5E8" },
  creditRow: { width: "100%", flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6 },
  creditLink: { minHeight: 34, justifyContent: "center" },
  credit: { color: C.accent.focus, fontSize: 11, lineHeight: 16 },
  link: { color: C.accent.focus, fontSize: 14, lineHeight: 20 },
  check: { gap: 3, marginTop: 3 },
  prompt: { color: C.text.primary, fontSize: 15, fontWeight: "700", lineHeight: 21, marginBottom: 3 },
  choice: { minHeight: 44, paddingVertical: 5 },
  feedback: { color: "#B7F4D6", fontSize: 14, lineHeight: 20, paddingTop: 3 },
  retry: { color: "#FFE1A8" },
  iconButton: { width: 44, height: 48, alignItems: "center", justifyContent: "center" },
  inactive: { opacity: .35 },
  audioButton: { flexDirection: "row", minWidth: 48, minHeight: 48, paddingHorizontal: 10, gap: 8, alignItems: "center", justifyContent: "center", backgroundColor: "#14262E", borderColor: "#304B54", borderWidth: 1, borderRadius: 12 },
  footer: { flexDirection: "row", alignItems: "center", justifyContent: "flex-end", gap: 8, paddingVertical: 8, borderTopWidth: 1, borderTopColor: C.border.divider },
  next: { flex: 1, maxWidth: 520, minHeight: 48 },
  nextIcon: { alignItems: "center", justifyContent: "center", backgroundColor: C.accent.primary, borderRadius: 13 },
  summary: { gap: 12, paddingVertical: 12, maxWidth: 580, alignSelf: "center", width: "100%" },
  summaryRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  number: { color: C.accent.focus, fontSize: 18, fontWeight: "700", minWidth: 20 },
});
