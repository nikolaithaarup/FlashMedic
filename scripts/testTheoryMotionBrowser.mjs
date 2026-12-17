import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { loadSubjects } from "./testTheoryLearningBrowser.mjs";

const libraryPanel = "learning-library-motion";
const copyPanel = "learning-copy-motion";
const viewports = [
  { width: 320, height: 568 }, { width: 390, height: 844 },
  { width: 1280, height: 800 }, { width: 1280, height: 540 },
];

// Freeze the actual Web Animations at a reproducible point. The assertions below
// inspect the rendered transforms and accessible live content, not a timer or
// a duplicate React tree. This also makes short animations testable on busy CI.
async function installProbe(context) {
  await context.addInitScript(() => {
    const original = Element.prototype.animate;
    const probe = window.__theoryMotionProbe = { hold: null, entries: [] };
    Element.prototype.animate = function (...args) {
      const animation = original.apply(this, args);
      const panel = this.closest('[data-testid="learning-library-motion"], [data-testid="learning-copy-motion"], [data-testid="learning-visual-motion"]');
      if (panel) {
        const panelId = panel.getAttribute("data-testid");
        probe.entries.push({ animation, target: this, panelId });
        if (probe.hold === panelId) {
          animation.pause();
          const duration = animation.effect?.getTiming().duration;
          if (typeof duration === "number") animation.currentTime = duration / 2;
        }
      }
      return animation;
    };
  });
}

async function arm(page, panelId) {
  await page.evaluate(id => {
    window.__theoryMotionProbe.hold = id;
    window.__theoryMotionProbe.entries = [];
  }, panelId);
}

async function settle(page, panelId) {
  await page.evaluate(() => {
    const probe = window.__theoryMotionProbe;
    probe.hold = null;
    for (const { animation } of probe.entries) {
      if (animation.playState === "paused" || animation.playState === "running") animation.finish();
    }
  });
  await page.waitForFunction(id => {
    const root = document.querySelector(`[data-testid="${id}"]`);
    const current = document.querySelector(`[data-testid="${id}-current"]`);
    if (!root || !current || root.querySelector('[data-slide-snapshot="true"]')) return false;
    const transform = getComputedStyle(current).transform;
    return transform === "none" || Math.abs(new DOMMatrix(transform).m41) < .1;
  }, panelId);
}

async function phase(page, panelId, direction) {
  await page.waitForFunction(id => window.__theoryMotionProbe.entries.some(entry =>
    entry.panelId === id && entry.animation.playState === "paused" && entry.target.isConnected), panelId);
  const measured = await page.getByTestId(panelId).evaluate(root => {
    const current = root.querySelector(`[data-testid="${root.dataset.testid}-current"]`);
    const outgoing = root.querySelector('[data-slide-snapshot="true"]');
    const translate = element => {
      if (!element) return null;
      const transform = getComputedStyle(element).transform;
      return transform === "none" ? 0 : new DOMMatrix(transform).m41;
    };
    return {
      incoming: translate(current), outgoing: translate(outgoing),
      snapshots: root.querySelectorAll('[data-slide-snapshot="true"]').length,
      hidden: outgoing?.getAttribute("aria-hidden"), inert: Boolean(outgoing?.inert),
      copiedIdentities: outgoing ? outgoing.querySelectorAll("[id], [data-testid]").length + Number(outgoing.hasAttribute("id") || outgoing.hasAttribute("data-testid")) : -1,
      pointerEvents: outgoing && getComputedStyle(outgoing).pointerEvents,
      documentOverflow: document.documentElement.scrollWidth - innerWidth,
    };
  });
  assert.ok(measured.incoming * direction > .1 && measured.outgoing * direction < -.1,
    `${panelId}: next enters from right/exits left; previous reverses it: ${JSON.stringify(measured)}`);
  assert.equal(measured.snapshots, 1, "A transition has one inert outgoing picture");
  assert.equal(measured.hidden, "true", "Outgoing content stays outside the accessibility tree");
  assert.equal(measured.inert, true, "Outgoing controls cannot receive keyboard focus");
  assert.equal(measured.pointerEvents, "none", "Outgoing controls cannot receive taps");
  assert.equal(measured.copiedIdentities, 0, "A visual snapshot must not duplicate live IDs or test IDs");
  assert.ok(measured.documentOverflow <= 1, "Motion must not cause horizontal page overflow");
  const root = page.getByTestId(panelId), current = page.getByTestId(panelId + "-current");
  for (const role of ["button", "heading", "textbox", "slider"])
    assert.equal(await root.getByRole(role).count(), await current.getByRole(role).count(), `Only current ${role} controls are exposed`);
}

async function stationary(locator, before, label) {
  const after = await locator.boundingBox();
  assert.ok(before && after && ["x", "y", "width", "height"].every(key => Math.abs(before[key] - after[key]) < 1),
    `${label} remains stationary during motion: ${JSON.stringify({ before, after })}`);
}

async function reachable(page) {
  const measured = await page.getByTestId("learning-step").evaluate(step => {
    let scroll = step.parentElement;
    while (scroll && !["auto", "scroll"].includes(getComputedStyle(scroll).overflowY)) scroll = scroll.parentElement;
    if (scroll) scroll.scrollTop = scroll.scrollHeight;
    const action = document.querySelector('[data-testid="learning-next"]')?.getBoundingClientRect();
    return { horizontal: document.documentElement.scrollWidth - innerWidth,
      action: action && { top: action.top, bottom: action.bottom }, height: innerHeight,
      scrollable: !!scroll, bottomReachable: !!scroll && step.getBoundingClientRect().bottom <= scroll.getBoundingClientRect().bottom + 2 };
  });
  assert.ok(measured.horizontal <= 1 && measured.scrollable && measured.bottomReachable,
    "Changing lesson content remains readable and vertically reachable: " + JSON.stringify(measured));
  assert.ok(measured.action && measured.action.top >= 0 && measured.action.bottom <= measured.height + 1,
    "The fixed Next action remains reachable: " + JSON.stringify(measured));
}

/** Small active-motion check; exhaustive catalogue/layout suites use reduced motion. */
export async function assertTheoryMotionBrowser(browser, origin, engine = "chromium") {
  const subjects = await loadSubjects();
  const foundation = subjects.find(subject => subject.id === "foundations");
  const cells = foundation.topics.find(topic => topic.id === "body-cells");
  const longest = subjects.reduce((a, b) => a.topics.length >= b.topics.length ? a : b);
  assert.equal(cells.steps[0].illustration.id, cells.steps[1].illustration.id, "Fixture exercises a shared image");
  await mkdir("artifacts", { recursive: true });
  for (const viewport of viewports) {
    const context = await browser.newContext({ viewport, hasTouch: viewport.width < 980, serviceWorkers: "block", reducedMotion: "no-preference" });
    await context.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    await installProbe(context);
    const page = await context.newPage();
    page.setDefaultTimeout(12000);
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    const button = name => page.getByRole("button", { name, exact: true });
    const displayed = () => page.getByTestId("learning-subject-grid").locator('[data-testid^="learning-subject-"]').evaluateAll(nodes => nodes.map(node => node.dataset.testid));
    const waitStep = index => page.getByTestId("learning-step").getByRole("heading", { name: cells.steps[index].title, exact: true }).waitFor({ state: "visible" });
    try {
      await page.goto(origin);
      await button("Fortsæt som gæst").click({ timeout: 30000 });
      await page.getByTestId("flash-home-menu").waitFor({ state: "visible" });
      await page.goto(origin + "/#/theory");
      await page.getByTestId("learning-subject-grid").waitFor({ state: "visible" });
      await page.evaluate(async () => { await document.fonts.ready; for (let i = 0; i < 4; i++) await new Promise(resolve => requestAnimationFrame(resolve)); });
      const firstPage = await displayed();
      const picker = page.getByTestId("learning-area-select"), pager = page.getByTestId("learning-library-pager");
      const pickerBox = await picker.boundingBox(), pagerBox = await pager.boundingBox();
      await arm(page, libraryPanel);
      await button("Næste fag").click();
      await phase(page, libraryPanel, 1);
      assert.notDeepEqual(await displayed(), firstPage);
      await stationary(picker, pickerBox, "Area selector");
      await stationary(pager, pagerBox, "Pager");
      await settle(page, libraryPanel);
      await arm(page, libraryPanel);
      await button("Forrige fag").click();
      await phase(page, libraryPanel, -1);
      assert.deepEqual(await displayed(), firstPage);
      await settle(page, libraryPanel);

      if (viewport.width === 1280 && viewport.height === 800) {
        // A new destination cancels the paused old animation, including on rapid reversal.
        await arm(page, libraryPanel); await button("Næste fag").click(); await phase(page, libraryPanel, 1);
        await arm(page, libraryPanel); await button("Forrige fag").click(); await phase(page, libraryPanel, -1);
        await settle(page, libraryPanel); assert.deepEqual(await displayed(), firstPage);
        await arm(page, libraryPanel); await button("Næste fag").click(); await phase(page, libraryPanel, 1);
        await page.setViewportSize({ width: 390, height: 844 });
        await page.waitForFunction(() => !document.querySelector('[data-slide-snapshot="true"]'));
        await settle(page, libraryPanel);
        assert.ok((await displayed()).length, "Resizing mid-transition keeps real destinations");
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);
        await page.setViewportSize(viewport);
      }
      if (viewport.width === 320) {
        await page.goto(origin + "/#/theory?subject=" + longest.id);
        await page.getByTestId("learning-topic-grid").waitFor({ state: "visible" });
        await arm(page, libraryPanel); await button("Næste emner").click(); await phase(page, libraryPanel, 1); await settle(page, libraryPanel);
        await arm(page, libraryPanel); await button("Forrige emner").click(); await phase(page, libraryPanel, -1); await settle(page, libraryPanel);
      }

      await page.goto(`${origin}/#/theory?subject=foundations&topic=body-cells&step=${cells.steps[0].id}`);
      await waitStep(0);
      await page.waitForFunction(id => { const image = document.querySelector(`[data-testid="theory-art-${id}"] img`); return image?.complete && image.naturalWidth > 0; }, cells.steps[0].illustration.id);
      const art = await page.getByTestId("theory-art-" + cells.steps[0].illustration.id).locator("img").elementHandle();
      const next = page.getByTestId("learning-next"), actionBox = await next.boundingBox();
      await arm(page, copyPanel); await next.click(); await waitStep(1); await phase(page, copyPanel, 1);
      assert.equal(await art.evaluate((node, id) => node === document.querySelector(`[data-testid="theory-art-${id}"] img`), cells.steps[0].illustration.id), true, "Shared anatomical image keeps its DOM identity");
      assert.equal(await page.evaluate(() => window.__theoryMotionProbe.entries.some(entry => entry.panelId === "learning-visual-motion")), false, "The unchanged image does not animate");
      assert.equal(await page.getByTestId(copyPanel + "-current").getByRole("heading").evaluate(node => node === document.activeElement), true, "Keyboard focus follows the current lesson title");
      await stationary(next, actionBox, "Lesson action");
      await settle(page, copyPanel);
      // The title is focused by the player; arrows still use its existing route handler.
      await arm(page, copyPanel); await page.keyboard.press("ArrowLeft"); await waitStep(0); await phase(page, copyPanel, -1); await settle(page, copyPanel);
      await reachable(page);

      if (viewport.width === 390) {
        await arm(page, copyPanel); await next.click(); await waitStep(1); await phase(page, copyPanel, 1);
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.waitForFunction(() => !document.querySelector('[data-slide-snapshot="true"]'));
        await settle(page, copyPanel);
        await arm(page, copyPanel); await page.keyboard.press("ArrowLeft"); await waitStep(0);
        assert.equal(await page.evaluate(() => window.__theoryMotionProbe.entries.length), 0, "Reduced motion changes pages immediately without animation");
        assert.equal(await page.locator('[data-slide-snapshot="true"]').count(), 0);
        await page.emulateMedia({ reducedMotion: "no-preference" });
        await arm(page, copyPanel); await next.click(); await waitStep(1); await phase(page, copyPanel, 1); await settle(page, copyPanel);
      }
      if (viewport.width === 320) {
        await page.getByTestId(copyPanel + "-current").evaluate(root => {
          for (const node of root.querySelectorAll('[dir="auto"]')) {
            const style = getComputedStyle(node);
            node.style.fontSize = parseFloat(style.fontSize) * 2 + "px";
            node.style.lineHeight = parseFloat(style.lineHeight) * 2 + "px";
          }
        });
        await reachable(page);
      }
      // Completion was saved before moving. Animation does not invent an assessment result.
      const progress = await page.evaluate(() => new Promise((resolve, reject) => {
        const open = indexedDB.open("flashmedic", 1);
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result, tx = db.transaction("key-value", "readonly");
          const read = tx.objectStore("key-value").get("flashmedic:theory-course:v1:local-guest");
          read.onerror = () => reject(read.error);
          read.onsuccess = () => resolve(read.result ? JSON.parse(read.result) : null);
          tx.oncomplete = () => db.close();
        };
      }));
      assert.ok(progress?.topics[cells.id]?.completedStepIds.includes(cells.steps[0].id), "Navigation retains the existing completion write");
      assert.equal(progress.topics[cells.id].attempts.length, 0, "A page transition does not create an assessment attempt");
      await page.screenshot({ path: `artifacts/theory-motion-${engine}-${viewport.width}-${viewport.height}.png` });
      assert.deepEqual(errors, [], "No animation or navigation runtime errors");
    } catch (error) {
      await page.screenshot({ path: `artifacts/theory-motion-failure-${engine}-${viewport.width}-${viewport.height}.png`, fullPage: true }).catch(() => undefined);
      console.error("Theory motion failure", engine, viewport, page.url(), errors);
      throw error;
    } finally { await context.close(); }
  }
  console.log(`Theory motion ${engine}: directional subject/topic pages and copy, inert snapshots, persistent illustration, keyboard/progress, reversal/resize/reduced-motion cancellation and reachable small/large layouts passed.`);
}
