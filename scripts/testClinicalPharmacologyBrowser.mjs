import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

/** Exercises the actual offline card selection, answer reveal, and explanation dialog. */
export async function assertClinicalPharmacologyBrowser(browser, origin) {
  const cards = JSON.parse(await readFile(new URL("../Backend/data/subjects/farmakologi.json", import.meta.url), "utf8"))
    .filter(card => card.topic === "Patientens lægemidler" && card.subtopic === "Hjerte og kredsløb");
  assert.ok(cards.length >= 9);
  for (const viewport of [{ width: 320, height: 640 }, { width: 390, height: 844 }, { width: 1280, height: 800 }]) {
    const context = await browser.newContext({ viewport, reducedMotion: "reduce", serviceWorkers: "block" });
    await context.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    try {
      const button = name => page.getByRole("button", { name, exact: true });
      await page.goto(origin);
      await button("Fortsæt som gæst").click({ timeout: 30000 });
      await page.getByTestId("flash-home-group-core").getByRole("button", { name: /^Flashcards(?:\.|$)/ }).click();
      await page.getByRole("button", { name: /^Vælg selv/ }).click();
      const setup = page.getByTestId("flashcards-setup-dialog");
      await setup.getByRole("button", { name: "Farmakologi", exact: true }).click();
      await setup.getByRole("button", { name: "Patientens lægemidler - Hjerte og kredsløb", exact: true }).click();
      await setup.getByRole("button", { name: "Træn valgte emner", exact: true }).click();
      await button("Vis svar").waitFor();
      const matches = [];
      for (const card of cards) if (await page.getByText(card.question, { exact: true }).isVisible()) matches.push(card);
      assert.equal(matches.length, 1, "Only the selected clinical category is used");
      const [card] = matches;
      const explanation = button("Forklaring og kilder ↗");
      assert.equal(await explanation.count(), 0, "Explanations must not reveal answers early");
      await button("Vis svar").click();
      await page.getByText(card.answer, { exact: true }).waitFor();
      assert.notEqual(card.reviewStatus, "reviewed");
      await page.getByText("Under faglig gennemgang · kun til øvelse", { exact:true }).waitFor();
      await explanation.click();
      const dialog = page.getByTestId("flashcard-explanation-dialog");
      await dialog.getByText(card.rationale, { exact: true }).waitFor();
      await dialog.getByText(card.prehospitalRelevance, { exact: true }).waitFor();
      assert.equal(await dialog.getByRole("link").count(), card.references.length);
      const box = await dialog.boundingBox();
      assert.ok(box && box.x >= 0 && box.y >= 0 && box.x + box.width <= viewport.width + 1 && box.y + box.height <= viewport.height + 1, "Dialog fits the viewport");
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "No horizontal page overflow");
      await page.keyboard.press("1");
      assert.equal(await dialog.isVisible(), true, "Grading shortcut is suspended while details are open");
      await page.keyboard.press("Escape");
      await dialog.waitFor({ state: "hidden" });
      await page.getByText(card.answer, { exact: true }).waitFor();
      await explanation.click();
      await dialog.getByRole("button", { name: "Luk", exact: true }).click();
      await dialog.waitFor({ state: "hidden" });
      await button("Kunne").click();
      await button("Vis svar").waitFor();
      assert.equal(await explanation.count(), 0);
      assert.equal(await dialog.count(), 0);
      console.log(`Clinical pharmacology: selection, feedback, source dialog and progression passed at ${viewport.width}×${viewport.height}.`);
    } finally { await context.close(); }
  }
}
