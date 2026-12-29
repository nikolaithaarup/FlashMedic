import { cardiacCorrectionUrl, cardiacCorrectionTimeline, fetchVerifiedCardiacCorrection } from "./cardiacOutputCorrection";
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
import type { CardiacMediaPreparation, LessonAudioProps } from "./LessonAudio";

// Only this guided route uses the padded copy. The standalone heart pilot
// still plays its original MP3 against its original map.
const heartOpeningLead = 4.41;
const heartVisualBoundaries = guidedDiagramTimes.map(t => t + heartOpeningLead);
const endOfJingle = 4.0;
const pagePauseMs = 2000;
type PagePause = { start: number; remaining: number; deadline: number; timer?: ReturnType<typeof setTimeout> };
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
  if (url && url === cardiacCorrectionUrl(props.topicId)) return <VerifiedCardiacAudio key={url} {...props} source={url} />;
  const reviewedTimeline = props.reviewedTimeline;
  return url ? <AudioControls {...props} reviewedTimeline={reviewedTimeline} url={props.topicId === guidedHeartId ? mediaBase + "/cardiac-cycle-opening.mp3" : url} /> : <>{props.renderFooter()}</>;
}

// Prefetch before enabling the start button to preserve the trusted user tap
// for Safari. Probe metadata without starting playback, so even engines that
// cannot decode MP3 from Blob URLs can use the unchanged previous recording.
function VerifiedCardiacAudio({ source, ...props }: LessonAudioProps & {source: string}) {
  const [media, setMedia] = useState<{state: CardiacMediaPreparation; url?: string}>({state:"loading"});
  const notify = useRef(props.onMediaPreparation);
  notify.current = props.onMediaPreparation;
  useEffect(() => {
    const abort = new AbortController();
    let mounted = true;
    let objectUrl: string | undefined;
    let probe: HTMLAudioElement | undefined;
    let timer: ReturnType<typeof setTimeout>;
    let probeTicker: ReturnType<typeof setInterval> | undefined;
    const clearProbe = () => {
      if (probeTicker !== undefined) clearInterval(probeTicker);
      probeTicker = undefined;
      if (!probe) return;
      probe.onloadedmetadata = null;
      probe.ondurationchange = null;
      probe.onerror = null;
      probe.oncanplay = null;
      probe.onprogress = null;
      probe.removeAttribute("src");
      probe.load();
      probe = undefined;
    };
    const cleanupUrl = () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      objectUrl = undefined;
    };
    const fallback = () => {
      clearTimeout(timer);
      clearProbe();
      cleanupUrl();
      if (!mounted) return;
      // Do not run corrected timings against an original track. The ordinary
      // AudioControls branch fetches its own original SHA-bound timeline.
      setMedia(mediaBase ? {state:"fallback",url:mediaBase+"/cardiac-output.mp3"} : {state:"failed"});
    };
    timer = setTimeout(() => { abort.abort(); fallback(); }, 25000);
    fetchVerifiedCardiacCorrection(source, abort.signal).then(blob => {
      if (!mounted || abort.signal.aborted) return;
      objectUrl = URL.createObjectURL(blob);
      probe = document.createElement("audio");
      probe.preload = "auto";
      const finishProbe = () => {
        if (!mounted || abort.signal.aborted || !objectUrl || !probe) return;
        // Some WebKit engines report duration=0 at loadedmetadata and only
        // expose the actual media duration/seekability on a later update.
        if (!Number.isFinite(probe.duration) || probe.duration <= 0) return;
        if (Math.abs(probe.duration-cardiacCorrectionTimeline.duration) > .2) {
          fallback();
          return;
        }
        if (!probe.seekable.length || probe.seekable.end(probe.seekable.length-1) < probe.duration-.25) return;
        clearTimeout(timer);
        clearProbe();
        setMedia({state:"ready",url:objectUrl});
      };
      probe.onloadedmetadata = finishProbe;
      probe.ondurationchange = finishProbe;
      probe.oncanplay = finishProbe;
      probe.onprogress = finishProbe;
      probe.onerror = fallback;
      probe.src = objectUrl;
      probe.load();
      // Observe the real native clock even in ports that do not dispatch a
      // durationchange when the final demuxed duration becomes available.
      probeTicker=setInterval(finishProbe,100);
    }).catch(() => { if (!abort.signal.aborted) fallback(); });
    return () => { mounted=false; abort.abort(); clearTimeout(timer); clearProbe(); cleanupUrl(); };
  }, [source]);
  useEffect(() => { notify.current?.(media.state); }, [media.state]);
  if (!media.url) return <>{props.renderFooter()}</>;
  const timeline = media.state === "ready" ? withRegionTiming(props.topicId, cardiacCorrectionTimeline, props.visualTargets) : undefined;
  return <AudioControls key={media.url} {...props} reviewedTimeline={timeline} url={media.url}/>;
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
  const pagePause = useRef<PagePause | null>(null);
  const latestSeek = useRef(seek);
  latestSeek.current = seek;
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
    return () => { active.current = false; clearPagePause(); clearEndTimer(); element?.pause(); };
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

  // The heart walkthrough has several titled pages within each teaching step.
  // Region changes, captions and the separate heart diagram clock stay continuous.
  function samePage(a: LessonCue, b: LessonCue) {
    return heart ? a.heartStage === b.heartStage : a.stepId === b.stepId;
  }

  function clearPagePause() {
    const gap = pagePause.current;
    pagePause.current = null;
    if (gap?.timer !== undefined) clearTimeout(gap.timer);
    return gap?.timer !== undefined;
  }

  function runPagePause(gap: PagePause) {
    pagePause.current = gap;
    gap.deadline = performance.now() + gap.remaining;
    gap.timer = setTimeout(() => {
      if (pagePause.current !== gap || !active.current) return;
      // Seek back to the exact cue, even if a late animation frame overshot it.
      latestSeek.current(gap.start);
    }, gap.remaining);
  }

  function togglePlayback() {
    const gap = pagePause.current;
    if (!gap) {
      if (playing) audio.current?.pause();
      else play(currentStepId);
      return;
    }
    if (gap.timer !== undefined) {
      clearTimeout(gap.timer);
      gap.timer = undefined;
      gap.remaining = Math.max(0, gap.deadline - performance.now());
      setPlaying(false);
    } else {
      runPagePause(gap);
      setPlaying(true);
    }
  }

  function seek(time: number) {
    const element = audio.current;
    if (!element || !active.current) return;
    const resume = clearPagePause();
    pendingStep.current = undefined;
    element.currentTime = time;
    syncClock(time);
    if (resume && active.current) play();
  }

  function sync() { syncClock(); }

  function onSeeking(event: React.SyntheticEvent<HTMLAudioElement>) {
    // Native media controls can also seek while the page timer is running.
    const resume = clearPagePause();
    syncClock(event.currentTarget.currentTime);
    if (resume && active.current) play();
  }

  function syncClock(seekTime?: number) {
    const element = audio.current;
    if (!element || !active.current || pagePause.current) return;
    const current = lastCue.current;
    const raw = seekTime ?? element.currentTime;
    // Chromium can report 19.439999 after seeking to the sinus cue at 19.44.
    // Keep that cue selected instead of triggering the same pause again.
    const time = current && Math.abs(raw - current.start) <= .000002 ? current.start : raw;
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
    if (valid && pendingStep.current) {
      const start = timeline.cues.find(cue => cue.stepId === pendingStep.current)?.start;
      pendingStep.current = undefined;
      if (start !== undefined && start !== time) { seek(start); return; }
    }
    const skip = edit?.skips.find(([, to]) => time < to);
    const skipTo = skip && time >= skip[0] - .02 ? skip[1] : undefined;
    if (valid && current && seekTime === undefined && !element.paused && !element.seeking && element.readyState >= 2) {
      const next = timeline.cues.find(cue => cue.start > current.start && !samePage(cue, current));
      // Stop just before the first sound of a new page. Check source time on
      // every wakeup, so buffering and speed changes cannot advance the page.
      if (next && next.start < end && next.start - (skipTo ?? time) <= .016 * element.playbackRate) {
        const start = Math.max(next.start, skipTo ?? 0);
        runPagePause({ start, remaining: pagePauseMs, deadline: 0 });
        element.pause();
        return;
      }
    }
    setClock({ time: presentedTime(Math.min(time, end), edit), duration: presentedTime(end, edit) });
    if (edit) {
      if (time >= end - .02) { ended(); return; }
      if (skipTo !== undefined) { element.currentTime = skipTo; return; }
    }
    // A native timeupdate can arrive a quarter of a second late, long enough
    // to miss a short word at 2× speed. Wake near the next boundary, then
    // check the media clock itself. A buffering player never advances a cue.
    if (valid && !element.paused && !element.seeking && element.readyState >= 2) {
      const nextCue = timeline.cues.find(cue => cue.start > time)?.start;
      const nextEdit = skip?.[0];
      const nextHeart = heart ? heartVisualBoundaries.find(t => t > time) : undefined;
      const boundary = Math.min(nextEdit ?? end, nextCue ?? end, nextHeart ?? end);
      const ms = (boundary - time) * 1000 / element.playbackRate;
      if (ms > 85) endTimer.current = setTimeout(sync, ms - 55);
      else if (ms > 0) endFrame.current = requestAnimationFrame(sync);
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
  useEffect(() => {
    const gap = pagePause.current;
    if (gap && timeline) onCaption(captions ? captionAt(timeline, gap.start - .001) : "");
    else sync();
  }, [timeline, captions]); // eslint-disable-line react-hooks/exhaustive-deps

  function stop() {
    clearPagePause();
    clearEndTimer();
    playAttempt.current++;
    active.current = false;
    pendingStep.current = undefined;
    setPlaying(false);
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
    if (!wasActive) {
      element.playbackRate = rate;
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
    pendingStep.current = undefined;
    const current = lastCue.current ?? timeline.cues.find(cue => cue.stepId === currentStepId) ?? timeline.cues[0];
    const index = timeline.cues.indexOf(current);
    const target = direction > 0
      ? timeline.cues.slice(index + 1).find(cue => !samePage(cue, current))
      : timeline.cues.slice(0, index).reverse().find(cue => !samePage(cue, current));
    if (target) {
      seek(timeline.cues.find(cue => samePage(cue, target))!.start);
    } else if (direction > 0) ended();
    else seek(endOfJingle);
    return true;
  }
  useImperativeHandle(controls, () => ({ play, playPrompt, stop, skip, clock: () => audio.current?.currentTime ?? 0 }));

  return <>
    <audio ref={audio} data-testid="lesson-audio" preload="none" hidden
      onPlaying={sync} onRateChange={sync} onTimeUpdate={sync} onSeeking={onSeeking} onSeeked={sync} onLoadedMetadata={sync} onDurationChange={sync} onEnded={ended}
      onPlay={() => { setPlaying(true); sync(); }} onPause={event => { if (event.currentTarget.paused && !pagePause.current) { clearEndTimer(); setPlaying(false); if (active.current && !prompt.current) sync(); } }}
      onError={() => { if (active.current) { stop(); onError("Lyden kunne ikke indlæses. Du kan fortsætte uden lyd."); } }} />
    {renderFooter(visible && <View style={styles.buttons}>
      <Pressable testID="lesson-play-pause" accessibilityRole="button"
        accessibilityLabel={playing ? "Sæt lyd på pause" : "Afspil lyd"} style={styles.button}
        onPress={togglePlayback}>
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
            seek(sourceTime(Number(event.currentTarget.value), editFor(audio.current.duration)));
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
