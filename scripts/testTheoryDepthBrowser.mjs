import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium, webkit } from "playwright";
import { loadSubjects } from "./testTheoryLearningBrowser.mjs";
import { answerForLayout, settledMetrics } from "./testTheoryCurriculumBrowser.mjs";

const expectedTopics = {
  digestion: ["digest-appendicitis-peritoneum", "digest-ileus", "digest-biliary-obstruction", "digest-acute-pancreatitis"],
  communication: ["com-child-regulation", "com-understanding-participation", "com-individual-communication", "com-health-illness", "com-access-culture"],
  research: ["research-descriptive-centre", "research-descriptive-spread", "research-sampling-uncertainty", "research-presentation"],
  pharmacology: [
    "pharm-fentanyl-naloxone", "pharm-ketorolac-paracetamol", "pharm-benzodiazepines", "pharm-ondansetron",
    "pharm-adrenaline", "pharm-inhalers", "pharm-methylprednisolone", "pharm-platelet-therapy",
    "pharm-nitrates", "pharm-glucose-glucagon", "pharm-thiamin", "pharm-crystalloids",
    "pharm-adrenergic", "pharm-cardiac-effects", "pharm-beta-blockers", "pharm-ace-arb", "pharm-calcium-blockers",
    "pharm-airway-inflammation", "pharm-kidney-perfusion", "pharm-antithrombotics", "pharm-diabetes-medicines", "pharm-psychotropics",
  ],
  geriatrics: ["ger-rituals"],
  trauma: ["trauma-bariatric"],
  psychiatry: ["psy-fear-methods"],
  operations: ["preparedness-triage-practice"],
  heart: ["blood-anaemia", "blood-haemostasis", "blood-marrow"],
  infection: ["infection-meningitis"],
  "respiratory-emergencies": ["acute-resp-failure"],
  endocrine: ["endo-adrenal-crisis", "endo-thyroid-emergencies", "endo-hyperosmolar"],
  renal: ["renal-chronic-dialysis", "renal-flank-pain", "renal-urology"],
};
const standardSizes = [{ width: 390, height: 844 }, { width: 1280, height: 800 }];
const modelSizes = [
  { width: 320, height: 568 }, { width: 375, height: 667 }, { width: 390, height: 844 },
  { width: 430, height: 932 }, { width: 768, height: 1024 }, { width: 1280, height: 800 },
  { width: 1440, height: 900 }, { width: 1280, height: 540 },
];

async function openGuest(browser, origin, viewport, errors) {
  const context = await browser.newContext({ viewport, serviceWorkers: "block", reducedMotion: "reduce", hasTouch: true });
  await context.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  page.on("pageerror", error => errors.push(error.message));
  await page.goto(origin);
  await page.getByRole("button", { name: "Fortsæt som gæst", exact: true }).click({ timeout: 30000 });
  await page.getByTestId("flash-home-menu").waitFor({ state: "visible" });
  await page.evaluate(() => document.fonts.ready);
  return { context, page };
}

async function go(page, origin, subject, topic, step) {
  await page.goto(`${origin}/#/theory?subject=${subject.id}&topic=${topic.id}&step=${step.id}`);
  await page.getByTestId("learning-step").getByRole("heading", { name: step.title, exact: true }).waitFor({ state: "visible" });
}

async function reachableLayout(page, rootTestId = "learning-step") {
  const measured = await settledMetrics(page, rootTestId);
  const reachable = await page.evaluate(testId => {
    const root = document.querySelector(`[data-testid="${testId}"]`);
    let scroll = root?.parentElement;
    while (scroll && !["auto", "scroll"].includes(getComputedStyle(scroll).overflowY)) scroll = scroll.parentElement;
    if (scroll) scroll.scrollTop = scroll.scrollHeight;
    const rootBounds = root?.getBoundingClientRect();
    const scrollBounds = scroll?.getBoundingClientRect();
    return {
      innerHorizontal: root ? root.scrollWidth - root.clientWidth : null,
      bottomReachable: Boolean(rootBounds && scrollBounds && rootBounds.bottom <= scrollBounds.bottom + 2),
      scrollTop: scroll?.scrollTop,
    };
  }, rootTestId);
  return { ...measured, ...reachable };
}

function layoutProblems(measured, strict) {
  return !measured.client || measured.horizontal > 1 || measured.innerHorizontal > 1 ||
    !Number.isFinite(measured.actionTop) || !Number.isFinite(measured.actionBottom) ||
    measured.actionTop < 0 || measured.actionBottom > measured.height + 1 ||
    !measured.bottomReachable || (strict && measured.content > measured.client + 2);
}

async function barGeometry(page) {
  await page.evaluate(async () => { for (let frame = 0; frame < 3; frame++) await new Promise(resolveFrame => requestAnimationFrame(resolveFrame)); });
  return page.locator('[data-testid^="distribution-bar-"]').evaluateAll(elements => elements.map(element => {
    const box = element.getBoundingClientRect();
    return { id: element.dataset.testid, height: box.height, bottom: box.bottom, width: box.width };
  }));
}

async function expectDistribution(page, mean, value) {
  await page.getByTestId("distribution-mean").filter({ hasText: new RegExp(`^${mean} min$`) }).waitFor({ state: "visible" });
  assert.equal(await page.getByTestId("distribution-median").innerText(), "7 min");
  assert.equal(await page.getByRole("slider", { name: "Tid for øvelse 7", exact: true }).inputValue(), String(value));
}

async function checkPeritoneum(page, origin, entry, engine, viewport, metrics) {
  await go(page, origin, entry.subject, entry.topic, entry.step);
  const geometry = async frameId => {
    await page.waitForFunction(id => {
      const frame = document.querySelector(`[data-testid="${id}"]`);
      const image = frame?.querySelector("img");
      const bounds = frame?.getBoundingClientRect();
      // The image can finish decoding before the modal's onLayout callback
      // supplies its available width. Require the final uncropped ratio too.
      return image?.complete && image.naturalWidth === 826 && image.naturalHeight === 589 &&
        bounds?.height > 0 && Math.abs(bounds.width / bounds.height - 826 / 589) < .01;
    }, frameId);
    return page.getByTestId(frameId).evaluate(async frame => {
      let previous, result, stable = 0;
      for (let count = 0; count < 40; count++) {
        await new Promise(resolveFrame => requestAnimationFrame(resolveFrame));
        const box = frame.getBoundingClientRect();
        result = { width: box.width, height: box.height };
        stable = previous && Math.abs(previous.width - result.width) < .1 && Math.abs(previous.height - result.height) < .1 ? stable + 1 : 0;
        if (count >= 8 && stable >= 3) return result;
        previous = result;
      }
      return result;
    });
  };
  const normal = await geometry("theory-art-frame");
  assert.ok(Math.abs(normal.width / normal.height - 826 / 589) < .01, "Peritoneum figure preserves the original aspect ratio");
  await page.getByRole("button", { name: "Danske betegnelser", exact: true }).press("Enter");
  const dialog = page.getByTestId("theory-art-dialog");
  await dialog.waitFor({ state: "visible" });
  const enlarged = await geometry("theory-art-frame-enlarged");
  assert.ok(Math.abs(enlarged.width / enlarged.height - 826 / 589) < .01, "Enlarged peritoneum figure is not stretched");
  metrics.push({ engine, viewport, step: entry.step.id, state: "peritoneum-enlargement-geometry", normal, enlarged });
  assert.ok(enlarged.width >= normal.width - 1, `Enlargement must not make the illustration smaller at ${viewport.width}×${viewport.height}: ${JSON.stringify({ normal, enlarged })}`);
  const close = dialog.getByRole("button", { name: "Luk", exact: true });
  const bounds = await close.boundingBox();
  assert.ok(bounds && bounds.y >= 0 && bounds.y + bounds.height <= viewport.height + 1, "Illustration close action stays visible");
  await close.tap();
  await dialog.waitFor({ state: "hidden" });
  await page.getByRole("button", { name: "Illustrationens kilde og licens", exact: true }).tap();
  await dialog.waitFor({ state: "visible" });
  const attribution = await dialog.innerText();
  assert.ok(attribution.includes("OpenStax College") && attribution.includes("CC BY 3.0"), "New figure attribution is available from the rendered lesson");
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  metrics.push({ engine, viewport, step: entry.step.id, state: "peritoneum-enlarged-and-attributed", normal, enlarged, ...await reachableLayout(page) });
}

/**
 * Every new depth topic, including GI assessments that the older foundation
 * sweep excludes. Answers are used only to drive the UI; answer validity is
 * independently checked in the source-backed content fixtures.
 */
export async function assertTheoryDepthBrowser(browser, origin, engine = "chromium") {
  const subjects = await loadSubjects();
  const batches = Object.entries(expectedTopics).flatMap(([id, topicIds]) => {
    const subject = subjects.find(candidate => candidate.id === id);
    assert.ok(subject, "Missing depth subject " + id);
    const topics = topicIds.map(topicId => {
      const topic = subject.topics.find(candidate => candidate.id === topicId);
      assert.ok(topic, "Missing expected depth topic " + topicId);
      return topic;
    });
    // Large subjects can exhaust WebKit's per-session history budget.
    // Keep each synthetic session small, including all question states.
    return Array.from({ length: Math.ceil(topics.length / 5) }, (_, index) =>
      ({ subject, topics: topics.slice(index * 5, index * 5 + 5) }));
  });
  const topicCount = new Set(batches.flatMap(batch => batch.topics.map(topic => topic.id))).size;
  assert.equal(topicCount, 50);
  const allSteps = batches.flatMap(({ subject, topics }) => topics.flatMap(topic => topic.steps.map(step => ({ subject, topic, step }))));
  const distribution = allSteps.find(entry => entry.step.id === "research-centre-model");
  const peritoneum = allSteps.find(entry => entry.step.id === "digest-appendix-peritoneum");
  assert.equal(distribution?.step.model?.kind, "distribution");
  assert.equal(peritoneum?.step.illustration?.id, "gi-peritoneum");
  const metrics = [], failures = [], errors = [];
  const mediaOnly = process.env.THEORY_DEPTH_MEDIA_ONLY === "1";
  let context;
  const record = async (page, entry, state, rootTestId = "learning-step", strict = true) => {
    const measured = await reachableLayout(page, rootTestId);
    const result = { engine, viewport: page.viewportSize(), ...entry, state, ...measured };
    metrics.push(result);
    if (layoutProblems(measured, strict)) failures.push(result);
    return measured;
  };
  try {
    await mkdir("artifacts", { recursive: true });
    for (const viewport of mediaOnly ? [] : standardSizes) for (const batch of batches) {
      // Separate synthetic sessions per subject avoid WebKit's history-rate
      // limit and make every test begin from an uncompleted learner attempt.
      const session = await openGuest(browser, origin, viewport, errors);
      context = session.context;
      const page = session.page;
      for (const topic of batch.topics) {
        for (const step of topic.steps) {
          await go(page, origin, batch.subject, topic, step);
          const entry = { subject: batch.subject.id, topic: topic.id, step: step.id };
          await record(page, entry, "step-empty");
          if (step.check) {
            await answerForLayout(page, step.check, state => record(page, entry, "formative-" + state), false);
            await record(page, entry, "formative-feedback");
          }
        }
        await page.goto(`${origin}/#/theory?subject=${batch.subject.id}&topic=${topic.id}&test=1`);
        await page.getByRole("button", { name: "Start emnetest", exact: true }).click();
        for (const question of topic.assessment) {
          const rootTestId = "learning-question-" + question.kind;
          await page.getByTestId(rootTestId).getByRole("heading", { name: question.prompt, exact: true }).waitFor({ state: "visible" });
          const entry = { subject: batch.subject.id, topic: topic.id, question: question.id };
          await record(page, entry, "assessment-empty", rootTestId);
          await answerForLayout(page, question, state => record(page, entry, "assessment-" + state, rootTestId), false);
          await record(page, entry, "assessment-feedback", rootTestId);
          await page.getByTestId("learning-next").click();
        }
        await page.getByTestId("learning-result").waitFor({ state: "visible" });
      }
      console.log(`Theory depth ${engine} ${viewport.width}px: ${batch.subject.id}, ${batch.topics.length} topics including filled formative checks and all assessments.`);
      await context.close(); context = undefined;
    }

    for (const viewport of modelSizes) {
      const session = await openGuest(browser, origin, viewport, errors);
      context = session.context;
      const page = session.page;
      const strict = standardSizes.some(size => size.width === viewport.width && size.height === viewport.height);
      await go(page, origin, distribution.subject, distribution.topic, distribution.step);
      const entry = { subject: distribution.subject.id, topic: distribution.topic.id, step: distribution.step.id };
      await expectDistribution(page, "7", 10);
      const initial = await barGeometry(page);
      assert.equal(initial.length, 7);
      const slider = page.getByRole("slider", { name: "Tid for øvelse 7", exact: true });
      const sliderBounds = await slider.boundingBox();
      assert.ok(sliderBounds && sliderBounds.height >= 44, "The model's touch control is at least 44px tall");
      await record(page, entry, "distribution-initial", "learning-step", strict);
      await slider.focus(); await slider.press("End");
      await expectDistribution(page, "11", 38);
      const extreme = await barGeometry(page);
      for (let index = 0; index < 6; index++) {
        assert.ok(Math.abs(initial[index].height - extreme[index].height) < .5, "Unchanged observations keep a fixed visual scale");
        assert.ok(Math.abs(extreme[index].bottom - extreme[6].bottom) < .5, "All bars share a baseline");
      }
      assert.ok(Math.abs(extreme[6].height / initial[6].height - 3.8) < .05, "The 38-minute bar is 3.8 times its 10-minute height");
      await record(page, { ...entry, initial, extreme }, "distribution-keyboard-end", "learning-step", strict);
      await slider.press("Home"); await expectDistribution(page, "7", 10);
      await slider.press("ArrowRight"); await expectDistribution(page, "7,1", 11);
      const reset = page.getByRole("button", { name: "Nulstil øvelsestider", exact: true });
      await reset.focus(); await reset.press("Enter");
      await expectDistribution(page, "7", 10);
      await slider.scrollIntoViewIfNeeded();
      const touchBounds = await slider.boundingBox();
      assert.ok(touchBounds);
      await slider.tap({ position: { x: touchBounds.width - 2, y: touchBounds.height / 2 } });
      await expectDistribution(page, "11", 38);
      await reset.tap(); await expectDistribution(page, "7", 10);
      await record(page, entry, "distribution-keyboard-touch-reset", "learning-step", strict);
      if (viewport.width === 390 || viewport.width === 1280 && viewport.height === 800) {
        await page.screenshot({ path: `artifacts/theory-depth-distribution-${engine}-${viewport.width}.png` });
      }
      await checkPeritoneum(page, origin, peritoneum, engine, viewport, metrics);
      if (viewport.width === 375) {
        await go(page, origin, distribution.subject, distribution.topic, distribution.step);
        await page.evaluate(() => {
          const root = document.querySelector('[data-testid="learning-step"]');
          for (const element of root.querySelectorAll("*")) {
            if (!element.textContent?.trim() || element.children.length) continue;
            const style = getComputedStyle(element);
            element.style.fontSize = parseFloat(style.fontSize) * 2 + "px";
            if (style.lineHeight !== "normal") element.style.lineHeight = parseFloat(style.lineHeight) * 2 + "px";
          }
        });
        const zoom = await record(page, entry, "200-percent-model-text", "learning-step", false);
        assert.ok(zoom.content > zoom.client + 2 && zoom.scrollTop > 0, "200% text must exercise genuine, reachable overflow");
        await page.screenshot({ path: `artifacts/theory-depth-text-200-${engine}.png` });
      }
      await context.close(); context = undefined;
    }
    assert.deepEqual(errors, [], "No new-depth runtime errors in " + engine);
    assert.deepEqual(failures, [], "New-depth layout failures: " + JSON.stringify(failures));
    console.log(`Theory depth ${engine}: ${mediaOnly ? "focused media rerun" : `all ${topicCount} depth topics with all formative/assessment answers`}, ${metrics.length} rendered states, fixed-scale model geometry, keyboard/touch/reset, illustration enlargement and 200% text passed.`);
  } finally {
    await writeFile(`artifacts/theory-depth-${engine}${mediaOnly ? "-media" : ""}.json`, JSON.stringify({ scope: mediaOnly ? "media-only" : "all-depth", expectedTopics, metrics, failures, errors }, null, 2));
    await context?.close();
  }
}

async function standalone() {
  const engine = process.env.THEORY_BROWSER_ENGINE || "chromium";
  assert.ok(["chromium", "webkit"].includes(engine), "THEORY_BROWSER_ENGINE must be chromium or webkit");
  let server;
  let origin = process.env.THEORY_BROWSER_ORIGIN;
  if (!origin) {
    const root = resolve(process.env.THEORY_BROWSER_DIST || "dist");
    assert.ok((await stat(resolve(root, "index.html")).catch(() => null))?.isFile(), "Export a theory-enabled review build or set THEORY_BROWSER_ORIGIN first");
    const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".ttf": "font/ttf" };
    server = createServer(async (request, response) => {
      try {
        const path = resolve(root, "." + decodeURIComponent(new URL(request.url, "http://127.0.0.1").pathname));
        if (path !== root && !path.startsWith(root + sep)) { response.writeHead(403).end(); return; }
        for (const candidate of [path, path + ".html", resolve(path, "index.html")]) {
          if (!(await stat(candidate).catch(() => null))?.isFile()) continue;
          response.writeHead(200, { "Content-Type": types[extname(candidate)] ?? "application/octet-stream" }); response.end(await readFile(candidate)); return;
        }
        response.writeHead(404).end();
      } catch { response.writeHead(500).end(); }
    });
    await new Promise((ok, reject) => { server.once("error", reject); server.listen(0, "127.0.0.1", ok); });
    origin = `http://127.0.0.1:${server.address().port}`;
  }
  let browser;
  try {
    browser = await (engine === "webkit" ? webkit : chromium).launch({ headless: true });
    await assertTheoryDepthBrowser(browser, origin, engine);
  } finally {
    await browser?.close();
    if (server) await new Promise(ok => server.close(ok));
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) standalone().catch(error => { console.error(error); process.exitCode = 1; });
