import assert from "node:assert/strict";

/** Regression: progress follows level; list counts follow read/unread visibility. */
export async function assertTheoryProgressBrowser(browser, origin) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: "block" });
  await context.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
  const page = await context.newPage();
  const button = name => page.getByRole("button", { name, exact: true });
  const chooseFilter = async (level, reading) => {
    await button("Filtrér lektioner").click();
    const dialog = page.getByTestId("theory-filter-dialog");
    await dialog.waitFor({ state: "visible" });
    for (const choice of [level, reading].filter(Boolean)) {
      await dialog.getByRole("button", { name: new RegExp("^" + choice + "(?:\\. Valgt)?$") }).click();
    }
    await dialog.getByRole("button", { name: "Vis lektioner", exact: true }).click();
    await dialog.waitFor({ state: "hidden" });
  };
  const expectSummary = async text => {
    await page.getByText(text, { exact: true }).waitFor({ state: "visible" });
    assert.equal(await page.getByTestId("theory-progress-summary").innerText(), text);
  };
  try {
    await page.goto(origin);
    await button("Fortsæt som gæst").click({ timeout: 30000 });
    await page.getByTestId("flash-home-group-core").waitFor({ state: "visible" });
    // One Elev and both Behandler lessons are read using the normal save path.
    for (const id of ["renal-nephron", "renal-regulation", "renal-injury-acid-base"]) {
      await page.goto(origin + "/#/theory?lesson=" + id);
      await button("Markér som læst").click({ timeout: 30000 });
      await button("Markér som ulæst").waitFor({ state: "visible" });
    }
    await page.goto(origin + "/#/theory?archive=1");
    const renal = page.getByTestId("theory-course-renal");
    await renal.waitFor({ state: "visible", timeout: 30000 });
    await page.getByTestId("theory-progress-summary").filter({ hasText: /^Elev · 1\/\d+ læst$/ }).waitFor({ state: "visible" });
    const catalogue = (await page.getByTestId("theory-library").innerText()).match(/\d+ fagområder · \d+ lektioner/)?.[0];
    assert.ok(catalogue, "Library retains a total catalogue count");
    assert.match(await renal.innerText(), /3 lektioner · 1 læst/);
    await renal.click();
    await expectSummary("Elev · 1/3 læst");
    const progress = page.getByRole("progressbar");
    assert.equal(await progress.getAttribute("aria-valuenow"), "1");
    assert.equal(await progress.getAttribute("aria-valuemax"), "3");

    await chooseFilter(undefined, "Ulæste");
    await expectSummary("Elev · 1/3 læst");
    assert.equal(await page.locator('[data-testid^="theory-lesson-"]').count(), 2);
    await button("Tilbage til fag").click();
    assert.match(await renal.innerText(), /2 lektioner/);
    assert.doesNotMatch(await renal.innerText(), /· \d+ læst/);

    await chooseFilter(undefined, "Læste");
    assert.match(await renal.innerText(), /1 lektion · 1 læst/);
    await chooseFilter("Alle", "Alle lektioner");
    assert.match(await renal.innerText(), /5 lektioner · 3 læst/);
    assert.ok((await page.getByTestId("theory-library").innerText()).includes(catalogue));
    await renal.click();
    await expectSummary("Alle niveauer · 3/5 læst");
    await chooseFilter("Behandler", undefined);
    await expectSummary("Behandler · 2/2 læst");
    assert.equal(await progress.getAttribute("aria-valuenow"), "2");
    assert.equal(await progress.getAttribute("aria-valuemax"), "2");
    await chooseFilter("Paramediciner", undefined);
    assert.equal(await progress.count(), 0, "An empty level has no invalid progress ratio");
    console.log("Theory level/read-filter progress regression passed");
  } catch (error) {
    console.error("Theory progress failure", page.url(), (await page.locator("body").innerText().catch(() => "")).slice(0, 1800));
    throw error;
  } finally {
    await context.close();
  }
}
