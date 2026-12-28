import React, { useEffect, useImperativeHandle, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Feather, MaterialIcons } from "@expo/vector-icons";
import { guidedHeartId, lessonPlaybackUrl, mediaBase } from "./batchPreview";
import { withRegionTiming } from "./regionTiming";
import { captionAt, highlightAt, parseLessonTimeline, type LessonCue, type LessonTimeline } from "./batchTimeline";
import { activationTime, guidedDiagramTimes, diagramAt, heartPointsAt, heartNarrationStages, ownerMap, RECORDING_SHA256 } from "./content";
import { lessonTextLabels, nextLessonTextMode } from "./presentation";
import { presentedTime, reviewedNarrationEdit, sourceTime } from "./reviewedPlayback";
import { hasReviewedPoints, reviewedPointsAt } from "./reviewedPoints";
import { validQuestionPrompt, type QuestionPromptClip } from "./reviewedQuestionPrompts";
import type { LessonAudioProps } from "./LessonAudio";

// Only this guided route uses the padded copy. The standalone heart pilot
// still plays its original MP3 against its original map.
const heartOpeningLead = 4.41;
const heartVisualBoundaries = guidedDiagramTimes.map(t => t + heartOpeningLead);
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

function AudioControls({ controls, topicId, url, reviewedTimeline, steps, visualTargets, currentStepId, onRead, onHighlight, onEnded, onCaption, onError, visible, textMode, onTextMode, onPoints, onPointsAvailable, onPromptPlaying, onPlaybackActive, renderFooter }: LessonAudioProps & { url: string }) {
  const heart = topicId === guidedHeartId;
  const [timeline, setTimeline] = useState<LessonTimeline | undefined>(heart ? heartTimeline : reviewedTimeline);
  const [requested, setRequested] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [clock, setClock] = useState({ time: 0, duration: 0 });
  const [captions, setCaptions] = useState(false);
  const [panel, setPanel] = useState<"seek" | "settings" | null>(null);
  const [rateIndex, setRateIndex] = useState(1);
  const rate = playbackRates[rateIndex];
  const audio = useRef<HTMLAudioElement>(null);
  const lastPoints = useRef<readonly string[]>([]);
  const lastCue = useRef<LessonCue | null>(null);
  const lastDiagram = useRef<ReturnType<typeof diagramAt> | undefined>(undefined);
  const lastActivation = useRef(false);
  const active = useRef(false);
  const prompt = useRef<QuestionPromptClip | null>(null);
  const pendingStep = useRef<string | undefined>(undefined);
  const finish = useRef(false);
  const playAttempt = useRef(0);
  const endTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const endFrame = useRef<number | null>(null);
  const clearEndTimer = () => {
    if (endTimer.current !== null) clearTimeout(endTimer.current);
    endTimer.current = null;
    if (endFrame.current !== null) cancelAnimationFrame(endFrame.current);
    endFrame.current = null;
  };

  useEffect(() => {
    const element = audio.current;
    return () => { active.current = false; clearEndTimer(); element?.pause(); };
  }, []);
  useEffect(() => {
    if (!requested || heart || reviewedTimeline) return;
    const abort = new AbortController();
    // The map also defines where teaching ends and a manual question starts.
    // Never let a failed fetch turn this into one continuous recording.
    const unavailable = () => {
      if (abort.signal.aborted) return;
      abort.abort();
      setRequested(false);
      if (!active.current) return;
      stop();
      onError("Tidskoderne kunne ikke indlæses. Prøv igen, eller fortsæt uden lyd.");
    };
    const deadline = setTimeout(unavailable, 8000);
    fetch(mediaBase + "/timelines.json", { signal: abort.signal, cache: "no-store" })
      .then(result => result.ok && result.headers.get("content-type")?.includes("json") ? result.json() : null)
      .then(value => {
        if (abort.signal.aborted) return;
        const map = parseLessonTimeline(value, topicId, steps);
        if (!map) return unavailable();
        setTimeline(withRegionTiming(topicId, map, visualTargets));
      }).catch(unavailable).finally(() => clearTimeout(deadline));
    return () => { abort.abort(); clearTimeout(deadline); };
  }, [heart, requested, topicId, reviewedTimeline, steps, visualTargets]); // eslint-disable-line react-hooks/exhaustive-deps

  function editFor(duration: number) {
    return timeline && Math.abs(duration - timeline.duration) <= .20
      ? reviewedNarrationEdit(topicId, timeline.sha256, duration) : undefined;
  }

  function sync() {
    const element = audio.current;
    if (!element || !active.current) return;
    const time = element.currentTime;
    const clip = prompt.current;
    if (clip) {
      clearEndTimer();
      if (time >= clip.to - .025 || (!element.seeking && time < clip.from - .08)) { stop(); return; }
      if (!element.paused && !element.seeking) {
        element.muted = false;
        onPromptPlaying?.(true);
        endFrame.current = requestAnimationFrame(sync);
      }
      return;
    }
    const duration = Number.isFinite(element.duration) ? element.duration : 0;
    clearEndTimer();
    const valid = timeline && duration > 0 && Math.abs(duration - timeline.duration) <= 0.20;
    if (timeline && duration > 0 && !valid) {
      if (!heart && !reviewedTimeline) {
        setRequested(false);
        setTimeline(undefined);
      }
      stop();
      onError("Lydfil og tidskoder passer ikke sammen. Du kan fortsætte uden lyd.");
      return;
    }
    const edit = valid ? editFor(duration) : undefined;
    const end = edit?.end ?? duration;
    setClock({ time: presentedTime(Math.min(time, end), edit), duration: presentedTime(end, edit) });
    if (edit) {
      if (time >= end - .02) { ended(); return; }
      const skip = edit.skips.find(([, to]) => time < to);
      if (skip && time >= skip[0] - .02) { element.currentTime = skip[1]; return; }
    }
    // A native timeupdate can arrive a quarter of a second late, long enough
    // to miss a short word at 2× speed. Wake near the next boundary, then
    // check the media clock itself. A buffering player never advances a cue.
    if (valid && !element.paused && !element.seeking && element.readyState >= 2) {
      const nextCue = timeline.cues.find(cue => cue.start > time)?.start;
      const nextEdit = edit?.skips.find(([, to]) => time < to)?.[0];
      const nextHeart = heart ? heartVisualBoundaries.find(t => t > time) : undefined;
      const boundary = Math.min(nextEdit ?? end, nextCue ?? end, nextHeart ?? end);
      const ms = (boundary - time) * 1000 / element.playbackRate;
      if (ms > 85) endTimer.current = setTimeout(sync, ms - 55);
      else if (ms > 0) endFrame.current = requestAnimationFrame(sync);
    }
    if (valid && pendingStep.current) {
      const start = timeline.cues.find(cue => cue.stepId === pendingStep.current)?.start;
      pendingStep.current = undefined;
      if (start !== undefined && start !== time) { element.currentTime = start; return; }
    }
    // Before the first phrase the plate may be visible, but nothing has been named.
    const cue = valid ? highlightAt(timeline, time) : null;
    const diagram = heart && valid ? diagramAt(Math.max(0, time - heartOpeningLead), true) : undefined;
    const ventricularActivation = diagram === "purkinje" && time >= heartOpeningLead + activationTime;
    if (cue !== lastCue.current || diagram !== lastDiagram.current || ventricularActivation !== lastActivation.current) {
      lastActivation.current = ventricularActivation;
      lastCue.current = cue;
      lastDiagram.current = diagram;
      onHighlight(cue && diagram ? { ...cue, heartDiagram: diagram, ventricularActivation } : cue);
    }
    onCaption(valid && captions ? captionAt(timeline, time) : "");
    onPointsAvailable?.(valid && cue ? heart || hasReviewedPoints(topicId, timeline, cue) : null);
    const points = valid && cue
      ? heart ? heartPointsAt(time - heartOpeningLead, cue.heartStage) : reviewedPointsAt(topicId, timeline, cue, time)
      : [];
    if (points.length !== lastPoints.current.length || points.some((point, index) => point !== lastPoints.current[index])) {
      lastPoints.current = points;
      onPoints?.(points);
    }
  }
  useEffect(() => { sync(); }, [timeline, captions]); // eslint-disable-line react-hooks/exhaustive-deps

  function stop() {
    clearEndTimer();
    playAttempt.current++;
    active.current = false;
    prompt.current = null;
    const element = audio.current;
    if (element) { element.pause(); element.muted = false; }
    onPromptPlaying?.(false);
    lastCue.current = null;
    lastDiagram.current = undefined;
    onHighlight(null);
    onCaption("");
    lastPoints.current = [];
    onPoints?.(lastPoints.current);
    onPointsAvailable?.(null);
    onPlaybackActive?.(false);
    setPanel(null);
  }

  function play(stepId?: string, withOpening = false) {
    const element = audio.current;
    if (!element) return;
    const wasActive = active.current;
    const attempt = ++playAttempt.current;
    finish.current = false;
    active.current = true;
    onPlaybackActive?.(true);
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
      if (attempt === playAttempt.current && active.current && error?.name !== "AbortError") {
        stop();
        onError("Lyden kunne ikke startes. Brug afspilningsknappen for at prøve igen.");
      }
    });
  }

  function playPrompt(clip: QuestionPromptClip) {
    const element = audio.current;
    if (!element || !timeline || element.getAttribute("src") !== url ||
      !validQuestionPrompt(clip, timeline.sha256, element.duration, timeline.duration)) return;
    stop();
    const attempt = ++playAttempt.current;
    active.current = true;
    prompt.current = clip;
    element.muted = true;
    element.currentTime = clip.from;
    onPromptPlaying?.(true);
    void element.play().catch(() => { if (attempt === playAttempt.current && prompt.current) stop(); });
  }

  useEffect(() => {
    const hide = () => { if (document.hidden && prompt.current) stop(); };
    document.addEventListener("visibilitychange", hide);
    return () => document.removeEventListener("visibilitychange", hide);
  });

  function ended() {
    if (prompt.current) { stop(); return; }
    if (!active.current || finish.current) return;
    finish.current = true;
    stop();
    onEnded();
  }

  function skip(direction: 1 | -1) {
    const element = audio.current;
    if (!element || !timeline || !active.current) return false;
    const same = (cue: LessonCue, other: LessonCue) => heart ? cue.heartStage === other.heartStage : cue.stepId === other.stepId;
    pendingStep.current = undefined;
    const current = lastCue.current ?? timeline.cues.find(cue => cue.stepId === currentStepId) ?? timeline.cues[0];
    const index = timeline.cues.indexOf(current);
    const target = direction > 0
      ? timeline.cues.slice(index + 1).find(cue => !same(cue, current))
      : timeline.cues.slice(0, index).reverse().find(cue => !same(cue, current));
    if (target) {
      element.currentTime = timeline.cues.find(cue => same(cue, target))!.start;
      sync();
    } else if (direction > 0) ended();
    else { element.currentTime = endOfJingle; sync(); }
    return true;
  }
  useImperativeHandle(controls, () => ({ play, playPrompt, stop, skip, clock: () => audio.current?.currentTime ?? 0 }));

  return <>
    <audio ref={audio} data-testid="lesson-audio" preload="none" hidden
      onPlaying={sync} onRateChange={sync} onTimeUpdate={sync} onSeeking={sync} onSeeked={sync} onLoadedMetadata={sync} onDurationChange={sync} onEnded={ended}
      onPlay={() => { setPlaying(true); sync(); }} onPause={event => { if (event.currentTarget.paused) { clearEndTimer(); setPlaying(false); if (active.current && !prompt.current) sync(); } }}
      onError={() => { if (active.current) { stop(); onError("Lyden kunne ikke indlæses. Du kan fortsætte uden lyd."); } }} />
    {renderFooter(visible && <View style={styles.buttons}>
      <Pressable testID="lesson-play-pause" accessibilityRole="button"
        accessibilityLabel={playing ? "Sæt lyd på pause" : "Afspil lyd"} style={styles.button}
        onPress={() => playing ? audio.current?.pause() : play(currentStepId)}>
        <Feather name={playing ? "pause" : "play"} color="#9CE8DC" size={20} />
      </Pressable>
      <Pressable testID="lesson-seek-toggle" accessibilityRole="button" accessibilityLabel="Lydposition"
        accessibilityState={{ expanded: panel === "seek", disabled: !clock.duration }} disabled={!clock.duration}
        style={[styles.button, panel === "seek" && styles.stripButtonActive, !clock.duration && styles.unavailable]}
        onPress={() => setPanel(panel === "seek" ? null : "seek")}>
        <MaterialIcons name="linear-scale" color="#9CE8DC" size={22} />
      </Pressable>
      <Pressable testID="lesson-settings-toggle" accessibilityRole="button" accessibilityLabel="Hastighed og undertekster"
        accessibilityState={{ expanded: panel === "settings" }} style={[styles.button, panel === "settings" && styles.stripButtonActive]}
        onPress={() => setPanel(panel === "settings" ? null : "settings")}>
        <Feather name="sliders" color="#9CE8DC" size={18} />
      </Pressable>
      <Pressable testID="lesson-text-mode" accessibilityRole="button" accessibilityLabel={`Tekstvisning: ${lessonTextLabels[textMode]}`}
        accessibilityHint={`Skift til ${lessonTextLabels[nextLessonTextMode(textMode)]}`} style={styles.button}
        onPress={() => onTextMode(nextLessonTextMode(textMode))}>
        <Feather name={textMode === "full" ? "file-text" : textMode === "points" ? "list" : "image"} color="#9CE8DC" size={19} />
      </Pressable>
    </View>, visible && (panel === "seek" && clock.duration > 0 ? <View style={styles.seekPanel} testID="lesson-seek-panel">
        <Text style={styles.timestamp}>{stamp(clock.time)} / {stamp(clock.duration)}</Text>
        <input aria-label="Lydposition" type="range" min={0} max={clock.duration} step={0.05} value={clock.time}
          style={{ flex: "1 1 0%", minWidth: 0, margin: 0, height: 36, accentColor: "#73dccb" }}
          onChange={event => {
            if (!audio.current || !active.current) return;
            audio.current.currentTime = sourceTime(Number(event.currentTarget.value), editFor(audio.current.duration)); sync();
          }} />
      </View> : panel === "settings" ? <View style={[styles.seekPanel, styles.settingsPanel]} testID="lesson-settings-panel">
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
        <Pressable testID="lesson-cc" accessibilityRole="button" disabled={!timeline?.captions?.length}
          accessibilityLabel={captions ? "Skjul undertekster" : "Vis undertekster"} accessibilityState={{ selected: captions, disabled: !timeline?.captions?.length }}
          onPress={() => setCaptions(value => !value)} style={[styles.stripButton, captions && styles.stripButtonActive, !timeline?.captions?.length && styles.unavailable]}>
          <MaterialIcons name="closed-caption" color={captions ? "#9CE8DC" : "#D2E7E9"} size={21} />
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Fortsæt uden lyd" onPress={onRead} style={styles.stripButton}>
          <Feather name="volume-x" color="#9CE8DC" size={20} />
        </Pressable>
        {!timeline?.captions?.length && <Text style={styles.captionUnavailable}>Ingen undertekster til denne lyd</Text>}
      </View> : null))}
  </>;
}

const styles = StyleSheet.create({
  buttons: { flexDirection: "row", alignItems: "center", gap: 3 },
  button: { alignItems: "center", justifyContent: "center", height: 46, width: 44, borderWidth: 1, borderColor: "#31545C", borderRadius: 13, backgroundColor: "#14262E" },
  seekPanel: { alignSelf: "stretch", flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 2, paddingHorizontal: 10, marginBottom: 8, borderWidth: 1, borderColor: "#31545C", borderRadius: 13, backgroundColor: "#14262E" },
  settingsPanel: { flexWrap: "wrap" },
  captionUnavailable: { color: "#B7CDD3", fontSize: 13, flexShrink: 1 },
  unavailable: { opacity: 0.45 },
  timestamp: { color: "#D2E7E9", fontSize: 13, lineHeight: 18, fontVariant: ["tabular-nums"] },
  stripButton: { width: 44, height: 44, alignItems: "center", justifyContent: "center", borderRadius: 9 },
  speedLabel: { color: "#9CE8DC", fontSize: 13, lineHeight: 18, fontWeight: "700", fontVariant: ["tabular-nums"] },
  stripButtonActive: { backgroundColor: "#28424D" },
});
