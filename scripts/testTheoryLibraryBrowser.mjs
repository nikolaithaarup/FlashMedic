import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { loadSubjects } from "./testTheoryLearningBrowser.mjs";

const sizes = [
  { width: 320, height: 568 }, { width: 375, height: 667 }, { width: 390, height: 844 },
  { width: 430, height: 932 }, { width: 768, height: 1024 }, { width: 1280, height: 800 },
  { width: 1280, height: 540 },
];

// A foldable/browser safe-area can be asymmetric. The background may bleed
// behind that area, but none of the actual controls may follow it.
export async function assertTheorySafeAreaBrowser(browser, origin, engine = "chromium") {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, serviceWorkers: "block", reducedMotion: "reduce" });
  await context.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
  const page = await context.newPage();
  try {
    await page.goto(origin);
    await page.getByRole("button", { name: "Fortsæt som gæst", exact: true }).click({ timeout: 30000 });
    await page.getByTestId("flash-home-menu").waitFor();
    await page.getByTestId("flash-home-group-core").getByRole("button", { name: /^Faglig teori(?:\.|$)/ }).click();
    await page.getByTestId("theory-library").waitFor();
    for (const [width, height, right, bottom, left, top] of [
      [320, 568, 0, 0, 0, 0], [390, 844, 0, 0, 0, 0],
      [466, 800, 84, 20, 0, 0], [540, 720, 84, 20, 0, 0],
      [844, 390, 47, 21, 47, 0], [390, 844, 0, 34, 0, 44],
      [1114, 720, 0, 0, 0, 0], [390, 844, 0, 0, 0, 0],
    ]) {
      await page.setViewportSize({ width, height });
      await page.evaluate(([right, bottom, left, top]) => {
        const root = document.documentElement.style;
        for (const [side, value] of Object.entries({right, bottom, left, top})) root.setProperty("--fm-safe-" + side, value + "px");
      }, [right, bottom, left, top]);
      const desktop = width >= 1100;
      if (desktop) await page.getByTestId("desktop-shell").waitFor();
      else await page.getByTestId("flash-page-background-bleed").waitFor();
      await page.evaluate(async () => { for (let i=0;i<5;i++) await new Promise(resolve => requestAnimationFrame(resolve)); });
      const result = await page.evaluate(() => {
        const root = document.querySelector("#root"), library = document.querySelector('[data-testid="theory-library"]'), scroll = document.querySelector('[data-testid="learning-library-scroll"]');
        const gradient = document.querySelector('[data-testid="flash-page-background-bleed"]');
        const rect = el => { const r = el.getBoundingClientRect(); return {left:r.left, top:r.top, right:r.right, bottom:r.bottom}; };
        return {root: rect(root), library:rect(library), scroll:rect(scroll), gradient:gradient && rect(gradient), pointer:gradient && getComputedStyle(gradient).pointerEvents, docWidth:document.documentElement.scrollWidth, scrollWidth:scroll.scrollWidth, clientWidth:scroll.clientWidth};
      });
      assert.ok(result.docWidth <= width + 1 && result.scrollWidth <= result.clientWidth + 1, JSON.stringify(result));
      assert.ok(result.library.left >= left - 1 && result.library.top >= top - 1 && result.library.right <= width - right + 1 && result.library.bottom <= height - bottom + 1, "content must respect safe-area " + JSON.stringify(result));
      if (!desktop) {
        assert.equal(result.pointer, "none");
        for (const side of ["left", "right", "top", "bottom"]) assert.ok(Math.abs(result.gradient[side]-result.root[side]) <= 1, "decorative gradient must cover viewport " + JSON.stringify(result));
      } else assert.equal(result.gradient, null, "desktop rail must not be painted over");
      if (width === 466) {
        await page.screenshot({path: "artifacts/theory-safe-area-" + engine + ".png"});
        await page.getByRole("combobox", {name: "Fagområde", exact:true}).waitFor();
      }
    }
    console.log("Theory safe-area gradient, orientation and desktop containment passed", engine);
  } finally { await context.close(); }
}
export async function assertTheoryLibraryBrowser(browser, origin, engine = "chromium") {
  const subjects = await loadSubjects();
  const longest = subjects.reduce((a, b) => a.topics.length >= b.topics.length ? a : b);
  const area = longest.area;
  const ids = list => list.map(item => item.id);
  let pages = 0;
  await mkdir("artifacts", { recursive: true });
  await assertTheorySafeAreaBrowser(browser, origin, engine);
  for (const viewport of sizes) {
    const context = await browser.newContext({ viewport, hasTouch: viewport.width < 980, serviceWorkers: "block", reducedMotion: "reduce" });
    await context.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    const grid = kind => page.getByTestId("learning-" + kind + "-grid");
    const button = name => page.getByRole("button", { name, exact: true });
    const check = async (label, allowVerticalScroll = false) => {
      await page.evaluate(async () => { await document.fonts.ready; for (let i=0;i<5;i++) await new Promise(resolve => requestAnimationFrame(resolve)); });
      const result = await page.getByTestId("learning-library-scroll").evaluate(el => ({
        client: el.clientHeight, height: el.scrollHeight, width: el.clientWidth, contentWidth: el.scrollWidth,
        documentWidth: document.documentElement.scrollWidth, viewportWidth: innerWidth,
      }));
      assert.ok(result.client > 0 && result.width > 0, label + ": usable library");
      assert.ok(result.contentWidth <= result.width + 2 && result.documentWidth <= result.viewportWidth + 1, label + ": horizontal overflow " + JSON.stringify(result));
      if (!allowVerticalScroll) assert.ok(result.height <= result.client + 2, label + ": avoid routine scrolling " + JSON.stringify(result));
    };
    const displayed = async kind => grid(kind).locator('[data-testid^="learning-' + kind + '-"]').evaluateAll((els, prefix) => els.map(el => el.dataset.testid.slice(prefix.length)), "learning-" + kind + "-");
    const collect = async (kind, expected, label) => {
      await grid(kind).waitFor({ state: "visible" });
      const seen = new Set();
      const next = button(kind === "subject" ? "Næste fag" : "Næste emner");
      do {
        const current = await displayed(kind);
        assert.ok(current.length, label + ": visible destinations");
        for (const id of current) { assert.ok(!seen.has(id), label + ": overlapping page " + id); seen.add(id); }
        await check(label + " · side " + (pages + 1));
        pages++;
        if (!await next.count() || !await next.isEnabled()) break;
        await next.click();
        await page.waitForFunction(([selector, first]) => document.querySelector(selector)?.getAttribute("data-testid") !== first,
          ['[data-testid="learning-' + kind + '-grid"] [data-testid^="learning-' + kind + '-"]', "learning-" + kind + "-" + current[0]]);
      } while (true);
      assert.deepEqual([...seen].sort(), [...expected].sort(), label + ": every destination reachable");
    };
    try {
      await page.goto(origin);
      await button("Fortsæt som gæst").click({ timeout: 30000 });
      await page.getByTestId("flash-home-menu").waitFor({ state:"visible" });
      await page.getByTestId("flash-home-group-core").getByRole("button", { name: /^Faglig teori(?:\.|$)/ }).click();
      const picker = page.getByRole("combobox", { name: "Fagområde", exact: true });
      await picker.waitFor({ state:"visible" });
      assert.equal(await picker.locator("option").count(), new Set(subjects.map(item => item.area)).size + 1);
      await check("Catalogue " + viewport.width);
      if (viewport.width === 390 || viewport.width === 1280 && viewport.height === 800) await page.screenshot({path:"artifacts/theory-catalogue-" + engine + "-" + viewport.width + ".png"});
      await collect("subject", ids(subjects), viewport.width + "px all subjects");
      // Native select behavior on mobile WebKit; keyboard-accessible on desktop.
      await picker.selectOption(area);
      const group = subjects.filter(subject => subject.area === area);
      await collect("subject", ids(group), viewport.width + "px filtered subjects");
      const previous = button("Forrige fag");
      while (!(await displayed("subject")).includes(longest.id)) {
        assert.ok(await previous.isEnabled(), "Filtered subject stays reachable");
        await previous.click();
      }
      const subjectRow = page.getByTestId("learning-subject-" + longest.id);
      const levels = ["Elev", "Behandler", "Paramediciner"].filter(level => longest.topics.some(topic => topic.level === level));
      assert.ok((await subjectRow.innerText()).includes(levels.join(" · ")), "Subject levels follow progression order");
      await subjectRow.click();
      const level = page.getByRole("combobox", { name: "Niveau", exact: true });
      await level.waitFor({ state:"visible" });
      assert.equal(await level.inputValue(), "all");
      assert.deepEqual(await level.locator("option").allTextContents(), ["Alle niveauer", ...levels]);
      await collect("topic", ids(longest.topics), viewport.width + "px all topics");
      const upper = longest.topics.find(topic => topic.level !== "Elev");
      assert.ok(upper, "Test a higher-level option");
      await level.selectOption(upper.level);
      await collect("topic", ids(longest.topics.filter(topic => topic.level === upper.level)), viewport.width + "px level filter");
      await level.selectOption("all");
      const nextTopicPage = button("Næste emner");
      const last = longest.topics.at(-1);
      while (!(await displayed("topic")).includes(last.id)) {
        assert.ok(await nextTopicPage.isEnabled(), "Last topic reachable using pager");
        await nextTopicPage.click();
      }
      await page.getByTestId("learning-topic-" + last.id).click();
      await page.getByTestId("learning-step").waitFor({ state:"visible" });
      await button("Gem emne").click();
      await button("Fjern bogmærke").waitFor({ state:"visible" });
      await button("Tilbage til emner").click();
      await page.getByTestId("learning-topic-" + last.id).waitFor({ state:"visible" });
      await check("Return to selected topic " + viewport.width);
      await button("Til alle fag").click();
      await picker.waitFor({state:"visible"});
      assert.equal(await picker.inputValue(), area);
      await page.getByTestId("learning-subject-" + longest.id).waitFor({state:"visible"});
      // A direct URL followed by a reload must also return to the correct page.
      await page.goto(origin + "/#/theory?subject=" + longest.id + "&topic=" + last.id);
      await page.getByTestId("learning-step").waitFor({ state:"visible" });
      await page.reload();
      await page.getByTestId("learning-step").waitFor({ state:"visible" });
      await button("Tilbage til emner").click();
      await page.getByTestId("learning-topic-" + last.id).waitFor({ state:"visible" });
      if (viewport.width === 390 || viewport.width === 1280 && viewport.height === 800) await page.screenshot({path:"artifacts/theory-topics-" + engine + "-" + viewport.width + ".png"});
      await button("Til alle fag").click();
      await picker.waitFor({ state:"visible" });
      const returningArea = await picker.inputValue();
      assert.ok(returningArea === area || returningArea === "all");
      await page.getByTestId("learning-subject-" + longest.id).waitFor({ state:"visible" });
      await check("Resume and saved topic " + viewport.width);
      await page.getByTestId("learning-bookmarks").click();
      const dialog = page.getByTestId("learning-library-dialog");
      await dialog.getByTestId("learning-topic-" + last.id).waitFor({ state:"visible" });
      await page.keyboard.press("Escape");
      await dialog.waitFor({ state:"hidden" });
      await page.getByTestId("learning-library-info").click();
      await dialog.getByText("Illustrationer og licenser", { exact:true }).click();
      assert.ok(await dialog.getByRole("link").count() >= 2, "All thumbnail credits available");
      await page.keyboard.press("Escape");
      await dialog.waitFor({ state:"hidden" });
      // Reflow while viewing a later page. The selected area and valid rows remain.
      await page.setViewportSize(viewport.width < 980 ? {width:1280,height:800} : {width:390,height:844});
      await picker.waitFor({state:"visible"});
      assert.equal(await picker.inputValue(),returningArea);
      await page.getByTestId("learning-subject-" + longest.id).waitFor({state:"visible"});
      await check("Resized library " + viewport.width);
      assert.equal(await page.getByTestId("learning-library-motion").evaluate(el => el.style.minHeight), "",
        "No page-turn height reservation may survive resize in reduced motion");
      // Zoomed/large text may scroll, but there must be no hidden rows or clipped actions.
      await page.addStyleTag({content:'[data-testid="theory-library"] * { font-size: 24px !important; line-height: 1.35 !important; }'});
      await check("Large text " + viewport.width, true);
      // Retained legacy URLs remain supported without an entry in the guided overview.
      await page.goto(origin + "/#/theory?archive=1");
      await page.getByTestId("theory-search").waitFor({state:"visible"});
      assert.deepEqual(errors, [], "No runtime errors");
    } catch (error) {
      await page.screenshot({path:"artifacts/theory-catalogue-failure-" + engine + "-" + viewport.width + ".png",fullPage:true}).catch(()=>undefined);
      throw error;
    } finally { await context.close(); }
  }
  console.log("Theory library " + engine + ": " + pages + " pages, all subjects/topics, area and level selection, saved/return navigation, resize, attribution and large text passed.");
}
