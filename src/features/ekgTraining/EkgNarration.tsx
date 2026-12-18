import React, { useEffect, useRef, useState, type ReactNode } from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import { ColorTokens as C } from "../../../constants/theme";
import { PrimaryButton, Screen, SecondaryButton, ToolPageHeader } from "../../ui/primitives";
import { LessonAudio, type LessonAudioControls } from "../theory/narration/LessonAudio";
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
  const [entry, setEntry] = useState<{id: string; timeline: LessonTimeline}>();
  useEffect(() => {
    if (!enabled) return;
    const abort = new AbortController();
    fetch(timelineUrl, { signal: abort.signal, cache: "no-store" })
      .then(result => result.ok && result.headers.get("content-type")?.includes("json") ? result.json() : null)
      .then(value => {
        if (abort.signal.aborted) return;
        const timeline = parseLessonTimeline(value, id, steps);
        setEntry(timeline ? { id, timeline } : undefined);
      }).catch(() => { if (!abort.signal.aborted) setEntry(undefined); });
    return () => abort.abort();
  }, [id, steps]);
  return entry?.id === id ? entry.timeline : undefined;
}

export function EkgNarration({ id, title, steps, timeline, introduction, renderStep, onClose }: {
  id: string;
  title: string;
  steps: StepRegionMap;
  timeline: LessonTimeline;
  introduction: string;
  renderStep: (id: string, regions?: readonly string[]) => ReactNode;
  onClose: () => void;
}) {
  const controls = useRef<LessonAudioControls>(null);
  const [cue, setCue] = useState<LessonHighlight | null>(null);
  const [showSeek, setShowSeek] = useState(false);
  const [caption, setCaption] = useState("");
  const [error, setError] = useState("");
  const [opening, setOpening] = useState(false);
  const [covered, setCovered] = useState(false);
  const [ended, setEnded] = useState(false);
  const [started, setStarted] = useState(false);
  const step = cue?.stepId ?? "intro";
  const position = Object.keys(steps).indexOf(step);
  const close = () => { controls.current?.stop(); onClose(); };
  const play = () => {
    const withOpening = typeof window !== "undefined" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setEnded(false);
    setCovered(false);
    setStarted(true);
    setOpening(withOpening);
    controls.current?.play(undefined, withOpening);
  };
  useEffect(() => {
    const listener = (event: KeyboardEvent) => { if (event.key === "Escape") { controls.current?.stop(); onClose(); } };
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, [onClose]);
  return <Screen width="wide" backgroundVariant="quiet" testID="ekg-narration-screen"
    scrollToTopKey={step} footerPlacement="bottom"
    footer={<LessonAudio controls={controls} topicId={id} playbackUrl={mediaBase + "/" + id + ".mp3"}
      reviewedTimeline={timeline} steps={steps} currentStepId={step} onHighlight={setCue} onCaption={setCaption} onRead={close}
      onEnded={() => { setEnded(true); setOpening(false); }} onError={value => { setError(value); if (value) setOpening(false); }}
      showSeek={showSeek} setShowSeek={setShowSeek} visible={started && !ended && !opening}
      renderFooter={(buttons, seekPanel) => <View style={s.footer}>
        {seekPanel}
        <View style={s.row}>
          {buttons}
          {started && !ended && <SecondaryButton label="Forrige" onPress={() => controls.current?.skip(-1)} disabled={position < 1} />}
          <PrimaryButton label={ended ? "Tilbage til øvelsen" : !started ? "Afspil med lyd" : "Næste del"}
            onPress={ended ? close : !started ? play : () => controls.current?.skip(1)} disabled={opening || (started && !ended && !cue)} style={s.flex} />
        </View>
      </View>} />}>
    <ToolPageHeader compact title={title} backLabel="Tilbage til øvelsen" onBack={close} />
    {!opening || !covered ? <View style={s.body}>
      {error ? <Text style={s.text} accessibilityLiveRegion="polite">{error}</Text> : null}
      {!started || !cue && !ended
        ? <Text style={s.text}>{introduction}</Text>
        : <View testID={"ekg-narration-cue-" + (ended ? "outro" : step)}>{renderStep(ended ? "outro" : step, cue?.regions)}</View>}
      {caption ? <Text style={s.caption}>{caption}</Text> : null}
    </View> : null}
    {opening && <LessonOpening readClock={() => controls.current?.clock() ?? 0}
      onCovered={() => setCovered(true)} onDone={() => setOpening(false)} />}
  </Screen>;
}

const s = StyleSheet.create({
  body: { paddingHorizontal: 16, paddingVertical: 12, gap: 12 },
  text: { color: C.text.primary, fontSize: 16, lineHeight: 24 },
  caption: { color: C.text.primary, fontSize: 15, paddingVertical: 12 },
  footer: { width: "100%", gap: 8, paddingHorizontal: 12, paddingVertical: 8 },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  flex: { flex: 1 },
});
