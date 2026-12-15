import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { loadSubjects } from "./testTheoryLearningBrowser.mjs";

const previous = new Set(["foundations", "skin", "heart", "musculoskeletal", "respiration", "neuro", "endocrine", "renal", "digestion", "assessment", "cardiology", "respiratory-emergencies", "resuscitation", "infection"]);
const sizes = [
  { width: 320, height: 568 }, { width: 375, height: 667 }, { width: 375, height: 812 }, { width: 430, height: 932 },
  { width: 768, height: 1024 }, { width: 1440, height: 900 }, { width: 1280, height: 540 },
];

async function safeLayout(page, label) {
  // Wait for React Native's resize and image layout effects to settle.
  await page.evaluate(async () => { await document.fonts.ready; for (let i = 0; i < 4; i++) await new Promise(resolve => requestAnimationFrame(resolve)); });
  const m = await page.evaluate(() => {
    const root = document.querySelector('[data-testid="learning-step"]');
    let scroll = root?.parentElement;
    while (scroll && !["auto", "scroll"].includes(getComputedStyle(scroll).overflowY)) scroll = scroll.parentElement;
    const button = document.querySelector('[data-testid="learning-next"]') ?? document.querySelector('[data-testid="learning-submit"]');
    const action = button?.getBoundingClientRect();
    const horizontal = Math.max(document.documentElement.scrollWidth - innerWidth, root ? root.scrollWidth - root.clientWidth : 0);
    const overflow = scroll ? scroll.scrollHeight - scroll.clientHeight : null;
    if (scroll) scroll.scrollTop = scroll.scrollHeight;
    return { horizontal, overflow, actionTop: action?.top, actionBottom: action?.bottom, height: innerHeight,
      bottomReachable: !!scroll && root.getBoundingClientRect().bottom <= scroll.getBoundingClientRect().bottom + 2 };
  });
  assert.ok(m.horizontal <= 1, label + ": horizontal overflow " + JSON.stringify(m));
  assert.ok(m.actionTop >= 0 && m.actionBottom <= m.height + 1, label + ": main action clipped " + JSON.stringify(m));
  assert.ok(m.overflow !== null && m.bottomReachable, label + ": long/zoomed content must remain scrollable " + JSON.stringify(m));
  return m;
}

/** Additional widths/heights and browser engines, beyond the exhaustive 390/1280 audit. */
export async function assertTheoryExpansionBrowser(browser, origin, engine = "chromium") {
  const allSubjects = await loadSubjects();
  const subjects = allSubjects.filter(subject => !previous.has(subject.id));
  assert.ok(subjects.length, "Expansion browser check needs the new guided courses");
  const steps = subjects.flatMap(subject => subject.topics.flatMap(topic => topic.steps.map(step => ({ subject, topic, step }))));
  const allSteps = allSubjects.flatMap(subject => subject.topics.flatMap(topic => topic.steps.map(step => ({ subject, topic, step }))));
  const sampleMap = new Map();
  for (const subject of subjects) {
    const candidates = steps.filter(entry => entry.subject.id === subject.id);
    for (const selected of [candidates[0], candidates.find(entry => entry.step.diagram), candidates.find(entry => entry.step.illustration), candidates.find(entry => entry.step.check)]) {
      if (selected) sampleMap.set(selected.step.id, selected);
    }
  }
  for (const kind of ["halfLife", "absoluteRisk", "diagnosticTest", "pressureFlow"]) {
    const entry = allSteps.find(item => item.step.model?.kind === kind);
    assert.ok(entry, "Missing interactive model " + kind);
    sampleMap.set(entry.step.id, entry);
  }
  const photoSamples = [
    { id: "clinical-burn-blister", creator: "Nalimilan", license: "Public domain", ratio: 1808 / 1228 },
    { id: "clinical-leg-redness", creator: "RafaelLopez at the English-language Wikipedia", license: "CC BY-SA 3.0", ratio: 1632 / 1224 },
  ];
  for (const photo of photoSamples) {
    const entry = allSteps.find(item => item.step.illustration?.id === photo.id);
    assert.ok(entry, "Missing clinical photograph " + photo.id);
    sampleMap.set(entry.step.id, entry);
  }
  const errors = [], metrics = [], standardFitFailures = [];
  let context, page;
  const openViewport = async viewport => {
    // Each viewport is a separate learner session. Rapidly navigating hundreds
    // of fragments in one document can exceed WebKit's history API quota; that
    // synthetic burst is unrelated to the layout/interaction assertions here.
    // https://github.com/WebKit/WebKit/blob/main/Source/WebCore/page/History.cpp
    if (context) await context.close();
    context = await browser.newContext({ viewport: sizes[0], serviceWorkers: "block", reducedMotion: "reduce", hasTouch: true });
    await context.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    await context.addInitScript(() => {
      window.theoryNavigationTrace = [];
      const record = (kind, detail = {}) => {
        window.theoryNavigationTrace.push({ kind, hash: location.hash, at: performance.now(), ...detail });
        if (window.theoryNavigationTrace.length > 40) window.theoryNavigationTrace.shift();
      };
      for (const kind of ["popstate", "hashchange"]) window.addEventListener(kind, () => record(kind));
      for (const method of ["pushState", "replaceState"]) {
        const original = history[method].bind(history);
        history[method] = (...args) => {
          try { const result = original(...args); record(method); return result; }
          catch (error) { record(method + "-error", { message: String(error) }); throw error; }
        };
      }
    });
    page = await context.newPage();
    page.on("pageerror", error => errors.push(error.message));
    page.setDefaultTimeout(15000);
    await page.goto(origin);
    await page.getByRole("button", { name: "Fortsæt som gæst", exact: true }).click({ timeout: 30000 });
    await page.getByTestId("flash-home-menu").waitFor({ state: "visible" });
    await page.setViewportSize(viewport);
  };
  const go = async entry => {
    try {
      await page.goto(`${origin}/#/theory?subject=${entry.subject.id}&topic=${entry.topic.id}&step=${entry.step.id}`);
      await page.getByTestId("learning-step").getByRole("heading", { name: entry.step.title, exact: true }).waitFor({ state: "visible" });
    } catch (error) {
      const state = await page.evaluate(() => ({
        hash: location.hash,
        headings: [...document.querySelectorAll('[data-testid="learning-step"] [role="heading"]')].map(element => ({
          text: element.textContent, visibility: getComputedStyle(element).visibility,
          rect: element.getBoundingClientRect().toJSON(),
        })),
        trace: window.theoryNavigationTrace,
      })).catch(() => null);
      console.error("Theory expansion navigation failure", JSON.stringify({ engine, viewport: page.viewportSize(), expected: entry.step.id, completed: metrics.length, errors, state }));
      throw error;
    }
  };
  try {
    await mkdir("artifacts", { recursive: true });
    for (const viewport of sizes) {
      await openViewport(viewport);
      for (const entry of sampleMap.values()) {
        await go(entry);
        const layout = await safeLayout(page, entry.step.id);
        if (viewport.width === 375 && viewport.height === 812 && layout.overflow > 2) standardFitFailures.push({ step: entry.step.id, ...layout });
        metrics.push({ engine, viewport, step: entry.step.id, ...layout });
        const photo = photoSamples.find(item => item.id === entry.step.illustration?.id);
        if (photo) {
          assert.equal(await page.locator('[data-testid^="anatomy-marker-"]').count(), 0, "Observation photographs have no diagnostic targets");
          await page.getByRole("button", { name: "Forstør illustration", exact: true }).press("Enter");
          const dialog = page.getByTestId("theory-art-dialog");
          await dialog.waitFor({ state: "visible" });
          await page.waitForFunction(({ id, ratio }) => {
            const frame = document.querySelector('[data-testid="theory-art-frame-enlarged"]');
            const image = frame?.querySelector(`[data-testid="theory-art-${id}"] img`);
            const box = frame?.getBoundingClientRect();
            return image?.complete && image.naturalWidth > 100 && box && Math.abs(box.width / box.height - ratio) < .01;
          }, { id: photo.id, ratio: photo.ratio });
          const close = dialog.getByRole("button", { name: "Luk", exact: true });
          const box = await close.boundingBox();
          assert.ok(box && box.y >= 0 && box.y + box.height <= viewport.height + 1, "Photo close action remains visible");
          await close.click();
          await dialog.waitFor({ state: "hidden" });
          await page.getByRole("button", { name: "Illustrationens kilde og licens", exact: true }).click();
          await dialog.waitFor({ state: "visible" });
          const text = await dialog.innerText();
          assert.ok(text.includes(photo.creator) && text.includes(photo.license), "Creator and licence remain available");
          await page.keyboard.press("Escape");
          await dialog.waitFor({ state: "hidden" });
          metrics.push({ engine, viewport, step: entry.step.id, state: "photo-enlarged-and-attributed", ...await safeLayout(page, photo.id) });
          if (viewport.width === 430) await page.screenshot({ path: `artifacts/theory-${photo.id}-${engine}.png` });
        }
      }
      const cases = [
        { kind: "halfLife", label: "Tid efter udgangspunkt", initial: /25\s*%/, changed: /12,5\s*%/, key: "ArrowRight", repeats: 2 },
        { kind: "absoluteRisk", label: "Risiko uden indsats", initial: /5\s*procentpoint/, changed: /0,5\s*procentpoint/, key: "Home", repeats: 1 },
        { kind: "diagnosticTest", label: "Andel syge før testen", initial: /50\s*%/, changed: /8,3\s*%/, key: "Home", repeats: 1 },
        { kind: "pressureFlow", label: "Relativt flow", initial: /Flow 100 % · trykforskel 100 %/, changed: /Flow 25 % · trykforskel 25 %/, key: "Home", repeats: 1 },
      ];
      for (const check of cases) {
        const entry = allSteps.find(item => item.step.model?.kind === check.kind);
        await go(entry);
        const output = page.getByTestId("learning-model-output");
        assert.match(await output.innerText(), check.initial);
        const slider = page.getByRole("slider", { name: check.label, exact: true });
        await slider.focus();
        for (let n = 0; n < check.repeats; n++) await slider.press(check.key);
        await output.filter({ hasText: check.changed }).waitFor({ state: "visible" });
        await page.getByRole("button", { name: "Nulstil", exact: true }).click();
        await output.filter({ hasText: check.initial }).waitFor({ state: "visible" });
        metrics.push({ engine, viewport, step: entry.step.id, state: "adjusted-and-reset", ...await safeLayout(page, check.kind) });
        if (check.kind === "pressureFlow") {
          await page.getByRole("button", { name: "Prøv halvt flow og dobbelt modstand", exact: true }).click();
          await output.filter({ hasText: /Flow 50 % · trykforskel 100 %/ }).waitFor({ state: "visible" });
          await safeLayout(page, "pressure-flow-comparison");
          const widths = await page.evaluate(() => ["Flow", "Trykforskel"].map(label => document.querySelector(`[data-testid="perfusion-bar-${label}"]`).getBoundingClientRect().width));
          assert.ok(Math.abs(widths[1] / widths[0] - 2) < .02, "Pressure/flow bars keep a fixed scale: " + JSON.stringify(widths));
          metrics.push({ engine, viewport, step: entry.step.id, state: "compensated-comparison", ...await safeLayout(page, check.kind) });
        }
        if (viewport.width === 430 || viewport.width === 1440) await page.screenshot({ path: `artifacts/theory-${check.kind}-${engine}-${viewport.width}.png` });
      }
    }
    // Text zoom deliberately overflows the short viewport; content must scroll,
    // never be hidden or reduced to fit. This is separate from normal-size fit.
    await page.setViewportSize({ width: 375, height: 667 });
    const diagram = steps.find(entry => entry.step.diagram);
    await go(diagram);
    await page.evaluate(() => {
      const root = document.querySelector('[data-testid="learning-step"]');
      for (const element of root.querySelectorAll("div")) {
        if (!element.textContent?.trim() || element.children.length) continue;
        const style = getComputedStyle(element);
        element.style.fontSize = parseFloat(style.fontSize) * 2 + "px";
        if (style.lineHeight !== "normal") element.style.lineHeight = parseFloat(style.lineHeight) * 2 + "px";
      }
    });
    const zoom = await safeLayout(page, "200% teaching text");
    assert.ok(zoom.overflow > 0, "Text enlargement must exercise actual scrolling");
    metrics.push({ engine, state: "200-percent-text", ...zoom });
    assert.deepEqual(errors, [], "No new-course runtime errors in " + engine);
    assert.deepEqual(standardFitFailures, [], "Standard 375px phone lessons must fit: " + JSON.stringify(standardFitFailures));
    console.log(`Theory expansion ${engine}: ${metrics.length} responsive/model states; 320/375/430/tablet/large/short screens, keyboard controls and 200% teaching text passed.`);
  } finally {
    await writeFile(`artifacts/theory-expansion-${engine}.json`, JSON.stringify(metrics, null, 2));
    await context?.close();
  }
}
