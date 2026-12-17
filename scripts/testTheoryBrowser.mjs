import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";

export async function assertTheoryBrowser(browser, origin) {
  for (const viewport of [{ width: 320, height: 640 }, { width: 1280, height: 800 }]) {
    const context = await browser.newContext({ viewport, serviceWorkers: "block" });
    await context.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    const page = await context.newPage();
    const button = name => page.getByRole("button", { name, exact: true });
    const openFilter = async () => {
      await button("Filtrér lektioner").click();
      const dialog = page.getByTestId("theory-filter-dialog");
      await dialog.waitFor({ state: "visible" });
      return dialog;
    };
    const openLessonUrl = async id => {
      await page.goto(origin + "/#/theory?lesson=" + id);
      await page.getByTestId("theory-lesson").waitFor({ state: "visible", timeout: 30000 });
    };
    try {
      await page.goto(origin);
      await button("Fortsæt som gæst").click({ timeout: 30000 });
      await page.getByTestId("flash-home-group-core").getByRole("button", { name: /^Faglig teori(?:\.|$)/ }).click();
      // Canonical legacy route from learning/catalogue.ts; old bookmarks remain usable.
      await page.goto(origin + "/#/theory?archive=1");
      await page.getByTestId("theory-course-foundations").waitFor({ state: "visible" });
      assert.match(await page.getByTestId("theory-library").innerText(), /26 fagområder/);
      for (const close of ["Luk", "backdrop", "Escape"]) {
        const dialog = await openFilter();
        await dialog.getByRole("button", { name: "Elev. Valgt", exact: true }).waitFor({ state: "visible" });
        await dialog.getByRole("button", { name: "Alle", exact: true }).click();
        if (close === "Escape") await page.keyboard.press("Escape");
        else if (close === "backdrop") await page.getByTestId("theory-filter-dialog-backdrop").click({ position: { x: 3, y: 3 } });
        else await dialog.getByRole("button", { name: close, exact: true }).click();
        await dialog.waitFor({ state: "hidden" });
      }
      const allDialog = await openFilter();
      await allDialog.getByRole("button", { name: "Alle", exact: true }).click();
      await allDialog.getByRole("button", { name: "Vis lektioner", exact: true }).click();
      await allDialog.waitFor({ state: "hidden" });
      await mkdir("artifacts", { recursive: true });
      await page.screenshot({ path: "artifacts/theory-library-" + viewport.width + ".png" });
      if (viewport.width >= 850) {
        for (const title of ["Undersøgelse og behandling", "Sygdomme og patientgrupper", "Det præhospitale arbejde"]) await button(title + ". Vis").click();
        assert.equal(await page.locator('[data-testid^="theory-course-"]').count(), 26);
      }
      const elevDialog = await openFilter();
      await elevDialog.getByRole("button", { name: "Nulstil filtre", exact: true }).click();
      await elevDialog.getByRole("button", { name: "Vis lektioner", exact: true }).click();

      await page.getByTestId("theory-search").fill("væskebalance");
      await page.getByTestId("theory-result-renal-water").click();
      await page.getByTestId("theory-model-output").scrollIntoViewIfNeeded();
      assert.match(await page.getByTestId("theory-model-output").innerText(), /\+300/);
      await page.getByRole("slider", { name: "Indgift: drikke og infusion", exact: true }).focus();
      await page.keyboard.press("ArrowRight");
      assert.match(await page.getByTestId("theory-model-output").innerText(), /\+400/);
      await page.goBack();
      await page.getByTestId("theory-lesson-renal-water").waitFor({ state: "visible" });
      await page.goBack();
      await page.getByTestId("theory-result-renal-water").waitFor({ state: "visible" });
      await page.goForward();
      await page.getByTestId("theory-lesson-renal-water").waitFor({ state: "visible" });
      await page.goForward();
      await page.getByTestId("theory-lesson").waitFor({ state: "visible" });
      await button("Markér som læst").click();
      await button("Markér som ulæst").waitFor({ state: "visible" });
      await page.reload();
      await button("Markér som ulæst").waitFor({ state: "visible", timeout: 30000 });
      assert.match(page.url(), /lesson=renal-water/);
      await button("Tilbage til lektioner").click();
      await page.getByTestId("theory-lesson-renal-water").waitFor({ state: "visible" });
      await button("Tilbage til fag").click();
      const readDialog = await openFilter();
      await readDialog.getByRole("button", { name: "Læste", exact: true }).click();
      await readDialog.getByRole("button", { name: "Vis lektioner", exact: true }).click();
      await page.getByTestId("theory-search").fill("væskebalance");
      await page.getByTestId("theory-result-renal-water").waitFor({ state: "visible" });
      assert.equal(await page.locator('[data-testid^="theory-result-"]').count(), 1);

      await openLessonUrl("found-tissue-skin");
      assert.equal(await page.getByTestId("visual-area-selection").innerText(), "Intet område valgt");
      await page.getByRole("button", { name: "Område B", exact: true }).click();
      assert.equal(await page.getByTestId("visual-area-selection").innerText(), "Dit valg: område B");
      await button("Fjern valgt område").click();
      assert.equal(await button("Tjek placering").isEnabled(), false, "Clearing a legacy anatomy choice removes the draft");
      await button("Vælg område B").focus();
      await page.keyboard.press("Space");
      assert.equal(await button("Område B").getAttribute("aria-pressed"), "true");
      assert.equal(await page.getByTestId("visual-area-selection").innerText(), "Dit valg: område B");
      await button("Tjek placering").click();
      await page.getByTestId("theory-anatomy-legend").waitFor({ state: "visible" });
      assert.match(await page.getByTestId("theory-anatomy-legend").innerText(), /[Dd]ermis|[Ll]æderhud/);
      await page.getByTestId("theory-visual-check").scrollIntoViewIfNeeded();
      await page.screenshot({ path: "artifacts/theory-anatomy-" + viewport.width + ".png" });

      await openLessonUrl("clinical-drug-journey");
      assert.match(await page.getByTestId("theory-model-output").innerText(), /50/);
      await page.getByRole("slider", { name: "Tid efter dosen", exact: true }).focus();
      await page.keyboard.press("Home");
      assert.match(await page.getByTestId("theory-model-output").innerText(), /100/);
      await button("Nulstil model").click();
      assert.match(await page.getByTestId("theory-model-output").innerText(), /50/);

      await openLessonUrl("clinical-oxygen-delivery");
      assert.match(await page.getByTestId("theory-lesson").innerText(), /Paramediciner/);
      await page.getByRole("slider", { name: "Hæmoglobin i forhold til udgangspunktet", exact: true }).focus();
      await page.keyboard.press("ArrowLeft");
      assert.match(await page.getByTestId("theory-model-output").innerText(), /95/);
      await button("Kilder og faglig afgrænsning. Vis").click();
      assert.match(await page.getByTestId("theory-lesson").innerText(), /[Uu]afhængig faglig gennemgang/);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1), false);

      await openLessonUrl("cardiac-output");
      await button("Markér som læst").click();
      await button("Markér som ulæst").waitFor({ state: "visible" });
      await button("Træn 4 spørgsmål").click();
      await page.getByTestId("question-bank-lesson-focus").waitFor({ state: "visible" });
      assert.match(page.url(), /question-bank\?lesson=cardiac-output/);
      await page.reload();
      await page.getByTestId("question-bank-lesson-focus").waitFor({ state: "visible", timeout: 30000 });
      assert.equal(await page.getByTestId("question-bank-lesson-focus").innerText(), "Slagvolumen og minutvolumen");
      for (let i = 0; i < 4; i++) {
        await page.getByTestId("question-bank-choice-0").click();
        await button("Tjek svar").click();
        await page.getByTestId("question-bank-feedback").waitFor({ state: "visible" });
        await button(i === 3 ? "Se resultat" : "Næste spørgsmål").click();
      }
      await page.getByText("RESULTAT PR. EMNE", { exact: true }).waitFor({ state: "visible" });
      await button("Tilbage til lektion").click();
      await button("Markér som ulæst").waitFor({ state: "visible" });
      await button("Tilbage til lektioner").click();
      await button("Tilbage til fag").click();
      await button("Til forsiden").click();
      await page.getByTestId("flash-home-group-core").getByRole("button", { name: /^Spørgsmålsbank(?:\.|$)/ }).click();
      await page.getByTestId("question-bank-setup").waitFor({ state: "visible" });
      assert.equal(await page.getByTestId("question-bank-lesson-focus").count(), 0);
      const savedAttempts = await page.evaluate(async () => {
        const db = await new Promise((ok, fail) => { const r = indexedDB.open("flashmedic", 1); r.onsuccess = () => ok(r.result); r.onerror = () => fail(r.error); });
        try {
          const transaction = db.transaction("key-value", "readonly").objectStore("key-value");
          const [keys, values] = await Promise.all([transaction.getAllKeys(), transaction.getAll()].map(request => new Promise((ok, fail) => { request.onsuccess = () => ok(request.result); request.onerror = () => fail(request.error); })));
          return keys.reduce((sum, key, index) => String(key).startsWith("flashmedic:question-bank:v1:") ? sum + Object.values(JSON.parse(values[index])).reduce((n, value) => n + value.attempts, 0) : sum, 0);
        } finally { db.close(); }
      });
      assert.equal(savedAttempts, 4, "Focused QBank answers must use the existing durable progress record");
    } catch (error) {
      await mkdir("artifacts", { recursive: true });
      await page.screenshot({ path: "artifacts/theory-failure-" + viewport.width + ".png", fullPage: true }).catch(() => undefined);
      console.error("Theory browser failure", viewport, page.url(), (await page.locator("body").innerText().catch(() => "")).slice(0, 1800));
      throw error;
    } finally { await context.close(); }
  }
  console.log("Theory browser: level/read filters, cancellation, all courses, search, Back/Forward/reload, models, anatomy and completed focused QBank passed at 320px and 1280px.");
}
