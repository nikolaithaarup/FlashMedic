import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { basename, extname, resolve } from "node:path";
import { imageLoaded, loadSubjects } from "./testTheoryLearningBrowser.mjs";

/** Use the actual installed service worker and real local illustration responses. */
export async function assertTheoryLearningOffline(browser, origin) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "allow" });
  await context.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
  const page = await context.newPage();
  const originals = (await readdir(resolve("assets/theory"))).filter(file => /\.(png|jpe?g)$/.test(file));
  const exported = await readdir(resolve("dist/assets"), { recursive: true });
  const assets = originals.map(original => {
    const extension = extname(original), name = basename(original, extension);
    const matches = exported.filter(file => basename(file).startsWith(name + ".") && extname(file) === extension);
    assert.equal(matches.length, 1, "Exactly one exported original is required: " + original);
    return "/assets/" + matches[0];
  });
  const expectedSizes = await Promise.all(originals.map(original => readFile(resolve("assets/theory", original)).then(data => data.length)));
  const worker = await readFile(resolve("dist/sw.js"), "utf8");
  for (const asset of assets) assert.ok(worker.includes(asset), "The offline manifest contains " + asset);
  const used = new Map();
  for (const subject of await loadSubjects()) for (const topic of subject.topics) for (const step of topic.steps) {
    if (step.illustration && !step.check && !used.has(step.illustration.id)) used.set(step.illustration.id, [step.illustration.id, subject.id, topic.id, step.id]);
  }
  const views = [...used.values()];
  // Keep the 769 × 82 legal extract covered alongside the original pilot images.
  for (const original of ["skin-servier", "skin-epidermis", "heart-internal", "heart-conduction", "law-source-records"])
    assert.ok(used.has(original), "Required offline illustration: " + original);
  try {
    await page.goto(origin);
    await page.getByRole("button", { name: "Fortsæt som gæst", exact: true }).click({ timeout: 30000 });
    await page.getByTestId("flash-home-menu").waitFor({ state: "visible" });
    await page.waitForFunction(() => !!navigator.serviceWorker.controller, undefined, { timeout: 30000 });
    // Let PwaManager request the real optional warm-up. A burst of manual
    // fetches can briefly fill the 80-entry runtime cache, then lose the first
    // images to eviction before the test has even switched offline.
    const missing = await page.evaluate(async urls => {
      const name = (await caches.keys()).find(key => key.startsWith("flashmedic-precache-") && !key.endsWith("-runtime"));
      if (!name) throw new Error("Missing PWA precache");
      const cache = await caches.open(name);
      const deadline = Date.now() + 120000;
      while (true) {
        const paths = new Set((await cache.keys()).map(request => new URL(request.url).pathname));
        const pending = urls.filter(url => !paths.has(url));
        if (!pending.length || Date.now() >= deadline) return pending;
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    }, assets);
    assert.deepEqual(missing, [], "The worker must finish caching every theory original before disconnecting");
    await context.setOffline(true);
    // Exercise the real offline fetch handler, including originals used only by assessments.
    const sizes = await page.evaluate(async urls => Promise.all(urls.map(async url => {
      const response = await fetch(url);
      return { status: response.status, size: (await response.arrayBuffer()).byteLength };
    })), assets);
    assert.ok(sizes.every((result, index) => result.status === 200 && result.size === expectedSizes[index]), "Every offline response must contain the complete registered local asset");
    for (const [asset, subject, topic, step] of views) {
      await page.goto(`${origin}/#/theory?subject=${subject}&topic=${topic}&step=${step}`);
      await page.getByTestId("learning-player").waitFor({ state: "visible", timeout: 30000 });
      await imageLoaded(page, asset);
      if (asset === "law-source-records") {
        await page.reload();
        await imageLoaded(page, asset);
        const art = page.getByTestId("theory-art-law-source-records").first();
        await art.scrollIntoViewIfNeeded();
        const bounds = await art.boundingBox();
        const { width, height } = page.viewportSize();
        assert.ok(bounds && bounds.x >= -1 && bounds.y >= -1 &&
          bounds.x + bounds.width <= width + 1 && bounds.y + bounds.height <= height + 1 &&
          Math.abs(bounds.height - bounds.width * 82 / 769) <= 1,
          "Offline legal extract must fit on screen at the complete source aspect ratio");
        // The persistent offline notice must not take over the lesson controls.
        await page.getByText(/^Offline ·/).waitFor({ state: "visible" });
        await page.getByTestId("learning-next").click({ timeout: 5000 });
        await page.waitForURL(url => url.hash.includes("step=law-record-sources"), { timeout: 5000 });
      }
      assert.equal(await page.getByText(/Illustrationen kunne ikke indlæses/).count(), 0);
    }
    await page.reload();
    await imageLoaded(page, views.at(-1)[0]);
    await context.setOffline(false);
    await page.goto(`${origin}/#/theory?subject=law&topic=law-records&step=law-record-purpose`);
    await imageLoaded(page, "law-source-records");
    await page.evaluate(() => window.dispatchEvent(new Event("beforeinstallprompt")));
    await page.getByText("Installér FlashMedic", { exact: true }).waitFor();
    await page.getByTestId("learning-next").click({ timeout: 5000 });
    await page.waitForURL(url => url.hash.includes("step=law-record-sources"), { timeout: 5000 });
    const dismiss = page.getByRole("button", { name: "Skjul installationsvejledning" });
    await dismiss.focus();
    await page.keyboard.press("Enter");
    await dismiss.waitFor({ state: "hidden" });
    console.log(`Theory offline: real service worker, all ${assets.length} local licensed originals, ${views.length} distinct illustration views, direct-topic navigation and offline refresh passed.`);
  } finally { await context.close(); }
}
