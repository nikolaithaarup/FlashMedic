import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { loadSubjects } from "./testTheoryLearningBrowser.mjs";

const viewports = [{ width: 390, height: 844 }, { width: 1280, height: 800 }];
const newSubjects = subjects => subjects.filter(subject => !["skin", "heart"].includes(subject.id));

async function settledMetrics(page) {
  let previous, result;
  for (let frame = 0; frame < 20; frame++) {
    result = await page.evaluate(async () => {
      await new Promise(resolveFrame => requestAnimationFrame(resolveFrame));
      const step = document.querySelector('[data-testid="learning-step"]');
      let scroll = step?.parentElement;
      while (scroll && !["auto", "scroll"].includes(getComputedStyle(scroll).overflowY)) scroll = scroll.parentElement;
      const action = document.querySelector('[data-testid="learning-submit"]') ?? document.querySelector('[data-testid="learning-next"]');
      const bounds = action?.getBoundingClientRect();
      return { client: scroll?.clientHeight, content: scroll?.scrollHeight, horizontal: document.documentElement.scrollWidth - innerWidth, actionTop: bounds?.top, actionBottom: bounds?.bottom, height: innerHeight };
    });
    if (frame >= 3 && JSON.stringify(result) === JSON.stringify(previous)) return result;
    previous = result;
  }
  return result;
}

async function assertImageGeometry(page, frameId, label) {
  await page.waitForFunction(id => {
    const frame = document.querySelector(`[data-testid="${id}"]`);
    const image = frame?.querySelector("img");
    return image?.complete && image.naturalWidth > 0;
  }, frameId);
  const frame = page.getByTestId(frameId);
  const geometry = await frame.evaluate(element => {
    const image = element.querySelector("img"), bounds = element.getBoundingClientRect();
    return { width: bounds.width, height: bounds.height, sourceRatio: image.naturalWidth / image.naturalHeight };
  });
  assert.ok(Math.abs(geometry.height - geometry.width / geometry.sourceRatio) < 1, `${label}: anatomy markers must use the same frame as the uncropped source image: ${JSON.stringify(geometry)}`);
  return geometry;
}

/** Real responsive lesson player; every expanded learning step is measured, not just its template. */
export async function assertTheoryCurriculumBrowser(browser, origin) {
  const subjects = await loadSubjects();
  const context = await browser.newContext({ viewport: viewports[0], serviceWorkers: "block", reducedMotion: "reduce" });
  await context.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  const errors = [], failures = [], metrics = [];
  page.on("pageerror", error => errors.push(error.message));
  const go = async (subject, topic, step) => {
    await page.goto(`${origin}/#/theory?subject=${subject.id}&topic=${topic.id}&step=${step.id}`);
    await page.getByTestId("learning-step").getByRole("heading", { name: step.title, exact: true }).waitFor({ state: "visible" });
  };
  try {
    await mkdir("artifacts", { recursive: true });
    await page.goto(origin);
    await page.getByRole("button", { name: "Fortsæt som gæst", exact: true }).click({ timeout: 30000 });
    await page.getByTestId("flash-home-menu").waitFor({ state: "visible" });
    await page.evaluate(() => document.fonts.ready);
    for (const viewport of viewports) {
      await page.setViewportSize(viewport);
      await page.goto(`${origin}/#/theory`);
      const grid = page.getByTestId("learning-subject-grid");
      await grid.waitFor({ state: "visible" });
      const seen = new Set();
      while (true) {
        for (const id of await grid.locator('[data-testid^="learning-subject-"]').evaluateAll(elements => elements.map(element => element.dataset.testid))) seen.add(id);
        const next = page.getByRole("button", { name: "Næste fag", exact: true });
        if (!await next.count() || !await next.isEnabled()) break;
        const old = await grid.innerText();
        await next.click();
        await page.waitForFunction(text => document.querySelector('[data-testid="learning-subject-grid"]')?.innerText !== text, old);
      }
      assert.equal(seen.size, subjects.length, "Pagination must keep every subject reachable at " + viewport.width);
      for (const subject of newSubjects(subjects)) for (const topic of subject.topics) for (const step of topic.steps) {
        await go(subject, topic, step);
        const measured = await settledMetrics(page);
        if (step.illustration) await assertImageGeometry(page, "theory-art-frame", step.id);
        const entry = { viewport: viewport.width, subject: subject.id, topic: topic.id, step: step.id, ...measured };
        metrics.push(entry);
        if (!measured.client || measured.content > measured.client + 2 || measured.horizontal > 1 || measured.actionTop < 0 || measured.actionBottom > measured.height + 1) failures.push(entry);
      }
      await writeFile("artifacts/theory-curriculum-layout.json", JSON.stringify({ metrics, failures }, null, 2));
      const lung = subjects.find(subject => subject.id === "respiration");
      const lungTopic = lung.topics.find(topic => topic.steps.some(step => step.model?.kind === "ventilation"));
      const modelStep = lungTopic.steps.find(step => step.model?.kind === "ventilation");
      await go(lung, lungTopic, modelStep);
      const output = page.getByTestId("learning-model-output");
      assert.match(await output.innerText(), /4,2\s*l\/min/);
      await page.getByRole("slider", { name: "Respirationsfrekvens", exact: true }).focus();
      await page.keyboard.press("ArrowUp");
      await page.waitForFunction(() => document.querySelector('[data-testid="learning-model-output"]')?.textContent?.includes("4,55"));
      await page.keyboard.press("ArrowDown");
      await page.getByRole("slider", { name: "Dødt rum", exact: true }).focus();
      await page.keyboard.press("ArrowUp");
      await page.waitForFunction(() => document.querySelector('[data-testid="learning-model-output"]')?.textContent?.includes("3,9"));
      await page.getByRole("button", { name: "Nulstil", exact: true }).click();
      await page.waitForFunction(() => document.querySelector('[data-testid="learning-model-output"]')?.textContent?.includes("4,2"));
      await page.screenshot({ path: `artifacts/theory-ventilation-${viewport.width}.png` });
      const renal = subjects.find(subject => subject.id === "renal");
      if (renal) {
        const topic = renal.topics.find(item => item.steps.some(step => step.model?.kind === "fluidBalance"));
        assert.ok(topic, "Renal course must teach measured balance interactively");
        await go(renal, topic, topic.steps.find(step => step.model?.kind === "fluidBalance"));
        assert.match(await output.innerText(), /\+200\s*ml/);
        await page.getByRole("slider", { name: "Urin", exact: true }).focus();
        await page.keyboard.press("ArrowUp");
        await page.waitForFunction(() => document.querySelector('[data-testid="learning-model-output"]')?.textContent?.includes("+100"));
        await page.getByRole("button", { name: "Nulstil", exact: true }).click();
        await page.waitForFunction(() => document.querySelector('[data-testid="learning-model-output"]')?.textContent?.includes("+200"));
      }
      const foundation = subjects.find(subject => subject.id === "foundations");
      await go(foundation, foundation.topics[1], foundation.topics[1].steps[0]);
      await page.screenshot({ path: `artifacts/theory-cell-${viewport.width}.png` });
    }
    // A tall image must enlarge without stretching, excessive empty margins or
    // losing the close action on a short phone. The original source stays intact.
    await page.setViewportSize({ width: 320, height: 640 });
    const foundations = subjects.find(subject => subject.id === "foundations");
    const orientation = foundations.topics.find(topic => topic.steps.some(step => step.illustration?.id === "body-orientation"));
    const skeleton = orientation.steps.find(step => step.illustration?.id === "body-orientation");
    await go(foundations, orientation, skeleton);
    const regular = await assertImageGeometry(page, "theory-art-frame", "Small-phone skeleton");
    await page.getByRole("button", { name: "Forstør illustration", exact: true }).click();
    const zoom = page.getByTestId("theory-art-dialog");
    await zoom.waitFor({ state: "visible" });
    const enlarged = await assertImageGeometry(page, "theory-art-frame-enlarged", "Enlarged skeleton");
    assert.ok(enlarged.height > regular.height, "Enlarging a tall illustration must provide more detail");
    assert.ok(enlarged.height <= 400, "A short phone keeps the enlarged figure at a useful bounded height");
    const close = await zoom.getByRole("button", { name: "Luk", exact: true }).boundingBox();
    assert.ok(close && close.y >= 0 && close.y + close.height <= 640, "The enlarged figure must keep its close action visible");
    await page.screenshot({ path: "artifacts/theory-tall-illustration-phone.png" });
    await page.keyboard.press("Escape");
    await zoom.waitFor({ state: "hidden" });

    await page.goto(`${origin}/#/theory`);
    const grid = page.getByTestId("learning-subject-grid");
    await grid.waitFor({ state: "visible" });
    const nextPage = page.getByRole("button", { name: "Næste fag", exact: true });
    await nextPage.focus();
    const firstPage = await grid.innerText();
    await page.keyboard.press("Enter");
    await page.waitForFunction(text => document.querySelector('[data-testid="learning-subject-grid"]')?.innerText !== text, firstPage);
    await page.setViewportSize(viewports[1]);
    await page.waitForFunction(() => document.documentElement.scrollWidth <= innerWidth + 1);
    assert.ok(await grid.locator('[data-testid^="learning-subject-"]').count(), "Resizing a paginated library must keep subjects available");
    await page.getByRole("button", { name: "Forrige fag", exact: true }).focus();
    await page.keyboard.press("Enter");
    await page.getByTestId("learning-subject-" + subjects[0].id).waitFor({ state: "visible" });
    await writeFile("artifacts/theory-curriculum-layout.json", JSON.stringify({ metrics, failures }, null, 2));
    assert.deepEqual(errors, [], "No runtime errors in the expanded curriculum");
    assert.deepEqual(failures, [], "Routine learning steps must fit on phone and desktop: " + JSON.stringify(failures));
    console.log(`Theory curriculum: ${metrics.length} actual step/viewport combinations, all subjects reachable, ventilation and fluid-balance controls, figures and fixed navigation passed.`);
  } finally { await context.close(); }
}

async function standalone() {
  const root = resolve(process.env.THEORY_BROWSER_DIST || "dist");
  const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".ttf": "font/ttf" };
  const server = createServer(async (request, response) => {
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
  let browser;
  try { browser = await chromium.launch({ headless: true }); await assertTheoryCurriculumBrowser(browser, `http://127.0.0.1:${server.address().port}`); }
  finally { await browser?.close(); await new Promise(ok => server.close(ok)); }
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) standalone().catch(error => { console.error(error); process.exitCode = 1; });
