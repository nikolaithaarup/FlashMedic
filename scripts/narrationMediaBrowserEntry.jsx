// Test entry only. It is bundled in memory by testNarrationMediaBrowser.mjs,
// never imported by the app, copied to public/, or included in the PWA precache.
import React from "react";
import { createRoot } from "react-dom/client";
import { NarratedHeartPilot } from "../src/features/theory/narration/NarratedHeartPilot";
import { createNarrationController } from "../src/features/theory/narration/controller";
import { heartNarrationStages, NARRATION_SCRIPT_VERSION } from "../src/features/theory/narration/content";
import { fixtureDuration, fixtureScriptVersion, fixtureSource, fixtureStages } from "./narrationMediaFixture";

const isPlayer = location.pathname === "/player";
const scenario = new URL(location.href).searchParams.get("scenario") ?? "normal";
const harness = {
  elements: [], events: [], samples: [], domStages: [], allocations: 0, resolves: 0,
  completedResolutions: 0, disposed: false, ready: false,
};
window.mediaHarness = harness;

// Preserve the native constructor, element, playback implementation and events.
// This proxy only records allocations made by the unmodified production code.
const NativeAudio = window.Audio;
window.Audio = new Proxy(NativeAudio, {
  construct(Target, args) {
    const audio = Reflect.construct(Target, args, Target);
    harness.allocations += 1;
    harness.elements.push(audio);
    for (const type of ["loadedmetadata", "playing", "timeupdate", "seeking", "seeked", "pause", "ended", "ratechange", "error"]) {
      audio.addEventListener(type, event => harness.events.push({
        type, trusted: event.isTrusted, time: audio.currentTime, duration: audio.duration,
        index: harness.elements.indexOf(audio),
      }));
    }
    return audio;
  },
});

function playerSource() {
  return {
    url: "/test-only-tone.wav",
    cueMap: {
      schemaVersion: 1, scriptVersion: NARRATION_SCRIPT_VERSION,
      audioVersion: "test-only-nonverbal-pcm-8s-v1", alignment: "verified-against-audio", duration: fixtureDuration,
      // These captions label deterministic half-second tone sections. They do
      // not claim to be speech alignment for the future approved voice asset.
      cues: heartNarrationStages.flatMap((stage, index) => {
        const words = stage.transcript.split(/\s+/u);
        const middle = Math.ceil(words.length / 2);
        return [
          { id: `test-${index}-a`, stage: stage.id, start: index, end: index + .5, text: words.slice(0, middle).join(" ") },
          { id: `test-${index}-b`, stage: stage.id, start: index + .5, end: index + 1, text: words.slice(middle).join(" ") },
        ];
      }),
    },
  };
}

const sourceForTest = () => isPlayer ? playerSource() : fixtureSource();
harness.cues = sourceForTest().cueMap.cues;
harness.stages = isPlayer ? heartNarrationStages : fixtureStages;
const resolveSource = async () => {
  harness.resolves += 1;
  if (scenario === "resolver-retry" && harness.resolves === 1) throw new Error("Synthetic unavailable resolver");
  // Hold resolution until the test releases it after a real UI cancel action.
  if (scenario === "slow-source") await new Promise(resolve => { harness.releaseSource = resolve; });
  const source = sourceForTest();
  if (scenario === "invalid-map") source.cueMap.scriptVersion = "stale-script-test-version";
  if (scenario === "duration-mismatch") source.url = "/wrong-duration.wav";
  if (scenario === "network-retry" && harness.resolves === 1) source.url = "/unavailable.wav";
  harness.completedResolutions += 1;
  return source;
};

if (isPlayer) {
  const root = createRoot(document.getElementById("root"));
  harness.unmount = () => { root.unmount(); harness.disposed = true; };
  const observer = new MutationObserver(() => {
    const diagram = document.querySelector('[data-testid="narration-conduction-diagram"]');
    const audio = harness.elements.at(-1);
    if (!diagram || !audio) return;
    const stage = diagram.getAttribute("data-stage");
    if (harness.domStages.at(-1)?.stage !== stage) harness.domStages.push({ stage, time: audio.currentTime });
  });
  observer.observe(document.getElementById("root"), { childList: true, subtree: true, attributes: true, attributeFilter: ["data-stage"] });
  root.render(<NarratedHeartPilot onBack={harness.unmount} resolveSource={scenario === "no-source" ? undefined : resolveSource} />);
} else {
  const controller = createNarrationController({
    stages: fixtureStages, scriptVersion: fixtureScriptVersion,
    resolveSource: scenario === "no-source" ? undefined : resolveSource,
  });
  harness.controller = controller;
  const root = document.getElementById("root");
  for (const [label, action] of [
    ["Play", () => { void controller.play(); }], ["Pause", () => controller.pause()],
    ["Replay", () => { void controller.replay(); }], ["Silent", () => controller.useSilentMode()],
    ["Dispose", () => { controller.dispose(); harness.disposed = true; }],
  ]) {
    const button = document.createElement("button");
    button.textContent = label;
    button.onclick = action;
    root.appendChild(button);
  }
  const output = document.createElement("pre");
  root.appendChild(output);
  const update = () => {
    const state = controller.getSnapshot();
    const audio = harness.elements.at(-1);
    output.textContent = JSON.stringify(state, null, 2);
    if (state.mode === "audio" && state.status !== "error" && state.duration > 0 && audio?.readyState >= 1) {
      harness.samples.push({ state, actualTime: audio.currentTime, actualRate: audio.playbackRate, actualDuration: audio.duration });
    }
  };
  controller.subscribe(update);
  update();
}
harness.ready = true;
