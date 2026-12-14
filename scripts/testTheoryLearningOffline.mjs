import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";

/** Use the actual installed service worker and real local illustration responses. */
export async function assertTheoryLearningOffline(browser, origin) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "allow" });
  await context.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
  const page = await context.newPage();
  const assets = (await readdir(resolve("dist/assets"), { recursive: true })).filter(file => /(?:skin-servier|skin-epidermis|heart-internal|heart-conduction)\.[^/]+\.png$/.test(file)).map(file => "/assets/" + file);
  assert.equal(assets.length, 4, "Each licensed original must be part of the static export");
  const worker = await readFile(resolve("dist/sw.js"), "utf8");
  for (const asset of assets) assert.ok(worker.includes(asset), "The offline manifest contains " + asset);
  const views = [
    ["skin-servier", "skin", "skin-layers", "skin-layers-dermis"],
    ["skin-epidermis", "skin", "skin-layers", "skin-layers-epidermis"],
    ["heart-internal", "heart", "heart-anatomy", "heart-anatomy-chambers"],
    ["heart-conduction", "heart", "cardiac-cycle", "cardiac-cycle-sinus"],
  ];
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
    // Load through the real fetch handler; every response must be a non-empty PNG.
    const sizes = await page.evaluate(async urls => Promise.all(urls.map(async url => {
      const response = await fetch(url);
      return { status: response.status, size: (await response.arrayBuffer()).byteLength };
    })), assets);
    assert.ok(sizes.every(result => result.status === 200 && result.size > 10000));
    await page.waitForFunction(async urls => (await Promise.all(urls.map(url => caches.match(url)))).every(Boolean), assets);
    await context.setOffline(true);
    for (const [asset, subject, topic, step] of views) {
      await page.goto(`${origin}/#/theory?subject=${subject}&topic=${topic}&step=${step}`);
      await page.getByTestId("learning-player").waitFor({ state: "visible", timeout: 30000 });
      await waitForIllustration(asset);
      assert.equal(await page.getByText(/Illustrationen kunne ikke indlæses/).count(), 0);
    }
    await page.reload();
    await waitForIllustration("heart-conduction");
    await context.setOffline(false);
    console.log("Theory offline: real service worker, all four local licensed illustrations, direct-topic navigation and offline refresh passed.");
  } finally { await context.close(); }
}
