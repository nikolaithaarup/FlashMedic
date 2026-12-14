import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { loadSubjects } from "./testTheoryLearningBrowser.mjs";

const previous = new Set(["foundations", "skin", "heart", "musculoskeletal", "respiration", "neuro", "endocrine", "renal", "digestion", "assessment", "cardiology", "respiratory-emergencies", "resuscitation", "infection"]);
const sizes = [
  { width: 320, height: 568 }, { width: 375, height: 667 }, { width: 430, height: 932 },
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
  const subjects = (await loadSubjects()).filter(subject => !previous.has(subject.id));
  assert.ok(subjects.length, "Expansion browser check needs the new guided courses");
  const steps = subjects.flatMap(subject => subject.topics.flatMap(topic => topic.steps.map(step => ({ subject, topic, step }))));
  const sampleMap = new Map();
  for (const subject of subjects) {
    const candidates = steps.filter(entry => entry.subject.id === subject.id);
    for (const selected of [candidates[0], candidates.find(entry => entry.step.diagram), candidates.find(entry => entry.step.illustration), candidates.find(entry => entry.step.check)]) {
      if (selected) sampleMap.set(selected.step.id, selected);
    }
  }
  for (const kind of ["halfLife", "absoluteRisk", "diagnosticTest"]) {
    const entry = steps.find(item => item.step.model?.kind === kind);
    assert.ok(entry, "Missing interactive model " + kind);
    sampleMap.set(entry.step.id, entry);
  }
  const context = await browser.newContext({ viewport: sizes[0], serviceWorkers: "block", reducedMotion: "reduce", hasTouch: true });
  await context.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
  const page = await context.newPage();
  const errors = [], metrics = [];
  page.on("pageerror", error => errors.push(error.message));
  page.setDefaultTimeout(15000);
  const go = async entry => {
    await page.goto(`${origin}/#/theory?subject=${entry.subject.id}&topic=${entry.topic.id}&step=${entry.step.id}`);
    await page.getByTestId("learning-step").getByRole("heading", { name: entry.step.title, exact: true }).waitFor({ state: "visible" });
  };
  try {
    await mkdir("artifacts", { recursive: true });
    await page.goto(origin);
    await page.getByRole("button", { name: "Fortsæt som gæst", exact: true }).click({ timeout: 30000 });
    await page.getByTestId("flash-home-menu").waitFor({ state: "visible" });
    for (const viewport of sizes) {
      await page.setViewportSize(viewport);
      for (const entry of sampleMap.values()) {
        await go(entry);
        metrics.push({ engine, viewport, step: entry.step.id, ...await safeLayout(page, entry.step.id) });
      }
      const cases = [
        { kind: "halfLife", label: "Tid efter udgangspunkt", initial: /25\s*%/, changed: /12,5\s*%/, key: "ArrowRight", repeats: 2 },
        { kind: "absoluteRisk", label: "Risiko uden indsats", initial: /5\s*procentpoint/, changed: /0,5\s*procentpoint/, key: "Home", repeats: 1 },
        { kind: "diagnosticTest", label: "Andel syge før testen", initial: /50\s*%/, changed: /8,3\s*%/, key: "Home", repeats: 1 },
      ];
      for (const check of cases) {
        const entry = steps.find(item => item.step.model?.kind === check.kind);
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
    console.log(`Theory expansion ${engine}: ${metrics.length} responsive/model states; 320/375/430/tablet/large/short screens, keyboard controls and 200% teaching text passed.`);
  } finally {
    await writeFile(`artifacts/theory-expansion-${engine}.json`, JSON.stringify(metrics, null, 2));
    await context.close();
  }
}
