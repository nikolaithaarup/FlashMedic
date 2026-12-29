import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { loadSubjects } from "./testTheoryLearningBrowser.mjs";

const sizes = [
  { width: 320, height: 568 }, { width: 375, height: 667 }, { width: 390, height: 844 },
  { width: 430, height: 932 }, { width: 466, height: 844, rightSafe: 84 }, { width: 844, height: 390 }, { width: 768, height: 1024 }, { width: 1280, height: 800 },
  { width: 1280, height: 540 },
];

export async function assertTheoryLibraryBrowser(browser, origin, engine = "chromium") {
  const subjects = await loadSubjects();
  const longest = subjects.reduce((a, b) => a.topics.length >= b.topics.length ? a : b);
  const area = longest.area;
  const ids = list => list.map(item => item.id);
  let lists = 0;
  await mkdir("artifacts", { recursive: true });
  for (const viewport of sizes) {
    const context = await browser.newContext({ viewport: {width:viewport.width,height:viewport.height}, hasTouch: viewport.width < 980, serviceWorkers: "block", reducedMotion: "reduce" });
    await context.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    if (viewport.rightSafe) await context.addInitScript(right => { const apply=()=>document.documentElement?.style.setProperty("--fm-safe-right",right+"px"); if(document.documentElement)apply();else document.addEventListener("DOMContentLoaded",apply,{once:true}); }, viewport.rightSafe);
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    const grid = kind => page.getByTestId("learning-" + kind + "-grid");
    const button = name => page.getByRole("button", { name, exact: true });
    const check = async label => {
      await page.evaluate(async () => { await document.fonts.ready; for (let i=0;i<5;i++) await new Promise(resolve => requestAnimationFrame(resolve)); });
      const result = await page.getByTestId("learning-library-scroll").evaluate(el => ({
        client: el.clientHeight, height: el.scrollHeight, width: el.clientWidth, contentWidth: el.scrollWidth,
        documentWidth: document.documentElement.scrollWidth, viewportWidth: innerWidth,
      }));
      assert.ok(result.client > 0 && result.width > 0, label + ": usable library");
      assert.ok(result.contentWidth <= result.width + 2 && result.documentWidth <= result.viewportWidth + 1, label + ": horizontal overflow " + JSON.stringify(result));
      assert.ok(result.height >= result.client - 2, label + ": natural scroll surface " + JSON.stringify(result));
    };
    const displayed = async kind => grid(kind).locator('[data-testid^="learning-' + kind + '-"]').evaluateAll((els, prefix) => els.map(el => el.dataset.testid.slice(prefix.length)), "learning-" + kind + "-");
    const collect = async (kind, expected, label) => {
      await grid(kind).waitFor({ state: "visible" });
      const more = page.getByRole("button", { name: /^Vis flere emner/ });
      let current = await displayed(kind);
      assert.ok(current.length, label + ": visible destinations");
      assert.ok(current.length >= Math.min(expected.length, 20), label + ": no tiny pages");
      assert.equal(await page.getByTestId("learning-library-pager").count(),0);
      while (await more.count()) {
        const before = current;
        await more.click();
        await page.waitForFunction(([selector,count])=>document.querySelectorAll(selector).length>count,
          ['[data-testid="learning-' + kind + '-grid"] [data-testid^="learning-' + kind + '-"]',before.length]);
        current=await displayed(kind);
        assert.deepEqual(current.slice(0,before.length),before,"Append preserves existing rows");
      }
      assert.equal(new Set(current).size,current.length,label+": no duplicated rows");
      assert.deepEqual([...current].sort(), [...expected].sort(), label + ": every destination reachable");
      await check(label); lists++;
    };
    const inViewport = async locator => {
      await locator.waitFor({state:"visible"});
      await page.waitForFunction(id => {
        const item=document.querySelector('[data-testid="'+id+'"]'),area=document.querySelector('[data-testid="learning-library-scroll"]');
        if(!item||!area)return false;
        const row=item.getBoundingClientRect(),scroll=area.getBoundingClientRect();
        return row.bottom>scroll.top && row.top<scroll.bottom;
      }, await locator.getAttribute("data-testid"));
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
      const subjectTab = page.getByTestId("learning-by-subject"), categoryTab=page.getByTestId("learning-by-category");
      const tabBefore=await subjectTab.boundingBox(), searchBefore=await page.getByTestId("learning-library-search").boundingBox();
      await categoryTab.click();
      await page.getByTestId("learning-category-select").waitFor({state:"visible"});
      const tabAfter=await subjectTab.boundingBox(), searchAfter=await page.getByTestId("learning-library-search").boundingBox();
      for(const [before,after] of [[tabBefore,tabAfter],[searchBefore,searchAfter]]) {
        assert.ok(before&&after&&["x","y","width","height"].every(key=>Math.abs(before[key]-after[key])<=2),"Shared header controls do not jump");
      }
      await collect("topic",ids(subjects.flatMap(s=>s.topics)),viewport.width+"px all category topics");
      await page.getByTestId("learning-library-search").click();
      await page.getByTestId("learning-search-input").fill("RAAS");
      const searchResults=page.getByTestId("learning-search-results");
      await searchResults.getByRole("button").first().click();
      await page.getByTestId("learning-step").waitFor({state:"visible"});
      await page.getByRole("button",{name:"Tilbage til emner",exact:true}).click();
      await page.getByTestId("learning-category-select").waitFor({state:"visible"});
      assert.equal(await page.getByTestId("learning-category-select").inputValue(),"all");
      await subjectTab.click();
      await picker.waitFor({state:"visible"});
      // Native select behavior on mobile WebKit; keyboard-accessible on desktop.
      await picker.selectOption(area);
      const group = subjects.filter(subject => subject.area === area);
      await collect("subject", ids(group), viewport.width + "px filtered subjects");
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
      const last = longest.topics.at(-1);
      await collect("topic",ids(longest.topics),viewport.width+"px restored all topics");
      await page.getByTestId("learning-topic-" + last.id).click();
      await page.getByTestId("learning-step").waitFor({ state:"visible" });
      await button("Gem emne").click();
      await button("Fjern bogmærke").waitFor({ state:"visible" });
      await button("Tilbage til emner").click();
      await inViewport(page.getByTestId("learning-topic-" + last.id));
      await check("Return to selected topic " + viewport.width);
      await button("Til alle fag").click();
      await picker.waitFor({state:"visible"});
      assert.equal(await picker.inputValue(), area);
      await inViewport(page.getByTestId("learning-subject-" + longest.id));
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
      await page.getByTestId("learning-by-category").click();
      await page.getByTestId("learning-resume").waitFor({state:"visible"});
      await page.getByTestId("learning-by-subject").click();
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
  console.log("Theory library " + engine + ": " + lists + " scrollable lists, all subjects/topics, area and level selection, saved/return navigation, resize, attribution and large text passed.");
}
