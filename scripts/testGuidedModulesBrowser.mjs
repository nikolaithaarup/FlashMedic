import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { require as load } from "tsx/cjs/api";

// Run after the web export with node scripts/testBrowserAudit.mjs --guided-modules.
// The fixtures drive real UI controls. Independent numerical checks live in the
// calculation tests, separate from this navigation and rendering regression.
const { gasRound, gasSimulation } = load("../src/features/bloodGasTraining/gasRounds.ts", import.meta.url);
const { drugRound, drugSimulation } = load("../src/features/drugCalc/drugRounds.ts", import.meta.url);
const { gasLessons } = load("../src/features/bloodGasTraining/guidedGas.ts", import.meta.url);
const { bloodGasTrainingCases } = load("../src/features/bloodGasTraining/bloodGasTrainingCases.ts", import.meta.url);
const { bloodGasPatternTrainingCases } = load("../src/features/bloodGasTraining/bloodGasPatternTrainingCases.ts", import.meta.url);
const { drugLessons } = load("../src/features/drugCalc/guidedDrug.ts", import.meta.url);
const { shortTopicNames } = load("../src/features/drugCalc/drugCalcMenu.ts", import.meta.url);
const { DRUG_TOPICS } = load("../src/features/drugCalc/drugCalcContent.ts", import.meta.url);
const button = (root, name) => root.getByRole("button", { name, exact: typeof name === "string" });
const moduleEntry = (page, name) => button(page.getByTestId("flash-home-group-specialised"), name);
const stepView = (page, step) => page.getByTestId("module-step-" + step.id);

async function visibleAction(page, control) {
  await control.waitFor();
  const box = await control.boundingBox();
  const { width, height } = page.viewportSize();
  assert.ok(box && box.x >= -1 && box.x + box.width <= width + 1 && box.y >= -1 && box.y + box.height <= height + 1,
    "Action outside viewport " + JSON.stringify({ box, width, height }));
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "Horizontal overflow");
}

async function answerStep(page, step) {
  const q = step.check;
  const submit = page.getByTestId("module-submit");
  await visibleAction(page, submit);
  assert.ok(await submit.isDisabled(), "Incomplete answers should be blocked");
  const option = id => q.options.find(item => item.id === id).text;
  switch (q.kind) {
    case "numeric": {
      const field = page.getByTestId("drug-check-numeric");
      const decimal = q.answer.toLocaleString("da-DK", { maximumFractionDigits: q.decimals, useGrouping: false });
      await field.getByRole("textbox", { name: "Dit svar" }).fill(page.viewportSize().width < 700 ? decimal : decimal.replace(",", "."));
      assert.ok(await submit.isDisabled(), "A number alone is missing a unit");
      await button(field, q.unit).click();
      break;
    }
    case "syringe": {
      const slider = page.getByRole("slider", { name: "Sprøjtestempel" });
      for (let i = 0; i < Math.round(q.answer / q.spec.increment); i++) {
        if (page.viewportSize().width < 700) await button(page, /^Øg volumen med /).tap();
        else await slider.press("ArrowRight");
      }
      assert.equal(Number(await slider.getAttribute("aria-valuenow")), q.answer);
      break;
    }
    case "printout":
      await page.getByTestId("gas-row-" + q.correct).click();
      break;
    case "choice":
      await button(page.getByTestId("learning-question-choice"), option(q.correct)).click();
      break;
    case "multi":
      for (const id of q.correct) await page.getByRole("checkbox", { name: option(id), exact: true }).click();
      break;
    case "order":
      for (const id of q.correct) await button(page.getByTestId("learning-question-order"), option(id)).click();
      break;
    case "classify":
      for (const item of q.items) {
        await page.getByTestId("learning-pair-row-" + item.id).click();
        await page.getByTestId("learning-pair-choice-" + q.correct[item.id]).click();
      }
      break;
    default: assert.fail("Uncovered check " + q.kind);
  }
  await submit.click();
  const feedback = page.getByTestId("learning-feedback");
  await feedback.waitFor();
  assert.match(await feedback.innerText(), /Korrekt/);
  assert.ok((await feedback.textContent()).includes(q.explanation), step.id + " must keep the explanation visible");
  await stepView(page, step).waitFor();
}

async function completeRound(page, steps, { wrong = false, reload = false } = {}) {
  for (const [i, step] of steps.entries()) {
    await stepView(page, step).waitFor();
    if (i === 1 && reload) {
      await page.reload();
      await stepView(page, step).waitFor();
    }
    if (!i && wrong) {
      assert.equal(step.check.kind, "numeric");
      await page.getByTestId("drug-check-numeric").getByRole("textbox").fill("4500");
      await button(page.getByTestId("drug-check-numeric"), step.check.unit).click();
      await page.getByTestId("module-submit").click();
      await page.getByTestId("learning-feedback").getByText(/Tjek kommaet/).waitFor();
    } else await answerStep(page, step);
    await visibleAction(page, page.getByTestId("module-next"));
    await page.getByTestId("module-next").click();
  }
  const score = page.getByTestId("round-summary");
  await score.waitFor();
  assert.ok((await score.innerText()).includes((steps.length - Number(wrong)) + " af " + steps.length + " rigtige"));
}

async function exerciseGas(page, mode, sample) {
  const pattern = mode === "patterns";
  const screen = page.getByTestId(pattern ? "blood-gas-pattern-trainer-screen" : "blood-gas-value-trainer-screen");
  // Deliberately submit guesses here. Check that the shuffled practice case
  // reveals its explanation and waits for Next regardless of the grade.
  const lows = screen.getByRole("radio", { name: /(?:^|: )Lav$/ });
  await lows.first().waitFor();
  for (const row of await lows.all()) {
    assert.equal(await row.getAttribute("aria-checked"), "false");
    await row.click();
    assert.equal(await row.getAttribute("aria-checked"), "true");
  }
  if (!pattern) {
    for (const name of ["Acidæmi", "Overvejende metabolisk", "Primær metabolisk acidose"]) {
      const option = screen.getByRole("radio", { name, exact: true });
      await option.click();
      assert.equal(await option.getAttribute("aria-checked"), "true");
    }
  }
  await button(screen, "Tjek svar").click();
  const feedback = page.getByTestId(pattern ? "blood-gas-pattern-feedback" : "blood-gas-feedback");
  const reason = button(feedback, pattern ? /^Forklaring/ : /^Se begrundelse/);
  assert.equal(await reason.getAttribute("aria-expanded"), "true");
  await feedback.getByText(pattern ? sample.keyLearningPoint : "• " + sample.reasoning[0], { exact: true }).waitFor();
  await screen.getByText(/^Case 1 af /).waitFor();
  await button(feedback, "Næste case").click();
  await screen.getByText(/^Case 2 af /).waitFor();
  await feedback.waitFor({ state: "hidden" });
}

async function exerciseCalculation(page, topic) {
  const screen = page.getByTestId("drug-calc-practice-screen");
  const title = DRUG_TOPICS.find(item => item.id === topic).title;
  await screen.getByText(title, { exact: true }).waitFor();
  const currentTopic = screen.getByText(new RegExp("^" + shortTopicNames[topic] + " ·", "i"));
  await currentTopic.waitFor();
  if (topic !== "conversion" && topic !== "dilution") return;
  for (const field of await screen.getByRole("textbox").all()) await field.fill("1");
  await button(screen, "Tjek svar").click();
  const explanation = screen.getByText("Formel", { exact: true });
  await explanation.waitFor();
  await page.getByTestId("drug-question-number").filter({ hasText: /^Opgave 1 ·/ }).waitFor();
  await button(screen, "Næste opgave").click();
  await page.getByTestId("drug-question-number").filter({ hasText: /^Opgave 2 ·/ }).waitFor();
  await explanation.waitFor({ state: "hidden" });
  await currentTopic.waitFor();
}

async function completeCourse(page, lessons) {
  const seenModes = new Set();
  await page.getByTestId("module-start").click();
  for (const [index, lesson] of lessons.entries()) {
    await stepView(page, lesson.steps[0]).waitFor();
    assert.equal(new URLSearchParams(new URL(page.url()).hash.split("?")[1]).get("lesson"), lesson.id);
    if (index === 0) {
      await button(page, "Lektionens mål og kilder").click();
      const sources = page.getByTestId("module-sources");
      await sources.getByText(lesson.objective, { exact: true }).waitFor();
      assert.equal(await sources.getByRole("link").count(), lesson.sources.length);
      await button(sources, "Luk").click();
    }
    for (const [position, step] of lesson.steps.entries()) {
      await stepView(page, step).waitFor();
      const progress = page.getByRole("progressbar", { name: "Trin i lektionen" });
      assert.equal(Number(await progress.getAttribute("aria-valuenow")), position + 1);
      assert.equal(Number(await progress.getAttribute("aria-valuemax")), lesson.steps.length);
      if (step.gas) {
        await page.getByTestId("gas-printout").getByText(step.gas.sample, { exact: true }).waitFor();
        for (const [row, value] of step.gas.rows.entries()) {
          const text = await page.getByTestId("gas-row-" + value.id).textContent();
          assert.equal(text.includes("···"), row >= (step.gas.reveal ?? step.gas.rows.length), "Progressive reveal " + step.id);
        }
      }
      if (index === 0 && position === 1) {
        await page.getByTestId("module-exit").click();
        await page.getByTestId("module-progress").getByText(/^Fortsæt fra trin 2 af /).waitFor();
        await page.reload();
        await page.getByTestId("module-start").click();
        await stepView(page, step).waitFor();
      }
      if (step.check) await answerStep(page, step);
      const next = page.getByTestId("module-next");
      await visibleAction(page, next);
      await next.click();
    }
    const finish = page.getByTestId("module-finish");
    await finish.waitFor();
    const practice = page.getByTestId("module-round");
    assert.ok((await practice.innerText()).includes(lesson.practice.label));
    await practice.click();
    const round = lessons === drugLessons ? drugRound : gasRound;
    const wrong = lesson.id === "drug-units";
    await completeRound(page, round(lesson.id, 0), { wrong, reload: lesson.id === "gas-sample" });
    if (wrong) {
      await page.getByTestId("round-retry-missed").click();
      await completeRound(page, round(lesson.id, 1).slice(0, 1));
      await page.getByTestId("round-retry").click();
      await completeRound(page, round(lesson.id, 2));
    }
    await page.getByTestId("round-summary").getByText(/^Mestret/).waitFor();
    await page.getByTestId("round-free").click();
    const { mode } = lesson.practice;
    if (mode === "drug") {
      if (lesson.id === "drug-dilution") {
        await page.getByTestId("drug-question-number").waitFor();
        await page.reload();
      }
      await exerciseCalculation(page, lesson.practice.topics[0]);
    } else {
      const trainer = page.getByTestId(mode === "patterns" ? "blood-gas-pattern-trainer-screen" : "blood-gas-value-trainer-screen");
      if (mode === "values") await button(trainer, /^Kontekst/).click();
      const samples = mode === "patterns" ? bloodGasPatternTrainingCases : bloodGasTrainingCases;
      const prompt = await trainer.textContent();
      const sample = samples.find(item => lesson.practice.related.includes(item.id) && prompt.includes(item.scenario ?? item.clinicalContext));
      assert.ok(sample, "Expected a related first practice case for " + lesson.id);
      if (!seenModes.has(mode)) await exerciseGas(page, mode, sample);
    }
    seenModes.add(mode);
    await button(page, "Tilbage til teorien").first().click();
    await finish.waitFor();
    if (lesson.id === "drug-dilution") {
      // Reload clears the app-owned history depth. Leaving the module must
      // still reach Home instead of looping back into the completed lesson.
      await page.getByTestId("module-exit").click();
      await button(page, "Tilbage til forsiden").click();
      await moduleEntry(page, /^Lægemiddelregning/).click();
      await page.getByTestId("module-outline").click();
      await page.getByTestId("module-lesson-drug-dilution").click();
      await finish.waitFor();
    }
    if (index + 1 < lessons.length) await page.getByTestId("module-next-lesson").click();
  }
  await page.getByTestId("module-exit").click();
  await page.getByTestId("module-progress").getByText("Alle lektioner gennemført").waitFor();
  await page.getByTestId("module-simulation").click();
  const simulate = lessons === drugLessons ? drugSimulation : gasSimulation;
  await completeRound(page, simulate(0), { reload: lessons === drugLessons });
  await page.getByTestId("round-retry").click();
  await stepView(page, simulate(1)[0]).waitFor();
  await page.getByTestId("module-exit").click();
  await page.getByTestId("module-outline").click();
  await page.getByTestId("module-lesson-" + lessons[0].id).click();
  await page.getByTestId("module-replay").click();
  await stepView(page, lessons[0].steps[0]).waitFor();
  if (lessons === drugLessons) {
    // Correct magnitude with the wrong unit must not pass on replay.
    for (const step of lessons[0].steps.slice(0, -1)) {
      await stepView(page, step).waitFor();
      await page.getByTestId("module-next").click();
    }
    const field = page.getByTestId("drug-check-numeric");
    // Match the existing numeric fixtures: comma on touch, point on desktop.
    // Wait for React to reflect the typed value before selecting a unit. The
    // wrong-unit check must exercise grading, not WebKit's fill/blur timing.
    const input = field.getByRole("textbox", { name: "Dit svar" });
    const decimal = page.viewportSize().width < 700 ? "0,35" : "0.35";
    await input.fill(decimal);
    await button(field, "Ryd Dit svar").waitFor();
    assert.equal(await input.inputValue(), decimal);
    await button(field, "µg").click();
    assert.equal(await input.inputValue(), decimal);
    await page.getByTestId("module-submit").click();
    await page.getByTestId("learning-feedback").getByText(/Du valgte µg.*mg/).waitFor();
  }
  await page.getByTestId("module-exit").click();
  await button(page, "Tilbage til forsiden").click();
  await page.getByTestId("flash-home-menu").waitFor();
}

async function directGas(page) {
  await moduleEntry(page, /^VGAS & CRP/).click();
  const home = page.getByTestId("blood-gas-training-screen");
  await visibleAction(page, home.getByTestId("module-start"));
  for (const type of ["value", "pattern"]) {
    await page.getByTestId("start-blood-gas-" + type + "-trainer").click();
    const trainer = page.getByTestId("blood-gas-" + type + "-trainer-screen");
    await visibleAction(page, button(trainer, "Tilbage til VGAS & CRP"));
    await page.goBack();
    await home.waitFor();
  }
  await button(home, /^Opslagsværk/).click();
  await page.getByTestId("blood-gas-reference-screen").waitFor();
  assert.equal(new URL(page.url()).hash, "#/vgas/reference");
  await button(page, /^Lær værdierne/).click();
  await button(page, /^pH\./).click();
  await button(page, "Tilbage til VGAS & CRP").click();
}

async function checkDrugControls(page) {
  const practice = page.getByTestId("drug-calc-practice-screen");
  const fields = practice.getByRole("textbox");
  const check = button(practice, "Tjek svar");
  await visibleAction(page, check);
  assert.ok(await check.isDisabled());
  await fields.first().fill("1,2,3");
  assert.ok(await check.isDisabled(), "Malformed decimals must not unlock submission");
  for (const field of await fields.all()) await field.fill("1,5");
  await button(practice, "Vis hjælp").click();
  await visibleAction(page, page.getByTestId("drug-help-dialog"));
  await page.keyboard.press("Escape");
  await page.getByTestId("drug-help-dialog").waitFor({ state: "hidden" });

  const topics = page.getByTestId("drug-practice-topics");
  await button(practice, "Skift emner").click();
  await button(topics, "Enheder").click();
  await page.keyboard.press("Escape");
  await topics.waitFor({ state: "hidden" });
  await button(practice, "Skift emner").click();
  await button(topics, "Enheder").click(); // Cancelled selections must not stick.
  await button(topics, "Fortynding. Valgt").click();
  await button(topics, "Brug valgte emner").click();
  await practice.getByText(/^Fra næste opgave · /).waitFor();
  await practice.getByText(/^Fortynding · /i).waitFor();
  assert.equal(await fields.first().inputValue(), "1,5");
  await fields.last().press("Enter");
  await practice.getByTestId("drug-feedback").waitFor();
  await visibleAction(page, button(practice, "Næste opgave"));
  await button(practice, "Næste opgave").click();
  await practice.getByText(/^Enheder · /i).waitFor();
  await practice.getByText(/^Fra næste opgave · /).waitFor({ state: "hidden" });
  await practice.getByTestId("drug-feedback").waitFor({ state: "hidden" });
}

async function directDrug(page) {
  await moduleEntry(page, /^Lægemiddelregning/).click();
  const home = page.getByTestId("drug-calc-home-screen");
  await visibleAction(page, home.getByTestId("module-start"));
  await visibleAction(page, home.getByTestId("drug-open-training"));
  const [learn, train] = await Promise.all(["module-start", "drug-open-training"].map(id => home.getByTestId(id).boundingBox()));
  assert.ok(Math.abs(learn.width - train.width) <= 1 && Math.abs(learn.height - train.height) <= 1,
    "Practice and theory must be equally prominent");
  await button(home, /^Formler og eksempler/).click();
  await page.getByTestId("drug-calc-theory-screen").waitFor();
  assert.equal(new URL(page.url()).hash, "#/drug-calculation/theory");
  await button(page, /^Vælg emne/).click();
  await button(page.getByTestId("drug-reference-dialog"), "Tabletter").click();
  await button(page, "Tilbage til Lægemiddelregning").click();
  await page.getByTestId("drug-open-training").click();
  await page.getByTestId("drug-calc-training-screen").waitFor();
  assert.equal(new URL(page.url()).hash, "#/drug-calculation/train");
  for (const type of ["mixed", "topic", "custom"]) {
    if (type === "mixed") await button(page, "Start blandet træning").click();
    if (type === "topic") await page.getByTestId("drug-topic-basic").click();
    if (type === "custom") {
      await button(page, "Vælg selv emner").click();
      const dialog = page.getByTestId("drug-setup-dialog");
      await button(dialog, "Fortynding").click();
      await button(dialog, /^Start valgte emner/).click();
    }
    const expected = { mixed: "Alle emner", topic: "Enheder · Styrke · Procent", custom: "Fortynding" };
    await page.getByTestId("drug-calc-practice-screen").getByText(expected[type], { exact: true }).waitFor();
    await page.getByTestId("drug-question-number").waitFor();
    if (type === "custom") await checkDrugControls(page);
    await page.goBack();
    await page.getByTestId("drug-topic-basic").waitFor();
  }
  await page.goBack();
  await home.waitFor();
}

async function checkEkgRoutes(page, enabled) {
  await moduleEntry(page, /^EKG-træning/).click();
  assert.equal(await page.getByTestId("start-ekg-image-drill-button").isDisabled(), false);
  const routes = [];
  if (enabled) routes.push(["start-ekg-intro", "ekg-intro-screen", "intro"], ["start-ekg-guided", "ekg-rhythm-trainer-screen", "rhythm"]);
  for (const [entry, destination, path] of routes) {
    await page.getByTestId(entry).click();
    const silent = page.getByTestId("lesson-start-silent");
    await page.getByTestId(destination).or(silent).waitFor();
    if (await silent.isVisible()) await silent.click();
    await page.getByTestId(destination).waitFor();
    assert.equal(new URL(page.url()).hash, "#/ekg/" + path);
    await page.goBack();
    await page.getByTestId("ekg-training-menu").waitFor();
  }
  await button(page.getByTestId("ekg-training-menu"), /^Rytmespil/).click();
  await page.getByTestId("rhythm-mode-rounds").waitFor();
  await button(page, "Tilbage til EKG-træning").click();
  await button(page.getByTestId("ekg-theory-menu"), /^Opslagsværk/).click();
  await page.getByRole("textbox", { name: "Søg i EKG-opslagsværket" }).waitFor();
  await page.getByTestId("ekg-training-screen").getByText("Opslagsværk", { exact: true }).waitFor();
}

async function invalidLessonLinks(page, origin) {
  for (const [module, home, otherLesson] of [
    ["vgas", "blood-gas-training-screen", "drug-units"],
    ["drug-calculation", "drug-calc-home-screen", "gas-sample"],
  ]) {
    for (const suffix of ["", "?lesson=" + otherLesson]) {
      await page.goto(origin + "/#/" + module + "/learn" + suffix);
      await page.waitForURL(origin + "/#/" + module);
      await page.getByTestId(home).waitFor();
      assert.equal(new URL(page.url()).hash, "#/" + module);
      assert.equal(await page.getByTestId("module-player").count(), 0);
    }
    await page.reload();
    await page.getByTestId(home).waitFor();
    await button(page, "Tilbage til forsiden").click();
    await page.getByTestId("flash-home-menu").waitFor();
  }
  // The original practice URL has no lesson filter or previous answer.
  await page.goto(origin + "/#/drug-calculation/practice");
  const practice = page.getByTestId("drug-calc-practice-screen");
  await practice.getByText("Alle emner", { exact: true }).waitFor();
  assert.equal(await page.getByTestId("drug-question-number").count(), 0);
  await button(practice, /^Du træner/).click();
  const topics = page.getByTestId("drug-practice-topics");
  await button(topics, "Enheder").click();
  await button(topics, "Træn valgte emner").click();
  await page.getByTestId("drug-question-number").waitFor();
  await practice.getByText(/^Enheder · /i).waitFor();
}

export async function assertGuidedModulesBrowser(browser, origin, theoryEnabled) {
  for (const viewport of [{ width: 390, height: 844 }, { width: 1280, height: 800 }]) {
    const context = await browser.newContext({ viewport, hasTouch: viewport.width < 700, serviceWorkers: "block", reducedMotion: "reduce" });
    await context.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    try {
      await page.goto(origin);
      await button(page, "Fortsæt som gæst").click();
      await page.getByTestId("flash-home-menu").waitFor();
      assert.equal(await page.getByTestId("flash-home-admin").count(), 0);
      await page.goto(origin + "/#/admin");
      await page.waitForURL(origin + "/");
      await page.getByTestId("flash-home-menu").waitFor();
      assert.equal(await page.getByTestId("flash-home-admin").count(), 0);
      await page.goto(origin + "/");
      await directGas(page);
      await completeCourse(page, gasLessons);
      await directDrug(page);
      await completeCourse(page, drugLessons);
      await checkEkgRoutes(page, theoryEnabled);
      await invalidLessonLinks(page, origin);
      assert.deepEqual(errors, []);
      console.log("Guided modules passed", viewport.width, gasLessons.length + drugLessons.length, "lessons and linked practice, direct practice, reference and EKG");
    } catch (error) {
      await mkdir("artifacts", { recursive: true });
      await page.screenshot({ path: "artifacts/guided-modules-failure-" + viewport.width + ".png" }).catch(() => undefined);
      console.error("Guided modules", viewport.width, page.url(), (await page.locator("body").innerText().catch(() => "")).slice(0, 1300), errors);
      throw error;
    } finally { await context.close(); }
  }
}
