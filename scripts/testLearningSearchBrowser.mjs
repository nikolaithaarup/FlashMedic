import assert from "node:assert/strict";

export async function assertLearningSearchBrowser(browser, origin) {
  for (const viewport of [{ width: 390, height: 844 }, { width: 1280, height: 800 }]) {
    const context = await browser.newContext({ viewport, hasTouch: viewport.width < 980, serviceWorkers: "block", reducedMotion: "reduce" });
    await context.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    try {
      await page.goto(origin);
      await page.getByRole("button", { name: "Fortsæt som gæst", exact: true }).click({ timeout: 30000 });
      await page.getByTestId("flash-home-group-core").getByRole("button", { name: /^Faglig teori(?:\.|$)/ }).click();
      const search = page.getByTestId("learning-library-search");
      await search.click();
      const dialog = page.getByTestId("learning-library-dialog");
      const input = dialog.getByTestId("learning-search-input");
      const results = dialog.getByTestId("learning-search-results");
      const raas = results.getByTestId("learning-topic-renal-hormonal-control");
      await input.fill("no-result-zzzz");
      await dialog.getByText("Ingen emner fundet. Prøv et andet søgeord.").waitFor();
      await input.fill("RAAS");
      await raas.waitFor();
      assert.equal(await results.locator('[data-testid^="learning-topic-"]').first().getAttribute("data-testid"), "learning-topic-renal-hormonal-control");
      await input.fill("renin angiotensin aldosteron");
      await raas.waitFor();
      const shell = await dialog.boundingBox();
      assert.ok(shell && shell.x >= 0 && shell.x + shell.width <= viewport.width + 1, "Search fits the viewport");
      const narrated = Boolean(process.env.EXPO_PUBLIC_NARRATION_PUBLIC_BASE || process.env.EXPO_PUBLIC_NARRATION_BATCH === "true");
      if (narrated) assert.equal(await raas.getByTestId("learning-narration-renal-hormonal-control").count(), 1);
      await raas.click();
      await page.getByTestId("learning-player").waitFor();
      assert.equal(new URL(page.url()).hash, "#/theory?subject=renal&topic=renal-hormonal-control");
      if (narrated) {
        await page.getByTestId("lesson-start-audio").waitFor();
        await page.getByTestId("lesson-start-silent").click();
      }
      await page.getByTestId("learning-step").waitFor();
      await page.getByRole("button", { name: "Gem emne", exact: true }).click();
      await page.getByRole("button", { name: "Fjern bogmærke", exact: true }).waitFor();
      await page.getByRole("button", { name: "Tilbage til emner", exact: true }).click();
      await page.getByRole("button", { name: "Til alle fag", exact: true }).click();
      await search.click();
      await input.fill("RAAS");
      await raas.click();
      await page.getByRole("button", { name: "Fjern bogmærke", exact: true }).waitFor();
      console.log("Learning search: " + viewport.width + "px, acronym/full name, existing lesson route, bookmark and " + (narrated ? "audio entry" : "silent entry") + " passed.");
    } finally { await context.close(); }
  }
}
