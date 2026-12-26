// Run against a local web export, using the same isolated Playwright setup as
// testBrowserAudit. Reject every non-loopback request, including Firebase.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdir, readFile } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
import { createHash } from "node:crypto";
import { chromium, webkit } from "playwright";
import { require as tsRequire } from "tsx/cjs/api";

const root = resolve(process.env.AUSCULTATION_BUILD || "dist");
const { auscultationLessons: lessons } = tsRequire(resolve("src/features/auscultation/lessons.ts"), import.meta.url);
const { findings } = tsRequire(resolve("src/features/auscultation/findings.ts"), import.meta.url);
const { listenSeconds } = tsRequire(resolve("src/features/auscultation/listenThresholds.ts"), import.meta.url);
const inventory = JSON.parse(await readFile("src/features/auscultation/manifest.json", "utf8"));
const types = { ".mp3": "audio/mpeg", ".html":"text/html", ".js":"text/javascript", ".css":"text/css",
  ".svg":"image/svg+xml", ".webp":"image/webp", ".png":"image/png", ".ttf":"font/ttf", ".json":"application/json" };
const server = createServer(async (req, res) => {
  try {
    const path = resolve(root, "." + decodeURIComponent(new URL(req.url, "http://localhost").pathname));
    if (path !== root && !path.startsWith(root + sep)) return res.writeHead(403).end();
    const file = path === root ? resolve(root, "index.html") : path;
    const data = await readFile(file);
    const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || "");
    const start = range ? Number(range[1]) : 0;
    const end = range?.[2] ? Math.min(Number(range[2]),data.length - 1) : data.length - 1;
    if (start > end) return res.writeHead(416).end();
    res.writeHead(range ? 206 : 200, { "Content-Type": types[extname(file)] ?? "application/octet-stream",
      "Accept-Ranges": "bytes", "Content-Length": end - start + 1,
      ...(range ? {"Content-Range": "bytes " + start + "-" + end + "/" + data.length} : {}) });
    res.end(data.subarray(start, end + 1));
  } catch { res.writeHead(404).end(); }
});

async function audit(engine, width, height, origin) {
  const name = engine.name() + "-" + width;
  const browser = await engine.launch(engine === chromium ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {});
  const context = await browser.newContext({ viewport: {width, height}, isMobile: width < 600, hasTouch: width < 600, serviceWorkers: "block" });
  let mode = "normal";
  await context.route("**/*", async route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    if (url.pathname.endsWith(".mp3")) {
      if (mode === "missing") return route.fulfill({ status:404 });
      if (mode === "slow") await new Promise(resolve => setTimeout(resolve, 1100));
    }
    await route.continue().catch(() => undefined);
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.setDefaultTimeout(12000);
  const el = key => page.getByTestId(key);
  const button = name => page.getByRole("button", { name, exact:true });
  const shot = async stage => {
    const size = await page.evaluate(() => [document.documentElement.scrollWidth,innerWidth]);
    assert.ok(size[0] <= size[1]+1, stage + " overflow");
    await page.screenshot({path:"artifacts/" + name + "-sound-" + stage + ".png"});
  };
  const stopped = () => page.waitForFunction(() => window.testMedia.every(m => m.paused && !m.getAttribute("src")));
  const audible = () => page.waitForFunction(() => window.testMedia.filter(m => !m.paused && m.currentTime >= .5).length === 1);
  // Safari and Chromium dispatch timeupdate at different intervals. Wait for
  // both the real media clock and the app's acknowledgement of this site.
  const listen = async point => {
    await el("point-" + point).click();
    await audible();
    await page.waitForFunction(id => document.querySelector('[data-testid="point-' + id + '"]')
      ?.getAttribute("aria-label")?.includes("aflyttet"), point);
  };
  // Observe real elements. No stub clocks, decoded media or play promises.
  await page.addInitScript(() => {
    window.testMedia = [];
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function() {
      if (this.src.includes("/auscultation/") && !window.testMedia.includes(this)) window.testMedia.push(this);
      return play.call(this);
    };
  });
  try {
    await page.goto(origin);
    await button("Fortsæt som gæst").click({timeout:30000});
    await el("flash-home-group-specialised").getByRole("button", {name:/Auskultationstræner/}).click();
    await el("sound-home").waitFor();
    await shot("home");
    const title = await el("sound-home").getByRole("heading").first().boundingBox();
    assert.ok(title && title.height < 40, "home title should fit on one line");

    await el("point-front0").press("Enter");
    await audible();
    await el("sound-credits").click();
    await stopped();
    await el("sound-sources").getByText(/DBCLS TogoTV/).waitFor();
    await shot("credits");
    await button("Tilbage").click();
    await el("open-lessons").click();
    await el("sound-lessons").waitFor();
    await shot("lessons");
    await el("open-scope").click();
    if (width < 600) await el("point-front0").tap();
    else await el("point-front0").press("Enter");
    await audible();
    await el("point-front1").click();
    await audible();
    assert.equal(await page.evaluate(() => window.testMedia.filter(m => m.getAttribute("src")).length), 1);
    assert.doesNotMatch(await el("point-front0").getAttribute("aria-label"),/aflyttet/);
    const checkPlate = async side => {
      const loaded = await page.locator('img[src$="/anatomy/' + side + '.webp"]').evaluate(async img => {
        await img.decode();
        return [img.naturalWidth, img.naturalHeight];
      });
      assert.deepEqual(loaded, [1080,900]);
      await shot(side);
    };
    await checkPlate("front");
    await el("aspect-back").click();
    await stopped();
    await el("point-back5").click();
    await audible();
    await checkPlate("back");
    await el("aspect-heart").click();
    await el("point-mitral").click();
    await audible();
    await checkPlate("heart");
    await page.goBack();
    await el("sound-lessons").waitFor();
    await stopped();
    await el("sound-lesson-0").click();
    for (const [index, lesson] of lessons.entries()) {
      for (const { id, check } of lesson.steps) {
        const step = el("module-step-" + id);
        await step.waitFor();
        await page.waitForFunction(() => !document.querySelector("[data-slide-snapshot]"));
        const hasPoints = ["aus-front","aus-back","aus-areas"].includes(id);
        if (hasPoints) {
          const points = step.locator('[data-testid^="point-"]');
          assert.equal(await points.count(), id === "aus-areas" ? 4 : 6);
          const footer = await el("module-next").boundingBox();
          const positions = await points.evaluateAll(nodes => nodes.map(n => n.getBoundingClientRect().bottom));
          assert.ok(Math.max(...positions) <= footer.y - 6, id + " points should clear the footer " + JSON.stringify({positions, footer}));
          await shot(id);
          await points.last().press("Enter");
          await audible();
        }
        if (id === "aus-contact") await shot(id);
        if (id === "aus-wheeze") {
          await page.reload();
          await step.waitFor({ timeout: 30000 });
        }
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), id + " overflow");
        if (!hasPoints && await step.getByTestId("sound-toggle").count()) {
          await el("sound-toggle").click();
          await audible();
          if (id === "aus-normal") await shot("theory");
          if (id === "aus-extra" || id === "aus-murmur") {
            const name = id === "aus-extra" ? /^S4 ·/ : /^Diastolisk ·/;
            await step.getByRole("button", { name }).click();
            await audible();
          }
        }
        if (check) {
          if (check.kind === "classify") {
            for (const [question, answer] of Object.entries(check.correct)) {
              await el("learning-pair-row-" + question).click();
              await el("learning-pair-choice-" + answer).click();
            }
          } else {
            for (const key of [check.correct].flat()) {
              const name = check.options.find(option => option.id === key).text;
              await step.getByRole(check.kind === "multi" ? "checkbox" : "button", { name, exact: true }).click();
            }
          }
          await el("module-submit").click();
          await el("learning-feedback").getByText("Korrekt", { exact: true }).waitFor();
        }
        await el("module-next").click();
        await stopped();
      }
      await el("module-finish").waitFor();
      if (!index) {
        await shot("finish");
        await el("sound-lesson-practice").click();
        await el("sound-scope").waitFor();
        await page.goBack();
        await el("module-finish").waitFor();
      }
      if (index + 1 < lessons.length) await el("module-next-lesson").click();
    }
    await el("module-exit").click();
    await el("sound-lessons").waitFor();
    await page.reload();
    await page.getByText("6 af 6 gennemført", { exact: true }).waitFor({ timeout: 30000 });
    await button("Tilbage").click();
    await el("sound-home").waitFor();
    await el("sound-practice").click();
    await el("mode-lung").click();
    await el("mode-heart").click();
    await el("mode-mixed").click();
    await shot("setup");
    await el("sound-advanced").click();
    await el("sound-start").click();
    await el("sound-task").waitFor();
    assert.equal(await el("sound-feedback").count(), 0);
    assert.ok(await el("sound-confirm").isDisabled());
    mode = "missing";
    await el("sound-toggle").click();
    await page.getByText(/Lyden kunne ikke/).waitFor();
    await button("Spring over uden point").waitFor();
    assert.ok(await el("sound-option-0").isDisabled());
    mode = "slow";
    await el("sound-toggle").click();
    await page.getByText(/Henter lyd/).waitFor();
    await audible();
    mode = "normal";
    await page.evaluate(() => window.testMedia.at(-1).pause());
    await page.getByText(/Afspilningen blev afbrudt/).waitFor();
    await stopped();
    const urls = [];
    for (let i=0; i<6; i++) {
      await el("sound-toggle").click();
      await audible();
      urls.push(await page.evaluate(() => window.testMedia.at(-1).src));
      const source = inventory.find(clip => urls[i].endsWith("/" + clip.id + ".mp3"));
      assert.ok(source);
      if (!i) {
        assert.ok(await el("sound-option-0").isDisabled(), "0.5 seconds must not unlock an answer");
        await shot("quiz");
      }
      await page.getByText("Vælg dit svar.", { exact: true }).waitFor();
      const elapsed = await page.evaluate(() => window.testMedia.at(-1).currentTime);
      assert.ok(elapsed + .1 >= listenSeconds(source), source.id + " unlocked too early");
      // Alternate known correct and wrong choices without inspecting application state.
      const options = page.locator('[data-testid^="sound-option-"]');
      const labels = await options.allTextContents();
      const info = findings[source.finding];
      const index = labels.findIndex(text => text.includes(info.pattern) || text.includes(info.title));
      assert.ok(index >= 0, JSON.stringify(labels));
      await el("sound-option-" + (i % 2 ? index : (index + 1) % labels.length)).click();
      await el("sound-confirm").click();
      await el("sound-feedback").getByText(i % 2 ? "Korrekt" : "Ikke helt · Hør forskellen", {exact:true}).waitFor();
      await stopped();
      if (!i) {
        await el("compare-a").click();
        await audible();
        assert.equal(await page.evaluate(() => window.testMedia.at(-1).src), urls[i]);
        if (width < 600) await el("compare-b").tap();
        else await el("compare-b").press("Enter");
        await audible();
        assert.notEqual(await page.evaluate(() => window.testMedia.at(-1).src), urls[i]);
        await shot("answer");
      }
      await el("sound-confirm").click();
      await stopped();
    }
    assert.equal(new Set(urls).size,6);
    await el("sound-result").waitFor();
    await page.getByText("3 af 6 rigtige", {exact:true}).waitFor();
    await shot("result");
    await el("sound-new").click();
    await el("sound-task").waitFor();
    await el("sound-toggle").click();
    await audible();
    await button("Afslut lydtræning").click();
    await stopped();
    await el("sound-accuracy").filter({hasText:/3 af 6 rigtige/}).waitFor();
    await el("sound-practice").click();
    await el("practice-scope").click();
    for (const [index, points, answer] of [
      [0, ["front0", "front1"], /Pibelyde på begge sider/],
      [1, ["front0", "front1", "front4", "front5"], /Grove krepitationer basalt/],
    ]) {
      await el("scenario-" + index).click();
      for (const point of points) {
        await listen(point);
      }
      await button("Gå til vurdering").click();
      await stopped();
      await page.getByRole("button", {name:answer}).click();
      await button("Tjek svar").click();
      await page.getByText("Korrekt", {exact:true}).waitFor();
      await button("Tilbage til øvelser").last().click();
    }
    await el("scenario-2").click();
    await shot("case");
    for (const point of ["aortic","pulmonary","tricuspid","mitral"]) {
      await listen(point);
    }
    await button("Gå til vurdering").click();
    await stopped();
    await page.getByRole("button", {name:/I systolen øverst/}).click();
    await button("Tjek svar").click();
    await page.getByText(/Besvimelse ved anstrengelse/).waitFor();
    await button("Tilbage til øvelser").last().click();
    await page.goBack();
    await el("open-reference").click();
    await button("Normal respirationslyd. Vis").click();
    await el("compare-a").click();
    await audible();
    await el("compare-b").click();
    await audible();
    await shot("compare");
    await el("example-next").click();
    await stopped();
    await el("compare-a").click();
    await audible();
    await button("Normal respirationslyd. Skjul").click();
    await stopped();
    await el("reference-heart").click();
    await button("Tredje hjertetone (S3). Vis").click();
    await el("compare-a").press("Enter");
    await audible();
    assert.match(await el("compare-b").innerText(),/S4/);
    await shot("heart-library");
    await el("reference-lung").click();
    await stopped();
    await page.goBack();
    await el("open-lessons").click();
    await page.route("**/auscultation/anatomy/back.webp", route => route.fulfill({ status:404, body:"missing" }));
    await el("open-scope").click();
    await el("aspect-back").click();
    await page.getByText(/Figuren kunne ikke indlæses/).waitFor();
    await el("point-back0").press("Enter");
    await audible();
    await page.goBack();
    await stopped();
    if (width >= 1100) {
      await el("desktop-nav-ekg").click();
      await el("ekg-training-screen").waitFor();
      await el("desktop-nav-auscultation").click();
      await el("sound-home").waitFor();
    }
    // Validate every distributed file with the real browser codec. Decode
    // sequentially to bound memory and keep missing/slow tests isolated.
    const decoded = await page.evaluate(async list => {
      const audio = new AudioContext();
      const durations = [];
      try {
        for (const name of list) {
          const res = await fetch("/auscultation/v1/" + name + ".mp3");
          const buffer = await audio.decodeAudioData(await res.arrayBuffer());
          durations.push(buffer.duration);
        }
      } finally { await audio.close(); }
      return durations;
    }, inventory.map(c => c.id));
    decoded.forEach((value,i) => assert.ok(Math.abs(value - inventory[i].end + inventory[i].start) < .17, inventory[i].id));
    assert.deepEqual(errors, []);
    console.log("PASS", name, "navigation, all lessons, clips, interruption, recovery, reload, six answers, all scenarios and all MP3 durations");
  } catch (error) {
    await shot("failure").catch(() => {});
    console.error(name, page.url(), errors, (await page.locator("body").innerText().catch(() => "unavailable")).slice(-800));
    throw error;
  } finally { await browser.close(); }
}

const files = await Promise.all(inventory.map(async item => {
  const data = await readFile(resolve(root,"auscultation/v1", item.id + ".mp3"));
  assert.equal(createHash("sha256").update(data).digest("hex"), item.sha256);
  assert.ok(item.original && item.annotation && item.end > item.start && item.license === "CC BY 4.0");
  assert.equal(item.peaks.length,72);
  return item.sha256;
}));
assert.equal(new Set(files).size, inventory.length);
assert.ok(!(await readFile(resolve(root,"sw.js"),"utf8")).includes("/auscultation/v1/"));
console.log("PASS", files.length, "checksums, metadata and offline exclusions");
await mkdir("artifacts", { recursive: true });
await new Promise(ok => server.listen(0,"127.0.0.1",ok));
const origin = "http://127.0.0.1:" + server.address().port;
try {
  const results = await Promise.allSettled([[chromium,1280,800],[webkit,390,844],[chromium,320,640]]
    .filter(([engine, width]) => !process.argv[2] || process.argv[2] === String(width))
    .map(([engine, width, height]) => audit(engine, width, height, origin)));
  for (const result of results) if (result.status === "rejected") { console.error(result.reason); process.exitCode = 1; }
} finally { server.close(); }
