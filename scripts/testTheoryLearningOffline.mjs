import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { basename, extname, resolve } from "node:path";
import { loadSubjects } from "./testTheoryLearningBrowser.mjs";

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
  for (const original of ["skin-servier", "skin-epidermis", "heart-internal", "heart-conduction"]) assert.ok(used.has(original), "The original pilot image remains covered: " + original);
  const waitForIllustration = async asset => {
    await page.getByTestId("theory-art-" + asset).first().waitFor({ state: "visible" });
    await page.waitForFunction(testId => {
      const wrapper = document.querySelector(`[data-testid="${testId}"]`);
      const image = wrapper instanceof HTMLImageElement ? wrapper : wrapper?.querySelector("img");
      return image?.complete && image.naturalWidth > 100 && image.naturalHeight > 100;
    }, "theory-art-" + asset);
  };
  try {
    await page.goto(origin);
    await page.getByRole("button", { name: "Fortsæt som gæst", exact: true }).click({ timeout: 30000 });
    await page.getByTestId("flash-home-menu").waitFor({ state: "visible" });
    await page.waitForFunction(() => !!navigator.serviceWorker.controller, undefined, { timeout: 30000 });
    // Load through the real fetch handler; every response must contain the local original.
    const sizes = await page.evaluate(async urls => Promise.all(urls.map(async url => {
      const response = await fetch(url);
      return { status: response.status, size: (await response.arrayBuffer()).byteLength };
    })), assets);
    assert.ok(sizes.every((result, index) => result.status === 200 && result.size === expectedSizes[index]), "Every offline response must contain the complete registered local asset");
    await page.waitForFunction(async urls => (await Promise.all(urls.map(url => caches.match(url)))).every(Boolean), assets);
    await context.setOffline(true);
    for (const [asset, subject, topic, step] of views) {
      await page.goto(`${origin}/#/theory?subject=${subject}&topic=${topic}&step=${step}`);
      await page.getByTestId("learning-player").waitFor({ state: "visible", timeout: 30000 });
      await waitForIllustration(asset);
      assert.equal(await page.getByText(/Illustrationen kunne ikke indlæses/).count(), 0);
    }
    await page.reload();
    await waitForIllustration(views.at(-1)[0]);
    await context.setOffline(false);
    console.log(`Theory offline: real service worker, all ${assets.length} local licensed originals, ${views.length} distinct illustration views, direct-topic navigation and offline refresh passed.`);
  } finally { await context.close(); }
}
