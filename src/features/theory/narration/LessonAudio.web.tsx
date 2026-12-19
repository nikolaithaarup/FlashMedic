import React, { useEffect, useImperativeHandle, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Feather, MaterialIcons } from "@expo/vector-icons";
import { guidedHeartId, lessonPlaybackUrl, mediaBase } from "./batchPreview";
import { captionAt, highlightAt, parseLessonTimeline, type LessonCue, type LessonTimeline } from "./batchTimeline";
import { diagramAt, heartNarrationStages, ownerMap, RECORDING_SHA256 } from "./content";
import type { LessonAudioProps } from "./LessonAudio";

// Only this guided route uses the padded copy. The standalone heart pilot
// still plays its original MP3 against its original map.
const heartOpeningLead = 4.41;
const endOfJingle = 4.0;
const playbackRates = [0.5, 1, 1.5, 2] as const;
const heartTimeline: LessonTimeline = {
  sha256: RECORDING_SHA256,
  duration: ownerMap.duration + heartOpeningLead,
  cues: heartNarrationStages.map(stage => ({
    start: ownerMap.cues.find(cue => cue.stage === stage.id)!.start + heartOpeningLead,
    stepId: ["overview", "sinus", "atria"].includes(stage.id) ? "cardiac-cycle-sinus" : "cardiac-cycle-av",
    heartStage: stage.id,
  })),
  captions: ownerMap.cues.map((cue, index) => ({
    start: (index === 0 ? 1.78 : cue.start) + heartOpeningLead,
    end: Math.min(cue.end, 85.9) + heartOpeningLead, text: cue.text,
  })),
};
const stamp = (value: number) => {
  const t = Math.floor(Number.isFinite(value) ? value : 0);
  return Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0");
};

export function LessonAudio(props: LessonAudioProps) {
  const reviewedUrl = mediaBase && /^ekg-[a-z0-9-]+$/.test(props.topicId) && props.reviewedTimeline
    && props.playbackUrl === mediaBase + "/" + props.topicId + ".mp3" ? props.playbackUrl : undefined;
  const url = reviewedUrl ?? lessonPlaybackUrl(props.topicId);
  return url ? <AudioControls {...props} url={props.topicId === guidedHeartId ? mediaBase + "/cardiac-cycle-opening.mp3" : url} /> : <>{props.renderFooter()}</>;
}

function AudioControls({ controls, topicId, url, reviewedTimeline, steps, currentStepId, onRead, onHighlight, onEnded, onCaption, onError, visible, showSeek, setShowSeek, renderFooter }: LessonAudioProps & { url: string }) {
  const heart = topicId === guidedHeartId;
  const [timeline, setTimeline] = useState<LessonTimeline | undefined>(heart ? heartTimeline : reviewedTimeline);
  const [requested, setRequested] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [clock, setClock] = useState({ time: 0, duration: 0 });
  const [captions, setCaptions] = useState(false);
  const [rateIndex, setRateIndex] = useState(1);
  const rate = playbackRates[rateIndex];
  const audio = useRef<HTMLAudioElement>(null);
  const lastCue = useRef<LessonCue | null>(null);
  const lastDiagram = useRef<ReturnType<typeof diagramAt> | undefined>(undefined);
  const active = useRef(false);
  const pendingStep = useRef<string | undefined>(undefined);
  const finish = useRef(false);

  useEffect(() => {
    const element = audio.current;
    return () => { element?.pause(); };
  }, []);
  useEffect(() => {
    if (!requested || heart || reviewedTimeline) return;
    const abort = new AbortController();
    fetch(mediaBase + "/timelines.json", { signal: abort.signal, cache: "no-store" })
      .then(result => result.ok && result.headers.get("content-type")?.includes("json") ? result.json() : null)
      .then(value => {
        if (!abort.signal.aborted) setTimeline(parseLessonTimeline(value, topicId, steps));
      }).catch(() => {});
    return () => abort.abort();
  }, [heart, requested, topicId, reviewedTimeline, steps]);

  function sync() {
    const element = audio.current;
    if (!element || !active.current) return;
    const time = element.currentTime;
    const duration = Number.isFinite(element.duration) ? element.duration : 0;
    setClock({ time, duration });
    const valid = timeline && duration > 0 && Math.abs(duration - timeline.duration) <= 0.20;
    if (reviewedTimeline && duration > 0 && !valid) {
      stop();
      onError("Lydfil og tidskoder passer ikke sammen. Du kan fortsætte uden lyd.");
      return;
    }
    if (valid && pendingStep.current) {
      const start = timeline.cues.find(cue => cue.stepId === pendingStep.current)?.start;
      pendingStep.current = undefined;
      if (start !== undefined && start !== time) { element.currentTime = start; return; }
    }
    const cue = valid ? highlightAt(timeline, time) ?? (timeline.waitForFirstCue ? null : timeline.cues[0]) : null;
    const diagram = heart && valid ? diagramAt(Math.max(0, time - heartOpeningLead)) : undefined;
    if (cue !== lastCue.current || diagram !== lastDiagram.current) {
      lastCue.current = cue;
      lastDiagram.current = diagram;
      onHighlight(cue && diagram ? { ...cue, heartDiagram: diagram } : cue);
    }
    onCaption(valid && captions ? captionAt(timeline, time) : "");
  }
  useEffect(() => { sync(); }, [timeline, captions]); // eslint-disable-line react-hooks/exhaustive-deps

  function stop() {
    active.current = false;
    audio.current?.pause();
    lastCue.current = null;
    lastDiagram.current = undefined;
    onHighlight(null);
    onCaption("");
    setShowSeek(false);
  }

  function play(stepId?: string, withOpening = false) {
    const element = audio.current;
    if (!element) return;
    const wasActive = active.current;
    finish.current = false;
    active.current = true;
    setRequested(true);
    onError("");
    if (element.getAttribute("src") !== url) element.src = url;
    element.playbackRate = rate;
    if (!wasActive) {
      pendingStep.current = stepId;
      // Before metadata this sets the default playback position. Reduced
      // motion and manual starts skip the branded audio along with the video.
      element.currentTime = withOpening ? 0 : endOfJingle;
    }
    // Call directly from the tap, before any animation or network await, for Safari.
    void element.play().catch(error => {
      if (active.current && error?.name !== "AbortError") {
        stop();
        onError("Lyden kunne ikke startes. Brug afspilningsknappen for at prøve igen.");
      }
    });
  }

  function ended() {
    if (!active.current || finish.current) return;
    finish.current = true;
    stop();
    onEnded();
  }

  function skip(direction: 1 | -1) {
    const element = audio.current;
    if (!element || !timeline || !active.current || !lastCue.current) return false;
    const same = (cue: LessonCue, other: LessonCue) => heart ? cue.heartStage === other.heartStage : cue.stepId === other.stepId;
    const index = timeline.cues.indexOf(lastCue.current);
    const target = direction > 0
      ? timeline.cues.slice(index + 1).find(cue => !same(cue, lastCue.current!))
      : timeline.cues.slice(0, index).reverse().find(cue => !same(cue, lastCue.current!));
    if (target) {
      element.currentTime = timeline.cues.find(cue => same(cue, target))!.start;
      sync();
    } else if (direction > 0) ended();
    else { element.currentTime = endOfJingle; sync(); }
    return true;
  }
  useImperativeHandle(controls, () => ({ play, stop, skip, clock: () => audio.current?.currentTime ?? 0 }));

  return <>
    <audio ref={audio} data-testid="lesson-audio" preload="none" hidden
      onTimeUpdate={sync} onSeeking={sync} onSeeked={sync} onLoadedMetadata={sync} onDurationChange={sync} onEnded={ended}
      onPlay={() => { setPlaying(true); sync(); }} onPause={() => setPlaying(false)}
      onError={() => { if (active.current) { stop(); onError("Lyden kunne ikke indlæses. Du kan fortsætte uden lyd."); } }} />
    {renderFooter(visible && <View style={styles.buttons}>
      <Pressable testID="lesson-play-pause" accessibilityRole="button"
        accessibilityLabel={playing ? "Sæt lyd på pause" : "Afspil lyd"} style={styles.button}
        onPress={() => playing ? audio.current?.pause() : play(currentStepId)}>
        <Feather name={playing ? "pause" : "play"} color="#9CE8DC" size={20} />
      </Pressable>
      {requested && clock.duration > 0 && <Pressable testID="lesson-seek-toggle" accessibilityRole="button" accessibilityLabel="Vis eller skjul lydposition"
        accessibilityState={{ expanded: showSeek }} style={styles.button} onPress={() => setShowSeek(!showSeek)}>
        <Feather name="sliders" color="#9CE8DC" size={18} />
      </Pressable>}
    </View>, visible && showSeek && clock.duration > 0 && <View style={styles.seekPanel} testID="lesson-seek-panel">
        <Text style={styles.timestamp}>{stamp(clock.time)} / {stamp(clock.duration)}</Text>
        <input aria-label="Lydposition" type="range" min={0} max={clock.duration} step={0.05} value={clock.time}
          style={{ flex: "1 1 0%", minWidth: 0, margin: 0, height: 36, accentColor: "#73dccb" }}
          onChange={event => {
            if (!audio.current || !active.current) return;
            audio.current.currentTime = Number(event.currentTarget.value); sync();
          }} />
        <Pressable testID="lesson-speed" accessibilityRole="button"
          accessibilityLabel={`Afspilningshastighed: ${String(rate).replace(".", ",")} gange`}
          accessibilityHint="Skift mellem fire afspilningshastigheder"
          style={[styles.stripButton, rate !== 1 && styles.stripButtonActive]}
          onPress={() => {
            const element = audio.current;
            if (!element) return;
            const next = (rateIndex + 1) % playbackRates.length;
            element.playbackRate = playbackRates[next];
            setRateIndex(next);
            sync();
          }}>
          <Text style={styles.speedLabel}>{rate}x</Text>
        </Pressable>
        {Boolean(timeline?.captions?.length) && <Pressable accessibilityRole="button"
          accessibilityLabel={captions ? "Skjul undertekster" : "Vis undertekster"} accessibilityState={{ selected: captions }}
          onPress={() => setCaptions(value => !value)} style={[styles.stripButton, captions && styles.stripButtonActive]}>
          <MaterialIcons name="closed-caption" color={captions ? "#9CE8DC" : "#D2E7E9"} size={21} />
        </Pressable>}
        <Pressable accessibilityRole="button" accessibilityLabel="Fortsæt uden lyd" onPress={onRead} style={styles.stripButton}>
          <Feather name="volume-x" color="#9CE8DC" size={20} />
        </Pressable>
      </View>)}
  </>;
}

const styles = StyleSheet.create({
  buttons: { flexDirection: "row", alignItems: "center", gap: 2 },
  button: { alignItems: "center", justifyContent: "center", height: 46, width: 44, borderWidth: 1, borderColor: "#31545C", borderRadius: 13, backgroundColor: "#14262E" },
  seekPanel: { alignSelf: "stretch", flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 2, paddingHorizontal: 10, marginBottom: 8, borderWidth: 1, borderColor: "#31545C", borderRadius: 13, backgroundColor: "#14262E" },
  timestamp: { color: "#D2E7E9", fontSize: 13, lineHeight: 18, fontVariant: ["tabular-nums"] },
  stripButton: { width: 44, height: 44, alignItems: "center", justifyContent: "center", borderRadius: 9 },
  speedLabel: { color: "#9CE8DC", fontSize: 13, lineHeight: 18, fontWeight: "700", fontVariant: ["tabular-nums"] },
  stripButtonActive: { backgroundColor: "#28424D" },
});
