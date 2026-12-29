import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { loadSubjects } from "./testTheoryLearningBrowser.mjs";
import { settledMetrics } from "./testTheoryCurriculumBrowser.mjs";

export async function assertTheoryMechanismsBrowser(browser, origin, engine = "chromium") {
  const subject = (await loadSubjects()).find(subject => subject.id === "pharmacology");
  const entries = subject.topics.flatMap(topic => topic.steps.filter(step => step.diagram?.mechanism).map(step => ({topic,step})));
  assert.equal(entries.length, 35);
  // The new lessons revisit β₁ blockade and RAAS in different clinical contexts.
  assert.equal(new Set(entries.map(({step}) => step.diagram.mechanism)).size, 33);
  const sizes = [{width:320,height:568},{width:375,height:667},{width:390,height:844},{width:430,height:932},{width:768,height:1024},{width:1280,height:800},{width:1440,height:900},{width:1280,height:540}];
  const errors = [];
  for (const viewport of sizes) {
    const reduced = viewport.width !== 390;
    const context = await browser.newContext({ viewport, serviceWorkers: "block", reducedMotion: reduced?"reduce":"no-preference", hasTouch: viewport.width < 768 });
    await context.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    const page = await context.newPage();
    page.on("pageerror", error => errors.push(error.message));
    page.setDefaultTimeout(15000);
    try {
      await page.goto(origin);
      await page.getByRole("button",{name:"Fortsæt som gæst",exact:true}).click({timeout:30000});
      await page.getByTestId("flash-home-menu").waitFor();
      const testEntries = viewport.width===390 || viewport.width===1280 && viewport.height===800 ? entries :
        entries.filter(({step}) => ["agonism","airway","raas","glp1","adrenergic-sites","cardiac-sites","calcium-sites",
          "adrenaline-abc","inhaled-combination","steroid-cell","nitrate-preload","platelet-fibrin",
          "opioid-ventilation","nsaid-sites","benzodiazepine-response","ondansetron-sites","glucose-rescue","thiamin-energy","fluid-spaces"].includes(step.diagram.mechanism));
      for (const {topic,step} of testEntries) {
        const name = step.diagram.mechanism;
        await page.goto(`${origin}/#/theory?subject=pharmacology&topic=${topic.id}&step=${step.id}`);
        await page.getByTestId("learning-step").getByRole("heading", { name: step.title, exact: true }).waitFor();
        const model = page.getByTestId("learning-mechanism");
        await model.waitFor({state:"visible"});
        const controls = model.locator('[data-testid^="mechanism-control-"]');
        const takeaway = model.getByTestId("mechanism-takeaway");
        const initial = await takeaway.innerText();
        const canvas = model.getByTestId("mechanism-canvas");
        assert.ok(await canvas.getAttribute("aria-label"), name+" accessible description");
        await settledMetrics(page);
        const loadedArt = async () => {
          if (name === "accumulation") return;
          await page.waitForFunction(() => {
            const img = document.querySelector('[data-testid^="mechanism-art-"] img, img[data-testid^="mechanism-art-"]');
            return img && img.complete && img.naturalWidth > 0;
          });
        };
        const checkMarker = async () => {
          if (name === "accumulation") return;
          const ring = model.getByTestId("mechanism-focus");
          await ring.waitFor({ state: "visible" });
          const [mark, frame] = await Promise.all([ring.boundingBox(), canvas.boundingBox()]);
          assert.ok(mark && frame && mark.width > 0 && mark.height > 0, name);
          assert.ok(mark.x >= frame.x - 1 && mark.y >= frame.y - 1
            && mark.x + mark.width <= frame.x + frame.width + 1
            && mark.y + mark.height <= frame.y + frame.height + 1, name + " clipped marker");
        };
        await loadedArt();
        await checkMarker();
        let last = initial;
        for (let i=1;i<await controls.count();i++) {
          const control = controls.nth(i);
          if(viewport.width>=768){await control.focus();await page.keyboard.press("Enter");}
          else await control.click();
          await takeaway.filter({hasNotText:last}).waitFor();
          last = await takeaway.innerText();
          assert.notEqual(last, initial, name);
          await loadedArt();
          await checkMarker();
          assert.ok(await canvas.getAttribute("aria-label"));
        }
        await controls.first().click();
        await takeaway.filter({hasText:initial}).waitFor();
        await loadedArt();
        const metrics = await settledMetrics(page);
        assert.ok(metrics.horizontal<=1 && metrics.actionTop>=0 && metrics.actionBottom<=viewport.height+1, JSON.stringify({name,viewport,metrics}));
        assert.ok(await model.evaluate(el=>el.scrollWidth<=el.clientWidth+1), name+" horizontal overflow");
        if(viewport.width===390 || (viewport.width===1280 && viewport.height===800)) assert.ok(metrics.content<=metrics.client+2, JSON.stringify({name,viewport,metrics}));
        if(name==="agonism") {
          if (viewport.height >= 800 && [390,1280].includes(viewport.width)) {
            await mkdir("artifacts", { recursive: true });
            await page.screenshot({path: `artifacts/theory-source-mechanism-${engine}-${viewport.width}.png`});
          }
          await model.getByTestId("mechanism-source").click();
          await page.getByTestId("mechanism-source-dialog").waitFor();
          await page.keyboard.press("Escape");
          await page.getByTestId("mechanism-source-dialog").waitFor({state:"hidden"});
          await page.getByRole("button",{name:"Vis faglig oversigt",exact:true}).click();
          await page.getByRole("button",{name:"Skjul faglig oversigt",exact:true}).click();
        }
      }
      console.log(`${engine} mechanisms: ${testEntries.length} scenes at ${viewport.width}×${viewport.height}; ${reduced?"reduced motion":"motion"}.`);
    } finally { await context.close(); }
  }
  assert.deepEqual(errors, []);
}
