import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium, webkit } from "playwright";

const stages = ["overview", "sinus", "atria", "av", "his", "branches", "purkinje", "contraction"];
const sizes = [
  { width: 320, height: 568 }, { width: 375, height: 667 }, { width: 390, height: 844 },
  { width: 430, height: 932 }, { width: 768, height: 1024 }, { width: 1280, height: 800 },
  { width: 1440, height: 900 }, { width: 1280, height: 540 },
];

async function progressSnapshot(page) {
  return page.evaluate(() => new Promise((ok, reject) => {
    const request = indexedDB.open("flashmedic", 1);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction("key-value", "readonly");
      const store = tx.objectStore("key-value");
      const rows = [];
      const cursor = store.openCursor();
      cursor.onerror = () => reject(cursor.error);
      cursor.onsuccess = () => {
        const row = cursor.result;
        if (!row) return;
        if (/theory|question-bank/.test(String(row.key))) rows.push([row.key, row.value]);
        row.continue();
      };
      tx.oncomplete = () => { db.close(); ok(rows); };
    };
  }));
}

async function measure(page, viewport, label, enlarged = false) {
  await page.evaluate(async () => { await document.fonts.ready; for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame); });
  const m = await page.getByTestId("narration-scroll").evaluate(scroll => {
    const controls = document.querySelector('[data-testid="narration-controls"]').getBoundingClientRect();
    const root = document.querySelector('[data-testid="narrated-heart-pilot"]');
    const content = scroll.firstElementChild;
    scroll.scrollTop = scroll.scrollHeight;
    const bottomReachable = content.getBoundingClientRect().bottom <= scroll.getBoundingClientRect().bottom + 2;
    scroll.scrollTop = 0;
    return { horizontal: Math.max(document.documentElement.scrollWidth - innerWidth, root.scrollWidth - root.clientWidth),
      overflow: scroll.scrollHeight - scroll.clientHeight, controlsTop: controls.top, controlsBottom: controls.bottom, bottomReachable };
  });
  assert.ok(m.horizontal <= 1, `${label}: horizontal overflow ${JSON.stringify(m)}`);
  assert.ok(m.controlsTop >= 0 && m.controlsBottom <= viewport.height + 1, `${label}: controls clipped ${JSON.stringify(m)}`);
  assert.ok(m.bottomReachable, `${label}: content cannot reflow/scroll ${JSON.stringify(m)}`);
  if (!enlarged && ((viewport.width >= 375 && viewport.height >= 667) || viewport.width >= 1280)) {
    assert.ok(m.overflow <= 2, `${label}: normal pilot should fit ${JSON.stringify(m)}`);
  }
  return { viewport, label, enlarged, ...m };
}

export async function assertNarrationBrowser(browser, origin, engine = "chromium") {
  const measurements = [], errors = [], mediaRequests = [];
  await mkdir("artifacts", { recursive: true });
  for (const viewport of sizes) {
    console.log(`Narration ${engine}: checking ${viewport.width}×${viewport.height}`);
    const context = await browser.newContext({ viewport, hasTouch: viewport.width < 980, serviceWorkers: "block", reducedMotion: "reduce" });
    await context.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    page.on("pageerror", error => errors.push(error.message));
    page.on("request", request => { if (request.resourceType() === "media" || /\.(?:mp3|wav|m4a|ogg)(?:\?|$)/.test(request.url())) mediaRequests.push(request.url()); });
    const activate = async locator => viewport.width < 980 ? locator.tap() : locator.press("Enter");
    try {
      await page.goto(origin);
      await page.getByRole("button", { name: "Fortsæt som gæst", exact: true }).click({ timeout: 30000 });
      await page.getByTestId("flash-home-menu").waitFor({ state: "visible" });
      await page.goto(origin + "/#/theory?subject=heart");
      await page.getByTestId("learning-open-narration").click();
      await page.getByTestId("narrated-heart-pilot").waitFor({ state: "visible" });
      assert.match(page.url(), /pilot=heart-impulse/);
      const before = await progressSnapshot(page);
      assert.equal(await page.getByTestId("narration-transcript").count(), 0, "Transcript starts collapsed");
      await page.getByTestId("narration-audio-pending").waitFor({ state: "visible" });
      for (let i = 0; i < stages.length; i++) {
        const stage = stages[i];
        await page.waitForFunction(value => document.querySelector('[data-testid="narration-conduction-diagram"]')?.getAttribute("data-stage") === value, stage);
        assert.ok((await page.getByTestId("narration-takeaway").innerText()).length > 15, "Silent stages explain themselves");
        const picture = page.getByTestId("narration-source-art");
        await picture.waitFor({state:"visible"});
        const wrapper = await page.getByTestId("narration-conduction-diagram").boundingBox();
        const raster = await picture.boundingBox();
        assert.ok(wrapper && raster && Math.abs(wrapper.width - raster.width) <= 1 && Math.abs(wrapper.height - raster.height) <= 1, "Original raster must fit its overlay coordinate system");

        measurements.push(await measure(page, viewport, stage + ":silent"));
        const slotBefore = await page.getByTestId("narration-caption-slot").boundingBox();
        await activate(page.getByTestId("narration-captions-toggle"));
        await page.getByTestId("narration-caption").waitFor({ state: "visible" });
        assert.equal(await page.getByTestId("narration-captions-toggle").getAttribute("aria-checked"), "true");
        const slotAfter = await page.getByTestId("narration-caption-slot").boundingBox();
        assert.ok(Math.abs(slotBefore.height - slotAfter.height) <= 1, "Reserved captions prevent jumping controls: " + stage);
        measurements.push(await measure(page, viewport, stage + ":captions"));
        if (stage === "av" && [390, 1280].includes(viewport.width) && viewport.height > 600) {
          await page.screenshot({ path: `artifacts/narration-av-${engine}-${viewport.width}.png` });
        }
        await activate(page.getByTestId("narration-captions-toggle"));
        if (i < stages.length - 1) await activate(page.getByTestId("narration-next"));
      }
      await activate(page.getByTestId("narration-next"));
      for (const target of ["sinus", "purkinje", "av"]) {
        const marker = page.getByTestId("narration-target-" + target);
        const bounds = await marker.boundingBox();
        assert.ok(bounds.width >= 44 && bounds.height >= 44, "Touch targets remain at least44px");
        await activate(marker);
        assert.match(await page.getByTestId("narration-feedback").innerText(), target === "av" ? /^Rigtigt\./ : /^Ikke helt\./);
        measurements.push(await measure(page, viewport, "check:" + target));
      }
      await activate(page.getByTestId("narration-retry"));
      assert.doesNotMatch(await page.getByTestId("narration-feedback").innerText(), /Rigtigt|Ikke helt/);
      await activate(page.getByTestId("narration-review-av"));
      assert.equal(await page.getByTestId("narration-takeaway").innerText(), "AV-knuden forsinker impulsen kort.");
      await activate(page.getByTestId("narration-transcript-toggle"));
      const transcript = page.getByTestId("narration-transcript");
      await transcript.waitFor({ state: "visible" });
      assert.match(await transcript.innerText(), /Læg mærke til forskellen\. Først aktiveres muskelcellerne elektrisk\./);
      await page.keyboard.press("Escape");
      await transcript.waitFor({ state: "hidden" });
      await activate(page.getByTestId("narration-step-menu"));
      await page.getByTestId("narration-steps").getByRole("button", { name: /Ud i muskelcellerne/ }).click();
      assert.match(await page.getByTestId("narration-takeaway").innerText(), /^Purkinjefibrene/);
      await activate(page.getByTestId("narration-replay"));
      assert.match(await page.getByTestId("narration-takeaway").innerText(), /^Elektrisk aktivitet starter/);
      assert.deepEqual(await progressSnapshot(page), before, "Pilot must not alter any course or QBank evidence");
      // Complete the reload journey before exercising app-owned Back history.
      await page.reload();
      await page.getByTestId("narrated-heart-pilot").waitFor({ state: "visible" });
      await page.getByRole("button", { name: "Til hjertets emner", exact: true }).click();
      await page.getByTestId("learning-subject").waitFor({ state: "visible" });
      await page.goBack();
      await page.getByTestId("narrated-heart-pilot").waitFor({ state: "visible" });
      if (viewport.width === 375) {
        await activate(page.getByTestId("narration-captions-toggle"));
        await page.evaluate(() => {
          for (const element of document.querySelectorAll('[data-testid="narrated-heart-pilot"] div')) {
            if (!element.textContent?.trim() || element.children.length) continue;
            const style = getComputedStyle(element);
            element.style.fontSize = parseFloat(style.fontSize) * 2 + "px";
            if (style.lineHeight !== "normal") element.style.lineHeight = parseFloat(style.lineHeight) * 2 + "px";
          }
        });
        measurements.push(await measure(page, viewport, "200-percent-text", true));
      }
    } catch (error) {
      await page.screenshot({ path: `artifacts/narration-failure-${engine}-${viewport.width}-${viewport.height}.png`, fullPage: true }).catch(() => undefined);
      console.error("Narration UI failure", engine, viewport, error.message, (await page.locator("body").innerText().catch(() => "Page unavailable after browser failure")).slice(0, 2500));
      throw error;
    } finally { await context.close(); }
  }
  await writeFile(`artifacts/narration-layout-${engine}.json`, JSON.stringify(measurements, null, 2));
  assert.deepEqual(errors, [], "No narration runtime errors");
  assert.deepEqual(mediaRequests, [], "The unconfigured pilot must never fetch audio");
  console.log(`Narration ${engine}: ${measurements.length} rendered states, eight stages, captions, transcript, retry, keyboard/touch, history, no progress writes and no audio requests passed.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const root = resolve("dist");
  const server = createServer(async (req, res) => {
    try {
      const path = resolve(root, "." + decodeURIComponent(new URL(req.url, "http://localhost").pathname));
      if (path !== root && !path.startsWith(root + sep)) return res.writeHead(403).end();
      const file = (await stat(path).catch(() => null))?.isFile() ? path : resolve(root, "index.html");
      const mime = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".ttf": "font/ttf", ".png": "image/png", ".svg": "image/svg+xml" }[extname(file)];
      res.writeHead(200, { "Content-Type": mime ?? "application/octet-stream" }).end(await readFile(file));
    } catch { res.writeHead(500).end(); }
  });
  await new Promise(ok => server.listen(0, "127.0.0.1", ok));
  try {
    const engines = { chromium, webkit };
    const selected = process.argv[2] ? { [process.argv[2]]: engines[process.argv[2]] } : engines;
    if (Object.values(selected).some(value => !value)) throw new Error("Choose chromium or webkit");
    for (const [name, type] of Object.entries(selected)) {
      const browser = await type.launch({ headless: true });
      try { await assertNarrationBrowser(browser, `http://127.0.0.1:${server.address().port}`, name); }
      finally { await browser.close(); }
    }
  } finally { server.close(); }
}
