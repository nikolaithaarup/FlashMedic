import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";

const desktop = { width: 1280, height: 800 };
const mobile = { width: 430, height: 780 };
const theoryPreview = (process.env.EXPO_PUBLIC_THEORY_PREVIEW === "true" || process.env.EXPO_PUBLIC_THEORY_RELEASE === "true");
const destinations = ["home", ...(theoryPreview?["theory"]:[]), "flashcards", "qbank", "cases", "ekg", "auscultation", "drug", "vgas", "challenges", "stats", "settings", "contact"];

/** Real offline guest UI; the caller owns the server, export and browser. */
export async function assertDesktopBrowser(browser, origin) {
  const context = await browser.newContext({ viewport: desktop, serviceWorkers: "block", reducedMotion: "reduce" });
  await context.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
  const page = await context.newPage();
  const button = name => page.getByRole("button", { name, exact: true });
  const nav = id => page.getByTestId("desktop-nav-" + id);
  const rail = page.getByTestId("flash-desktop-navigation");
  const toggle = page.getByTestId("desktop-nav-toggle");
  const text = async locator => (await locator.textContent()).replace(/\s+/g, " ").trim();

  async function expectRail(width) {
    await rail.waitFor({ state: "visible", timeout: 30000 });
    await page.waitForFunction(expected => {
      const element = document.querySelector('[data-testid="flash-desktop-navigation"]');
      return element && Math.abs(element.getBoundingClientRect().width - expected) < 1;
    }, width);
    const railBox = await rail.boundingBox();
    const bodyBox = await page.getByTestId("desktop-shell-body").boundingBox();
    assert.ok(railBox && bodyBox && bodyBox.x >= railBox.x + railBox.width - 1, "Content must start beside the rail");
    assert.ok(Math.abs(bodyBox.x + bodyBox.width - page.viewportSize().width) <= 2, "Content must use the remaining window width");
    assert.equal(await page.getByTestId("flash-bottom-navigation").count(), 0, "Desktop must not duplicate mobile navigation");
    for (const id of destinations) assert.equal(await nav(id).count(), 1, "Persistent destination: " + id);
    if (!theoryPreview) assert.equal(await nav("theory").count(),0,"Unfinished theory is not in the public rail");
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1), false, "No horizontal page overflow");
  }

  async function expectInViewport(locator) {
    await locator.scrollIntoViewIfNeeded();
    const box = await locator.boundingBox();
    const viewport = page.viewportSize();
    assert.ok(box && box.x >= -1 && box.y >= -1 && box.x + box.width <= viewport.width + 1 && box.y + box.height <= viewport.height + 1, "Control remains reachable inside the window: " + JSON.stringify(box));
  }

  async function resizeSession(assertState) {
    await page.setViewportSize(mobile);
    await rail.waitFor({ state: "hidden" });
    await assertState();
    await page.setViewportSize(desktop);
    await expectRail(72);
    await assertState();
  }

  try {
    await page.goto(origin);
    assert.equal(await page.title(), "FlashMedic", "Browser tab uses the branded title before sign-in");
    for (const size of [16, 32]) {
      const href = `/icons/favicon-${size}.png`;
      const icon = page.locator(`head link[rel="icon"][sizes="${size}x${size}"][href="${href}"]`);
      assert.equal(await icon.count(), 1, "Browser tab includes the correctly sized favicon");
      const response = await page.request.get(origin + href);
      assert.ok(response.ok(), "Favicon is served by the exported app");
      const bytes = await response.body();
      assert.equal(bytes.readUInt32BE(16), size);
      assert.equal(bytes.readUInt32BE(20), size);
    }
    await button("Fortsæt som gæst").click({ timeout: 30000 });
    assert.equal(await page.title(), "FlashMedic", "Browser title survives guest sign-in");
    await expectRail(224);
    for (const id of ["core", "specialised", "challenges"]) {
      await page.getByTestId("flash-home-group-" + id).waitFor({ state: "visible" });
    }

    // Branding is centered in the content pane, not in the window including the sidebar.
    async function expectCenteredBranding(isDesktop = true) {
      const body = isDesktop ? await page.getByTestId("desktop-shell-body").boundingBox() : { x: 0, width: page.viewportSize().width };
      const lockup = page.getByTestId(isDesktop ? "desktop-home-brand" : "mobile-home-brand");
      const brand = await lockup.boundingBox();
      // Resizing switches the mobile artwork after the rail disappears.
      // Measure both boxes in one frame, never across that layout change.
      const [mark, wordmark] = await lockup.evaluate(element =>
        ["home-brand-icon", "home-brand-wordmark"].map(id =>
          element.querySelector('[data-testid="' + id + '"]')?.getBoundingClientRect().toJSON()));
      const tagline = await page.getByTestId("flash-home-tagline").boundingBox();
      const footer = page.getByTestId("home-synapsestudio-footer");
      const label = footer.getByText("Part of", { exact: true });
      const link = footer.getByRole("link", { name: "Besøg SynapseStudio" });
      // The menu reflows above the footer at the responsive breakpoint.
      // Read both positions in one frame so they share the same origin.
      await Promise.all([label.waitFor({ state: "visible" }), link.waitFor({ state: "visible" })]);
      const [part, logo] = await page.evaluate(nodes =>
        nodes.map(node => node.isConnected && node.getBoundingClientRect().toJSON()),
        await Promise.all([label.elementHandle(), link.elementHandle()]));
      assert.ok(body && brand && mark && wordmark && tagline && part && logo);
      const center = body.x + body.width / 2;
      for (const [label, box] of Object.entries({ brand, mark, wordmark, tagline, part, logo })) {
        const x = box.x + box.width / 2;
        assert.ok(Math.abs(center - x) <= 3, label + " must be centered in the content pane: " + x + " vs " + center);
      }
      // BrandLockup uses a small negative margin to align the transparent artwork.
      assert.ok(mark.y + mark.height <= wordmark.y + 5, "Infinity mark must be above the wordmark");
      assert.ok(part.y + part.height <= logo.y + 1, "Part of must be above the studio logo");
    }
    await expectCenteredBranding();
    for (const [id, label] of [["theory","FAGLIG TRÆNING"],["ekg","SPECIALISERET TRÆNING"]]) {
      const sectionColor = await page.getByText(label, { exact: true }).evaluate(el => getComputedStyle(el).color);
      const sidebarColor = await page.getByTestId("desktop-nav-group-" + id).evaluate(el => getComputedStyle(el).color);
      assert.equal(sidebarColor, sectionColor, "Sidebar group labels use the same teal as home headings");
    }

    const iconPairs = [...(theoryPreview ? [["theory","theory"]] : []), ["flashcards","flashcards"], ["question-bank","qbank"], ["cases","cases"], ["ekg","ekg"], ["auscultation","auscultation"], ["drug","drug"], ["vgas","vgas"], ["weekly","challenges"]];
    const iconAppearance = locator => locator.evaluate(el => ({ glyph: el.textContent, color: getComputedStyle(el).color }));
    const savedIcons = new Map();
    for (const [cardId, sidebarId] of iconPairs) {
      const cardIcon = page.getByTestId("home-nav-icon-" + cardId);
      const sidebarIcon = page.getByTestId("desktop-nav-icon-" + sidebarId);
      await cardIcon.waitFor({ state: "visible" });
      const appearance = await iconAppearance(cardIcon);
      assert.ok(appearance.glyph, "Icon must render: " + cardId);
      assert.equal(appearance.color, "rgb(168, 185, 196)", "Inactive icon uses blue-grey");
      assert.deepEqual(await iconAppearance(sidebarIcon), appearance, "Home and sidebar share each icon: " + cardId);
      savedIcons.set(cardId, appearance);
    }
    assert.equal((await iconAppearance(page.getByTestId("desktop-nav-icon-home"))).color, "rgb(94, 234, 212)", "Active navigation stays teal");
    // Both pointer hover and keyboard focus reveal compact destination labels.
    await toggle.click();
    await expectRail(72);
    await expectCenteredBranding();
    // The same vertical branding survives the mobile breakpoint and back.
    await page.setViewportSize(mobile);
    await rail.waitFor({ state: "hidden" });
    await expectCenteredBranding(false);
    for (const [cardId] of iconPairs) assert.deepEqual(await iconAppearance(page.getByTestId("home-nav-icon-" + cardId)), savedIcons.get(cardId), "Mobile home keeps the same icons");
    await page.setViewportSize(desktop);
    await expectRail(72);
    await expectCenteredBranding();
    await nav("qbank").hover();
    const tooltip = page.getByTestId("desktop-nav-tooltip");
    await tooltip.getByText("Spørgsmålsbank", { exact: true }).waitFor({ state: "visible" });
    const tooltipBox = await tooltip.boundingBox();
    const compactBox = await rail.boundingBox();
    assert.ok(tooltipBox && compactBox && tooltipBox.x >= compactBox.x + compactBox.width, "Compact tooltip is outside the scrollable rail");
    await page.mouse.move(450, 30);
    await nav("ekg").focus();
    await tooltip.getByText("EKG", { exact: true }).waitFor({ state: "visible" });
    await page.keyboard.press("Tab");
    assert.equal(await nav("auscultation").evaluate(element => element === document.activeElement), true);
    await tooltip.getByText("Auskultation", { exact: true }).waitFor({ state: "visible" });
    await page.keyboard.press("Tab");
    assert.equal(await nav("drug").evaluate(element => element === document.activeElement), true, "Compact controls follow the visible module order by keyboard");
    await page.keyboard.press("Shift+Tab");
    assert.equal(await nav("auscultation").evaluate(element => element === document.activeElement), true);
    await page.keyboard.press("Shift+Tab");
    assert.equal(await nav("ekg").evaluate(element => element === document.activeElement), true);
    await page.keyboard.press("Enter");
    await page.getByTestId("ekg-training-menu").waitFor({ state: "visible" });
    await expectRail(224);

    // Resetting the current module must not add another copy of its URL.
    const ekgHistory = await page.evaluate(() => ({ length: history.length, depth: history.state?.depth }));
    for (let i = 0; i < 2; i++) {
      await nav("ekg").click();
      await page.getByTestId("ekg-training-menu").waitFor({ state: "visible" });
    }
    assert.deepEqual(await page.evaluate(() => ({ length: history.length, depth: history.state?.depth })), ekgHistory);
    await page.goBack();
    await page.getByTestId("flash-home-menu").waitFor({ state: "visible" });
    assert.equal(new URL(page.url()).hash, "", "A single Back returns Home after repeated EKG selection");
    await expectRail(224);

    // Sidebar navigation remounts screens, while the parent-owned draft survives.
    const draft = "Desktopnavigation: denne besked skal bevares.";
    await nav("contact").click();
    await page.getByRole("textbox", { name: "Besked", exact: true }).fill(draft);
    await nav("stats").click();
    await page.getByTestId("flash-statistics").waitFor({ state: "visible" });
    await expectRail(224);
    await nav("contact").click();
    assert.equal(await page.getByRole("textbox", { name: "Besked", exact: true }).inputValue(), draft);

    // QBank compacts only once a deck is active; toggling/resizing keeps its answer.
    await nav("qbank").click();
    await page.getByTestId("question-bank-setup").waitFor({ state: "visible" });
    await expectRail(224);
    await button("Hurtig træning · 10 spørgsmål").click();
    await page.getByTestId("question-bank-session").waitFor({ state: "visible" });
    await expectRail(72);
    const prompt = await text(page.getByTestId("question-bank-prompt"));
    await page.getByTestId("question-bank-choice-0").click();
    await button("Tjek svar").click();
    await page.getByTestId("question-bank-feedback").waitFor({ state: "visible" });
    const feedback = await text(page.getByTestId("question-bank-feedback"));
    const assertBankAnswer = async () => {
      assert.equal(await text(page.getByTestId("question-bank-prompt")), prompt);
      assert.equal(await text(page.getByTestId("question-bank-feedback")), feedback);
      await button("Næste spørgsmål").waitFor({ state: "visible" });
    };
    await toggle.click();
    await expectRail(224);
    await assertBankAnswer();
    await toggle.click();
    await expectRail(72);
    await resizeSession(assertBankAnswer);
    await nav("vgas").click();
    await page.getByTestId("vgas-training-menu").waitFor({ state: "visible" });
    await expectRail(224);
    await nav("qbank").click();
    await page.getByTestId("question-bank-setup").waitFor({ state: "visible" });
    assert.equal(await page.getByTestId("question-bank-session").count(), 0, "Sidebar returns to the module landing");

    // The global flashcard state and revealed card survive the breakpoint too.
    await nav("flashcards").click();
    await button("Blandede kort").click();
    await button("Vis svar").click();
    await page.getByText("SVAR", { exact: true }).waitFor({ state: "visible" });
    await button("Kunne").waitFor({ state: "visible" });
    await expectRail(72);
    const answerSurface = () => page.getByText("SVAR", { exact: true }).locator("..");
    const revealedCard = await text(answerSurface());
    assert.ok(revealedCard.length > 10, "The visible card includes its question and answer");
    await resizeSession(async () => {
      await button("Kunne").waitFor({ state: "visible" });
      assert.equal(await text(answerSurface()), revealedCard);
    });
    await nav(theoryPreview?"theory":"home").click();
    await page.getByTestId(theoryPreview?"theory-library":"flash-home-menu").waitFor({ state: "visible" });
    await expectRail(224);
    await nav("flashcards").click();
    await button("Blandede kort").waitFor({ state: "visible" });

    // A selected case registers focus; its unsubmitted input remains untouched.
    await nav("cases").click();
    const cases = page.getByTestId("patient-cases-screen");
    await cases.getByRole("button", { name: /^Elev\./ }).click();
    await cases.getByRole("textbox", { name: "Søg i patientcases", exact: true }).fill("Forvirret ved morgenbordet");
    await cases.getByRole("button", { name: "Forvirret ved morgenbordet", exact: true }).click();
    const caseAnswer = page.getByRole("textbox", { name: "Skriv kort fagligt svar", exact: true });
    await caseAnswer.fill("Blodsukker");
    await expectRail(72);
    await resizeSession(async () => assert.equal(await caseAnswer.inputValue(), "Blodsukker"));
    const confirmCaseExit=page.waitForEvent("dialog");
    const leaving=nav("ekg").click();
    const warning=await confirmCaseExit;
    assert.match(warning.message(),/ikke gemt/);
    await warning.accept();
    await leaving;
    await expectRail(224);

    // EKG game is an internal view, so this covers Screen's focus registration.
    await page.getByTestId("ekg-training-menu").getByRole("button", { name: /^Rytmespil\./ }).click();
    await page.getByTestId("rhythm-mode-rounds").click();
    await page.getByTestId("difficulty-behandler").click();
    await page.getByTestId("difficulty-start").click();
    await page.getByText("Hvilken rytme ser du?", { exact: true }).waitFor({ state: "visible" });
    await expectRail(72);
    await button("Pause").click();
    await button("Afspil").waitFor({ state: "visible" });
    await nav("drug").click();
    await page.getByTestId("drug-calc-home-screen").waitFor({ state: "visible" });
    await expectRail(224);
    await nav("ekg").click();
    await page.getByTestId("ekg-training-menu").waitFor({ state: "visible" });
    assert.equal(await page.getByTestId("ekg-rhythm-game-screen").count(), 0, "Sidebar opens EKG's landing after an internal game");

    // A short desktop window must scroll its rail independently, including utilities.
    await page.setViewportSize({ width: 1440, height: 420 });
    await expectRail(224);
    for (const [id, screenId] of [["stats", "flash-statistics"], ["settings", "flash-settings"], ["contact", "flash-contact-screen"]]) {
      await expectInViewport(nav(id));
      await nav(id).click();
      await page.getByTestId(screenId).waitFor({ state: "visible" });
      await expectRail(224);
    }
    await expectInViewport(nav("home"));
    await nav("home").click();
    await page.getByTestId("flash-home-menu").waitFor({ state: "visible" });
    await expectRail(224);
    console.log("Desktop browser: persistent 224/72px rail, pointer/keyboard tooltips, four training compaction paths, preserved session state across breakpoints, module return, contact draft and short-window utilities passed.");
  } catch (error) {
    await mkdir("artifacts", { recursive: true });
    await page.screenshot({ path: "artifacts/desktop-browser-failure.png", fullPage: true }).catch(() => undefined);
    console.error("Desktop browser failure", page.viewportSize(), page.url(), (await page.locator("body").innerText().catch(() => "")).slice(0, 1800));
    throw error;
  } finally {
    await context.close();
  }
}

// Exercise the actual grouped destinations on both sides of the rail breakpoint.
export async function assertHomeRows(browser, origin) {
  const context = await browser.newContext({ viewport: desktop, serviceWorkers: "block", reducedMotion: "reduce" });
  await context.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
  try {
    const page = await context.newPage();
    await page.goto(origin);
    await page.getByRole("button", { name: "Fortsæt som gæst", exact: true }).click();
    const menu = page.getByTestId("flash-home-menu");
    const rows = menu.getByRole("button");
    for (const viewport of [desktop, { width: 320, height: 640 }, { width: 390, height: 844 }, mobile]) {
      await page.setViewportSize(viewport);
      await page.getByTestId(viewport.width === 1280 ? "desktop-home-brand" : "mobile-home-brand").waitFor();
      await menu.getByTestId("home-nav-icon-weekly").waitFor();
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await rows.count(), theoryPreview ? 9 : 8);
      const issues = await rows.evaluateAll(nodes => nodes.flatMap(row => {
        const bounds = row.getBoundingClientRect();
        const icon = row.querySelector('[data-testid^="home-nav-icon-"]');
        const stripe = [...row.children].some(child => {
          const box = child.getBoundingClientRect();
          return getComputedStyle(child).position === "absolute" && box.width <= 5 && box.height > 8;
        });
        return stripe || !icon || getComputedStyle(icon).color !== "rgb(168, 185, 196)" ||
          getComputedStyle(row).borderLeftWidth !== "0px" || bounds.height < 44 ||
          bounds.left < -1 || bounds.right > innerWidth + 1 || row.scrollWidth > row.clientWidth + 1
          ? [row.getAttribute("aria-label")] : [];
      }));
      assert.deepEqual(issues, [], "Grouped, unstriped destinations at " + viewport.width);
    }
    const ekg = menu.getByRole("button", { name: "EKG-træning", exact: true });
    await ekg.focus();
    await page.keyboard.press("Enter");
    await page.getByTestId("ekg-training-menu").waitFor();
    await page.goBack();
    await menu.waitFor();
  } finally { await context.close(); }
}
