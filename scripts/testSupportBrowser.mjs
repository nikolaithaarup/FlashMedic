import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";

export async function assertSupportBrowser(browser, origin, engine = "chromium") {
  for (const viewport of [{ width: 320, height: 568 }, { width: 390, height: 844 }, { width: 430, height: 932 }, { width: 768, height: 1024 }, { width: 1280, height: 800 }, { width: 1280, height: 540 }]) {
    const context = await browser.newContext({ viewport, serviceWorkers: "block" });
    const page = await context.newPage();
    const requests = [];
    let mode = "network";
    await context.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    await page.route("**/api/support", async route => {
      requests.push(route.request().postDataJSON());
      if (mode === "network") await route.abort();
      else if (mode === "rate") await route.fulfill({ status: 429, json: { error: "rate_limit" } });
      else if (mode === "unavailable") await route.fulfill({ status: 503, json: { error: "unavailable" } });
      else if (mode === "bad") await route.fulfill({ status: 200, json: { ok: true } });
      else await route.fulfill({ status: 200, json: { status: "received", reference: "1234567890abcdef12345678" } });
    });
    try {
      await page.goto(origin);
      await page.getByRole("button", { name: "Fortsæt som gæst", exact: true }).click({ timeout: 30000 });
      const nav = page.getByTestId(viewport.width >= 1100 ? "flash-desktop-navigation" : "flash-bottom-navigation");
      const go = name => nav.getByRole(viewport.width >= 1100 ? "button" : "tab", { name, exact: true }).click();
      await go("Kontakt");
      const category = page.getByTestId("flash-support-category");
      const message = page.getByRole("textbox", { name: "Besked", exact: true });
      const email = page.getByRole("textbox", { name: "E-mail til svar", exact: true });
      const send = page.getByTestId("flash-support-send");
      await category.waitFor();
      assert.equal(await category.locator("option").count(), 6);
      await send.click();
      assert.match(await page.getByTestId("flash-support-error").innerText(), /Vælg først/);
      assert.equal(requests.length, 0);
      await category.selectOption("idea");
      await message.fill("Syntetisk browserforslag");
      await email.fill("not-an-email");
      await send.click();
      assert.match(await page.getByTestId("flash-support-error").innerText(), /e-mailadressen/);
      assert.equal(requests.length, 0);
      await email.fill("tester@example.invalid");
      await go("Statistik"); await go("Kontakt");
      assert.equal(await category.inputValue(), "idea"); assert.equal(await message.inputValue(), "Syntetisk browserforslag"); assert.equal(await email.inputValue(), "tester@example.invalid");
      await mkdir("artifacts", { recursive: true });
      await message.scrollIntoViewIfNeeded();
      await page.screenshot({ path: `artifacts/support-${engine}-${viewport.width}-${viewport.height}.png` });
      // Standard-size phones and desktop must fit the main action without routine scrolling.
      if (viewport.height >= 800) {
        const box = await send.boundingBox(); assert.ok(box && box.y + box.height <= viewport.height, `Send action outside ${JSON.stringify(viewport)}: ${JSON.stringify(box)}`);
      }
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), true);
      for (const [failure, expected] of [["network", /Kontrollér forbindelsen/], ["rate", /for mange henvendelser/], ["unavailable", /midlertidigt utilgængelig/], ["bad", /kunne ikke bekræftes/]]) {
        mode = failure; await send.click(); await page.getByTestId("flash-support-error").getByText(expected).waitFor();
        assert.equal(await message.inputValue(), "Syntetisk browserforslag");
      }
      assert.equal(requests.length, 4);
      assert.ok(requests.every(item => item.requestId === requests[0].requestId));
      assert.equal(requests[0].category, "idea"); assert.equal(requests[0].email, "tester@example.invalid");
      assert.deepEqual(Object.keys(requests[0]).sort(), ["appVersion", "category", "email", "message", "platform", "requestId"]);
      mode = "success"; await send.click(); await page.getByTestId("flash-support-receipt").waitFor();
      assert.equal(requests[4].requestId, requests[0].requestId);
      assert.match(await page.getByTestId("flash-support-receipt").innerText(), /1234567890abcdef12345678/);
      await page.getByTestId("flash-support-new").click();
      assert.equal(await message.inputValue(), ""); assert.equal(await email.inputValue(), ""); assert.equal(await category.inputValue(), "");
      // Native HTML select keyboard interaction on web, and anonymous feedback without a reply address.
      await category.focus(); await category.press("ArrowDown");
      if (!(await category.inputValue())) await category.selectOption("other");
      await message.fill("Anden syntetisk besked"); await send.click(); await page.getByTestId("flash-support-receipt").waitFor();
      assert.equal(requests[5].email, ""); assert.notEqual(requests[5].requestId, requests[0].requestId);
      if (viewport.width === 1280 && viewport.height === 800) {
        await go("Flashcards");
        await page.getByRole("button", { name: "Blandede kort", exact: true }).click();
        await page.getByRole("button", { name: "Rapportér fejl", exact: true }).click();
        assert.equal(await category.inputValue(), "content");
        assert.match(await message.inputValue(), /Kort-ID: /);
        await page.getByRole("button", { name: "Tilbage til kortet", exact: true }).click();
        await page.getByRole("button", { name: "Rapportér fejl", exact: true }).waitFor();
      }
      console.log(`Support ${engine} ${viewport.width}x${viewport.height}: category, validation, draft, offline/429/503/malformed receipt, idempotent retry, success and optional email passed.`);
    } finally { await context.close(); }
  }
}
