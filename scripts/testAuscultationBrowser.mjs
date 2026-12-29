// Run against a local web export, using the same isolated Playwright setup as
// testBrowserAudit. Reject every non-loopback request, including Firebase.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdir, readFile, readdir } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
import { createHash } from "node:crypto";
import { chromium, webkit } from "playwright";
import { require as tsRequire } from "tsx/cjs/api";

const root = resolve(process.env.AUSCULTATION_BUILD || "dist");
const { auscultationLessons: lessons } = tsRequire(resolve("src/features/auscultation/lessons.ts"), import.meta.url);
const { findings } = tsRequire(resolve("src/features/auscultation/findings.ts"), import.meta.url);
const { listenSeconds } = tsRequire(resolve("src/features/auscultation/listenThresholds.ts"), import.meta.url);
const inventory = JSON.parse(await readFile("src/features/auscultation/manifest.json", "utf8"));
const licenses = new Map([
  ["CC BY 4.0", "https://creativecommons.org/licenses/by/4.0/"],
  ["CC BY-SA 3.0", "https://creativecommons.org/licenses/by-sa/3.0/"],
]);
const byId = new Map(inventory.map(clip => [clip.id, clip]));
const groupFor = finding => inventory.filter(clip => clip.finding === finding);
// Independent expectation from the release inventory, without importing the deck builder.
const poolFor = (organ, advanced) => inventory.filter(clip => clip.quiz &&
  (advanced || (!clip.advancedOnly && clip.finding !== "mixed")) &&
  (organ === "mixed" || findings[clip.finding].organ === organ));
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
  const audible = async () => {
    await page.waitForFunction(() => {
      const current = window.testMedia.at(-1);
      return current && !current.paused && current.currentTime >= .5 &&
        window.testMedia.every(m => m === current || (m.paused && !m.getAttribute("src")));
    });
    const id = await page.evaluate(() => window.testMedia.at(-1).src.split("/").pop().replace(/\.mp3$/, ""));
    assert.ok(byId.has(id), "unexpected media source " + id);
    return byId.get(id);
  };
  const selectPoint = async point => {
    const marker = el("point-" + point);
    if (width < 600) await marker.tap();
    else await marker.press("Enter");
    const clip = await audible();
    const label = (await marker.getAttribute("aria-label")).replace(" · aflyttet", "");
    await page.getByText(label, { exact: true }).waitFor();
    // Check the visible gold marker, including when keyboard focus adds a white outline.
    const active = await page.locator('[data-testid^="point-"]').evaluateAll(nodes =>
      nodes.filter(node => [...node.querySelectorAll("*")].some(child =>
        getComputedStyle(child).backgroundColor === "rgb(255, 218, 121)")).map(node => node.dataset.testid));
    assert.deepEqual(active, ["point-" + point]);
    return clip;
  };
  // Safari and Chromium dispatch timeupdate at different intervals. Wait for
  // both the real media clock and the app's acknowledgement of this site.
  const listen = async point => {
    const clip = await selectPoint(point);
    await page.waitForFunction(id => document.querySelector('[data-testid="point-' + id + '"]')
      ?.getAttribute("aria-label")?.includes("aflyttet"), point);
    await checkListen(clip);
    return clip;
  };
  const checkListen = async clip => {
    const elapsed = await page.evaluate(() => {
      const media = window.testMedia.at(-1);
      return Math.max(media.lastPlayed, media.currentTime);
    });
    assert.ok(elapsed + .05 >= listenSeconds(clip), clip.id + " unlocked at " + elapsed);
  };
  // Observe real elements. No stub clocks, decoded media or play promises.
  await page.addInitScript(() => {
    window.testMedia = [];
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function() {
      if (this.src.includes("/auscultation/") && !window.testMedia.includes(this)) {
        window.testMedia.push(this);
        // The player releases src on ended. Retain the last real clock sample
        // for clips whose listening requirement falls close to the end.
        this.lastPlayed = 0;
        this.addEventListener("timeupdate", () => {
          this.lastPlayed = Math.max(this.currentTime, this.lastPlayed);
        }, true);
        this.addEventListener("ended", () => {
          this.finishedPlayback = true;
          this.lastPlayed = Math.max(this.currentTime, this.lastPlayed);
        }, true);
      }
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
    const credits = await el("sound-sources").innerText();
    for (const license of licenses.keys()) {
      const links = el("sound-sources").getByRole("link").filter({ hasText: license });
      assert.ok(await links.count() > 0, "missing " + license + " link");
    }
    assert.match(credits, /Michigan/);
    assert.doesNotMatch(credits, /HLS-CMDS|8972jxbpmp|træningsdukke/i);
    await shot("credits");
    await button("Tilbage").click();
    await el("open-lessons").click();
    await el("sound-lessons").waitFor();
    await shot("lessons");
    await el("open-scope").click();
    for (let n = 0; n < 6; n++) {
      const clip = await selectPoint("front" + n);
      assert.equal(findings[clip.finding].organ, "lung");
      if (n === 1) assert.doesNotMatch(await el("point-front0").getAttribute("aria-label"), /aflyttet/);
    }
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
    const posterior = [];
    for (let n = 0; n < 6; n++) {
      const clip = await selectPoint("back" + n);
      assert.equal(findings[clip.finding].organ, "lung");
      if (n < 4) {
        assert.match(clip.site, n % 2 ? /^Venstre/ : /^Højre/);
        if (n % 2) assert.equal(clip.series, posterior[n - 1].series, "unpaired posterior sites");
      }
      posterior.push(clip);
    }
    assert.deepEqual(posterior.slice(0, 4).map(clip => clip.id).sort(), ["p06", "p07", "p08", "p09"]);
    await checkPlate("back");
    await el("aspect-heart").click();
    await stopped();
    for (const [point, expected] of [["aortic", "h04"], ["pulmonary", "h05"], ["tricuspid", "h06"], ["mitral", "h07"]]) {
      assert.equal((await selectPoint(point)).id, expected, point);
    }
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
    await page.getByText(lessons.length + " af " + lessons.length + " gennemført", { exact: true }).waitFor({ timeout: 30000 });
    await button("Tilbage").click();
    await el("sound-home").waitFor();
    const startRound = async (organ, length, advanced) => {
      await el("sound-practice").click();
      await el("mode-" + organ).click();
      if (advanced) await el("sound-advanced").click();
      const pool = poolFor(organ, advanced);
      const total = length === "all" ? pool.length : length;
      assert.ok(pool.length >= total);
      assert.ok((await el("round-all").innerText()).includes("Alle (" + pool.length + ")"));
      await el("round-" + length).click();
      assert.match(await el("round-" + length).getAttribute("aria-label"), /Valgt$/);
      if (organ === "mixed" && length === 6) await shot("setup");
      await el("sound-start").click();
      await page.getByText("Lyd 1 af " + total, { exact: true }).waitFor();
      assert.equal(await el("sound-feedback").count(), 0);
      assert.ok(await el("sound-confirm").isDisabled());
      return { pool, total, organ, advanced };
    };
    const first = await startRound("mixed", 6, true);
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
    assert.ok(await el("sound-option-0").isDisabled());

    // Score from the manifest and visible answer labels. Never inspect app state.
    const quizKey = clip => ["fine", "coarse"].includes(clip.finding) ? "crackles" : clip.finding;
    const completeRound = async ({ pool, total, organ, advanced }, screenshots = false) => {
      const ids = new Set();
      let hearts = 0;
      for (let i = 0; i < total; i++) {
        await page.getByText("Lyd " + (i + 1) + " af " + total, { exact: true }).waitFor();
        assert.ok(await el("sound-option-0").isDisabled());
        if (!advanced && !i) await button("Få et lyttetip").click();
        await el("sound-toggle").click();
        const source = await audible();
        assert.ok(pool.includes(source), "ineligible " + source.id + " in " + organ);
        assert.ok(!ids.has(source.id), "repeated " + source.id);
        if (total === pool.length && source.series) {
          const previous = byId.get([...ids].at(-1));
          assert.notEqual(source.series, previous?.series, "adjacent patient series " + source.series);
        }
        ids.add(source.id);
        if (findings[source.finding].organ === "heart") {
          hearts++;
          const control = await el("sound-toggle").innerText();
          assert.match(control, /Hjertelyd/);
          assert.doesNotMatch(control, /Michigan|Patientoptagelse/);
        }
        assert.ok(await el("sound-option-0").isDisabled(), source.id + " unlocked after 0.5 seconds");
        if (screenshots && !i) await shot("quiz");
        await page.getByText("Vælg dit svar.", { exact: true }).waitFor();
        await checkListen(source);
        const labels = await page.locator('[data-testid^="sound-option-"]').evaluateAll(
          nodes => nodes.map(n => n.getAttribute("aria-label")));
        const field = advanced && i % 2 === 0 ? "pattern" : "title";
        const expected = findings[quizKey(source)][field];
        assert.equal(new Set(labels).size, labels.length);
        const index = labels.indexOf(expected);
        assert.ok(index >= 0, JSON.stringify({ clip: source.id, expected, labels }));
        const correct = i % 2 === 1;
        const chosen = correct ? index : (index + 1) % labels.length;
        await el("sound-option-" + chosen).click();
        await el("sound-confirm").click();
        await el("sound-feedback").getByText(correct ? "Korrekt" : "Ikke helt · Hør forskellen", {exact:true}).waitFor();
        await stopped();
        if (!i) {
          await el("compare-a").click();
          assert.equal((await audible()).id, source.id);
          if (width < 600) await el("compare-b").tap();
          else await el("compare-b").press("Enter");
          const other = await audible();
          assert.notEqual(other.id, source.id);
          assert.equal(findings[quizKey(other)][field], labels[chosen], "B must match the selected answer");
          if (screenshots) await shot("answer");
        }
        await el("sound-confirm").click();
        await stopped();
      }
      if (organ === "mixed" && total < pool.length) assert.equal(hearts, total / 2);
      if (total === pool.length) assert.deepEqual(ids, new Set(pool.map(clip => clip.id)));
      await el("sound-result").waitFor();
      const score = Math.floor(total / 2);
      await page.getByText(score + " af " + total + " rigtige", {exact:true}).waitFor();
      assert.equal(await el("sound-result").getByText("Rigtigt", { exact: true }).count(), score);
      assert.equal(await el("sound-result").getByText("Øv igen", { exact: true }).count(), total - score);
      if (screenshots) await shot("result");
      console.log("PASS", name, organ, advanced ? "advanced" : "intro", total, "unique clips and score");
      return ids;
    };
    const firstIds = await completeRound(first, true);
    await el("sound-new").click();
    await el("sound-task").waitFor();
    await el("sound-toggle").click();
    assert.ok(!firstIds.has((await audible()).id), "new round repeated a recent clip");
    await button("Afslut lydtræning").click();
    await stopped();
    await el("sound-accuracy").filter({hasText:/3 af 6 rigtige/}).waitFor();
    await page.reload();
    await el("sound-accuracy").filter({hasText:/3 af 6 rigtige/}).waitFor({ timeout: 30000 });

    // Share longer rounds across the three viewports so every scored sound
    // gets a real listen, without shortening the learner's listening window.
    const rounds = width >= 1100 ? [["mixed", "all", true]]
      : width === 390 ? [["mixed", 12, true]] : [["heart", 6, false], ["lung", 6, false]];
    for (const [organ, length, advanced] of rounds) {
      await completeRound(await startRound(organ, length, advanced));
      await el("sound-done").click();
      await el("sound-home").waitFor();
    }
    await el("sound-practice").click();
    await el("practice-scope").click();
    for (const [index, points, answer, expected] of [
      [0, ["front0", "front1"], /Pibelyde på begge sider/, ["wheeze", "wheeze"]],
      [1, ["front0", "front1", "front4", "front5"], /Krepitationer basalt på begge sider/,
        ["normal", "normal", "crackles", "crackles"]],
      [2, ["aortic", "pulmonary", "tricuspid", "mitral"], /I systolen ved apex/,
        ["s1s2", "s1s2", "s1s2", "systolic"]],
    ]) {
      await el("scenario-" + index).click();
      await el("sound-case").waitFor();
      if (index === 2) await shot("case");
      for (const [n, point] of points.entries()) {
        assert.equal(await button("Gå til vurdering").count(), 0, "scenario unlocked before " + point);
        const clip = await listen(point);
        assert.equal(quizKey(clip), expected[n], "scenario " + index + " " + point);
      }
      await button("Gå til vurdering").click();
      await stopped();
      await page.getByText("UNDERVISNINGSSIMULATION", { exact: true }).waitFor();
      assert.ok(await button("Tjek svar").isDisabled());
      await page.getByRole("button", {name:answer}).click();
      await button("Tjek svar").click();
      await page.getByText("Korrekt", {exact:true}).waitFor();
      await button("Tilbage til øvelser").last().click();
    }
    await page.goBack();
    await page.getByText("Øvelser · 3 af 3 rigtige", { exact: true }).waitFor();
    await el("open-reference").click();
    const played = new Set();
    let finished = 0;
    for (const organ of ["lung", "heart"]) {
      await el("reference-" + organ).click();
      await stopped();
      for (const [key, finding] of Object.entries(findings)) {
        if (finding.organ !== organ) continue;
        await button(finding.title + ". Vis").click();
        await el("sound-details").waitFor();
        const examples = groupFor(key);
        if (!examples.length) assert.equal(await el("compare-a").count(), 0, "theory only " + key);
        for (const [i, clip] of examples.entries()) {
          if (i) {
            await el("example-next").click();
            await stopped();
          }
          if (width < 600) await el("compare-a").tap();
          else await el("compare-a").press("Enter");
          assert.equal((await audible()).id, clip.id, "reference " + key);
          played.add(clip.id);
          // Each viewport exercises every control. Share natural end-to-end
          // playback across runs, weighted toward the shorter mobile rounds.
          const completeHere = [390, 320, 390, 320, 1280][inventory.indexOf(clip) % 5] === width;
          if (completeHere) {
            await page.waitForFunction(() => window.testMedia.at(-1).finishedPlayback, null,
              { timeout: (clip.end - clip.start) * 1000 + 5000 });
            await stopped();
            await checkListen(clip);
            finished++;
          }
          if (!i || clip.simultaneous) {
            await el("compare-b").click();
            const other = await audible();
            assert.notEqual(other.id, clip.id);
            if (clip.simultaneous) assert.equal(other.simultaneous, clip.simultaneous);
            if (key === "normal" && !i) await shot("compare");
            if (key === "s3") {
              assert.equal(other.finding, "s4");
              await shot("heart-library");
            }
          }
        }
        await button(finding.title + ". Skjul").click();
        await stopped();
      }
    }
    assert.deepEqual(played, new Set(byId.keys()));
    console.log("PASS", name, played.size, "reference clips started,", finished, "played to natural end");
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
          if (!res.ok) throw new Error(name + " status " + res.status);
          const buffer = await audio.decodeAudioData(await res.arrayBuffer());
          if (buffer.numberOfChannels !== 1 || !buffer.getChannelData(0).some(sample => Math.abs(sample) > .001)) {
            throw new Error(name + " must decode to audible mono");
          }
          durations.push(buffer.duration);
        }
      } finally { await audio.close(); }
      return durations;
    }, inventory.map(c => c.id));
    decoded.forEach((value,i) => assert.ok(Math.abs(value - inventory[i].end + inventory[i].start) < .17, inventory[i].id));
    assert.deepEqual(errors, []);
    console.log("PASS", name, "navigation, all markers and lessons, interruption, recovery, reload, scenarios and all MP3 decodes");
  } catch (error) {
    await shot("failure").catch(() => {});
    console.error(name, page.url(), errors, (await page.locator("body").innerText().catch(() => "unavailable")).slice(-800));
    throw error;
  } finally { await browser.close(); }
}

assert.equal(byId.size, inventory.length);
assert.deepEqual(new Set(inventory.map(c => c.license)), new Set(licenses.keys()));
const mediaFiles = await readdir(resolve(root, "auscultation/v1"));
assert.deepEqual(mediaFiles.filter(path => path.endsWith(".mp3")).sort(), inventory.map(c => c.id + ".mp3").sort());
const files = await Promise.all(inventory.map(async item => {
  const data = await readFile(resolve(root,"auscultation/v1", item.id + ".mp3"));
  assert.equal(createHash("sha256").update(data).digest("hex"), item.sha256);
  assert.ok(item.original && item.annotation && item.author && item.source && item.processing, item.id);
  assert.match(item.originalSha256, /^[0-9a-f]{64}$/);
  assert.ok(["patient", "paediatric", "teaching"].includes(item.kind));
  assert.doesNotMatch(item.source, /8972jxbpmp|HLS-CMDS/i);
  assert.equal(item.licenseUrl, licenses.get(item.license));
  assert.ok(item.listenSeconds > .5 && item.listenSeconds <= item.end - item.start, item.id);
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
