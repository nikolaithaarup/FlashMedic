import assert from "node:assert/strict";
import { require as load } from "tsx/cjs/api";
const { categories, medicineGroups } = load("../src/features/theory/learning/classification.ts", import.meta.url);

export async function assertTheoryDiscoveryBrowser(browser, origin, engine = "chromium") {
  for (const [width, height] of [[320,568],[390,844],[430,932],[1280,800]]) {
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: width < 980, serviceWorkers: "block", reducedMotion: "reduce" });
    await context.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    const el = id => page.getByTestId("learning-" + id);
    const button = name => page.getByRole("button", { name, exact: true });
    const check = async () => {
      const flow = await el("library-scroll").evaluate(el => [el.scrollWidth - el.clientWidth, document.documentElement.scrollWidth - innerWidth]);
      assert.ok(Math.max(...flow) <= 1, engine + " horizontal overflow at " + width + "px: " + flow);
    };
    try {
      await page.goto(origin);
      await button("Fortsæt som gæst").click({ timeout: 30000 });
      await page.getByTestId("flash-home-group-core").getByRole("button", { name: /^Faglig teori(?:\.|$)/ }).click();
      await el("by-category").click();
      const category = el("category-select");
      assert.equal(await category.inputValue(), "all");
      for (const { id, label, topics } of categories) {
        await category.selectOption(id);
        assert.equal(await category.locator("option:checked").innerText(), label + " (" + topics.length + ")");
        const first = await el("topic-grid").locator("[data-testid^=learning-topic-]").first().getAttribute("data-testid");
        assert.ok(topics.includes(first.slice("learning-topic-".length)));
        await check();
      }
      await category.selectOption("pharmacology");
      assert.deepEqual(await el("level-select").locator("option").allTextContents(),
        ["Alle niveauer", "Elev", "Behandler", "Paramediciner"]);
      for (const group of medicineGroups) {
        await el("group-select").selectOption(group.id);
        const first = await el("topic-grid").locator("[data-testid^=learning-topic-]").first().getAttribute("data-testid");
        assert.ok(group.topics.includes(first.slice("learning-topic-".length)));
      }
      await el("level-select").selectOption("Behandler");
      const fluid = el("topic-pharm-crystalloids");
      await fluid.waitFor();
      if (await el("audio-select").count()) {
        const narrated = await el("narration-pharm-crystalloids").count() > 0;
        if (process.env.FLASHMEDIC_EXPECT_HOSTED_NARRATION === "true") assert.ok(narrated, "Released crystalloid narration is marked available");
        await el("audio-select").selectOption(narrated ? "without" : "with");
        await page.getByText("Ingen emner passer til filtrene.").waitFor();
        await el("audio-select").selectOption(narrated ? "with" : "without");
        await fluid.waitFor();
      }
      await check();
      await page.screenshot({path: "artifacts/discovery-" + engine + "-" + width + ".png"});
      await fluid.click();
      await el("player").waitFor();
      assert.equal(new URL(page.url()).hash, "#/theory?subject=pharmacology&topic=pharm-crystalloids");
      await page.goBack();
      await fluid.waitFor();
      await page.goForward();
      await button("Tilbage til emner").click();
      await fluid.waitFor();
      assert.equal(await category.inputValue(), "pharmacology");
      assert.equal(await el("level-select").inputValue(), "Behandler");
      assert.equal(await el("group-select").inputValue(), "metabolism");
      await button("Nulstil filtre").click();
      assert.equal(await el("level-select").inputValue(), "all");
      await el("by-subject").click();
      assert.equal(await el("area-select").inputValue(), "all");
      await page.goto(origin + "/#/theory?subject=renal");
      await el("library-search").focus();
      await page.keyboard.press("Enter");
      const input = el("search-input");
      await input.waitFor();
      await page.waitForFunction(() => document.activeElement?.dataset.testid === "learning-search-input");
      await input.fill("RAAS");
      await el("search-results").getByTestId("learning-topic-renal-hormonal-control").waitFor();
      await input.fill("Solumedrol");
      await page.getByText("Ingen emner fundet. Prøv et andet søgeord.").waitFor();
      await el("scope-all").click();
      const match = el("search-results").getByTestId("learning-topic-pharm-methylprednisolone");
      await match.waitFor();
      assert.equal(await el("library-dialog").getByText("1 emne fundet", { exact: true }).count(), 1);
      await match.click();
      await el("player").waitFor();
      await button("Tilbage til emner").click();
      assert.equal(new URL(page.url()).hash, "#/theory?subject=renal");
      await el("library-search").click();
      assert.equal(await input.inputValue(), "Solumedrol");
      await button("Ryd søgning").click();
      assert.equal(await input.inputValue(), "");
      await page.keyboard.press("Escape");
      await el("library-dialog").waitFor({ state: "hidden" });
      await check();
      console.log(engine, width, "category counts, groups, scope, filters, keyboard and history passed");
    } catch (error) {
      console.error(page.url(), (await page.locator("body").innerText()).slice(-900));
      await page.screenshot({ path: "artifacts/discovery-error-" + engine + "-" + width + ".png" }).catch(() => undefined);
      throw error;
    } finally { await context.close(); }
  }
}
