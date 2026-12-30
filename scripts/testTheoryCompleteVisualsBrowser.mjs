import assert from "node:assert/strict";
import { loadSubjects } from "./testTheoryLearningBrowser.mjs";
import { settledMetrics } from "./testTheoryCurriculumBrowser.mjs";

// The last visual-coverage pass includes source extracts, device photos, and
// published research figures. Exercise the actual exported lesson layout.
export async function assertTheoryCompleteVisualsBrowser(browser, origin, engine = "chromium") {
  const subjects = await loadSubjects();
  const ids = new Set([
    "ger-reserves", "ger-rituals", "psy-symptoms", "psy-contact", "psy-suicide", "psy-fear-methods",
    "com-dialogue", "com-development", "com-crisis", "com-handover", "com-child-regulation",
    "com-understanding-participation", "com-individual-communication", "com-health-illness", "com-access-culture",
    "law-consent", "law-children", "law-safeguarding", "law-urgent-care", "law-psychiatric-coercion",
    "law-emergency-force", "law-confidentiality", "law-records", "law-delegation",
    "preparedness-triage-practice", "operations-radio", "operations-police-cooperation", "research-question", "research-appraisal",
    "research-numbers", "research-tests", "research-safety", "research-improvement", "research-descriptive-centre",
    "research-descriptive-spread", "research-sampling-uncertainty", "research-presentation",
  ]);
  const scenes = subjects.flatMap(subject => subject.topics.filter(topic => ids.has(topic.id)).map(topic => {
    const step = topic.steps.find(step => step.illustration);
    assert.ok(step, topic.id + " must have an original image");
    return { subject, topic, step };
  }));
  assert.equal(scenes.length, ids.size);
  const sizes = [{width:320,height:568},{width:375,height:667},{width:390,height:844},{width:430,height:932},{width:768,height:1024},{width:1280,height:800},{width:1440,height:900},{width:1280,height:540}];
  const representative = new Set(["law-safeguarding","law-records","com-child-regulation","research-tests","research-appraisal","ger-reserves"]);
  let count = 0;
  for (const viewport of sizes) {
    const context = await browser.newContext({ viewport, serviceWorkers:"block", reducedMotion:"reduce", hasTouch:viewport.width<768 });
    await context.route("**/*",route=>new URL(route.request().url()).origin===origin ? route.continue() : route.abort());
    const page = await context.newPage();
    try {
      await page.goto(origin);
      await page.getByRole("button",{name:"Fortsæt som gæst",exact:true}).click({timeout:30000});
      await page.getByTestId("flash-home-menu").waitFor();
      const standard = viewport.width===390 || (viewport.width===1280 && viewport.height===800);
      for (const {subject,topic,step} of scenes.filter(entry=>standard || representative.has(entry.topic.id))) {
        const id=step.illustration.id;
        await page.goto(`${origin}/#/theory?subject=${subject.id}&topic=${topic.id}&step=${step.id}`);
        try {
          await page.getByTestId("learning-step").getByRole("heading",{name:step.title,exact:true}).waitFor();
          await waitForLessonImage(page,id);
        } catch (error) {
          throw new Error(`${engine} ${viewport.width}×${viewport.height} ${subject.id}/${topic.id}/${step.id} "${step.title}", illustration ${id}: ${error.message}`,{cause:error});
        }
        const m=await settledMetrics(page);
        assert.ok(m.horizontal<=1 && m.actionTop>=0 && m.actionBottom<=viewport.height+1, JSON.stringify({topic:topic.id,viewport,m}));
        if (standard) assert.ok(m.content<=m.client+2, JSON.stringify({topic:topic.id,viewport,m}));
        if (representative.has(topic.id)) {
          const label=topic.id==="research-tests"||topic.id==="research-appraisal"?"Danske betegnelser":"Forstør illustration";
          await page.getByRole("button",{name:label,exact:true}).click();
          const dialog=page.getByTestId("theory-art-dialog");
          await dialog.getByTestId("theory-art-frame-enlarged").waitFor();
          if (label==="Danske betegnelser") await dialog.getByTestId("danish-image-terms").waitFor();
          await dialog.getByRole("button",{name:"Luk",exact:true}).click();
          await dialog.waitFor({state:"hidden"});
        }
        count++;
      }
      console.log(`${engine} complete-coverage visual lessons: ${viewport.width}×${viewport.height} passed.`);
    } finally { await context.close(); }
  }
  console.log(`${engine} complete-coverage visuals passed: ${count} topic/viewport combinations and representative enlarged diagrams.`);
}

// The React Native wrapper can mount before its child image. WebKit may also
// replace that child while resolving its source. Verify the currently mounted
// image, never a separate probe that might succeed while the lesson is blank.
export async function waitForLessonImage(page,id,timeout=10000) {
  const deadline=Date.now()+timeout;
  do {
    const handle=await page.waitForFunction(id=>{
      const art=document.querySelector('[data-testid="theory-art-'+CSS.escape(id)+'"]');
      const img=art instanceof HTMLImageElement?art:art?.querySelector("img");
      return img?.complete && img.currentSrc ? img : false;
    },id,{timeout:Math.max(1,deadline-Date.now())});
    try{
      const decoded=await handle.evaluate(async img=>{
        const url=img.currentSrc;
        try{await img.decode();}
        catch{
          if(!img.isConnected || url!==img.currentSrc)return false;
          throw new Error("Cannot decode "+url);
        }
        if(!img.isConnected || url!==img.currentSrc)return false;
        if(!(img.naturalWidth>0 && img.naturalHeight>0))throw new Error("Empty image "+url);
        return true;
      });
      if(decoded)return;
    }finally{await handle.dispose();}
  }while(Date.now()<deadline);
  throw new Error("Unstable image "+id);
}
