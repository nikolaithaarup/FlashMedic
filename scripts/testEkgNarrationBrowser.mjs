// Run on a local web export with public EKG narration configured. Intercept
// every request before navigation. The only audio is a non-verbal test fixture.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { chromium, webkit } from "playwright";
import { toneWav } from "./testNarrationMediaBrowser.mjs";

const root = resolve(process.env.EKG_DIST || "dist");
const server = createServer(async (req, res) => {
  try {
    const path = resolve(root, "." + decodeURIComponent(new URL(req.url, "http://localhost").pathname));
    if (path !== root && !path.startsWith(root + sep)) throw Error();
    const file = path === root ? resolve(root, "index.html") : path;
    res.setHeader("Content-Type", {
      ".html": "text/html", ".js": "application/javascript", ".css": "text/css",
      ".jpg": "image/jpeg", ".png": "image/png", ".ttf": "font/ttf", ".json": "application/json",
    }[extname(file)] || "application/octet-stream");
    res.end(await readFile(file));
  } catch { res.writeHead(404).end(); }
});
const media = toneWav(10);
const lessons = {
  "ekg-grundlaeggende": {
    sha256: "f".repeat(64), duration: 10,
    cues: [{ start: 4, stepId: "conduction", regions: ["sinus"] },
      { start: 5, stepId: "conduction", regions: ["contraction"] },
      { start: 6.5, stepId: "waves", regions: ["qrs"] }],
  },
  "ekg-sinus-rhythm": {
    sha256: "e".repeat(64), duration: 10,
    cues: [{ start: 4, stepId: "rate" }, { start: 6.5, stepId: "regularity" }],
  },
};
await new Promise(ok => server.listen(0, "127.0.0.1", ok));
const origin = "http://127.0.0.1:" + server.address().port;
async function run(browser, width, height) {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: "reduce",
    serviceWorkers: "block", hasTouch: width < 800 });
  const errors = [];
  let offline = false;
  page.on("pageerror", e => errors.push(e.message));
  page.setDefaultTimeout(18000);
  await page.route("**/*", route => {
    const url = new URL(route.request().url());
    if (url.origin === origin) return route.continue();
    if (offline || url.origin !== "https://flashmedic-media.pages.dev") return route.abort();
    const headers = { "access-control-allow-origin": "*", "cache-control": "no-store" };
    if (url.pathname.endsWith("/ekg-timelines.json"))
      return route.fulfill({ json: { version: 1, lessons }, headers });
    if (!Object.keys(lessons).some(id => url.pathname.endsWith("/" + id + ".mp3"))) return route.abort();
    const range = /^bytes=(\d+)-(\d*)$/.exec(route.request().headers().range || "");
    const start = range ? Number(range[1]) : 0;
    const end = range?.[2] ? Math.min(Number(range[2]), media.length - 1) : media.length - 1;
    headers["accept-ranges"] = "bytes";
    if (range) headers["content-range"] = "bytes " + start + "-" + end + "/" + media.length;
    return route.fulfill({ status: range ? 206 : 200, headers, contentType: "audio/wav", body: media.subarray(start, end + 1) });
  });
  const el = id => page.getByTestId(id);
  const audio = el("lesson-audio");
  const go = async route => {
    await page.goto(origin + "/#/ekg/" + route);
    await el("lesson-start-menu").waitFor();
    assert.equal(await el("lesson-start-menu").getByText(/kræver internet/i).count(),1);
  };
  try {
    await page.goto(origin);
    await page.getByRole("button", { name: "Fortsæt som gæst", exact: true }).click({ timeout: 30000 });
    await el("flash-home-menu").waitFor();
    for (const [route, current, next, exercise] of [
      ["intro", "conduction", "waves", "ekg-intro-screen"], ["rhythm", "rate", "regularity", "ekg-rhythm-trainer-screen"],
    ]) {
      await go(route);
      await el("lesson-start-silent").click();
      await el(exercise).waitFor();
      assert.equal(await audio.count(), 0);
      await el("ekg-open-narration").click();
      await audio.evaluate(a => {
        window.pauses = [];
        a.addEventListener("pause", () => window.pauses.push({ time: a.currentTime, at: performance.now() }));
      });
      await el("lesson-start-audio").click();
      await page.waitForFunction(() => window.pauses.length > 0);
      assert.equal(await el("ekg-narration-cue-" + current).count(), 1);
      const pause = await page.evaluate(() => window.pauses[0]);
      assert.ok(Math.abs(pause.time - 6.5) < .20, JSON.stringify(pause));
      await el("ekg-narration-cue-" + next).waitFor();
      assert.ok(await audio.evaluate((a, at) => performance.now() - at >= 1800, pause.at));
      await el("ekg-return-to-practice").click();
      await el(exercise).waitFor();
      assert.equal(await audio.count(), 0);
      if (route === "rhythm") {
        assert.equal(await el("ekg-guided-feedback").count(), 0);
        assert.equal(await el("ekg-step-action-button").isDisabled(), true);
      }
    }
    await page.goto(origin + "/#/ekg");
    await el("ekg-theory-menu").getByRole("button", { name: /Opslagsværk/ }).click();
    const filter = page.getByRole("textbox", { name: "Søg i EKG-opslagsværket" });
    await filter.fill("VF");
    await page.getByText("VF", { exact: true }).click();
    await el("ekg-reference-provisional").waitFor();
    await filter.fill("Sinusrytme");
    await page.getByText("Sinusrytme", { exact: true }).click();
    await page.getByRole("button", { name: "Åbn eksempel-EKG for Sinusrytme" }).waitFor();
    assert.equal(await el("ekg-reference-provisional").count(), 0);
    await page.goto(origin + "/#/ekg/images");
    await el("ekg-image-ungraded").waitFor();
    await page.getByText("Vælg observation", { exact: true }).first().click();
    await page.getByText("Normal frekvens", { exact: true }).click();
    for (const button of ["Bland igen", "Tilbage til EKG-træning"]) {
      let prompt = "";
      page.once("dialog", async dialog => { prompt = dialog.message(); await dialog.dismiss(); });
      await page.getByRole("button", { name: button, exact: true }).last().click();
      assert.match(prompt, /forlade øvelsen/);
      await page.getByText("Normal frekvens", { exact: true }).waitFor();
    }
    await page.getByRole("button", { name: "Sammenlign observationer", exact: true }).click();
    await page.getByText("FORSLAG TIL DRØFTELSE", { exact: true }).waitFor();
    assert.equal(await page.getByText("Korrekt observation", { exact: true }).count(), 0);
    offline = true;
    await go("intro");
    await page.getByText("Lyd er ikke tilgængelig lige nu.", { exact: true }).waitFor();
    assert.equal(await el("lesson-start-audio").isDisabled(), true);
    await el("lesson-start-silent").click();
    await el("ekg-intro-screen").waitFor();
    // Reconnect and open with normal motion. The synthetic media route
    // deliberately withholds the video to exercise the intro's fallback.
    offline = false;
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await go("rhythm");
    await el("lesson-start-audio").click();
    const splash = el("lesson-opening-splash");
    await splash.waitFor();
    assert.ok((await el("lesson-opening-video").getAttribute("src")).endsWith(
      width < height ? "/FlashMedic-Surge-9x16.mp4" : "/FlashMedic-Surge-16x9.mp4"));
    await page.waitForFunction(() => {
      const a = document.querySelector('[data-testid="lesson-audio"]');
      return a && !a.paused && a.currentTime > .2;
    });
    // Playwright does not implement tab backgrounding uniformly. Dispatch
    // browser lifecycle signals while retaining the real native media clock.
    await page.evaluate(() => window.dispatchEvent(new Event("pagehide")));
    await splash.waitFor({ state: "detached", timeout: 2500 });
    await page.evaluate(() => window.dispatchEvent(new Event("pageshow")));
    await page.getByRole("button", { name: "Afspil lyd", exact: true }).waitFor();
    assert.ok(await audio.evaluate(a => a.paused));
    await el("lesson-seek-toggle").click();
    await el("lesson-seek-panel").getByRole("slider").fill("5.1");
    await el("ekg-narration-cue-rate").waitFor();
    assert.ok(await audio.evaluate(a => a.paused && Math.abs(a.currentTime - 5.1) < .1));
    await el("lesson-seek-toggle").click();
    await el("lesson-play-pause").press("Enter");
    await page.waitForFunction(() => {
      const a = document.querySelector('[data-testid="lesson-audio"]');
      return a?.paused && a.currentTime > 6.3;
    });
    // This interruption arrives while the audio element is *already*
    // paused. Hiding must freeze the two-second page transition as well.
    await page.evaluate(() => {
      Object.defineProperty(document, "hidden", { configurable: true, value: true });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await page.waitForTimeout(2200);
    await page.evaluate(() => {
      delete document.hidden;
      document.dispatchEvent(new Event("visibilitychange"));
    });
    assert.equal(await el("ekg-narration-cue-regularity").count(), 0);
    assert.ok(await audio.evaluate(a => a.paused && a.currentTime < 6.75));
    await page.getByRole("button", { name: "Afspil lyd", exact: true }).click();
    await el("ekg-narration-cue-regularity").waitFor();
    await page.waitForFunction(() => {
      const a = document.querySelector('[data-testid="lesson-audio"]');
      return a && !a.paused && a.currentTime > 6.6;
    });
    assert.deepEqual(errors, []);
    console.log("ECG starts, manual questions, missing media, reconnect, opening, seek and interrupted page delay passed", browser.browserType().name(), width);
  } catch (error) {
    console.error(errors, await page.locator("body").innerText().catch(() => ""));
    throw error;
  } finally { await page.context().close(); }
}
try {
  const browser = process.env.WEBKIT ? await webkit.launch() : await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH });
  try { await run(browser, 320, 568); await run(browser, 1280, 800); }
  finally { await browser.close(); }
} finally { server.close(); }
