/** Optional release gate. Serve a release-enabled Expo export on loopback.
 * A local copy of the exact media avoids third-party and account traffic. */
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium, webkit } from "playwright";

const [origin, folder, engine] = process.argv.slice(2);
assert.match(origin, /^http:\/\/127\.0\.0\.1:\d+$/);
assert.ok(folder && ["chromium", "webkit"].includes(engine));
const browser = await ({ chromium, webkit })[engine].launch({ headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce", serviceWorkers: "block" });
  page.setDefaultTimeout(15000);
  const errors = [];
  let failure = "manifest";
  page.on("pageerror", error => errors.push(error.message));
  await page.route("**/*", async route => {
    const url = new URL(route.request().url());
    if (url.origin === origin) return route.continue();
    if (!/^\/releases\/[a-z0-9-]+\/(timelines\.json|(?:heart-anatomy|cardiac-cycle-opening)\.mp3)$/.test(url.pathname)) return route.abort();
    const name = url.pathname.split("/").at(-1);
    const headers = { "access-control-allow-origin": "*", "cache-control": "no-store" };
    if (name === "timelines.json") {
      if (failure === "manifest") return route.fulfill({ status: 503, headers });
      const data = JSON.parse(await readFile(join(folder, name), "utf8"));
      if (failure === "duration") data.lessons["heart-anatomy"].duration += 3;
      return route.fulfill({ json: data, headers });
    }
    const audio = await readFile(join(folder, name));
    const range = /^bytes=(\d+)-(\d*)$/.exec(route.request().headers().range ?? "");
    const start = range ? Number(range[1]) : 0;
    const end = range?.[2] ? Math.min(Number(range[2]), audio.length - 1) : audio.length - 1;
    if (range) headers["content-range"] = "bytes " + start + "-" + end + "/" + audio.length;
    return route.fulfill({ status: range ? 206 : 200, body: audio.subarray(start, end + 1),
      contentType: "audio/mpeg", headers: { ...headers, "accept-ranges": "bytes" } });
  });
  const el = id => page.getByTestId(id);
  const click = id => el(id).click();
  const audio = el("lesson-audio");
  const open = async topic => {
    await page.goto(origin + "/#/theory?subject=heart&topic=" + topic);
    await el("lesson-start-menu").waitFor();
  };
  const waitPlaying = () => page.waitForFunction(() => {
    const sound = document.querySelector('[data-testid="lesson-audio"]');
    return sound && !sound.paused && sound.currentTime > 4.1;
  });
  await page.goto(origin);
  await page.getByRole("button", { name: "Fortsæt som gæst", exact: true }).click({ timeout: 30000 });
  await el("flash-home-menu").waitFor();
  await open("heart-anatomy");
  await click("lesson-start-audio");
  await page.getByText(/Tidskoderne kunne ikke indlæses/).waitFor();
  assert.ok(await audio.evaluate(a => a.paused), "Never play unbounded question audio without the reviewed timing map");
  await el("learning-step").waitFor();
  failure = "duration";
  await click("lesson-play-pause");
  await page.getByText(/Lydfil og tidskoder passer ikke sammen/).waitFor();
  assert.ok(await audio.evaluate(a => a.paused));
  failure = "";
  await click("lesson-play-pause");
  await waitPlaying();
  await click("lesson-play-pause");
  assert.ok(await audio.evaluate(a => a.paused));
  await click("lesson-settings-toggle");
  assert.ok(await el("lesson-cc").isDisabled(), "No verbatim caption data in this release file");
  for (const rate of [1.5, 2, .5, 1]) {
    await click("lesson-speed");
    assert.equal(await audio.evaluate(a => a.playbackRate), rate);
  }
  await click("lesson-settings-toggle");
  await click("lesson-text-mode");
  await audio.evaluate(a => { a.currentTime = 18.5; });
  await el("anatomy-marker-septum").getByTestId("anatomy-spoken-marker").waitFor();
  assert.equal(await el("narration-teaching-point").count(), 3);
  await audio.evaluate(a => { a.currentTime = 12.5; });
  await el("anatomy-marker-ra").getByTestId("anatomy-spoken-marker").waitFor();
  assert.equal(await el("narration-teaching-point").count(), 1);
  await click("lesson-play-pause");
  await waitPlaying();
  await click("lesson-settings-toggle");
  await page.getByRole("button", { name: "Fortsæt uden lyd" }).click();
  await el("learning-step").waitFor();
  assert.ok(await audio.evaluate(a => a.paused));
  await click("lesson-play-pause");
  await waitPlaying();
  const old = await audio.elementHandle();
  await page.getByRole("button", { name: "Tilbage til emner", exact: true }).click();
  await el("learning-player").waitFor({ state: "detached" });
  assert.ok(await old.evaluate(a => a.paused), "Navigation must stop the previous player");
  await open("cardiac-cycle");
  await click("lesson-start-silent");
  await el("learning-step").waitFor();
  assert.equal(await audio.getAttribute("src"), null);
  await click("lesson-play-pause");
  await waitPlaying();
  await click("lesson-play-pause");
  await click("lesson-settings-toggle");
  await click("lesson-cc");
  await audio.evaluate(a => { a.currentTime = 22.8; });
  await el("timed-lesson-caption").getByText("ligger sinusknuden.").waitFor();
  for (const width of [320, 390, 430, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const box = await el("guided-audio-next").boundingBox();
    assert.ok(box && box.x >= 0 && box.x + box.width <= width + 1, "Next control at " + width);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  }
  await audio.evaluate(a => { a.currentTime = a.duration - .5; });
  await click("lesson-play-pause");
  await el("learning-submit").waitFor();
  const question = await el("learning-assessment-motion").innerText();
  await page.waitForTimeout(1000);
  assert.equal(await el("learning-assessment-motion").innerText(), question, "A question waits for the learner");
  assert.ok(await audio.evaluate(a => a.paused));
  assert.deepEqual(errors, []);
  console.log(engine, "passed release media failure/retry, pause, speed, seek, markers, points, captions, silent mode, navigation and manual question handoff.");
} finally { await browser.close(); }
