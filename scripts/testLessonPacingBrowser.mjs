// Run against a loopback-only Expo preview with NARRATION_BATCH and NARRATION_EKG enabled.
// The guided player and ECG share LessonAudio. The standalone heart pilot uses a different controller.
import assert from "node:assert/strict";
import { chromium, webkit } from "playwright";
import { toneWav } from "./testNarrationMediaBrowser.mjs";

const origin = process.argv[2];
assert.match(origin, /^http:\/\/127\.0\.0\.1:\d+$/);
const anatomy = "heart-anatomy";
const cycle = "cardiac-cycle";
const ecg = "ekg-grundlaeggende";
const radio = "operations-radio";
const lessons = {
  // Match the reviewed clip metadata to exercise the real prompt cut-off
  // with a synthetic tone. No recording is loaded by the fixture.
  [radio]: {
    sha256: "88a2aeee67fa7214e43c8f57ec66f41cd5c34ca54a03e0ebf4b25ac4e64013c7", duration: 96,
    cues: [{ start: 4, stepId: "operations-radio-network" }],
  },
  [anatomy]: {
    sha256: "a".repeat(64), duration: 22,
    cues: [
      { start: 4, stepId: "heart-anatomy-chambers", regions: ["ra"] },
      { start: 5.2, stepId: "heart-anatomy-chambers", regions: ["rv"] },
      { start: 6.5, stepId: "heart-anatomy-wall" },
      { start: 15, stepId: "heart-anatomy-av-valves" },
    ],
    captions: [
      { start: 4, end: 5.2, text: "A" }, { start: 5.2, end: 6.5, text: "B" },
      { start: 6.5, end: 15, text: "C" },
    ],
  },
  [ecg]: {
    sha256: "b".repeat(64), duration: 22,
    cues: [
      { start: 4, stepId: "conduction", regions: ["sinus"] },
      { start: 5.2, stepId: "conduction", regions: ["contraction"] },
      { start: 6.5, stepId: "waves", regions: ["qrs"] },
    ],
  },
};
const normal = toneWav(22);
const cardiac = toneWav(92.778);
const prompt = toneWav(96);
async function syntheticMedia(route) {
  const request = route.request();
  const url = new URL(request.url());
  if (url.origin !== origin) return route.abort();
  if (!url.pathname.startsWith("/private-narration/")) return route.continue();
  if (url.pathname.endsWith("timelines.json")) return route.fulfill({ json: { version: 1, lessons } });
  const bytes = url.pathname.endsWith("cardiac-cycle-opening.mp3") ? cardiac
    : url.pathname.endsWith(radio + ".mp3") ? prompt : normal;
  const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers().range ?? "");
  const start = range ? Number(range[1]) : 0;
  const end = range?.[2] ? Math.min(Number(range[2]), bytes.length - 1) : bytes.length - 1;
  const headers = { "accept-ranges": "bytes", "cache-control": "no-store" };
  if (range) headers["content-range"] = `bytes ${start}-${end}/${bytes.length}`;
  return route.fulfill({ status: range ? 206 : 200, headers, contentType: "audio/wav", body: bytes.subarray(start, end + 1) });
}

async function check(browser, engine, width, height) {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: "reduce", serviceWorkers: "block" });
  page.setDefaultTimeout(9000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.route("**/*", syntheticMedia);
  const el = id => page.getByTestId(id);
  const click = id => el(id).click();
  const button = name => page.getByRole("button", { name, exact: true });
  const audio = el("lesson-audio");
  const title = text => el("audio-guided-step").getByRole("heading", { name: text, exact: true });
  const first = "Fire kamre, to sider", second = "Hvorfor er venstre væg tykkere?";
  const waitGap = () => page.waitForFunction(() => window.events.some(e => e.type === "pause"));
  async function start(topic, fast = false) {
    const subject = topic === radio ? "operations" : "heart";
    await page.goto(origin + (topic === ecg ? "/#/ekg/intro" : "/#/theory?subject=" + subject + "&topic=" + topic));
    if (topic === ecg) await click("ekg-open-narration");
    else await el("lesson-start-menu").waitFor();
    await audio.evaluate(a => {
      window.events = [];
      for (const type of ["pause", "play", "playing", "seeking"]) a.addEventListener(type, () => {
        window.events.push({ type, at: performance.now(), time: a.currentTime });
        if (type === "pause") {
          // Sample in the document relative to the actual pause, independent
          // of the browser runner's latency during the viewport checks.
          const events = window.events;
          setTimeout(() => {
            const step = document.querySelector('[data-testid="audio-guided-step"] [role="heading"]');
            const ecg = document.querySelector('[data-testid^="ekg-narration-cue-"]');
            events.push({ type: "held", paused: a.paused, page: step?.textContent ?? ecg?.dataset.testid });
          }, 1400);
        }
      });
    });
    if (topic === ecg) await button("Afspil med lyd").click();
    else await click("lesson-start-audio");
    await page.waitForFunction(() => window.events.some(e => e.type === "playing"));
    await click("lesson-settings-toggle");
    if (topic === cycle || topic === anatomy) await click("lesson-cc");
    if (fast) {
      await click("lesson-speed");
      await click("lesson-speed");
      assert.equal(await audio.evaluate(a => a.playbackRate), 2);
    }
    await click("lesson-settings-toggle");
    if (topic === cycle) await audio.evaluate(a => { a.currentTime = 17.8; });
  }
  async function interruptions() {
    await start(anatomy);
    await waitGap();
    await click("lesson-play-pause");
    await page.waitForTimeout(2100);
    assert.ok(await title(first).isVisible() && await audio.evaluate(a => a.paused));
    await click("lesson-settings-toggle");
    await click("lesson-cc");
    await el("timed-lesson-caption").waitFor({ state: "hidden" });
    await click("lesson-cc");
    assert.equal(await el("timed-lesson-caption").innerText(), "B");
    await click("lesson-speed");
    await click("lesson-settings-toggle");
    await click("lesson-play-pause");
    await title(second).waitFor();
    assert.ok(await audio.evaluate(a => a.playbackRate === 1.5 && !a.paused));
    const nearBoundary = async time => {
      await audio.evaluate((a, t) => { window.events = []; a.currentTime = t; }, time);
      await waitGap();
    };
    await nearBoundary(14.2);
    await button("Forrige trin").click();
    await title(first).waitFor();
    await click("guided-audio-next");
    await click("guided-audio-next");
    await title("Mellem atrium og ventrikel").waitFor();
    await button("Forrige trin").click();
    await page.waitForTimeout(2100);
    assert.ok(await title(second).isVisible() && await audio.evaluate(a => !a.paused && a.currentTime < 15));
    await nearBoundary(5.8);
    await click("lesson-seek-toggle");
    await page.getByRole("slider", { name: "Lydposition" }).fill("16");
    await title("Mellem atrium og ventrikel").waitFor();
    await page.waitForTimeout(2100);
    assert.ok(await audio.evaluate(a => !a.paused && a.currentTime > 18));
    await nearBoundary(5.8);
    await click("guided-audio-next");
    await title(second).waitFor();
    await click("lesson-play-pause");
    await page.waitForTimeout(2100);
    assert.ok(await audio.evaluate(a => a.paused && a.currentTime < 8));
    await click("lesson-play-pause");
    await nearBoundary(14.2);
    await click("lesson-settings-toggle");
    await button("Fortsæt uden lyd").click();
    await el("learning-step").waitFor();
    await page.waitForTimeout(2100);
    assert.ok(await audio.evaluate(a => a.paused));
    await click("guided-audio-next");
    await page.getByText("Trin 3/6").waitFor();
    await button("Gem emne").click();
    await button("Fjern bogmærke").waitFor();
    await page.reload();
    await page.getByText("Trin 3/6").waitFor();
    await button("Fjern bogmærke").waitFor();
    assert.equal(await audio.getAttribute("src"), null);

    await start(cycle);
    await waitGap();
    const old = await audio.elementHandle();
    await button("Tilbage til emner").click();
    await el("learning-player").waitFor({ state: "detached" });
    await page.waitForTimeout(2100);
    assert.ok(await old.evaluate(a => a.paused));
    console.log(`PASS ${engine}: pause/resume, rate, rapid back/next, scrub, silent, bookmark and step reload, exit during heart pause`);
  }
  async function question() {
    await start(radio);
    await audio.evaluate(a => { a.currentTime = 89.9; });
    await button("Stop oplæsning af spørgsmålet").waitFor();
    await button("Afspil spørgsmålet").waitFor();
    const at = await audio.evaluate(a => a.paused && a.currentTime);
    assert.ok(at > 93.6 && at < 93.85, String(at));
    await click("question-prompt-audio-control");
    await button("Stop oplæsning af spørgsmålet").click();
    await page.waitForTimeout(2100);
    assert.ok(await audio.evaluate(a => a.paused));
    await page.getByText("Emnetest · 1/4").waitFor();
    assert.ok(await el("learning-submit").isDisabled());
    console.log(`PASS ${engine}: bounded question prompt, replay, stop and manual answer gate`);
  }
  async function transition(topic, fast) {
    await start(topic, fast);
    const heart = topic === cycle;
    const previous = topic === ecg ? el("ekg-narration-cue-conduction") : title(heart ? "Et elektrisk startsignal" : first);
    const next = topic === ecg ? el("ekg-narration-cue-waves") : title(heart ? "Sinusknuden" : second);
    const boundary = heart ? 19.44 : 6.5;
    await waitGap();
    assert.ok(await previous.isVisible());
    assert.equal(await next.count(), 0);
    if (topic === anatomy) {
      assert.equal(await el("timed-lesson-caption").innerText(), "B");
      assert.ok(await el("anatomy-marker-rv").getByTestId("anatomy-spoken-marker").isVisible());
    }
    await next.waitFor();
    await page.waitForFunction(t => { const a = document.querySelector("audio"); return a && !a.paused && a.currentTime > t + .1; }, boundary);
    const events = await page.evaluate(() => window.events);
    const held = events.find(e => e.type === "held");
    assert.ok(held?.paused, JSON.stringify(events));
    assert.equal(held.page, topic === ecg ? "ekg-narration-cue-conduction" : heart ? "Et elektrisk startsignal" : first);
    const pauses = events.filter(e => e.type === "pause");
    assert.equal(pauses.length, 1, "No extra pause between phrases or illustration markers");
    const resume = events.find(e => e.type === "play" && e.at > pauses[0].at);
    const gap = resume.at - pauses[0].at;
    assert.ok(gap >= 1900 && gap <= 2350, JSON.stringify(events));
    assert.ok(Math.abs(pauses[0].time - boundary) < .1 && Math.abs(resume.time - boundary) < .08, JSON.stringify(events));
    if (topic === anatomy) assert.equal(await el("timed-lesson-caption").innerText(), "C");
    console.log(`PASS ${engine} ${width} ${topic} ${fast ? 2 : 1}x: ${Math.round(gap)} ms, resumed at ${resume.time.toFixed(3)}s`);
  }
  try {
    await page.goto(origin);
    await button("Fortsæt som gæst").click({ timeout: 30000 });
    await el("flash-home-menu").waitFor();
    await transition(anatomy, width === 320 || width === 430);
    await transition(cycle, width === 390 || width === 1280);
    await transition(ecg, width < 390);
    if (width === 390) await interruptions();
    if (width === 1280) await question();
    assert.deepEqual(errors, []);
  } catch (error) {
    console.error(engine, width, errors, await page.evaluate(() => window.events), (await page.locator("body").innerText()).slice(-450));
    throw error;
  } finally { await page.context().close(); }
}
for (const [engine, type] of Object.entries({ chromium, webkit })) {
  if (process.argv[3] && process.argv[3] !== engine) continue;
  const browser = await type.launch({ executablePath: engine === "chromium" ? process.env.CHROMIUM_EXECUTABLE_PATH : undefined });
  try {
    for (const [width, height] of [[390, 844], [320, 568], [430, 932], [1280, 800]]) {
      await check(browser, engine, width, height);
    }
  } finally { await browser.close(); }
}
