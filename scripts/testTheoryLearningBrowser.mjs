import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdir, readFile, stat } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { runInNewContext } from "node:vm";
import { build } from "esbuild";
import { chromium } from "playwright";

const phone = { width: 390, height: 844 };
const desktop = { width: 1280, height: 800 };

// The UI is exercised through the exported app. The answer fixture comes from
// its real content, so changing a question cannot silently leave a stale key.
let fixture;
async function loadLearningFixture() {
  if (fixture) return fixture;
  const result = await build({
    stdin: { contents: `
      export { learningSubjects } from "./src/features/theory/learning/catalogue";
      export { illustrations } from "./src/features/theory/learning/illustrations";
    `, resolveDir: resolve("."), loader: "ts" },
    // Load only the registry metadata. The browser decodes the deployed bytes.
    loader: { ".png": "empty", ".jpg": "empty", ".jpeg": "empty" },
    bundle: true, write: false, format: "iife", globalName: "LearningBrowserData", platform: "node",
  });
  const scope = {};
  runInNewContext(result.outputFiles[0].text, scope);
  fixture = scope.LearningBrowserData;
  return fixture;
}

export async function loadSubjects() {
  return JSON.parse(JSON.stringify((await loadLearningFixture()).learningSubjects));
}

async function inViewport(page, locator, label) {
  await locator.waitFor({ state: "visible" });
  // React Native applies viewport changes after the browser resize. A visible
  // node may still have the previous layout, so require the same strict fit
  // and stable geometry across consecutive frames before accepting it.
  const deadline = Date.now() + 2000;
  let box, viewport, previous;
  let stableFrames = 0;
  while (Date.now() < deadline) {
    await page.evaluate(() => new Promise(resolveFrame => requestAnimationFrame(resolveFrame)));
    box = await locator.boundingBox();
    viewport = page.viewportSize();
    const fits = box && box.width > 0 && box.height > 0 && box.x >= -1 && box.y >= -1 &&
      box.x + box.width <= viewport.width + 1 && box.y + box.height <= viewport.height + 1;
    const stable = box && previous && ["x", "y", "width", "height"].every(key => Math.abs(box[key] - previous[key]) < 0.1);
    stableFrames = fits && stable ? stableFrames + 1 : 0;
    if (stableFrames >= 2) return;
    previous = box;
  }
  assert.fail(`${label}: did not settle fully inside the viewport: ${JSON.stringify({ box, viewport, stableFrames })}`);
}

async function scrollMetrics(locator) {
  return locator.evaluate(element => {
    let node = element.parentElement;
    while (node && !["auto", "scroll"].includes(getComputedStyle(node).overflowY)) node = node.parentElement;
    if (!node) return null;
    return { client: node.clientHeight, content: node.scrollHeight, top: node.scrollTop, overflow: getComputedStyle(node).overflowY };
  });
}

async function noRoutineScroll(page, label) {
  const dimensions = await scrollMetrics(page.getByTestId("learning-step"));
  assert.ok(dimensions && dimensions.client > 100, `${label}: the lesson must have a usable accessible viewport`);
  assert.ok(dimensions.content <= dimensions.client + 2, `${label}: a normal learning step should fit: ${JSON.stringify(dimensions)}`);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false, `${label}: horizontal overflow`);
  await inViewport(page, page.getByTestId("learning-next"), `${label}: next action`);
}

export async function imageLoaded(page, id) {
  const { width, height } = (await loadLearningFixture()).illustrations[id];
  const art = page.getByTestId("theory-art-" + id).first();
  await art.waitFor({ state: "visible" });
  // React Native Web can mount the visible wrapper one render before its img.
  // Resolve a live image locator so both a direct img and a nested img must attach.
  const image = art.and(page.locator("img")).or(art.locator("img")).first();
  const actual = await image.evaluate(async image => {
    await image.decode();
    return { connected: image.isConnected, complete: image.complete, width: image.naturalWidth, height: image.naturalHeight };
  });
  assert.deepEqual(actual, { connected: true, complete: true, width, height }, id + " must decode at its registered dimensions");
}

async function progress(page) {
  return page.evaluate(() => new Promise((ok, reject) => {
    const open = indexedDB.open("flashmedic", 1);
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const database = open.result;
      const transaction = database.transaction("key-value", "readonly");
      const request = transaction.objectStore("key-value").get("flashmedic:theory-course:v1:local-guest");
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        try { ok(request.result ? JSON.parse(request.result) : null); } catch (error) { reject(error); }
      };
      transaction.oncomplete = () => database.close();
    };
  }));
}

// Reusable narrow check so the real exported ECG step can also be inspected
// independently of the longer assessment/progress journey below.
export async function assertTheoryEcgTeachingBrowser(page, origin, step) {
  assert.equal(step.trace, "sinus-components", "The real lesson must request the sinus teaching trace");
  await page.setViewportSize(desktop);
  await page.goto(`${origin}/#/theory?subject=heart&topic=cardiac-cycle&step=${step.id}`);
  await page.getByTestId("learning-step").getByRole("heading", { name: step.title, exact: true }).waitFor({ state: "visible" });
  const trace = page.getByTestId("ecg-teaching-trace");
  const selector = id => trace.getByTestId("ecg-teaching-select-" + id);
  const explanation = trace.getByTestId("ecg-teaching-explanation");
  const explanationStarts = async prefix => {
    await page.waitForFunction(value => document.querySelector('[data-testid="ecg-teaching-explanation"]')?.textContent?.startsWith(value), prefix);
    await inViewport(page, explanation, "ECG component explanation");
  };
  const url = page.url();
  await inViewport(page, trace, "Desktop ECG teaching figure");
  assert.equal(await trace.locator("svg path").count(), 2, "The trace must show the source waveform and its highlighted component");
  assert.match(await trace.innerText(), /ikke et patient-EKG/);
  await explanationStarts("Atriernes depolarisering");

  // Graph selection and labelled buttons are equivalent controls. The graph's
  // pointer targets stay outside the tab order, leaving just the three buttons.
  await trace.getByTestId("ecg-teaching-region-qrs").click();
  await explanationStarts("Ventriklernes depolarisering");
  assert.equal(await selector("qrs").getAttribute("aria-pressed"), "true");
  await selector("p").click();
  await explanationStarts("Atriernes depolarisering");
  await selector("p").focus();
  await page.keyboard.press("Tab");
  assert.equal(await selector("qrs").evaluate(element => element === document.activeElement), true, "Tab from P reaches the QRS selector");
  await page.keyboard.press("Space");
  await explanationStarts("Ventriklernes depolarisering");
  await page.keyboard.press("Tab");
  assert.equal(await selector("t").evaluate(element => element === document.activeElement), true, "Tab from QRS reaches the T selector");
  await page.keyboard.press("Enter");
  await explanationStarts("Ventriklernes repolarisering");
  assert.equal(page.url(), url, "Using an ECG selector must not advance or leave the learning step");
  const highlightedPath = await trace.locator("svg path").nth(1).getAttribute("d");
  assert.ok(highlightedPath?.length > 100, "Selecting T must draw a real section of the sampled waveform");
  await noRoutineScroll(page, "1280×800 ECG step");
  await mkdir("artifacts", { recursive: true });
  await page.screenshot({ path: "artifacts/theory-learning-ecg-desktop.png" });

  for (const [label, viewport, screenshot] of [
    ["390×844 phone", phone, "artifacts/theory-learning-ecg-phone.png"],
    ["768×1024 tablet", { width: 768, height: 1024 }, "artifacts/theory-learning-ecg-tablet.png"],
    ["1024×768 tablet", { width: 1024, height: 768 }, null],
  ]) {
    await page.setViewportSize(viewport);
    await page.waitForFunction(() => !document.querySelector('[data-testid="flash-desktop-navigation"]'));
    await inViewport(page, trace, label + ": complete ECG figure");
    for (const id of ["p", "qrs", "t"]) await inViewport(page, selector(id), label + ": " + id + " selector");
    await explanationStarts("Ventriklernes repolarisering");
    assert.equal(await selector("t").getAttribute("aria-pressed"), "true", label + ": resizing preserves the selected component");
    assert.equal(await trace.locator("svg path").nth(1).getAttribute("d"), highlightedPath, label + ": resizing preserves the same sampled T-wave");
    await noRoutineScroll(page, label + ": ECG learning step");
    if (screenshot) await page.screenshot({ path: screenshot });
  }
  await page.setViewportSize(desktop);
  console.log("Theory ECG browser: P/QRS/T explanations, graph selection, keyboard buttons, retained selection and complete desktop/phone/tablet layouts passed.");
}

export async function assertTheoryCardiacModelBars(page) {
  const pulse = page.getByRole("slider", { name: "Puls", exact: true });
  const strokeVolume = page.getByRole("slider", { name: "Slagvolumen", exact: true });
  const settledBars = async value => {
    await page.waitForFunction(expected => document.querySelector('[data-testid="learning-model-output"]')?.textContent?.startsWith(expected), value.toLocaleString("da-DK"));
    // The text and inline percentage commit before the rendered bar catches up.
    // Read all three boxes in one animation frame and wait for the real widths,
    // preserving the exact common-scale contract rather than testing styles.
    const handle = await page.waitForFunction(expected => {
      const read = id => document.querySelector(`[data-testid="${id}"]`)?.getBoundingClientRect();
      const track = read("learning-model-bar-track");
      const reference = read("learning-model-reference-bar");
      const current = read("learning-model-value-bar");
      if (!track || !reference || !current || track.width <= 100) return false;
      if (Math.abs(current.width - track.width * expected / 19.2) > 0.25 ||
        Math.abs(reference.width - track.width * 5.6 / 19.2) > 0.25) return false;
      return { track: track.toJSON(), reference: reference.toJSON(), current: current.toJSON() };
    }, value, { polling: "raf", timeout: 2000 });
    try { return await handle.jsonValue(); } finally { await handle.dispose(); }
  };
  await pulse.press("End");
  await strokeVolume.press("End");
  for (let i = 0; i < 6; i++) await strokeVolume.press("ArrowLeft");
  // 160/min × 90 ml: above the old prematurely clamped scale.
  const { track, reference, current: intermediate } = await settledBars(14.4);
  assert.ok(track?.width > 100 && reference?.width > 0 && intermediate?.width > 0);
  assert.ok(Math.abs(intermediate.width / track.width - 14.4 / 19.2) < 0.01, "14.4 l/min occupies three quarters of the common scale");
  assert.ok(Math.abs(reference.width / intermediate.width - 5.6 / 14.4) < 0.01, "Reference/value bar lengths preserve the actual output ratio");
  await strokeVolume.press("End");
  const { current: maximum } = await settledBars(19.2);
  assert.ok(maximum.width > intermediate.width + track.width * 0.2, "The bar must keep increasing beyond 14.4 l/min");
  assert.ok(Math.abs(maximum.width - track.width) <= 1, "19.2 l/min reaches the full track at the maximum permitted inputs");
  assert.ok(Math.abs(reference.width / maximum.width - 5.6 / 19.2) < 0.01, "Reference and maximum output share the same scale");
  await page.getByTestId("learning-model").getByRole("button", { name: "Nulstil", exact: true }).click();
  const { reference: resetReference, current: reset } = await settledBars(5.6);
  assert.ok(Math.abs(reset.width - resetReference.width) <= 1, "Reset returns both bars to the same reference value");
}

async function assertTopicQuestionBankReturn(page, origin, current) {
  const button = name => page.getByRole("button", { name, exact: true });
  const params = () => new URLSearchParams(new URL(page.url()).hash.split("?")[1] ?? "");
  const result = page.getByTestId("learning-result");
  const resultUrl = page.url();
  const legacyId = current.legacyLessonIds[0];
  const originalAttempts = (await progress(page)).topics[current.id].attempts;
  const assertResult = async () => {
    await result.getByRole("heading", { name: "Gennemført", exact: true }).waitFor({ state: "visible" });
    assert.equal(params().get("subject"), "skin");
    assert.equal(params().get("topic"), current.id);
    assert.equal(params().get("test"), "1", "Return must restore the topic result rather than its first step or the legacy lesson");
  };
  const exitFocusedQuiz = async () => {
    await page.getByTestId("question-bank-lesson-focus").waitFor({ state: "visible" });
    await button("Afslut træning").click();
    await page.getByTestId("question-bank-lesson-setup").waitFor({ state: "visible" });
    await button("Tilbage til lektion").click();
  };
  await button("Træn emnet i Spørgsmålsbanken").click();
  await page.getByTestId("question-bank-lesson-focus").waitFor({ state: "visible" });
  assert.equal(params().get("lesson"), legacyId);
  assert.equal(params().get("returnSubject"), "skin");
  assert.equal(params().get("returnTopic"), current.id);
  assert.equal(params().get("returnTest"), "1");
  await page.goBack();
  await assertResult();
  await page.goForward();
  await page.getByTestId("question-bank-lesson-focus").waitFor({ state: "visible" });
  await page.reload();
  await exitFocusedQuiz();
  await assertResult();
  assert.deepEqual((await progress(page)).topics[current.id].attempts, originalAttempts, "QBank navigation and refresh preserve every completed theory attempt");

  for (const invalid of [
    { returnSubject: "heart", returnTopic: "heart-anatomy" }, // Existing topic, but it does not own this lesson.
    { returnSubject: "skin", returnTopic: "missing-topic" },
  ]) {
    const query = new URLSearchParams({ lesson: legacyId, ...invalid, returnTest: "1" });
    await page.goto(`${origin}/#/question-bank?${query}`);
    await exitFocusedQuiz();
    await page.getByTestId("theory-lesson").waitFor({ state: "visible" });
    assert.equal(params().get("lesson"), legacyId, "Invalid return context retains the original legacy-lesson fallback");
    assert.equal(params().has("subject"), false);
    assert.equal(await result.count(), 0, "Invalid context must not open an unrelated new topic result");
  }
  await page.goto(resultUrl);
  await assertResult();
  assert.deepEqual((await progress(page)).topics[current.id].attempts, originalAttempts);
  console.log("Theory QBank browser: focused lesson, Back/Forward, reload return to the same result, invalid-context fallback and unchanged attempt history passed.");
}

export async function assertTheoryLearningBrowser(browser, origin) {
  const subjects = await loadSubjects();
  const subject = id => subjects.find(item => item.id === id);
  const topic = id => subjects.flatMap(item => item.topics).find(item => item.id === id);
  const skin = topic("skin-layers");
  assert.ok(skin, "The skin pilot must be in the actual learning catalogue");
  const context = await browser.newContext({ viewport: phone, serviceWorkers: "block", reducedMotion: "reduce" });
  // This is a new, synthetic guest. Never call production auth, analytics or data.
  await context.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
  const page = await context.newPage();
  page.setDefaultTimeout(12000);
  const errors = [];
  const missingLocalResources = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("crash", () => errors.push("Chromium page crashed"));
  page.on("response", response => {
    if (new URL(response.url()).origin === origin && response.status() >= 400) {
      missingLocalResources.push({ status: response.status(), url: response.url() });
    }
  });
  const button = name => page.getByRole("button", { name, exact: true });
  const seen = new Set();
  let resizeChecked = false;
  let orderRemovalChecked = false;
  let completedProgressValue;
  let firstAssessmentPromptFocused;

  const waitStep = async step => {
    await page.getByTestId("learning-step").getByRole("heading", { name: step.title, exact: true }).waitFor({ state: "visible" });
    if (step.illustration) await imageLoaded(page, step.illustration.id);
  };
  const openStep = async (subjectId, topicId, stepId) => {
    await page.goto(`${origin}/#/theory?subject=${subjectId}&topic=${topicId}&step=${stepId}`);
    await waitStep(topic(topicId).steps.find(item => item.id === stepId));
  };
  const waitQuestion = async question => {
    await page.getByTestId("learning-question-" + question.kind).getByRole("heading", { name: question.prompt, exact: true }).waitFor({ state: "visible" });
  };

  const answerQuestion = async (question, { wrong = false, enlarged = false } = {}) => {
    await waitQuestion(question);
    if (question.id === skin.assessment[0].id && firstAssessmentPromptFocused === undefined) {
      firstAssessmentPromptFocused = await page.waitForFunction(() =>
        document.querySelector('[data-testid="learning-question-prompt"]') === document.activeElement,
      undefined, { timeout: 1000 }).then(handle => { void handle.dispose(); return true; }, () => false);
    }
    const scope = page.getByTestId("learning-question-" + question.kind);
    const choose = text => scope.getByRole("button", { name: text, exact: true }).click();
    seen.add(question.kind);
    const submit = page.getByTestId("learning-submit");
    assert.equal(await submit.isEnabled(), false, `${question.id}: an untouched answer cannot be submitted`);
    switch (question.kind) {
      case "anatomy": {
        await imageLoaded(page, question.illustration);
        const answer = wrong ? question.regions.find(id => id !== question.correct) : question.correct;
        if (enlarged) {
          await button("Forstør illustration").click();
          const dialog = page.getByTestId("theory-art-dialog");
          await inViewport(page, dialog, "Anatomy zoom dialog");
          await dialog.getByTestId("anatomy-enlarged-marker-" + answer).click();
          await dialog.waitFor({ state: "hidden" });
        } else await scope.getByTestId("anatomy-marker-" + answer).click();
        break;
      }
      case "choice":
        await choose(question.options.find(option => wrong ? option.id !== question.correct : option.id === question.correct).text);
        break;
      case "multi":
        for (const id of question.correct) await scope.getByRole("checkbox", { name: question.options.find(option => option.id === id).text, exact: true }).click();
        break;
      case "order":
        if (!orderRemovalChecked) {
          const first = question.options.find(option => option.id === question.correct[0]);
          await choose(first.text);
          await choose("Fjern trin 1: " + first.text);
          assert.equal(await submit.isEnabled(), false, "Removing an order choice must remove its answer");
          orderRemovalChecked = true;
        }
        for (const id of question.correct) await choose(question.options.find(option => option.id === id).text);
        break;
      case "match":
      case "classify": {
        const left = question.kind === "match" ? question.left : question.items;
        const right = question.kind === "match" ? question.right : question.categories;
        for (const item of left) {
          await choose("Vælg " + item.text);
          await choose(right.find(option => option.id === question.correct[item.id]).text);
        }
        break;
      }
      case "short": {
        const input = page.getByTestId("learning-short");
        const synonym = question.accepted?.find(value => value.toLocaleLowerCase("da-DK") !== question.correct.toLocaleLowerCase("da-DK")) ?? question.correct;
        await input.fill("  " + synonym.toLocaleUpperCase("da-DK") + ".  ");
        const url = page.url();
        await input.press("ArrowLeft");
        assert.equal(page.url(), url, "An arrow key in a text field must not leave the question");
        break;
      }
      case "number": {
        const input = page.getByTestId("learning-number");
        assert.equal(await scope.getByTestId("learning-number-sign").isVisible(), true, "Every numerical task exposes the same sign control, regardless of its correct answer");
        const answer = String(question.answer).replace(".", ",");
        await input.fill(answer + " ml");
        assert.equal(await submit.isEnabled(), false, "A number with a trailing unit must not be partially parsed");
        await input.fill(answer);
        if (!resizeChecked) {
          await page.setViewportSize(phone);
          await waitQuestion(question);
          assert.equal(await input.inputValue(), answer, "Desktop to phone resize retains the typed Danish decimal");
          await inViewport(page, submit, "Phone numeric submit action");
          await page.setViewportSize(desktop);
          await waitQuestion(question);
          assert.equal(await input.inputValue(), answer, "Phone to desktop resize retains the draft");
          resizeChecked = true;
        }
        break;
      }
      case "scale": {
        const steps = Math.round((question.answer - question.min) / question.step);
        const slider = scope.getByRole("slider", { name: "Indstil dit svar", exact: true });
        await slider.focus();
        await slider.press("Home");
        for (let i = 0; i < steps; i++) await slider.press("ArrowRight");
        if (!steps) await slider.press("Enter");
        break;
      }
      case "oral":
        await choose("Vis vurderingspunkter");
        assert.equal(await submit.isEnabled(), false, "Revealing oral criteria alone cannot mark the explanation complete");
        for (const point of question.points) await scope.getByRole("checkbox", { name: point, exact: true }).click();
        break;
      default: assert.fail("Uncovered question kind: " + question.kind);
    }
    await inViewport(page, submit, `${question.id}: fixed submit action`);
    await submit.click();
    const feedback = page.getByTestId("learning-feedback");
    await feedback.waitFor({ state: "visible" });
    const verdict = question.kind === "oral" ? "Din vurdering: punkterne er dækket" : wrong ? "Se sammenhængen igen" : "Korrekt";
    await feedback.getByText(verdict, { exact: true }).waitFor({ state: "visible" });
    await inViewport(page, page.getByTestId("learning-next"), `${question.id}: next after feedback`);
    await page.getByTestId("learning-next").click();
  };

  const runAssessment = async (subjectId, topicId) => {
    const current = topic(topicId);
    await page.goto(`${origin}/#/theory?subject=${subjectId}&topic=${topicId}&test=1`);
    await button("Start emnetest").click();
    for (const question of current.assessment) await answerQuestion(question);
    const result = page.getByTestId("learning-result");
    await result.waitFor({ state: "visible" });
    // A passing test alone does not silently complete unvisited learning steps.
    await result.getByRole("heading", { name: "I gang", exact: true }).waitFor({ state: "visible" });
    assert.match(await result.innerText(), /Du mangler at gennemføre/);
  };

  try {
    await mkdir("artifacts", { recursive: true });
    await page.goto(origin);
    await button("Fortsæt som gæst").click({ timeout: 30000 });
    const entry = page.getByTestId("flash-home-group-core").getByRole("button", { name: /^Faglig teori(?:\.|$)/ });
    await entry.waitFor({ state: "visible" });
    await entry.click();
    await page.getByTestId("learning-subject-skin").click();
    await page.getByTestId("learning-topic-skin-layers").click();
    await waitStep(skin.steps[0]);
    assert.equal(await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches), true);
    await noRoutineScroll(page, "390×844 introductory skin step");
    await page.screenshot({ path: "artifacts/theory-learning-phone.png" });

    await button("Illustrationens kilde og licens").click();
    const artDialog = page.getByTestId("theory-art-dialog");
    await inViewport(page, artDialog, "Licence dialog");
    assert.match(await artDialog.innerText(), /CC BY 4\.0/);
    assert.equal(await artDialog.getByRole("link").count(), 2);
    await page.keyboard.press("Escape");
    await artDialog.waitFor({ state: "hidden" });
    await button("Forstør illustration").click();
    await inViewport(page, artDialog.getByRole("button", { name: "Luk", exact: true }), "Image zoom close action");
    await artDialog.getByRole("button", { name: "Luk", exact: true }).click();
    await artDialog.waitFor({ state: "hidden" });
    await page.getByTestId("anatomy-marker-dermis").click();
    assert.ok((await page.getByTestId("illustration-detail").innerText()).length > 40, "A marker must explain the structure");

    await button("Gem emne").click();
    await button("Fjern bogmærke").waitFor({ state: "visible" });
    await page.getByTestId("learning-next").click();
    await waitStep(skin.steps[1]);
    assert.match(page.url(), new RegExp("step=" + skin.steps[1].id));
    await page.goBack();
    await page.getByTestId("learning-subject").waitFor({ state: "visible" });
    await page.goForward();
    await waitStep(skin.steps[1]);
    await page.reload();
    await waitStep(skin.steps[1]);
    await button("Fjern bogmærke").waitFor({ state: "visible" });
    await button("Tilbage til emner").click();
    await button("Til alle fag").click();
    await page.getByTestId("learning-bookmarks").click();
    const savedDialog = page.getByTestId("learning-library-dialog");
    await savedDialog.getByTestId("learning-topic-skin-layers").waitFor({ state: "visible" });
    await page.keyboard.press("Escape");
    await savedDialog.waitFor({ state: "hidden" });
    await page.getByTestId("learning-resume").click();
    await waitStep(skin.steps[1]);

    for (let i = 1; i < skin.steps.length; i++) {
      await waitStep(skin.steps[i]);
      if (skin.steps[i].check) await answerQuestion(skin.steps[i].check, { enlarged: true });
      else await page.getByTestId("learning-next").click();
    }
    for (let i = 0; i < skin.assessment.length; i++) await answerQuestion(skin.assessment[i], { wrong: i === 0 });
    const result = page.getByTestId("learning-result");
    await result.getByRole("heading", { name: "Øv videre", exact: true }).waitFor({ state: "visible" });
    assert.match(await result.innerText(), /2 af 3 automatisk rettede svar/);
    assert.match(await result.innerText(), /Egen vurdering: 1 af 1/);
    const failed = (await progress(page)).topics[skin.id];
    assert.equal(failed.attempts.length, 1);
    assert.equal(failed.attempts[0].results[0].correct, false);
    assert.deepEqual(new Set(failed.completedStepIds), new Set(skin.steps.map(step => step.id)));
    const firstAttempt = JSON.parse(JSON.stringify(failed.attempts[0]));
    const remediation = skin.steps.find(step => step.id === skin.assessment[0].revisitStepId);
    await result.getByRole("button").filter({ hasText: remediation.title }).waitFor({ state: "visible" });

    await button("Prøv emnetesten igen").click();
    for (const question of skin.assessment) await answerQuestion(question);
    await result.getByRole("heading", { name: "Gennemført", exact: true }).waitFor({ state: "visible" });
    assert.match(await result.innerText(), /3 af 3 automatisk rettede svar/);
    assert.match(await result.innerText(), /2 afsluttede forsøg er gemt/);
    const passed = (await progress(page)).topics[skin.id];
    assert.equal(passed.attempts.length, 2);
    assert.deepEqual(passed.attempts[0], firstAttempt, "The successful retry preserves the earlier completed attempt byte for byte");
    assert.ok(passed.attempts[1].results.every(answer => answer.correct));
    assert.equal(passed.attempts[1].results.filter(answer => answer.selfAssessed).length, 1);
    const bar = page.getByRole("progressbar", { name: "Gennemførte læringstrin i emnet", exact: true });
    completedProgressValue = await bar.getAttribute("aria-valuenow");
    await assertTopicQuestionBankReturn(page, origin, skin);
    await inViewport(page, button("Til emnerne"), "Completed topic exit action");
    await button("Til emnerne").click();
    await page.getByTestId("learning-topic-skin-layers").waitFor({ state: "visible" });
    assert.match(await page.getByTestId("learning-topic-skin-layers").innerText(), /Gennemført/);

    await page.setViewportSize(desktop);
    await openStep("skin", skin.id, skin.steps[0].id);
    const rail = page.getByTestId("flash-desktop-navigation");
    await inViewport(page, rail, "Persistent desktop navigation");
    assert.ok((await rail.boundingBox()).width <= 100, "The desktop sidebar stays compact inside a learning function");
    await noRoutineScroll(page, "1280×800 introductory skin step");
    await page.screenshot({ path: "artifacts/theory-learning-desktop.png" });
    await page.getByTestId("learning-step").getByRole("heading", { name: skin.steps[0].title, exact: true }).focus();
    await page.keyboard.press("ArrowRight");
    await waitStep(skin.steps[1]);
    await page.keyboard.press("ArrowLeft");
    await waitStep(skin.steps[0]);

    // The remaining subjects cover all supported interaction families through
    // the same real player: synonyms, multi-select, categorisation, decimal input,
    // a numerical scale, and a conventional clinical single-choice question.
    for (const [subjectId, topicId] of [["skin", "skin-sensation"], ["skin", "skin-burns"], ["heart", "cardiac-output"], ["heart", "blood"]]) {
      assert.ok(subject(subjectId)?.topics.some(item => item.id === topicId));
      await runAssessment(subjectId, topicId);
    }
    assert.deepEqual([...seen].sort(), ["anatomy", "choice", "classify", "match", "multi", "number", "oral", "order", "scale", "short"].sort());
    assert.equal(resizeChecked, true, "A typed answer must have crossed both responsive breakpoints");

    // Check an actual model, including its scope, rather than only static text.
    const outputModel = topic("cardiac-output").steps.find(step => step.model?.kind === "cardiac");
    await openStep("heart", "cardiac-output", outputModel.id);
    assert.match(await page.getByTestId("learning-model-output").innerText(), /5,6/);
    await page.getByRole("slider", { name: "Puls", exact: true }).press("ArrowRight");
    assert.match(await page.getByTestId("learning-model-output").innerText(), /5,95/);
    await assertTheoryCardiacModelBars(page);
    await button("Modellens antagelser").click();
    const modelDialog = page.getByTestId("learning-model-details");
    await modelDialog.getByText(/ikke behandlingsmål/).waitFor({ state: "visible" });
    await page.keyboard.press("Escape");
    await modelDialog.waitFor({ state: "hidden" });

    const ecgStep = topic("cardiac-cycle").steps.find(step => step.trace === "sinus-components");
    assert.ok(ecgStep, "Electrical activity must include the actual P/QRS/T teaching trace");
    await assertTheoryEcgTeachingBrowser(page, origin, ecgStep);

    // Smaller windows and enlarged text may scroll. They must never hide the
    // final paragraph or the fixed action behind an overflow:hidden container.
    await page.setViewportSize({ width: 320, height: 640 });
    await openStep("skin", skin.id, skin.steps[2].id);
    await page.getByTestId("learning-step").evaluate(root => {
      for (const element of root.querySelectorAll('[dir="auto"]')) {
        const style = getComputedStyle(element);
        element.style.fontSize = parseFloat(style.fontSize) * 1.5 + "px";
        const line = parseFloat(style.lineHeight);
        if (Number.isFinite(line)) element.style.lineHeight = line * 1.5 + "px";
      }
    });
    const dimensions = await scrollMetrics(page.getByTestId("learning-step"));
    assert.ok(dimensions?.content > dimensions?.client, "Enlarged text is allowed accessible vertical overflow in a small window");
    assert.ok(["auto", "scroll"].includes(dimensions.overflow));
    await button("Illustrationens kilde og licens").scrollIntoViewIfNeeded();
    await inViewport(page, button("Illustrationens kilde og licens"), "Small-window lower content");
    await inViewport(page, page.getByTestId("learning-next"), "Small-window fixed footer");
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false);
    await page.screenshot({ path: "artifacts/theory-learning-small-text.png" });
    assert.equal(completedProgressValue, String(skin.steps.length + 1), "Completed progress must expose its numeric value to assistive technology");
    assert.equal(firstAssessmentPromptFocused, true, "Beginning an assessment must move keyboard focus to its question prompt");
    assert.deepEqual(errors, [], "The theory journey must not cause unhandled page errors");
    console.log("Theory learning browser: full skin completion/retry, all 10 question formats, licensed images, resume/history, responsive drafts, physiology/ECG models, tablet layouts and accessible overflow passed.");
  } catch (error) {
    await mkdir("artifacts", { recursive: true });
    await page.screenshot({ path: "artifacts/theory-learning-failure.png", fullPage: true }).catch(() => {});
    console.error("Theory learning browser failed at", page.url());
    if (errors.length || missingLocalResources.length) console.error({ pageErrors: errors, missingLocalResources });
    console.error((await page.locator("body").innerText().catch(() => "")).slice(-7000));
    throw error;
  } finally {
    await context.close();
  }
}

// Importing the fixture creates no server or browser. Standalone execution uses
// an ephemeral localhost port so the repository's normal :4173 audit can run too.
async function runStandalone() {
  const root = resolve("dist");
  const types = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".ttf": "font/ttf", ".wav": "audio/wav", ".webp": "image/webp" };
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
    await assertTheoryLearningBrowser(browser, `http://127.0.0.1:${server.address().port}`);
  } finally {
    await browser?.close();
    await new Promise(ok => server.close(ok));
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  runStandalone().catch(error => { console.error(error); process.exitCode = 1; });
}
