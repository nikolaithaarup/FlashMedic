import assert from "node:assert/strict";
import { loadSubjects } from "./testTheoryLearningBrowser.mjs";
import { settledMetrics } from "./testTheoryCurriculumBrowser.mjs";

export async function assertTheoryMechanismsBrowser(browser, origin, engine = "chromium") {
  const subject = (await loadSubjects()).find(subject => subject.id === "pharmacology");
  const entries = subject.topics.flatMap(topic => topic.steps.filter(step => step.diagram?.mechanism).map(step => ({topic,step})));
  assert.equal(entries.length, 18);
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
        entries.filter(({step}) => ["agonism","airway","raas","glp1"].includes(step.diagram.mechanism));
      for (const {topic,step} of testEntries) {
        const name = step.diagram.mechanism;
        await page.goto(`${origin}/#/theory?subject=pharmacology&topic=${topic.id}&step=${step.id}`);
        const model = page.getByTestId("learning-mechanism");
        await model.waitFor({state:"visible"});
        const controls = model.locator('[data-testid^="mechanism-control-"]');
        const takeaway = model.getByTestId("mechanism-takeaway");
        const initial = await takeaway.innerText();
        const canvas = model.getByTestId("mechanism-canvas");
        assert.ok(await canvas.getAttribute("aria-label"), name+" accessible description");
        await settledMetrics(page);
        const ligandAt = async (position) => page.waitForFunction(expected => {
          const object = document.querySelector('[data-testid="mechanism-shape-ligand"]')?.getBoundingClientRect();
          const canvas = document.querySelector('[data-testid="mechanism-canvas"]')?.getBoundingClientRect();
          return object && canvas && Math.abs((object.x-canvas.x)/canvas.width-expected)<.025;
        },position);
        if(name==="agonism") await ligandAt(171/360);
        let last = initial;
        for (let i=1;i<await controls.count();i++) {
          const control = controls.nth(i);
          if(viewport.width>=768){await control.focus();await page.keyboard.press("Enter");}
          else await control.click();
          await takeaway.filter({hasNotText:last}).waitFor();
          last = await takeaway.innerText();
          assert.notEqual(last, initial, name);
          if(name==="agonism") await ligandAt(63/360);
          assert.ok(await canvas.getAttribute("aria-label"));
        }
        await controls.first().click();
        await takeaway.filter({hasText:initial}).waitFor();
        if(name==="agonism") await ligandAt(171/360);
        const metrics = await settledMetrics(page);
        assert.ok(metrics.horizontal<=1 && metrics.actionTop>=0 && metrics.actionBottom<=viewport.height+1, JSON.stringify({name,viewport,metrics}));
        assert.ok(await model.evaluate(el=>el.scrollWidth<=el.clientWidth+1), name+" horizontal overflow");
        if(viewport.width===390 || (viewport.width===1280 && viewport.height===800)) assert.ok(metrics.content<=metrics.client+2, JSON.stringify({name,viewport,metrics}));
        if(name==="agonism") {
          await page.getByRole("button",{name:"Vis faglig oversigt",exact:true}).click();
          await page.getByRole("button",{name:"Skjul faglig oversigt",exact:true}).click();
        }
      }
      console.log(`${engine} mechanisms: ${testEntries.length} scenes at ${viewport.width}×${viewport.height}; ${reduced?"reduced motion":"motion"}.`);
    } finally { await context.close(); }
  }
  assert.deepEqual(errors, []);
}
