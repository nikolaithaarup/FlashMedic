import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdir, readFile, stat } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { loadSubjects } from "./testTheoryLearningBrowser.mjs";

const phone = { width: 390, height: 844 };
const desktop = { width: 1280, height: 800 };

async function fits(page, question, label) {
  const handle = await page.waitForFunction(testId => {
    const root = document.querySelector(`[data-testid="${testId}"]`);
    const action = document.querySelector('[data-testid="learning-submit"]') ?? document.querySelector('[data-testid="learning-next"]');
    if (!root || !action) return false;
    let scroller = root.parentElement;
    while (scroller && !["auto", "scroll"].includes(getComputedStyle(scroller).overflowY)) scroller = scroller.parentElement;
    const box = action.getBoundingClientRect();
    return scroller && scroller.clientHeight > 100 && scroller.scrollHeight <= scroller.clientHeight + 2 &&
      box.top >= 0 && box.bottom <= innerHeight + 1 && box.left >= 0 && box.right <= innerWidth + 1 &&
      document.documentElement.scrollWidth <= innerWidth + 1;
  }, "learning-question-" + question.kind, { polling: "raf", timeout: 3000 }).catch(async error => {
    const text = await page.locator("body").innerText();
    assert.fail(`${label}: the question and fixed action must fit without routine scrolling. ${error.message}\n${text.slice(-2600)}`);
  });
  await handle.dispose();
}

/** Real player, fresh local guest, no external traffic or production data. */
export async function assertTheoryInteractionBrowser(browser, origin) {
  const subjects = await loadSubjects();
  const heart = subjects.find(subject => subject.id === "heart");
  const anatomyTopic = heart.topics.find(topic => topic.id === "heart-anatomy");
  const flowTopic = heart.topics.find(topic => topic.id === "blood-flow");
  const [anatomy, matching] = anatomyTopic.assessment;
  const [order, classify] = flowTopic.assessment;
  assert.equal(anatomy.kind, "anatomy");
  assert.equal(matching.kind, "match");
  assert.equal(order.kind, "order");
  assert.equal(classify.kind, "classify");
  const context = await browser.newContext({ viewport: desktop, serviceWorkers: "block", reducedMotion: "reduce" });
  await context.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
  const page = await context.newPage();
  page.setDefaultTimeout(12000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  const button = name => page.getByRole("button", { name, exact: true });
  const submit = () => page.getByTestId("learning-submit");
  const waitQuestion = question => page.getByTestId("learning-question-" + question.kind).getByRole("heading", { name: question.prompt, exact: true }).waitFor({ state: "visible" });
  const start = async (topic, subjectId = "heart") => {
    await page.goto(`${origin}/#/theory?subject=${subjectId}&topic=${topic.id}&test=1`);
    await button("Start emnetest").click();
    await waitQuestion(topic.assessment[0]);
  };
  const check = async correct => {
    await submit().click();
    await page.getByTestId("learning-feedback").getByText(correct ? "Korrekt" : "Se sammenhængen igen", { exact: true }).waitFor({ state: "visible" });
  };
  try {
    await mkdir("artifacts", { recursive: true });
    await page.goto(origin);
    await button("Fortsæt som gæst").click({ timeout: 30000 });
    await page.getByTestId("flash-home-menu").waitFor({ state: "visible" });
    await start(anatomyTopic);
    const anatomyScope = page.getByTestId("learning-question-anatomy");
    const selected = page.getByTestId("anatomy-selection");
    const marker = id => anatomyScope.getByTestId("anatomy-marker-" + id);
    const label = id => anatomyScope.getByTestId("anatomy-label-" + id);
    const letter = id => String.fromCharCode(65 + anatomy.regions.indexOf(id));
    const alternative = anatomy.regions.find(id => id !== anatomy.correct);
    assert.equal(await submit().isEnabled(), false);
    assert.equal(await selected.innerText(), "Intet område valgt");
    for (const id of anatomy.regions) assert.equal(await label(id).innerText(), letter(id), "Names must stay hidden before submission");
    await marker(alternative).click();
    assert.equal(await selected.innerText(), "Dit valg: område " + letter(alternative));
    assert.equal(await marker(alternative).getAttribute("aria-pressed"), "true");
    assert.equal(await label(alternative).getAttribute("aria-pressed"), "true");
    await page.getByTestId("anatomy-clear").click();
    assert.equal(await submit().isEnabled(), false, "Clearing an anatomical choice removes the draft");
    assert.equal(await marker(alternative).getAttribute("aria-pressed"), "false");
    await label(anatomy.correct).focus();
    await page.keyboard.press("Space");
    assert.equal(await selected.innerText(), "Dit valg: område " + letter(anatomy.correct));
    await button("Forstør illustration").click();
    const zoom = page.getByTestId("theory-art-dialog");
    await zoom.getByTestId("anatomy-enlarged-marker-" + alternative).click();
    await zoom.waitFor({ state: "hidden" });
    assert.equal(await selected.innerText(), "Dit valg: område " + letter(alternative), "The enlarged figure must update the same answer and close");
    await fits(page, anatomy, "Desktop anatomical selection");
    await page.setViewportSize(phone);
    await fits(page, anatomy, "Phone anatomical selection");
    assert.equal(await selected.innerText(), "Dit valg: område " + letter(alternative), "Responsive layout preserves anatomical selection");
    await page.screenshot({ path: "artifacts/theory-anatomy-selection-phone.png" });
    await page.setViewportSize({ width: 320, height: 568 });
    await label(alternative).scrollIntoViewIfNeeded();
    await label(alternative).focus();
    await page.keyboard.press("Space");
    assert.equal(await selected.innerText(), "Dit valg: område " + letter(alternative), "A small phone preserves the answer and keyboard selection");
    await page.waitForFunction(() => {
      const action = document.querySelector('[data-testid="learning-submit"]')?.getBoundingClientRect();
      return action && action.top >= 0 && action.bottom <= innerHeight + 1 && document.documentElement.scrollWidth <= innerWidth + 1;
    });
    await page.getByTestId("anatomy-clear").scrollIntoViewIfNeeded();
    await page.getByTestId("anatomy-clear").click();
    assert.equal(await submit().isEnabled(), false, "Small-phone correction remains reachable above the fixed action");
    await label(alternative).click();
    await page.setViewportSize(phone);
    await fits(page, anatomy, "Phone anatomical selection after a short viewport");
    await check(false);
    assert.match(await anatomyScope.innerText(), new RegExp("Du valgte " + letter(alternative)));
    assert.match(await anatomyScope.innerText(), /Korrekt:/);
    await page.getByTestId("learning-next").click();
    await waitQuestion(matching);

    const matchScope = page.getByTestId("learning-question-match");
    const row = id => matchScope.getByTestId("learning-pair-row-" + id);
    const value = id => matchScope.getByTestId("learning-pair-answer-" + id);
    const choice = id => matchScope.getByTestId("learning-pair-choice-" + id);
    const active = page.getByTestId("learning-pair-active");
    const status = page.getByTestId("learning-pair-status");
    const [first, second, third] = matching.left;
    const rightText = id => matching.right.find(option => option.id === id).text;
    const firstAnswer = matching.correct[first.id];
    const secondAnswer = matching.correct[second.id];
    assert.equal(await active.innerText(), first.text);
    assert.equal(await row(first.id).getAttribute("aria-pressed"), "true");
    assert.match(await status.innerText(), /0 af 3 par valgt/);
    await fits(page, matching, "Phone matching before interaction");
    await choice(firstAnswer).focus();
    await page.keyboard.press("Enter");
    assert.equal(await value(first.id).innerText(), rightText(firstAnswer), "An assigned value stays visible while working on the next pair");
    assert.equal(await row(first.id).evaluate(element => document.getElementById(element.getAttribute("aria-describedby"))?.textContent), rightText(firstAnswer), "The assigned pair is also exposed as the button's accessible description");
    assert.equal(await active.innerText(), second.text);
    assert.equal(await row(first.id).getAttribute("aria-pressed"), "false");
    assert.equal(await row(second.id).getAttribute("aria-pressed"), "true");
    assert.equal((await row(first.id).innerText()).includes("✓"), false, "Assignment is not presented as a correctness verdict");
    assert.ok((await choice(firstAnswer).innerText()).includes("Valgt til " + first.text), "Reusing an occupied one-to-one choice is explained before selection");
    assert.ok((await choice(firstAnswer).evaluate(element => document.getElementById(element.getAttribute("aria-describedby"))?.textContent))?.includes("Valgt til " + first.text), "The reassignment notice is also available to assistive technology");
    await choice(firstAnswer).click();
    assert.equal(await value(first.id).innerText(), "Vælg svar");
    assert.equal(await value(second.id).innerText(), rightText(firstAnswer));
    assert.ok((await status.innerText()).includes("flyttet fra " + first.text));
    await page.getByTestId("learning-pair-undo").click();
    assert.equal(await value(first.id).innerText(), rightText(firstAnswer));
    assert.equal(await value(second.id).innerText(), "Vælg svar", "Undo restores both sides of a reassignment");
    assert.equal(await active.innerText(), second.text);
    assert.equal(await page.getByTestId("learning-pair-undo").count(), 0);
    await choice(secondAnswer).click();
    await choice(matching.correct[third.id]).click();
    assert.equal(await submit().isEnabled(), true);
    assert.equal(await active.count(), 0, "A completed board gives the learner a review state");
    await row(first.id).click();
    assert.equal(await choice(firstAnswer).getAttribute("aria-pressed"), "true");
    await fits(page, matching, "Phone editing a complete matching board");
    await page.screenshot({ path: "artifacts/theory-matching-phone.png" });
    await page.getByTestId("learning-pair-clear").click();
    assert.equal(await value(first.id).innerText(), "Vælg svar");
    assert.equal(await submit().isEnabled(), false);
    await page.getByTestId("learning-pair-undo").click();
    assert.equal(await value(first.id).innerText(), rightText(firstAnswer));
    assert.equal(await submit().isEnabled(), true);
    await page.setViewportSize(desktop);
    await fits(page, matching, "Desktop editing a complete matching board");
    assert.equal(await choice(firstAnswer).getAttribute("aria-pressed"), "true", "Resizing preserves the active pair and draft");
    // A compact layout can already fit inside the larger viewport before
    // React Native Web handles the resize. Wait for the desktop geometry,
    // not merely for the footer fit check, without relaxing the assertion.
    const sideBySide = await page.waitForFunction(({ leftId, rightId }) => {
      const left = document.querySelector(`[data-testid="${leftId}"]`)?.getBoundingClientRect();
      const right = document.querySelector(`[data-testid="${rightId}"]`)?.getBoundingClientRect();
      return Boolean(left && right && left.width > 0 && right.width > 0 && right.x >= left.x + left.width);
    }, { leftId: "learning-pair-row-" + first.id, rightId: "learning-pair-choice-" + firstAnswer }, { timeout: 3000, polling: "raf" });
    await sideBySide.dispose();
    const leftBox = await row(first.id).boundingBox();
    const rightBox = await choice(firstAnswer).boundingBox();
    assert.ok(rightBox.x >= leftBox.x + leftBox.width, "Desktop places the board beside the answer choices");
    await page.screenshot({ path: "artifacts/theory-matching-desktop.png" });
    assert.equal((await matchScope.innerText()).includes("Korrekt:"), false, "The answer key stays hidden before checking");
    // Deliberately exchange two pairs: feedback must identify their correction,
    // rather than only showing a global incorrect verdict or repeating all text.
    await choice(secondAnswer).click();
    await choice(firstAnswer).click();
    await check(false);
    assert.ok((await row(first.id).innerText()).includes("Korrekt: " + rightText(firstAnswer)));
    assert.ok((await row(second.id).innerText()).includes("Korrekt: " + rightText(secondAnswer)));
    assert.equal((await row(third.id).innerText()).includes("Korrekt:"), false);
    assert.equal(await row(first.id).isEnabled(), false);

    await start(flowTopic);
    for (const id of order.correct) await button(order.options.find(option => option.id === id).text).click();
    await check(true);
    await page.getByTestId("learning-next").click();
    await waitQuestion(classify);
    await page.setViewportSize(phone);
    const classifyScope = page.getByTestId("learning-question-classify");
    const category = id => classifyScope.getByTestId("learning-pair-choice-" + id);
    const assigned = id => classifyScope.getByTestId("learning-pair-answer-" + id);
    const duplicateCategory = classify.categories.find(option => Object.values(classify.correct).filter(id => id === option.id).length > 1);
    const shared = classify.items.filter(item => classify.correct[item.id] === duplicateCategory.id);
    for (const item of shared) {
      await classifyScope.getByRole("button", { name: "Vælg " + item.text, exact: true }).click();
      await category(duplicateCategory.id).click();
    }
    for (const item of shared) assert.equal(await assigned(item.id).innerText(), duplicateCategory.text, "Classifying several findings in one category must preserve all assignments");
    await fits(page, classify, "Phone classification in progress");
    for (const item of classify.items.filter(item => !shared.includes(item))) {
      await classifyScope.getByRole("button", { name: "Vælg " + item.text, exact: true }).click();
      await category(classify.correct[item.id]).click();
    }
    await check(true);

    // The full teaching description locates the cerebellum. It must remain
    // available for learning, without disclosing that answer inside the check.
    const nervous = subjects.find(subject => subject.id === "nervous");
    const neuroTopic = nervous.topics.find(topic => topic.steps.some(step => step.check?.id === "theory-neuro-cerebellum-location"));
    const neuroCheck = neuroTopic.steps.find(step => step.check?.id === "theory-neuro-cerebellum-location");
    const neuroTeaching = neuroTopic.steps.find(step => step.illustration?.id === neuroCheck.check.illustration);
    const neuroPath = `${origin}/#/theory?subject=${nervous.id}&topic=${neuroTopic.id}&step=`;
    const art = page.getByTestId("theory-art-" + neuroCheck.check.illustration);
    await page.goto(neuroPath + neuroTeaching.id);
    await art.waitFor({ state: "visible" });
    const teachingDescription = await art.getAttribute("aria-label");
    assert.match(teachingDescription, /lillehjernen ligger bagtil og forneden/i);
    await page.goto(neuroPath + neuroCheck.id);
    await waitQuestion(neuroCheck.check);
    const neutralDescription = await art.getAttribute("aria-label");
    assert.doesNotMatch(neutralDescription, /lillehjerne|cerebellum|bagtil/i, "The accessible image description cannot locate the requested structure");
    await button("Forstør illustration").click();
    const neuroZoom = page.getByTestId("theory-art-dialog");
    assert.equal(await neuroZoom.getByTestId("theory-art-" + neuroCheck.check.illustration).getAttribute("aria-label"), neutralDescription);
    assert.equal((await neuroZoom.innerText()).includes(teachingDescription), false, "Zoom cannot expose the teaching answer before submission");
    await neuroZoom.getByTestId("anatomy-enlarged-marker-" + neuroCheck.check.correct).click();
    await neuroZoom.waitFor({ state: "hidden" });
    await check(true);
    assert.equal(await art.getAttribute("aria-label"), teachingDescription, "The complete teaching alternative is restored after submission");
    await button("Forstør illustration").click();
    await neuroZoom.getByText(teachingDescription, { exact: true }).waitFor({ state: "visible" });
    await page.keyboard.press("Escape");
    await neuroZoom.waitFor({ state: "hidden" });

    // Mobile decimal keyboards may omit minus. A sign control is present for
    // every numerical answer and changes the existing parser's input only.
    const renal = subjects.find(subject => subject.id === "renal");
    const balance = renal.topics.find(topic => topic.id === "renal-water-balance");
    await start(balance, renal.id);
    assert.equal(balance.assessment[0].kind, "number");
    const number = page.getByTestId("learning-number");
    const sign = page.getByTestId("learning-number-sign");
    await sign.click();
    assert.equal(await number.inputValue(), "-");
    assert.equal(await submit().isEnabled(), false, "A sign without a number cannot be submitted");
    await sign.click();
    assert.equal(await number.inputValue(), "");
    await number.fill("800,0");
    await sign.click();
    assert.equal(await number.inputValue(), "-800,0", "Sign selection preserves the Danish decimal comma");
    assert.equal(await sign.getAttribute("aria-pressed"), "true");
    assert.equal(await number.evaluate(element => element === document.activeElement), true, "The sign button returns focus to numeric entry");
    await sign.click();
    assert.equal(await number.inputValue(), "800,0", "The learner can change back to a positive answer");
    await sign.click();
    await fits(page, balance.assessment[0], "Phone signed numerical answer");
    await check(true);
    assert.equal(await sign.isEnabled(), false, "A submitted numerical answer cannot be changed");

    assert.deepEqual(errors, [], "The interaction journey must have no unhandled page errors");
    console.log("Theory interactions: anatomical selection without answer leakage, signed decimal input, keyboard/touch controls, visible matching pairs, disclosed reassignment, undo/clear, honest feedback, many-to-one classification and phone/desktop fit passed.");
  } catch (error) {
    await page.screenshot({ path: "artifacts/theory-interaction-failure.png", fullPage: true }).catch(() => {});
    console.error("Theory interaction failure", page.url(), (await page.locator("body").innerText().catch(() => "")).slice(-6500));
    throw error;
  } finally { await context.close(); }
}

async function standalone() {
  const root = resolve(process.env.THEORY_BROWSER_DIST || "dist");
  const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".ttf": "font/ttf", ".webp": "image/webp" };
  const server = createServer(async (request, response) => {
    try {
      const path = resolve(root, "." + decodeURIComponent(new URL(request.url, "http://127.0.0.1").pathname));
      if (path !== root && !path.startsWith(root + sep)) { response.writeHead(403).end(); return; }
      for (const candidate of [path, path + ".html", resolve(path, "index.html")]) {
        if (!(await stat(candidate).catch(() => null))?.isFile()) continue;
        response.writeHead(200, { "Content-Type": types[extname(candidate)] ?? "application/octet-stream" });
        response.end(await readFile(candidate)); return;
      }
      response.writeHead(404).end();
    } catch { response.writeHead(500).end(); }
  });
  await new Promise((ok, reject) => { server.once("error", reject); server.listen(0, "127.0.0.1", ok); });
  let browser;
  try {
    browser = await chromium.launch({ headless: true });
    await assertTheoryInteractionBrowser(browser, `http://127.0.0.1:${server.address().port}`);
  } finally { await browser?.close(); await new Promise(ok => server.close(ok)); }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  standalone().catch(error => { console.error(error); process.exitCode = 1; });
}
