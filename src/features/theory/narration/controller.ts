import { HEART_STAGE_IDS } from "./types";
import type {
  AlignedNarrationCueMap,
  HeartStageId,
  NarrationController,
  NarrationCue,
  NarrationSource,
  NarrationSourceResolver,
  NarrationStage,
  NarrationState,
} from "./types";

type ControllerOptions = {
  stages: readonly NarrationStage[];
  scriptVersion: string;
  resolveSource?: NarrationSourceResolver;
  createAudio?: () => HTMLAudioElement;
};

type Position = { stage: HeartStageId } | { seconds: number };
type PlayRequest = { abort: AbortController; promise: Promise<void> };
type MediaSession = {
  audio: HTMLAudioElement;
  map: AlignedNarrationCueMap;
  ready: boolean;
  removeListeners: () => void;
};

// Small, fixed allowance for encoder frame/padding and media duration rounding.
// It must never be used to estimate cue boundaries or stretch the media clock.
const DURATION_TOLERANCE_SECONDS = 0.1;
const LOAD_TIMEOUT_MS = 15_000;
const CANCELLED = Symbol("cancelled-narration-request");
const INVALID_MAP = "Lyd og tekst passer ikke til denne version. Prøv igen, eller fortsæt uden lyd.";
const INVALID_DURATION = "Lydfilens længde stemmer ikke med de kontrollerede tidsmærker. Prøv igen, eller fortsæt uden lyd.";
const LOAD_ERROR = "Lydfilen kunne ikke indlæses. Kontrollér forbindelsen, og prøv igen, eller fortsæt uden lyd.";

const normalized = (text: string) => text.replace(/\s+/gu, " ").trim();
const finitePositive = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value) && value > 0;
const record = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;
const playbackDenied = (error: unknown) => record(error) && error.name === "NotAllowedError";

/** Treat a resolver as an untrusted runtime boundary, even when it is typed. */
function checkedSource(value: unknown, stages: readonly NarrationStage[], scriptVersion: string): NarrationSource {
  if (!record(value) || typeof value.url !== "string" || !value.url.trim() || !record(value.cueMap)) {
    throw new Error(INVALID_MAP);
  }
  const map = value.cueMap;
  if (
    map.schemaVersion !== 1 || map.scriptVersion !== scriptVersion ||
    typeof map.audioVersion !== "string" || !map.audioVersion.trim() ||
    map.alignment !== "verified-against-audio" || !finitePositive(map.duration) ||
    !Array.isArray(map.cues) || map.cues.length === 0
  ) throw new Error(INVALID_MAP);

  const cueIds = new Set<string>();
  const cues: NarrationCue[] = [];
  let previousEnd = 0;
  let stageIndex = 0;
  for (const candidate of map.cues as unknown[]) {
    if (
      !record(candidate) || typeof candidate.id !== "string" || !candidate.id.trim() || cueIds.has(candidate.id) ||
      typeof candidate.text !== "string" || !normalized(candidate.text) ||
      typeof candidate.start !== "number" || !Number.isFinite(candidate.start) ||
      !finitePositive(candidate.end) || candidate.end <= candidate.start || candidate.start !== previousEnd
    ) throw new Error(INVALID_MAP);

    // A stage can have several cues, but stages cannot be skipped or revisited.
    if (candidate.stage !== stages[stageIndex]?.id) stageIndex += 1;
    if (candidate.stage !== stages[stageIndex]?.id) throw new Error(INVALID_MAP);
    cueIds.add(candidate.id);
    cues.push({ id: candidate.id, stage: stages[stageIndex].id, start: candidate.start, end: candidate.end, text: candidate.text });
    previousEnd = candidate.end;
  }
  if (
    cues[0].stage !== stages[0].id || stageIndex !== stages.length - 1 || previousEnd !== map.duration ||
    normalized(cues.map(cue => cue.text).join(" ")) !== normalized(stages.map(stage => stage.transcript).join(" "))
  ) throw new Error(INVALID_MAP);

  // Copy validated data: later mutation of the resolver's object cannot change
  // which words or anatomy are shown while its audio is playing.
  return {
    url: value.url,
    cueMap: {
      schemaVersion: 1,
      scriptVersion,
      audioVersion: map.audioVersion,
      alignment: "verified-against-audio",
      duration: map.duration,
      cues,
    },
  };
}

function checkedDuration(session: MediaSession) {
  const duration = session.audio.duration;
  if (
    !finitePositive(duration) || Math.abs(duration - session.map.duration) > DURATION_TOLERANCE_SECONDS ||
    duration <= session.map.cues[session.map.cues.length - 1].start
  ) throw new Error(INVALID_DURATION);
}

function playbackError(error: unknown): string {
  if (playbackDenied(error)) {
    return "Browseren blokerede afspilning. Tryk på Afspil igen, eller fortsæt uden lyd.";
  }
  if (record(error) && error.name === "NotSupportedError") {
    return "Browseren kunne ikke læse lydfilen. Prøv igen, eller fortsæt uden lyd.";
  }
  if (error instanceof Error && [INVALID_MAP, INVALID_DURATION, LOAD_ERROR].includes(error.message)) return error.message;
  return LOAD_ERROR;
}

/** Await without allowing a late resolver/play promise to revive a cancelled session. */
function cancellable<T>(task: Promise<T>, signal: AbortSignal): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    let settled = false;
    const finish = (action: () => void) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      signal.removeEventListener("abort", cancel);
      action();
    };
    const cancel = () => finish(() => reject(CANCELLED));
    const timeout = setTimeout(() => finish(() => reject(new Error(LOAD_ERROR))), LOAD_TIMEOUT_MS);
    signal.addEventListener("abort", cancel, { once: true });
    // Install both handlers even when already aborted: the underlying operation
    // may still reject after cancellation and must not become an unhandled error.
    task.then(value => finish(() => resolve(value)), error => finish(() => reject(error)));
    if (signal.aborted) cancel();
  });
}

function metadataReady(session: MediaSession, signal: AbortSignal): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    let settled = false;
    const finish = (error?: unknown) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      session.audio.removeEventListener("loadedmetadata", ready);
      signal.removeEventListener("abort", cancel);
      if (error === undefined) resolve();
      else reject(error);
    };
    const ready = () => {
      try { checkedDuration(session); finish(); }
      catch (error) { finish(error); }
    };
    const cancel = () => finish(CANCELLED);
    const timeout = setTimeout(() => finish(new Error(LOAD_ERROR)), LOAD_TIMEOUT_MS);
    session.audio.addEventListener("loadedmetadata", ready);
    signal.addEventListener("abort", cancel, { once: true });
    if (signal.aborted) cancel();
    else if (session.audio.readyState >= 1) ready();
  });
}

/**
 * Silent by default. There is deliberately no built-in URL, speech synthesis,
 * storage, microphone access, or media object until an explicit play request.
 * A future source must supply a versioned, audio-verified cue map.
 */
export function createNarrationController(options: ControllerOptions): NarrationController {
  const stages = options.stages.map(stage => ({ ...stage }));
  if (
    !options.scriptVersion.trim() || stages.length !== HEART_STAGE_IDS.length ||
    stages.some((stage, index) => stage.id !== HEART_STAGE_IDS[index] || !normalized(stage.transcript))
  ) throw new Error("Narration requires the complete ordered heart stages and a script version.");
  const byStage = new Map(stages.map(stage => [stage.id, stage]));
  let state: NarrationState = Object.freeze({
    mode: "silent", status: "idle", stage: stages[0].id, caption: stages[0].transcript,
    currentTime: 0, duration: 0, playbackRate: 1,
  });
  const listeners = new Set<() => void>();
  let disposed = false;
  let media: MediaSession | undefined;
  let pending: PlayRequest | undefined;
  let position: Position | undefined;
  let wantsPlay = false;
  let frame: number | undefined;

  const publish = (patch: Partial<NarrationState>) => {
    if (disposed) return;
    const next = { ...state, ...patch };
    if (Object.keys(next).every(key => next[key as keyof NarrationState] === state[key as keyof NarrationState])) return;
    state = Object.freeze(next);
    for (const listener of listeners) listener();
  };
  const stopFrame = () => {
    if (frame !== undefined && typeof globalThis.cancelAnimationFrame === "function") globalThis.cancelAnimationFrame(frame);
    frame = undefined;
  };
  const cancelRequest = () => {
    const request = pending;
    pending = undefined;
    request?.abort.abort();
  };
  const releaseMedia = () => {
    const old = media;
    media = undefined;
    stopFrame();
    if (!old) return;
    old.removeListeners();
    // Listeners are gone before pause/load can dispatch teardown events.
    try { old.audio.pause(); } catch { /* Already unusable media still needs releasing. */ }
    try { old.audio.removeAttribute("src"); old.audio.load(); } catch { /* Release is best effort. */ }
  };
  const fail = (message: string) => {
    wantsPlay = false;
    cancelRequest();
    releaseMedia();
    position ??= { stage: state.stage };
    publish({ mode: "audio", status: "error", error: message });
  };
  const sync = (session: MediaSession, status?: NarrationState["status"]) => {
    if (disposed || media !== session || !session.ready) return;
    const audio = session.audio;
    const currentTime = audio.currentTime;
    if (!Number.isFinite(currentTime)) return;
    // The last cue remains readable at the actual end, including encoder padding.
    const cue = session.map.cues.find(candidate => currentTime < candidate.end) ?? session.map.cues[session.map.cues.length - 1];
    const observedStatus = audio.ended ? "ended" :
      state.status === "loading" && wantsPlay ? "loading" : audio.paused ? "paused" : "playing";
    publish({
      // A gesture-policy rejection retains ready media. Queued seek/rate/pause
      // events must not hide that error before an explicit retry or silent mode.
      mode: "audio", status: state.error ? "error" : status ?? observedStatus,
      stage: cue.stage, caption: cue.text, currentTime, duration: audio.duration,
      playbackRate: audio.playbackRate,
    });
  };
  const startFrame = (session: MediaSession) => {
    if (frame !== undefined || typeof globalThis.requestAnimationFrame !== "function") return;
    const readClock = () => {
      frame = undefined;
      if (disposed || media !== session || !session.ready || !wantsPlay || session.audio.paused || session.audio.ended) return;
      sync(session);
      frame = globalThis.requestAnimationFrame(readClock);
    };
    frame = globalThis.requestAnimationFrame(readClock);
  };
  const bindEvents = (session: MediaSession) => {
    const handlers: [string, EventListener][] = [];
    const listen = (event: string, handler: () => void) => {
      const guarded: EventListener = () => { if (!disposed && media === session) handler(); };
      session.audio.addEventListener(event, guarded);
      handlers.push([event, guarded]);
    };
    for (const event of ["seeking", "seeked", "ratechange"]) listen(event, () => sync(session));
    listen("timeupdate", () => {
      const { audio } = session;
      // WebKit can replay from ended without another playing event or a
      // settled play() promise. Require actual progress after any seek.
      // seek(), seeking, seeked and waiting all sync the baseline clock.
      if (session.ready && wantsPlay && state.status === "loading" &&
        !audio.seeking && !audio.paused && !audio.ended && !audio.error &&
        audio.currentTime > state.currentTime) {
        // Stop waiting for the promise so its timeout cannot tear down
        // active audio. This leaves the native element and wantsPlay intact.
        cancelRequest();
        sync(session, "playing");
        startFrame(session);
      } else sync(session);
    });
    listen("playing", () => {
      if (!session.ready) return;
      if (!wantsPlay) {
        try { session.audio.pause(); } catch { fail(LOAD_ERROR); }
        return;
      }
      if (session.audio.paused || session.audio.ended) return;
      sync(session, "playing");
      startFrame(session);
    });
    listen("pause", () => {
      if (!session.ready || !session.audio.paused || session.audio.ended) return;
      wantsPlay = false;
      cancelRequest();
      stopFrame();
      sync(session, "paused");
    });
    listen("ended", () => {
      if (!session.ready || !session.audio.ended) return;
      wantsPlay = false;
      cancelRequest();
      stopFrame();
      sync(session, "ended");
    });
    listen("waiting", () => {
      if (session.ready && wantsPlay && !session.audio.paused && !session.audio.ended) sync(session, "loading");
    });
    // A stalled download can leave plenty of buffered audio playing normally;
    // unlike waiting, it need not be followed by a new playing event.
    listen("stalled", () => sync(session));
    for (const event of ["durationchange", "loadedmetadata"]) listen(event, () => {
      if (!session.ready) return;
      try { checkedDuration(session); sync(session); }
      catch { fail(INVALID_DURATION); }
    });
    listen("error", () => fail(LOAD_ERROR));
    session.removeListeners = () => {
      for (const [event, handler] of handlers) session.audio.removeEventListener(event, handler);
    };
  };
  const applyPosition = (session: MediaSession) => {
    if (!position) return;
    const requested = position;
    const seconds = "seconds" in requested ? requested.seconds : session.map.cues.find(cue => cue.stage === requested.stage)?.start;
    if (seconds === undefined) throw new Error(INVALID_MAP);
    session.audio.currentTime = Math.max(0, Math.min(session.audio.duration, seconds));
    position = undefined;
  };

  const runPlay = async (request: PlayRequest) => {
    const signal = request.abort.signal;
    const active = () => !disposed && pending === request && !signal.aborted;
    if (!active()) return;
    let attemptedPlayback: MediaSession | undefined;
    try {
      if (!media?.ready) {
        if (!options.resolveSource) {
          fail("Der er endnu ingen godkendt lydfil til denne pilot. Du kan gennemgå alle trin uden lyd.");
          return;
        }
        const source = checkedSource(await cancellable(options.resolveSource(), signal), stages, options.scriptVersion);
        if (!active()) return;
        // Audio allocation is intentionally inside play, after user interaction.
        const audio = options.createAudio ? options.createAudio() : new Audio();
        const session: MediaSession = { audio, map: source.cueMap, ready: false, removeListeners: () => {} };
        media = session;
        bindEvents(session);
        audio.preload = "metadata";
        audio.playbackRate = state.playbackRate;
        audio.src = source.url;
        audio.load();
        if (!active()) return;
        await metadataReady(session, signal);
        if (!active() || media !== session) return;
        applyPosition(session);
        session.ready = true;
      }
      const session = media;
      if (!session || !active()) return;
      if (session.audio.ended && !position) position = { seconds: 0 };
      applyPosition(session);
      checkedDuration(session);
      sync(session, "loading");
      if (!active() || media !== session) return;
      attemptedPlayback = session;
      // For retained ready media, this call is reached synchronously from play():
      // no resolver, metadata wait, or load() separates the next tap from play().
      await cancellable(Promise.resolve(session.audio.play()), signal);
      if (!active() || media !== session) return;
      if (session.audio.paused || session.audio.ended) {
        wantsPlay = false;
        sync(session, session.audio.ended ? "ended" : "paused");
      } else {
        sync(session, "playing");
        startFrame(session);
      }
    } catch (error) {
      if (error === CANCELLED || !active()) return;
      if (
        playbackDenied(error) && attemptedPlayback === media && media?.ready &&
        media.audio.readyState >= 1 && media.audio.paused && !media.audio.error
      ) {
        // Permission denial is not a failed source. Keep only the validated,
        // paused element so a new trusted click can retry it immediately.
        wantsPlay = false;
        stopFrame();
        cancelRequest();
        publish({ mode: "audio", status: "error", error: playbackError(error) });
      } else fail(playbackError(error));
    }
  };

  const play = (): Promise<void> => {
    if (disposed) return Promise.resolve();
    if (pending) return pending.promise;
    if (!media?.ready) position ??= { stage: state.stage };
    wantsPlay = true;
    // Construct completion before notifying subscribers, so a concurrent play
    // request shares the same operation instead of allocating another element.
    let complete!: () => void;
    const request: PlayRequest = { abort: new AbortController(), promise: new Promise(resolve => { complete = resolve; }) };
    pending = request;
    publish({ mode: "audio", status: "loading", error: undefined });
    void runPlay(request).finally(() => {
      if (pending === request) pending = undefined;
      complete();
    });
    return request.promise;
  };

  const seek = (seconds: number) => {
    if (disposed || state.mode !== "audio" || !Number.isFinite(seconds)) return;
    position = { seconds: Math.max(0, seconds) };
    if (!media?.ready) return;
    try { applyPosition(media); sync(media); }
    catch { fail("Afspilningen kunne ikke flyttes. Prøv igen, eller fortsæt uden lyd."); }
  };

  return {
    getSnapshot: () => state,
    subscribe: listener => {
      if (disposed) return () => {};
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    play,
    pause: () => {
      if (disposed || state.mode === "silent") return;
      wantsPlay = false;
      cancelRequest();
      stopFrame();
      if (media?.ready) {
        try { media.audio.pause(); sync(media, media.audio.ended ? "ended" : "paused"); }
        catch { fail(LOAD_ERROR); }
      } else {
        releaseMedia();
        if (state.status !== "error") publish({ status: "paused" });
      }
    },
    replay: () => {
      if (disposed) return Promise.resolve();
      position = { seconds: 0 };
      if (media?.ready) seek(0);
      else publish({ stage: stages[0].id, caption: stages[0].transcript, currentTime: 0 });
      return play();
    },
    seek,
    setPlaybackRate: rate => {
      if (disposed || !finitePositive(rate)) return;
      if (!media) { publish({ playbackRate: rate }); return; }
      try {
        media.audio.playbackRate = rate;
        if (media.ready) sync(media);
        else publish({ playbackRate: media.audio.playbackRate });
      } catch { fail("Afspilningshastigheden kunne ikke ændres. Prøv igen, eller fortsæt uden lyd."); }
    },
    goToStage: stage => {
      const selected = byStage.get(stage);
      if (disposed || !selected) return;
      if (state.mode === "silent") {
        position = { stage };
        publish({ stage, caption: selected.transcript, currentTime: 0, duration: 0 });
      } else if (media?.ready) {
        const cue = media.map.cues.find(candidate => candidate.stage === stage);
        if (cue) seek(cue.start);
      } else {
        position = { stage };
        publish({ stage, caption: selected.transcript, currentTime: 0 });
      }
    },
    useSilentMode: () => {
      if (disposed) return;
      wantsPlay = false;
      cancelRequest();
      releaseMedia();
      position = { stage: state.stage };
      publish({ mode: "silent", status: "idle", caption: byStage.get(state.stage)!.transcript, currentTime: 0, duration: 0, error: undefined });
    },
    dispose: () => {
      if (disposed) return;
      disposed = true;
      wantsPlay = false;
      cancelRequest();
      releaseMedia();
      listeners.clear();
    },
  };
}
