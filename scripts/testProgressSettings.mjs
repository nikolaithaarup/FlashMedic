import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { readFile } from "node:fs/promises";

// Exercise the public PWA with its actual profile gate, file picker, and
// IndexedDB. Deny every request except the locally exported application.
export async function assertProgressSettings(browser, origin, width = 375) {
  assert.match(origin, /^http:\/\/127\.0\.0\.1:\d+$/);
  const context = await browser.newContext({
    serviceWorkers: "block", acceptDownloads: true, reducedMotion: "reduce",
    viewport: { width, height: width < 500 ? 667 : 810 },
  });
  await context.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.setDefaultTimeout(18000);
  const click = name => page.getByRole("button", { name, exact: typeof name === "string" }).first().click();
  async function upload(data) {
    const selection = page.waitForEvent("filechooser");
    await click("Importér backup");
    await (await selection).setFiles({ name: "test.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(data)) });
  }
  try {
    await page.goto(origin);
    await click("Fortsæt som gæst");
    await page.getByTestId("flash-home-menu").waitFor();
    await click("Flashcards");
    await click(/Blandede kort/);
    await click("Vis svar");
    await click("Kunne ikke");
    await click("Sæt træning på pause");
    await page.getByRole("button", { name: /Fortsæt træning/ }).waitFor();
    await click("Flashcards");
    const replacement = page.waitForEvent("dialog").then(async dialog => {
      const message = dialog.message();
      await dialog.dismiss();
      return message;
    });
    await click(/Blandede kort/);
    assert.match(await replacement, /erstatte træningen på pause/);
    await click(/Mundtlig prøve/);
    const leaveExam = page.waitForEvent("dialog").then(async dialog => {
      const message = dialog.message();
      await dialog.accept();
      return message;
    });
    await click("Afslut træningen");
    assert.match(await leaveExam, /Prøven er ikke afsluttet/);
    await page.getByRole("button", { name: /Fortsæt træning/ }).waitFor();
    await click("Log ind med e-mail og synkroniser din fremgang");
    await page.getByTestId("flash-settings").waitFor();
    await click(/^Hvad bliver gemt/);
    await page.getByText(/kræver internet/).waitFor();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false);
    const download = page.waitForEvent("download");
    await click("Eksportér backup");
    const backup = JSON.parse(await readFile(await (await download).path(), "utf8"));
    assert.deepEqual(backup.owner, { uid: "local-guest", guest: true });
    assert.equal(backup.schemaVersion, 2);
    const cards = JSON.parse(backup.values["flashmedic:progress:v2:guest"]).local;
    assert.equal(cards.mistakes.length, 1);
    assert.ok(backup.values["flashmedic:training-checkpoint:v1:local-guest"]);
    assert.ok(!backup.values.flashmedic_profile && !backup.values.flashmedic_weekly_pending_results_v1);
    await upload({ ...backup, guestScope: "different-browser" });
    await page.getByText(/Import mislykkedes/).waitFor();
    await Promise.all([page.waitForEvent("load"), upload(backup)]);
    await page.getByTestId("flash-settings").waitFor();
    await page.goto(origin + "/?resume");
    await click(/Fortsæt træning/);
    await page.getByRole("button", { name: "Vis svar", exact: true }).waitFor();
    assert.deepEqual(errors, []);
    console.log("Settings backup, rejected foreign guest, local restore and resume passed at", width);
  } catch (error) {
    console.error((await page.locator("body").innerText().catch(() => "")).slice(0, 1250));
    throw error;
  } finally {
    await context.close();
  }
}
