import assert from "node:assert/strict";
import { loadSubjects } from "./testTheoryLearningBrowser.mjs";
import { settledMetrics } from "./testTheoryCurriculumBrowser.mjs";

export async function assertTheoryDanishVisualsBrowser(browser, origin, engine = "chromium") {
  const subjects = await loadSubjects();
  const ids = new Set(["clinical-dvt", "renal-bladder", "clinical-pulseox", "operation-ambulance", "operations-triage", "transport-interior", "transport-monitor"]);
  const entries = subjects.flatMap(subject => subject.topics.flatMap(topic => topic.steps.filter(step => ids.has(step.illustration?.id)).map(step => ({ subject, topic, step }))));
  assert.equal(new Set(entries.map(({step}) => step.illustration.id)).size, ids.size);
  const translatedIds = new Set(["body-cell", "resp-pleura", "gi-peritoneum"]);
  const translated = subjects.flatMap(subject => subject.topics.flatMap(topic => topic.steps.filter(step => translatedIds.has(step.illustration?.id)).map(step => ({ subject, topic, step }))));
  const sizes = [{width:320,height:568},{width:375,height:667},{width:390,height:844},{width:430,height:932},{width:768,height:1024},{width:1280,height:800},{width:1440,height:900},{width:1280,height:540}];
  for (const viewport of sizes) {
    const context = await browser.newContext({ viewport, serviceWorkers: "block", reducedMotion: "reduce", hasTouch: viewport.width < 768 });
    await context.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    const page = await context.newPage();
    try {
      await page.goto(origin);
      await page.getByRole("button",{name:"Fortsæt som gæst",exact:true}).click({timeout:30000});
      await page.getByTestId("flash-home-menu").waitFor();
      const standard = viewport.width===390 || (viewport.width===1280 && viewport.height===800);
      const scenes = standard ? [...entries, ...translated] : [...new Map(entries.map(entry => [entry.step.illustration.id, entry])).values()];
      for (const {subject,topic,step} of scenes) {
        const id = step.illustration.id;
        await page.goto(`${origin}/#/theory?subject=${subject.id}&topic=${topic.id}&step=${step.id}`);
        const art = page.getByTestId("theory-art-"+id);
        await page.getByTestId("learning-step").getByRole("heading", { name: step.title, exact: true }).waitFor();
        const original = page.getByRole("button", { name: "Vis original illustration", exact: true });
        if (await original.isVisible()) await original.click();
        await art.waitFor();
        // The retained plate is resized twice when opening it from a sketch.
        // Chromium can cancel a pending decode during that change of frame.
        const m = await settledMetrics(page);
        await page.waitForFunction(async id => {
          const image = document.querySelector('[data-testid="theory-art-' + id + '"] img');
          if (!image?.complete || !image.naturalWidth) return false;
          try { await image.decode(); return image.isConnected; }
          catch { return false; }
        }, id, { timeout: 5000 });
        assert.ok(m.horizontal<=1 && m.actionTop>=0 && m.actionBottom<=viewport.height+1, JSON.stringify({id,viewport,m}));
        if (standard) assert.ok(m.content<=m.client+2, JSON.stringify({id,viewport,m}));
        if (id==="renal-bladder" || id==="body-cell") {
          await page.getByRole("button",{name:"Danske betegnelser",exact:true}).click();
          const dialog = page.getByTestId("theory-art-dialog");
          await dialog.getByTestId("danish-image-terms").waitFor();
          assert.ok(await dialog.getByText(id==="renal-bladder" ? "Blæremusklen" : "Cellemembran",{exact:true}).count());
          await dialog.getByRole("button",{name:"Luk",exact:true}).click();
          await dialog.waitFor({state:"hidden"});
        }
      }
      console.log(`${engine} Danish visuals: ${scenes.length} rendered lesson images at ${viewport.width}×${viewport.height}; label dialog and navigation passed.`);
    } finally { await context.close(); }
  }
}
