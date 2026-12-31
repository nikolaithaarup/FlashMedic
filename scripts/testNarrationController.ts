import assert from "node:assert/strict";
import { createNarrationController } from "../src/features/theory/narration/controller";
import { HEART_STAGE_IDS } from "../src/features/theory/narration/types";
import type { NarrationCue, NarrationSource, NarrationSourceResolver } from "../src/features/theory/narration/types";
import { fixtureDuration, fixtureScriptVersion, fixtureSource, fixtureStages } from "./narrationMediaFixture";

class FakeAudio extends EventTarget {
  private source = "";
  private time = 0;
  private rate = 1;
  readonly attached = new Map<string, Set<EventListenerOrEventListenerObject>>();
  duration = fixtureDuration;
  readyState = 0;
  paused = true;
  ended = false;
  seeking = false;
  emitPlaying = true;
  preload = "";
  autoMetadata = true;
  playCalls = 0;
  pauseCalls = 0;
  loadCalls = 0;
  throwOn: "source" | "load" | "play" | "seek" | "rate" | undefined;
  throwPlayError: Error | undefined;
  rejectPlay: Error | undefined;
  playPromise: Promise<void> | undefined;

  override addEventListener(type: string, callback: EventListenerOrEventListenerObject | null, options?: AddEventListenerOptions | boolean) {
    super.addEventListener(type, callback, options);
    if (callback) {
      const callbacks = this.attached.get(type) ?? new Set();
      callbacks.add(callback);
      this.attached.set(type, callbacks);
    }
  }
  override removeEventListener(type: string, callback: EventListenerOrEventListenerObject | null, options?: EventListenerOptions | boolean) {
    super.removeEventListener(type, callback, options);
    if (callback) this.attached.get(type)?.delete(callback);
  }
  get listenerCount() { return [...this.attached.values()].reduce((count, items) => count + items.size, 0); }
  get src() { return this.source; }
  set src(value: string) {
    if (this.throwOn === "source") throw new Error("Synthetic source setter failure");
    this.source = value;
  }
  get currentTime() { return this.time; }
  set currentTime(value: number) {
    if (this.throwOn === "seek") throw new Error("Synthetic seek failure");
    this.time = Math.max(0, Math.min(this.duration, value));
    this.ended = this.time === this.duration;
  }
  get playbackRate() { return this.rate; }
  set playbackRate(value: number) {
    if (this.throwOn === "rate") throw new Error("Synthetic rate failure");
    this.rate = value;
    this.emit("ratechange");
  }
  emit(event: string) { this.dispatchEvent(new Event(event)); }
  metadata() { this.readyState = 1; this.emit("loadedmetadata"); }
  load() {
    this.loadCalls += 1;
    if (this.throwOn === "load") throw new Error("Synthetic load failure");
    if (this.src && this.autoMetadata) this.metadata();
    if (!this.src) this.readyState = 0;
  }
  play(): Promise<void> {
    this.playCalls += 1;
    if (this.throwPlayError) throw this.throwPlayError;
    if (this.throwOn === "play") throw new Error("Synthetic synchronous play failure");
    if (this.rejectPlay) return Promise.reject(this.rejectPlay);
    this.paused = false;
    this.ended = false;
    if (this.emitPlaying) this.emit("playing");
    return this.playPromise ?? Promise.resolve();
  }
  pause() {
    this.pauseCalls += 1;
    const changed = !this.paused;
    this.paused = true;
    if (changed) this.emit("pause");
  }
  removeAttribute(name: string) { if (name === "src") this.source = ""; }
  clock(seconds: number, event = "timeupdate") {
    this.time = seconds;
    this.ended = event === "ended";
    if (event === "pause" || this.ended) this.paused = true;
    if (event === "playing") this.paused = false;
    this.emit(event);
  }
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
}

function harness(resolveSource: NarrationSourceResolver = async () => fixtureSource(), makeAudio = () => new FakeAudio()) {
  const elements: FakeAudio[] = [];
  let resolves = 0;
  const controller = createNarrationController({
    stages: fixtureStages, scriptVersion: fixtureScriptVersion,
    resolveSource: () => { resolves += 1; return resolveSource(); },
    createAudio: () => {
      const audio = makeAudio();
      elements.push(audio);
      return audio as unknown as HTMLAudioElement;
    },
  });
  return { controller, elements, get resolves() { return resolves; } };
}

const tests: [string, () => void | Promise<void>][] = [];
const test = (name: string, run: () => void | Promise<void>) => { tests.push([name, run]); };
const flush = async () => { for (let index = 0; index < 8; index += 1) await Promise.resolve(); };

test("construction/silent steps never allocate media or resolve a source; no built-in source", async () => {
  assert.deepEqual(fixtureStages.map(stage => stage.id), [...HEART_STAGE_IDS]);
  let allocated = 0;
  const controller = createNarrationController({
    stages: fixtureStages, scriptVersion: fixtureScriptVersion,
    createAudio: () => { allocated += 1; return new FakeAudio() as unknown as HTMLAudioElement; },
  });
  const initial = controller.getSnapshot();
  assert.equal(controller.getSnapshot(), initial, "Snapshot identity is stable between changes");
  assert.equal(initial.mode, "silent");
  for (const stage of fixtureStages) {
    controller.goToStage(stage.id);
    assert.equal(controller.getSnapshot().caption, stage.transcript);
    assert.equal(controller.getSnapshot().currentTime, 0);
  }
  controller.setPlaybackRate(1.5);
  assert.equal(allocated, 0);
  await controller.play();
  assert.equal(allocated, 0);
  assert.equal(controller.getSnapshot().status, "error");
  assert.match(controller.getSnapshot().error!, /ingen godkendt lydfil/);
  controller.useSilentMode();
  assert.equal(controller.getSnapshot().stage, "contraction");
  assert.equal(controller.getSnapshot().error, undefined);
  assert.equal(controller.getSnapshot().duration, 0);
  controller.dispose();
});

test("actual media events update both visual focus and exact cue text, including boundaries", async () => {
  const { controller, elements } = harness();
  controller.goToStage("atria");
  await controller.play();
  const audio = elements[0];
  assert.equal(audio.currentTime, 2, "Starting after silent navigation uses the first verified cue for that stage");
  assert.equal(controller.getSnapshot().status, "playing");
  assert.equal(controller.getSnapshot().duration, 8);
  const cases = [
    [0.49, "timeupdate", "overview", "Testafsnit 1."],
    [0.5, "seeking", "overview", "To testlinjer."],
    [1, "seeked", "sinus", "Testafsnit 2."],
    [2.4, "playing", "atria", "Testafsnit 3."],
    [3.6, "ratechange", "av", "To testlinjer."],
    [4.1, "pause", "his", "Testafsnit 5."],
  ] as const;
  for (const [seconds, event, stage, caption] of cases) {
    audio.clock(seconds, event);
    assert.equal(controller.getSnapshot().currentTime, seconds, event);
    assert.equal(controller.getSnapshot().stage, stage, event);
    assert.equal(controller.getSnapshot().caption, caption, event);
  }
  assert.equal(controller.getSnapshot().status, "paused");
  audio.clock(8, "ended");
  assert.equal(controller.getSnapshot().status, "ended");
  assert.equal(controller.getSnapshot().stage, "contraction");
  assert.equal(controller.getSnapshot().caption, "To testlinjer.");
  await controller.replay();
  assert.equal(audio.currentTime, 0);
  assert.equal(controller.getSnapshot().stage, "overview");
  assert.equal(controller.getSnapshot().status, "playing");
  controller.dispose();
});

test("pause, seek, stage jumps, speed, replay and silent recovery share one real clock", async () => {
  const setup = harness();
  const { controller, elements } = setup;
  await controller.play();
  const audio = elements[0];
  controller.pause();
  controller.seek(5.75);
  assert.equal(audio.currentTime, 5.75);
  assert.equal(controller.getSnapshot().stage, "branches");
  assert.equal(controller.getSnapshot().status, "paused");
  controller.setPlaybackRate(1.5);
  assert.equal(controller.getSnapshot().playbackRate, 1.5);
  assert.equal(controller.getSnapshot().currentTime, 5.75, "Changing rate must not move the playhead");
  controller.goToStage("av");
  assert.equal(audio.currentTime, 3);
  controller.seek(-10);
  assert.equal(audio.currentTime, 0);
  controller.seek(900);
  assert.equal(audio.currentTime, 8);
  controller.seek(NaN);
  controller.setPlaybackRate(0);
  controller.setPlaybackRate(Infinity);
  assert.equal(audio.currentTime, 8);
  assert.equal(audio.playbackRate, 1.5);
  await controller.replay();
  assert.equal(setup.resolves, 1, "Pause/resume/replay reuse the active private source");
  controller.goToStage("purkinje");
  controller.useSilentMode();
  assert.equal(audio.paused, true);
  assert.equal(audio.src, "");
  assert.equal(audio.listenerCount, 0);
  assert.equal(controller.getSnapshot().stage, "purkinje");
  assert.equal(controller.getSnapshot().caption, fixtureStages[6].transcript);
  assert.equal(controller.getSnapshot().playbackRate, 1.5);
  await controller.play();
  assert.equal(setup.resolves, 2, "Leaving silent mode requests a fresh, potentially expiring URL");
  assert.equal(elements[1].currentTime, 6);
  assert.equal(elements[1].playbackRate, 1.5);
  controller.dispose();
});

test("visual focus may cross editorial sections, but global transcript coverage is exact", async () => {
  const source = fixtureSource();
  (source.cueMap.cues as NarrationCue[])[2].stage = "overview";
  (source.cueMap.cues as NarrationCue[])[0].text = " \nTestafsnit\t1. ";
  const { controller, elements } = harness(async () => source);
  await controller.play();
  assert.equal(controller.getSnapshot().status, "playing");
  elements[0].clock(1.2);
  assert.equal(controller.getSnapshot().stage, "overview");
  assert.equal(controller.getSnapshot().caption, "Testafsnit 2.");
  controller.goToStage("sinus");
  assert.equal(elements[0].currentTime, 1.5, "Visual stage begins at its first aligned cue, not its editorial paragraph");
  // Mutation after resolution cannot rewrite the already-validated playback map.
  (source.cueMap.cues as NarrationCue[])[3].text = "MUTATED";
  elements[0].clock(1.6);
  assert.equal(controller.getSnapshot().caption, "To testlinjer.");
  controller.dispose();
});

test("unknown, stale, gapped, overlapping, incomplete or text-changing maps cannot load/play", async () => {
  type RawSource = { url: unknown; cueMap: Record<string, unknown> & { cues: Record<string, unknown>[] } };
  const cases: [string, (source: RawSource) => void][] = [
    ["empty URL", source => { source.url = " "; }],
    ["unknown schema", source => { source.cueMap.schemaVersion = 2; }],
    ["stale script", source => { source.cueMap.scriptVersion = "old-version"; }],
    ["unversioned audio", source => { source.cueMap.audioVersion = " "; }],
    ["unverified alignment", source => { source.cueMap.alignment = "estimated"; }],
    ["unknown stage", source => { source.cueMap.cues[3].stage = "unknown"; }],
    ["omitted first stage", source => { source.cueMap.cues[0].stage = "sinus"; source.cueMap.cues[1].stage = "sinus"; }],
    ["skipped stage", source => { source.cueMap.cues[2].stage = "atria"; source.cueMap.cues[3].stage = "atria"; }],
    ["backwards stage", source => { source.cueMap.cues[8].stage = "sinus"; }],
    ["missing final stage", source => { source.cueMap.cues[14].stage = "purkinje"; source.cueMap.cues[15].stage = "purkinje"; }],
    ["overlap", source => { source.cueMap.cues[3].start = 1.4; }],
    ["gap", source => { source.cueMap.cues[3].start = 1.6; }],
    ["nonzero first cue", source => { source.cueMap.cues[0].start = 0.01; }],
    ["invalid duration", source => { source.cueMap.duration = Infinity; }],
    ["incorrect final end", source => { source.cueMap.duration = 9; }],
    ["NaN boundary", source => { source.cueMap.cues[3].start = NaN; }],
    ["negative boundary", source => { source.cueMap.cues[0].start = -1; }],
    ["empty interval", source => { source.cueMap.cues[3].end = 1.5; }],
    ["duplicate cue ID", source => { source.cueMap.cues[1].id = source.cueMap.cues[0].id; }],
    ["missing word", source => { source.cueMap.cues[0].text = "Testafsnit."; }],
    ["duplicated word", source => { source.cueMap.cues[0].text = "Testafsnit Testafsnit 1."; }],
    ["changed punctuation", source => { source.cueMap.cues[0].text = "Testafsnit 1!"; }],
    ["changed case", source => { source.cueMap.cues[0].text = "testafsnit 1."; }],
    ["empty caption", source => { source.cueMap.cues[0].text = " \n "; }],
    ["missing cues", source => { source.cueMap.cues = []; }],
  ];
  for (const [name, mutate] of cases) {
    const source = fixtureSource() as unknown as RawSource;
    mutate(source);
    const { controller, elements } = harness(async () => source as unknown as NarrationSource);
    await controller.play();
    assert.equal(controller.getSnapshot().status, "error", name);
    assert.match(controller.getSnapshot().error!, /Lyd og tekst/, name);
    assert.equal(elements.length, 0, `${name}: reject before even allocating or loading media`);
    controller.useSilentMode();
    controller.goToStage("contraction");
    assert.equal(controller.getSnapshot().stage, "contraction", `${name}: silent recovery remains complete`);
    controller.dispose();
  }
});

test("loaded metadata, including later duration changes, must match measured cue duration", async () => {
  for (const duration of [0, NaN, Infinity, 7.8, 8.101]) {
    const { controller, elements } = harness(undefined, () => { const audio = new FakeAudio(); audio.duration = duration; return audio; });
    await controller.play();
    assert.equal(controller.getSnapshot().status, "error", String(duration));
    assert.match(controller.getSnapshot().error!, /længde/, String(duration));
    assert.equal(elements[0].playCalls, 0, "Bad duration must be blocked before any audio plays");
    assert.equal(elements[0].listenerCount, 0);
    assert.equal(elements[0].src, "");
    controller.dispose();
  }
  const { controller, elements } = harness(undefined, () => { const audio = new FakeAudio(); audio.duration = 8.05; return audio; });
  await controller.play();
  assert.equal(controller.getSnapshot().status, "playing", "50 ms encoder padding fits the documented fixed allowance");
  assert.equal(controller.getSnapshot().duration, 8.05, "Duration comes from media, never the estimate/map");
  elements[0].duration = 9;
  elements[0].emit("durationchange");
  assert.equal(controller.getSnapshot().status, "error");
  assert.equal(elements[0].src, "");
  controller.dispose();
});

test("late source resolution/rejection cannot start audio after pause, silent mode or disposal", async () => {
  for (const action of ["pause", "useSilentMode", "dispose"] as const) {
    const source = deferred<NarrationSource>();
    const setup = harness(() => source.promise);
    const first = setup.controller.play();
    const duplicate = setup.controller.play();
    assert.equal(first, duplicate, "Concurrent play requests share one resolver");
    assert.equal(setup.resolves, 1);
    setup.controller[action]();
    await first;
    const stopped = setup.controller.getSnapshot();
    source.resolve(fixtureSource());
    await flush();
    assert.equal(setup.elements.length, 0, action);
    assert.equal(setup.controller.getSnapshot(), stopped, action);
    setup.controller.dispose();
  }
  const source = deferred<NarrationSource>();
  const { controller, elements } = harness(() => source.promise);
  const loading = controller.play();
  controller.dispose();
  await loading;
  source.reject(new Error("Late rejected resolver"));
  await flush();
  assert.equal(elements.length, 0);
});

test("pending metadata cancels cleanly, and last requested stage wins during load", async () => {
  const setup = harness(undefined, () => { const audio = new FakeAudio(); audio.autoMetadata = false; return audio; });
  const loading = setup.controller.play();
  await flush();
  assert.equal(setup.controller.getSnapshot().status, "loading");
  const audio = setup.elements[0];
  setup.controller.goToStage("his");
  setup.controller.goToStage("purkinje");
  audio.metadata();
  await loading;
  assert.equal(audio.currentTime, 6);
  assert.equal(setup.controller.getSnapshot().stage, "purkinje");
  setup.controller.useSilentMode();
  const cancelled = setup.controller.play();
  await flush();
  const late = setup.elements[1];
  setup.controller.pause();
  await cancelled;
  const stopped = setup.controller.getSnapshot();
  late.metadata();
  late.clock(7.5, "playing");
  assert.equal(late.playCalls, 0);
  assert.equal(late.listenerCount, 0);
  assert.equal(late.src, "");
  assert.equal(setup.controller.getSnapshot(), stopped);
  setup.controller.dispose();
});

test("synchronous cancellation from the loading notification cannot start source resolution", async () => {
  for (const action of ["dispose", "pause", "useSilentMode"] as const) {
    const setup = harness();
    setup.controller.subscribe(() => {
      if (setup.controller.getSnapshot().status === "loading") setup.controller[action]();
    });
    await setup.controller.play();
    assert.equal(setup.resolves, 0, `${action}: an already-cancelled request does not invoke the resolver`);
    assert.equal(setup.elements.length, 0);
    setup.controller.dispose();
  }
});

test("a stalled download does not mislabel still-buffered playback as loading", async () => {
  const { controller, elements } = harness();
  await controller.play();
  const audio = elements[0];
  audio.readyState = 4;
  audio.clock(1.2);
  audio.emit("stalled");
  assert.equal(controller.getSnapshot().status, "playing", "Download progress and playback readiness are different states");
  audio.clock(1.7);
  assert.equal(controller.getSnapshot().status, "playing", "A stalled download need not fire another playing event");
  assert.equal(controller.getSnapshot().caption, "To testlinjer.");
  assert.equal(controller.getSnapshot().currentTime, 1.7);
  audio.readyState = 2;
  audio.emit("waiting");
  assert.equal(controller.getSnapshot().status, "loading", "Actual playback buffering still has a visible waiting state");
  audio.readyState = 4;
  audio.clock(2.1, "playing");
  assert.equal(controller.getSnapshot().status, "playing");
  assert.equal(controller.getSnapshot().stage, "atria");
  controller.dispose();
});

test("WebKit replay recovers from native clock movement without playing or a settled play promise", async () => {
  const { controller, elements } = harness();
  await controller.play();
  const audio = elements[0];
  audio.clock(8, "ended");
  const delayed = deferred<void>();
  audio.emitPlaying = false;
  audio.playPromise = delayed.promise;
  let completed = false;
  const replay = controller.replay().then(() => { completed = true; });
  audio.seeking = true;
  audio.emit("seeking");
  audio.clock(0.001);
  assert.equal(controller.getSnapshot().status, "loading", "A seek alone is not playback");
  audio.seeking = false;
  audio.emit("seeked");
  audio.emit("timeupdate");
  await flush();
  assert.equal(completed, false);
  assert.equal(controller.getSnapshot().status, "loading");
  audio.clock(0.36);
  await flush();
  assert.equal(completed, true, "The active play request no longer has a timeout");
  await replay;
  const restarted = controller.getSnapshot();
  assert.equal(restarted.status, "playing");
  assert.equal(restarted.stage, "overview");
  assert.equal(restarted.currentTime, audio.currentTime);
  assert.equal(elements.length, 1);
  delayed.reject(new Error("Late rejection after proven playback"));
  await flush();
  assert.equal(controller.getSnapshot(), restarted);
  audio.emit("waiting");
  audio.emit("timeupdate");
  assert.equal(controller.getSnapshot().status, "loading");
  controller.seek(3.2);
  audio.emit("timeupdate");
  assert.equal(controller.getSnapshot().status, "loading", "Manual jumps cannot end a stall");
  audio.clock(3.5);
  assert.equal(controller.getSnapshot().status, "playing");
  assert.equal(controller.getSnapshot().stage, "av");
  controller.pause();
  audio.clock(3.6);
  assert.equal(controller.getSnapshot().status, "paused");
  controller.dispose();
});

test("resolver failures retry only on explicit play; a stale failure cannot replace a new session", async () => {
  let calls = 0;
  const { controller, elements } = harness(async () => {
    calls += 1;
    if (calls === 1) throw new Error("Unavailable source");
    return fixtureSource();
  });
  await controller.play();
  assert.equal(controller.getSnapshot().status, "error");
  await flush();
  assert.equal(calls, 1, "No automatic retry loop");
  await controller.play();
  assert.equal(calls, 2);
  assert.equal(controller.getSnapshot().status, "playing");
  assert.equal(elements.length, 1);
  controller.dispose();

  const previous = deferred<NarrationSource>();
  let resolveCount = 0;
  const race = harness(() => ++resolveCount === 1 ? previous.promise : Promise.resolve(fixtureSource()));
  const oldPlay = race.controller.play();
  race.controller.pause();
  await race.controller.play();
  previous.reject(new Error("Late failure from superseded request"));
  await oldPlay;
  await flush();
  assert.equal(race.controller.getSnapshot().status, "playing");
  assert.equal(race.elements.length, 1);
  race.controller.dispose();
});

test("play promise rejection and synchronous browser exceptions are recoverable Danish errors", async () => {
  for (const failure of ["create", "source", "load", "play", "unsupported"] as const) {
    let attempts = 0;
    const setup = harness(undefined, () => {
      attempts += 1;
      if (attempts === 1 && failure === "create") throw new Error("Synthetic factory exception");
      const audio = new FakeAudio();
      if (attempts === 1) {
        if (["source", "load", "play"].includes(failure)) audio.throwOn = failure as FakeAudio["throwOn"];
        if (failure === "unsupported") audio.rejectPlay = Object.assign(new Error("Codec unavailable"), { name: "NotSupportedError" });
      }
      return audio;
    });
    await setup.controller.play();
    assert.equal(setup.controller.getSnapshot().status, "error", failure);
    assert.match(setup.controller.getSnapshot().error!, /igen.*uden lyd/, failure);
    await setup.controller.play();
    assert.equal(setup.controller.getSnapshot().status, "playing", `${failure}: explicit retry succeeds`);
    assert.equal(setup.resolves, 2, `${failure}: a hard failure still requests a fresh source`);
    setup.controller.dispose();
  }
  for (const failure of ["seek", "rate"] as const) {
    const { controller, elements } = harness();
    await controller.play();
    elements[0].throwOn = failure;
    if (failure === "seek") controller.seek(4);
    else controller.setPlaybackRate(1.25);
    assert.equal(controller.getSnapshot().status, "error", failure);
    assert.equal(elements[0].listenerCount, 0);
    controller.dispose();
  }
});

test("gesture-policy rejection retains only ready paused media and retries in the same call stack", async () => {
  for (const delivery of ["promise", "synchronous"] as const) {
    const blocked = Object.assign(new Error("Gesture required"), { name: "NotAllowedError" });
    const setup = harness(undefined, () => {
      const audio = new FakeAudio();
      if (delivery === "promise") audio.rejectPlay = blocked;
      else audio.throwPlayError = blocked;
      return audio;
    });
    const { controller, elements } = setup;
    controller.goToStage("av");
    controller.setPlaybackRate(1.25);
    await controller.play();
    const audio = elements[0];
    assert.equal(controller.getSnapshot().status, "error", delivery);
    assert.match(controller.getSnapshot().error!, /blokerede/);
    assert.equal(audio.paused, true);
    assert.equal(audio.src, "/test-only-tone.wav", "The private source stays only on the already-validated media element");
    assert.equal(audio.currentTime, 3);
    assert.equal(audio.playbackRate, 1.25);
    assert.equal(audio.loadCalls, 1, "Permission rejection must not reload the element");
    controller.seek(3.2);
    for (const event of ["timeupdate", "seeking", "seeked", "ratechange", "pause", "loadedmetadata", "durationchange"]) {
      audio.emit(event);
      assert.equal(controller.getSnapshot().status, "error", `${delivery}: queued ${event} preserves the retry state`);
      assert.match(controller.getSnapshot().error!, /blokerede/);
    }
    await controller.play();
    assert.equal(controller.getSnapshot().status, "error", "Repeated denial remains explicitly recoverable");
    assert.equal(setup.resolves, 1);
    assert.equal(elements.length, 1);
    assert.equal(audio.playCalls, 2);
    assert.equal(audio.loadCalls, 1);

    audio.rejectPlay = undefined;
    audio.throwPlayError = undefined;
    const nativePlay = audio.play.bind(audio);
    let inClickStack = false;
    let calledWithinClick = false;
    audio.play = () => { calledWithinClick = inClickStack; return nativePlay(); };
    inClickStack = true;
    const retry = controller.play();
    inClickStack = false;
    assert.equal(calledWithinClick, true, "Ready-media retry calls native play before returning or awaiting anything");
    assert.equal(audio.playCalls, 3);
    await retry;
    assert.equal(controller.getSnapshot().status, "playing");
    assert.equal(controller.getSnapshot().error, undefined);
    assert.equal(controller.getSnapshot().currentTime, 3.2);
    assert.equal(controller.getSnapshot().playbackRate, 1.25);
    assert.equal(setup.resolves, 1);
    assert.equal(elements.length, 1);
    assert.equal(audio.loadCalls, 1);
    controller.dispose();
  }
});

test("retained policy-blocked media still releases on hard media failure, silent mode and disposal", async () => {
  for (const action of ["error", "durationchange", "useSilentMode", "dispose"] as const) {
    let creations = 0;
    const setup = harness(undefined, () => {
      const audio = new FakeAudio();
      if (++creations === 1) audio.rejectPlay = Object.assign(new Error("Gesture required"), { name: "NotAllowedError" });
      return audio;
    });
    await setup.controller.play();
    const audio = setup.elements[0];
    assert.equal(audio.src, "/test-only-tone.wav");
    if (action === "error") audio.emit("error");
    else if (action === "durationchange") { audio.duration = 9; audio.emit("durationchange"); }
    else setup.controller[action]();
    assert.equal(audio.src, "", action);
    assert.equal(audio.paused, true, action);
    assert.equal(audio.listenerCount, 0, action);
    const stopped = setup.controller.getSnapshot();
    audio.clock(6, "timeupdate");
    assert.equal(setup.controller.getSnapshot(), stopped, `${action}: released events stay detached`);
    await setup.controller.play();
    if (action === "dispose") {
      assert.equal(setup.resolves, 1);
      assert.equal(setup.elements.length, 1);
    } else {
      assert.equal(setup.resolves, 2, `${action}: retry requests a fresh source`);
      assert.equal(setup.elements.length, 2);
      assert.equal(setup.controller.getSnapshot().status, "playing");
    }
    setup.controller.dispose();
  }
});

test("cancelled play promise cannot stop a later resume or retain event listeners", async () => {
  const old = deferred<void>();
  const { controller, elements } = harness(undefined, () => { const audio = new FakeAudio(); audio.playPromise = old.promise; return audio; });
  const first = controller.play();
  await flush();
  assert.equal(controller.getSnapshot().status, "playing");
  controller.pause();
  elements[0].playPromise = undefined;
  await controller.play();
  old.reject(Object.assign(new Error("Late permission failure"), { name: "NotAllowedError" }));
  await first;
  await flush();
  assert.equal(controller.getSnapshot().status, "playing");
  const audio = elements[0];
  let published = 0;
  controller.subscribe(() => { published += 1; });
  controller.dispose();
  controller.dispose();
  const stopped = controller.getSnapshot();
  for (const event of ["timeupdate", "playing", "pause", "ended", "error"]) audio.clock(7.2, event);
  controller.goToStage("sinus");
  controller.seek(1);
  controller.setPlaybackRate(2);
  controller.useSilentMode();
  await controller.play();
  await controller.replay();
  assert.equal(controller.getSnapshot(), stopped);
  assert.equal(audio.listenerCount, 0);
  assert.equal(audio.src, "");
  assert.equal(published, 0, "Disposed controllers never notify mounted or stale subscribers");
});

test("RAF samples only actual playback time and cannot invent progress during a stall", async () => {
  const originalRequest = globalThis.requestAnimationFrame;
  const originalCancel = globalThis.cancelAnimationFrame;
  const frames = new Map<number, FrameRequestCallback>();
  let frameId = 0;
  globalThis.requestAnimationFrame = callback => { frames.set(++frameId, callback); return frameId; };
  globalThis.cancelAnimationFrame = id => { frames.delete(id); };
  const tick = (timestamp: number) => {
    const batch = [...frames.values()];
    frames.clear();
    for (const callback of batch) callback(timestamp);
  };
  try {
    const { controller, elements } = harness();
    await controller.play();
    elements[0].clock(2.2);
    controller.setPlaybackRate(2);
    elements[0].emit("waiting");
    const stalled = controller.getSnapshot();
    tick(0); tick(60_000); tick(120_000);
    assert.equal(controller.getSnapshot(), stalled, "RAF elapsed time must never advance audio state");
    assert.equal(controller.getSnapshot().stage, "atria");
    elements[0].currentTime = 3.2;
    tick(120_100);
    assert.equal(controller.getSnapshot().currentTime, 3.2);
    assert.equal(controller.getSnapshot().stage, "av");
    controller.pause();
    assert.equal(frames.size, 0);
    const paused = controller.getSnapshot();
    tick(200_000);
    assert.equal(controller.getSnapshot(), paused);
    controller.dispose();
  } finally {
    if (originalRequest) globalThis.requestAnimationFrame = originalRequest;
    else Reflect.deleteProperty(globalThis, "requestAnimationFrame");
    if (originalCancel) globalThis.cancelAnimationFrame = originalCancel;
    else Reflect.deleteProperty(globalThis, "cancelAnimationFrame");
  }
});

async function main() {
  for (const [name, run] of tests) {
    await run();
    console.log(`PASS narration: ${name}`);
  }
  console.log(`Narration controller: ${tests.length} behavioral groups passed; no production audio or network fixture used.`);
}

void main().catch(error => { console.error(error); process.exitCode = 1; });
