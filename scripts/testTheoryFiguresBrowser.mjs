import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import { answerForLayout } from "./testTheoryCurriculumBrowser.mjs";
import { loadSubjects } from "./testTheoryLearningBrowser.mjs";

export async function assertTheoryFiguresBrowser(browser, origin) {
  const subjects = await loadSubjects();
  const topics = subjects.flatMap(s => s.topics.map(t => ({ ...t, subject: s.id })));
  await mkdir("artifacts", { recursive: true });
  for (const viewport of [{ width: 390, height: 844 }, { width: 1280, height: 800 }, { width: 320, height: 640 }]) {
    const page = await browser.newPage({ viewport, reducedMotion: "reduce", serviceWorkers: "block" });
    page.setDefaultTimeout(10000);
    try {
      const byId = id => page.getByTestId(id);
      const click = id => byId(id).click();
      const named = name => page.getByRole("button", { name, exact: true });
      const snap = async name => {
        await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), name);
        await page.screenshot({ path: "artifacts/figure-" + viewport.width + "-" + name + ".png" });
      };
      const go = async id => {
        const t = topics.find(t => t.steps.some(s => s.id === id));
        const step = t.steps.find(s => s.id === id);
        await page.goto(origin + "/#/theory?subject=" + t.subject + "&topic=" + t.id + "&step=" + id);
        await byId("learning-step").getByRole("heading", { name: step.title, exact: true }).waitFor();
        return step;
      };
      const ready = async testId => page.waitForFunction(id => {
        const image = document.querySelector('[data-testid="' + id + '"] img');
        return image?.complete && image.naturalWidth > 0;
      }, testId);
      // Check the red cell at its location in the original microscope field.
      // Zoom should move the whole image and tip together, keeping a plain,
      // touch-sized A beside the cell.
      const checkRedCell = async () => {
        const [plate, tip, badge] = await Promise.all(["scene-image", "scene-tip-0", "scene-pin-0"].map(id => byId(id).boundingBox()));
        assert.ok(badge.width >= 44 && badge.height >= 44);
        assert.equal((await byId("scene-pin-0").innerText()).trim(), "A");
        assert.ok(Math.abs(tip.x + tip.width / 2 - (plate.x + plate.width * .14)) < 1);
        assert.ok(Math.abs(tip.y + tip.height / 2 - (plate.y + plate.height * .623)) < 1);
      };
      await page.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
      await page.goto(origin);
      await named("Fortsæt som gæst").click({ timeout: 30000 });
      await byId("flash-home-menu").waitFor();
      await go("body-cells-energy");
      await ready("theory-art-body-cell");
      await byId("anatomy-marker-mitochondrion").waitFor();
      await snap("cells");
      await go("blood-components");
      await ready("scene-image");
      const smear = await byId("scene-image").locator("img").evaluate(img => img.currentSrc);
      await snap("smear");
      await checkRedCell();
      await click("scene-pin-0");
      await snap("focused");
      await checkRedCell();
      // The detail text may shorten the inline frame. Verify magnification
      // against the visible field at its current height.
      const zoom = await byId("scene-image").evaluate(plate =>
        plate.getBoundingClientRect().height / plate.parentElement.getBoundingClientRect().height);
      assert.ok(zoom > 1.6);
      await click("scene-label-0");
      await click("scene-enlarge");
      await ready("scene-detail-image");
      await click("scene-zoom");
      await named("Se længere til højre").click();
      await snap("zoom");
      await click("scene-zoom");
      await named("Luk").click();
      await go("heart-anatomy-chambers");
      await ready("theory-art-heart-internal");
      await snap("chambers");
      await page.getByRole("button", { name: /^(Forstør illustration|Danske betegnelser)$/ }).click();
      await named("Zoom ind").click();
      await snap("plate");
      await click("art-zoom-reset");
      await named("Luk").click();
      await go("heart-anatomy-outflow");
      await ready("theory-art-heart-internal");
      await byId("anatomy-marker-aorta").waitFor();
      await snap("outflow");
      await click("visual-practice-shortcut");
      await click("visual-pin-surface");
      await byId("visual-pin").waitFor();
      await snap("pin");
      await click("visual-check");
      await byId("visual-feedback").waitFor();
      await snap("correction");
      await click("visual-next");
      await click("visual-option-0");
      await click("visual-check");
      await click("visual-next");
      for (const i of [0,1,2]) await click("visual-option-" + i);
      await snap("pairs");
      await click("visual-check");
      await click("visual-next");
      await byId("visual-practice-dialog").waitFor({ state: "hidden" });
      assert.ok(page.url().endsWith("step=heart-anatomy-outflow"));
      await go("marrow-production");
      await click("visual-practice-shortcut");
      await ready("visual-practice-image");
      const microscope = byId("visual-practice-image");
      assert.equal(await microscope.locator("img").evaluate(img => img.currentSrc), smear);
      const field = expected => page.waitForFunction(ratio => {
        const plate = document.querySelector('[data-testid="visual-practice-image"]');
        return plate && Math.abs(plate.getBoundingClientRect().height /
          plate.parentElement.getBoundingClientRect().height - ratio) < .01;
      }, expected);
      await byId("visual-marker-neutrophil").waitFor();
      await field(1.65);
      await snap("blood");
      await click("visual-toggle-markers");
      await byId("visual-marker-neutrophil").waitFor({ state: "hidden" });
      await click("visual-zoom");
      await byId("visual-zoom").getByText("Se udsnit", { exact: true }).waitFor();
      await field(1);
      await click("visual-toggle-markers");
      await click("visual-marker-neutrophil");
      await click("visual-check");
      await byId("visual-feedback").getByText("Rigtigt", { exact: true }).waitFor();
      await snap("microscope-feedback");
      await named("Luk").click();
      const step = await go("heart-anatomy-pressure-check");
      await ready("scene-image");
      assert.equal(await byId("scene-pin-0").count(), 0, "question labels must not reveal answers");
      await snap("question");
      await answerForLayout(page, step.check, async () => {}, false);
      await snap("feedback");
      await byId("learning-feedback").waitFor();
      await click("learning-next");
      await byId("learning-feedback").waitFor({ state: "hidden" });
      await go("heart-anatomy-outflow");
      await click("visual-practice-shortcut");
      await click("visual-mode");
      await byId("visual-letter-A").press("Enter");
      await click("visual-check");
      await byId("visual-feedback").waitFor();
      await named("Luk").click();
      // A very tall original should still have a full-size hit area when the
      // question needs a compact thumbnail beside its prompt.
      await page.goto(origin + "/#/theory?subject=digestion&topic=digest-appendicitis-peritoneum&test=1");
      await named("Start emnetest").click();
      await ready("scene-image");
      const hit = await byId("scene-open").boundingBox();
      assert.ok(hit && hit.width >= 44 && hit.height >= 44, "Accessible thumbnail");
      await click("scene-open");
      await ready("scene-detail-image");
      await click("scene-zoom");
      await named("Se længere nede").click();
      await named("Luk").click();
      await answerForLayout(page, topics.find(t => t.id === "digest-appendicitis-peritoneum").assessment[0], async () => {});
      console.log("Theory diagrams, zoom, keyboard, pin, name and matching, manual feedback passed at", viewport.width);
    } finally { await page.close(); }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH });
  try { await assertTheoryFiguresBrowser(browser, process.argv[2] ?? "http://127.0.0.1:4145"); }
  finally { await browser.close(); }
}
