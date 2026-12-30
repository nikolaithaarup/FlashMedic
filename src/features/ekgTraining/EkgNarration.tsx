import React, { useEffect, useRef, useState, type ReactNode } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ColorTokens as C } from "../../../constants/theme";
import { PrimaryButton, Screen, ToolPageHeader } from "../../ui/primitives";
import { LessonAudio, type LessonAudioControls } from "../theory/narration/LessonAudio";
import { StableCaption } from "../theory/narration/StableCaption";
import { useLessonTextMode } from "../theory/narration/useLessonTextMode";
import type { LessonTextMode } from "../theory/narration/presentation";
import { NarratedLessonStart } from "../theory/narration/NarratedLessonStart";
import { LessonOpening } from "../theory/narration/LessonOpening";
import { mediaBase } from "../theory/narration/batchPreview";
import { parseLessonTimeline, type LessonHighlight, type LessonTimeline, type StepRegionMap } from "../theory/narration/batchTimeline";

const enabled = Platform.OS === "web" && Boolean(mediaBase) && process.env.EXPO_PUBLIC_NARRATION_EKG === "true";
const timelineUrl = mediaBase + "/ekg-timelines.json";

export function ekgStepMap(ids: readonly string[], regions: StepRegionMap = {}): StepRegionMap {
  return Object.fromEntries(ids.map(id => [id, regions[id] ?? []]));
}

// Availability comes from the staged, reviewed manifest, not just the presence
// of a file. Unapproved case audio never gets an entry point.
export function useEkgNarrationTimeline(id: string, steps: StepRegionMap) {
  const [entry, setEntry] = useState<{ id: string; timeline?: LessonTimeline; unavailable?: boolean }>();
  useEffect(() => {
    if (!enabled) return;
    const abort = new AbortController();
    const failed = () => setEntry({ id, unavailable: true });
    const timer = setTimeout(() => { abort.abort(); failed(); }, 7500);
    fetch(timelineUrl, { signal: abort.signal, cache: "no-store" })
      .then(result => result.ok && result.headers.get("content-type")?.includes("json") ? result.json() : null)
      .then(value => {
        if (abort.signal.aborted) return;
        const timeline = parseLessonTimeline(value, id, steps);
        if (value === null) failed();
        else setEntry({ id, timeline });
      }).catch(() => { if (!abort.signal.aborted) failed(); }).finally(() => clearTimeout(timer));
    return () => { abort.abort(); clearTimeout(timer); };
  }, [id, steps]);
  const current = entry?.id === id ? entry : undefined;
  return { timeline: current?.timeline, unavailable: current?.unavailable,
    offer: enabled && (!current || Boolean(current.timeline || current.unavailable)) };

}

export function EkgNarration({ id, title, steps, timeline, introduction, renderStep, onClose, onBack, unavailable }: {
  id: string;
  title: string;
  steps: StepRegionMap;
  timeline?: LessonTimeline;
  unavailable?: boolean;
  onBack?: () => void;
  introduction: string;
  renderStep: (id: string, regions: readonly string[] | undefined, mode: LessonTextMode, points: readonly string[]) => ReactNode;
  onClose: () => void;
}) {
  const controls = useRef<LessonAudioControls>(null);
  const [cue, setCue] = useState<LessonHighlight | null>(null);
  const [textMode, setTextMode] = useLessonTextMode();
  const [points, setPoints] = useState<readonly string[]>([]);
  const [pointsAvailable, setPointsAvailable] = useState<boolean | null>(null);
  const [caption, setCaption] = useState("");
  const [captionVisible, setCaptionVisible] = useState(false);
  const [error, setError] = useState("");
  const [opening, setOpening] = useState(false);
  const [covered, setCovered] = useState(false);
  const [ended, setEnded] = useState(false);
  const [started, setStarted] = useState(false);
  const step = cue?.stepId ?? "intro";
  const position = Object.keys(steps).indexOf(step);
  const close = () => { controls.current?.stop(); onClose(); };
  const play = () => {
    if (!timeline || !controls.current) return;
    const withOpening = typeof window !== "undefined" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setEnded(false);
    setCovered(false);
    setStarted(true);
    setOpening(withOpening);
    controls.current?.play(undefined, withOpening);
  };
  useEffect(() => {
    const listener = (event: KeyboardEvent) => { if (event.key === "Escape" && !event.defaultPrevented) { controls.current?.stop(); if (!started && onBack) onBack(); else onClose(); } };
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, [onBack, onClose, started]);
  return <Screen width="wide" backgroundVariant="quiet" testID="ekg-narration-screen"
    scrollToTopKey={step} footerPlacement="bottom"
    footer={timeline && <LessonAudio controls={controls} topicId={id} playbackUrl={mediaBase + "/" + id + ".mp3"}
      reviewedTimeline={timeline} steps={steps} currentStepId={step} onHighlight={setCue} onCaption={setCaption} onCaptionVisibility={setCaptionVisible} onRead={close}
      onEnded={() => { setEnded(true); setOpening(false); }} onError={value => { setError(value); if (value) setOpening(false); }}
      textMode={textMode} onTextMode={setTextMode} onPoints={setPoints} onPointsAvailable={setPointsAvailable} visible={started && !ended && !opening}
      renderFooter={(buttons, seekPanel) => started && <View style={s.footer}>
        {seekPanel}
        <View style={s.row}>
          {!ended ? <>
            <Pressable accessibilityRole="button" accessibilityLabel="Forrige del" disabled={position < 1} style={[s.iconButton, position < 1 && s.disabled]} onPress={() => controls.current?.skip(-1)}>
              <Feather name="arrow-left" size={20} color={C.text.primary} />
            </Pressable>
            {buttons}
            <Pressable testID="ekg-audio-next" accessibilityRole="button" accessibilityLabel="Næste del" disabled={opening || !cue} style={[s.iconButton, s.nextIcon, (opening || !cue) && s.disabled]} onPress={() => controls.current?.skip(1)}>
              <Feather name="fast-forward" size={21} color={C.text.onAccent} />
            </Pressable>
          </> : <PrimaryButton label="Til spørgsmålene" testID="ekg-return-to-practice"
            onPress={close} style={s.flex} />}
        </View>
      </View>} />}>
    <ToolPageHeader compact title={started ? title : "EKG-træning"}
      backLabel={!started && onBack ? "Tilbage til EKG-træning" : "Tilbage til øvelsen"}
      onBack={!started && onBack ? onBack : close} />
    {!opening || !covered ? <View style={s.body}>
      {error ? <Text style={s.text} accessibilityLiveRegion="polite">{error}</Text> : null}
      {!started ? <NarratedLessonStart section="EKG" title={title} objective={introduction}
        resume="Oplæsningen kræver internet. Du kan altid øve uden lyd."
        audioReady={Boolean(timeline)}
        audioError={unavailable ? "Lyd er ikke tilgængelig lige nu." : undefined}
        onStart={withAudio => withAudio ? play() : close()} /> : !cue && !ended
        ? <Text style={s.text}>{introduction}</Text>
        : <View testID={"ekg-narration-cue-" + (ended ? "outro" : step)}>{renderStep(ended ? "outro" : step, cue?.regions, ended ? "full" : textMode, points)}{!ended && textMode === "points" && pointsAvailable === false && <Text style={s.text}>Der er endnu ingen synkroniserede punkter på dette trin.</Text>}</View>}
      <StableCaption visible={captionVisible && started && !ended} caption={caption} />
    </View> : null}
    {opening && <LessonOpening readClock={() => controls.current?.clock() ?? 0}
      onCovered={() => setCovered(true)} onDone={() => setOpening(false)} />}
  </Screen>;
}

const s = StyleSheet.create({
  body: { paddingHorizontal: 16, paddingVertical: 12, gap: 12 },
  text: { color: C.text.primary, fontSize: 16, lineHeight: 24 },
  footer: { width: "100%", gap: 8, paddingHorizontal: 6, paddingVertical: 8 },
  row: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", alignItems: "center", gap: 4 },
  iconButton: { width: 44, height: 46, justifyContent: "center", alignItems: "center", borderRadius: 13 },
  nextIcon: { flexGrow: 1, maxWidth: 140, backgroundColor: C.accent.focus },
  disabled: { opacity: 0.45 },
  flex: { flex: 1 },
});
