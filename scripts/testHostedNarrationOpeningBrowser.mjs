import { assertRespirationOpeningBrowser } from "./testRespirationPracticeBrowser.mjs";
import assert from "node:assert/strict";
import {createServer} from "node:http";
import {readFile,stat} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
import {chromium,webkit} from "playwright";

const root=resolve("dist");
const publicMedia=new Set(["https://flashmedic-media.pages.dev","https://flashmedic-lesson-media.pages.dev"]);
const types={".html":"text/html",".js":"text/javascript",".css":"text/css",".json":"application/json",".png":"image/png",".jpg":"image/jpeg",".jpeg":"image/jpeg",".svg":"image/svg+xml",".woff2":"font/woff2",".ttf":"font/ttf",".webp":"image/webp"};
const server=createServer(async(req,res)=>{
  try{
    const path=resolve(root,"."+decodeURIComponent(new URL(req.url,"http://127.0.0.1").pathname));
    if(path!==root&&!path.startsWith(root+sep)){res.writeHead(403).end();return;}
    for(const file of [path,path+".html",resolve(path,"index.html")]){
      if(!(await stat(file).catch(()=>null))?.isFile())continue;
      res.writeHead(200,{"Content-Type":types[extname(file)]??"application/octet-stream"});
      res.end(await readFile(file));return;
    }
    res.writeHead(404).end();
  }catch{res.writeHead(500).end();}
});
await new Promise((ok,reject)=>{server.once("error",reject);server.listen(0,"127.0.0.1",ok);});
const origin="http://127.0.0.1:"+server.address().port;
const engines=process.env.FLASHMEDIC_OPENING_ENGINE?[process.env.FLASHMEDIC_OPENING_ENGINE]:["chromium","webkit"];
try{
 for(const engine of engines){
  const browser=await ({chromium,webkit})[engine].launch({headless:true,...(engine==="chromium"&&process.env.CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.CHROMIUM_EXECUTABLE_PATH}: {})});
  try{
   await assertRespirationOpeningBrowser(browser, origin, { width:390, height:844 });
   if(engine==="chromium") await assertRespirationOpeningBrowser(browser, origin, { width:1280, height:800 });
   for(const width of process.env.FLASHMEDIC_OPENING_WIDTH?[Number(process.env.FLASHMEDIC_OPENING_WIDTH)]:[320,390]){
    const context=await browser.newContext({viewport:{width,height:width===320?568:844},hasTouch:true,serviceWorkers:"block",reducedMotion:"reduce"});
    await context.route("**/*",route=>{
      const url=new URL(route.request().url());
      return (url.origin===origin||publicMedia.has(url.origin)||url.protocol==="blob:")&&route.request().method()==="GET"?route.continue():route.abort();
    });
    // Model Safari's per-element media gesture permission. All playback is
    // still performed by real browser audio with the original hosted bytes;
    // a newly mounted element cannot borrow the previous element's gesture.
    await context.addInitScript(()=>{
      let inClick=false;const granted=new WeakSet();
      document.addEventListener("click",event=>{if(event.isTrusted){inClick=true;setTimeout(()=>inClick=false,0);}},true);
      const native=HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play=function(){
        if(this.dataset.testid!=="lesson-audio")return native.call(this);
        if(inClick)granted.add(this);
        if(!granted.has(this)){
          window.__deniedMediaElements=(window.__deniedMediaElements??0)+1;
          return Promise.reject(new DOMException("Test requires a trusted gesture on this media element","NotAllowedError"));
        }
        return native.call(this);
      };
    });
    const page=await context.newPage();page.setDefaultTimeout(30000);
    const errors=[];page.on("pageerror",error=>errors.push(error.message));
    const el=id=>page.getByTestId(id); const audio=el("lesson-audio");
    const ready=()=>page.waitForFunction(()=>{const a=document.querySelector('[data-testid="lesson-audio"]');return a&&a.readyState>=1&&a.duration>1;});
    const nextReady=old=>page.waitForFunction(old=>{const a=document.querySelector('[data-testid="lesson-audio"]');return a&&a.src&&a.src!==old&&a.readyState>=1&&a.duration>1;},old);
    const playing=()=>page.waitForFunction(()=>{const a=document.querySelector('[data-testid="lesson-audio"]');return a&&!a.paused&&a.currentTime>1;});
    const paused=()=>page.waitForFunction(()=>document.querySelector('[data-testid="lesson-audio"]')?.paused);
    // Mobile lifecycle events are simulated. All audio still uses the real
    // element, downloaded bytes and browser media clock.
    const hidden=async value=>page.evaluate(value=>{
      if(value)Object.defineProperty(document,"hidden",{configurable:true,value:true});
      else delete document.hidden;
      document.dispatchEvent(new Event("visibilitychange"));
    },value);
    const checkFooter=async()=>{
      for(const id of ["lesson-play-pause","lesson-seek-toggle","lesson-settings-toggle","lesson-text-mode","guided-audio-next"]){
        const box=await el(id).boundingBox();
        assert.ok(box&&box.x>=0&&box.x+box.width<=width+1&&box.y>=0&&box.y+box.height<=page.viewportSize().height+1,id+" at "+width+" "+JSON.stringify(box));
      }
    };
    await page.goto(origin);
    await page.getByRole("button",{name:"Fortsæt som gæst",exact:true}).click();
    await el("flash-home-menu").waitFor();
    if(width===390){
      // Missing remote narration must leave the lesson usable in reading mode.
      const manifest="**/runtime-manifest.json";
      await page.route(manifest,route=>route.abort());
      await page.goto(origin+"/#/theory?subject=pharmacology&topic=pharm-inhalers");
      await el("lesson-start-menu").getByText("Oplæsningen kunne ikke kontrolleres.",{exact:true}).waitFor();
      assert.ok(await el("lesson-start-audio").isDisabled());
      await el("lesson-start-silent").click();await el("learning-step").waitFor();await paused();
      await page.getByRole("button",{name:"Tilbage til emner",exact:true}).click();
      await el("learning-player").waitFor({state:"detached"});
      await page.unroute(manifest);
    }
    await page.goto(origin+"/#/theory?subject=pharmacology&topic=pharm-beta-blockers");
    await el("lesson-start-menu").waitFor();
    await ready();await paused();
    assert.equal(await el("learning-step").count(),0);
    await el("lesson-start-silent").click();await el("learning-step").waitFor();await paused();
    await checkFooter();
    await el("lesson-text-mode").click();await el("narration-teaching-point").first().waitFor();
    await el("lesson-text-mode").click();await el("visual-step-title").waitFor();
    await el("lesson-text-mode").click();await el("learning-copy-motion").waitFor();
    await el("lesson-play-pause").click();await playing();
    await el("lesson-settings-toggle").click();
    await el("lesson-speed").click();assert.equal(await audio.evaluate(a=>a.playbackRate),1.5);
    assert.equal(await el("lesson-cc").getAttribute("aria-label"),"Vis undertekster");
    await el("lesson-cc").click();await el("private-caption-area").waitFor();
    await el("lesson-cc").click();assert.equal(await el("private-timed-caption").count(),0);
    await el("lesson-settings-toggle").click();
    await el("lesson-seek-toggle").click();
    await el("lesson-seek-panel").getByRole("slider").fill("8");
    await page.waitForFunction(()=>document.querySelector('[data-testid="lesson-audio"]').currentTime>=8);
    await el("lesson-seek-toggle").click();
    if(width===390){
      await hidden(true);
      await page.getByRole("button",{name:"Afspil lyd",exact:true}).waitFor();
      const position=await audio.evaluate(a=>a.currentTime);
      await hidden(false);await page.waitForTimeout(300);
      assert.ok(await audio.evaluate((a,t)=>a.paused&&Math.abs(a.currentTime-t)<.1,position));
      await el("lesson-play-pause").click();
      await page.waitForFunction(t=>{
        const a=document.querySelector('[data-testid="lesson-audio"]');
        return a&&!a.paused&&a.currentTime>t+.1&&a.playbackRate===1.5;
      },position);
    }
    // Verified per-segment clock drives the natural page dwell.
    const firstSource=await audio.evaluate(a=>{window.__initialLessonAudio=a;a.currentTime=a.duration-.1;return a.src;});
    await page.getByText("Næste trin…",{exact:true}).waitFor();
    await page.waitForTimeout(500);assert.doesNotMatch(page.url(),/step=pharm-bb-selectivity/);
    // Pause inside the intentional dwell, not just during a spoken clip.
    if(width===390)await hidden(true);
    else await el("lesson-play-pause").click();
    await page.waitForTimeout(2300);
    if(width===390)await hidden(false);
    assert.doesNotMatch(page.url(),/step=pharm-bb-selectivity/);
    await el("lesson-play-pause").click();await page.waitForURL(/step=pharm-bb-selectivity/,{timeout:10000});
    await nextReady(firstSource);await playing();assert.equal(await audio.evaluate(a=>a.playbackRate),1.5);
    assert.ok(await audio.evaluate(a=>a===window.__initialLessonAudio),"Audio element survives automatic page transition");
    await el("lesson-settings-toggle").click();
    assert.equal(await el("lesson-cc").getAttribute("aria-label"),"Vis undertekster");
    await page.getByRole("button",{name:"Fortsæt uden lyd",exact:true}).click();await paused();
    const old=await audio.elementHandle();
    await page.getByRole("button",{name:"Tilbage til emner",exact:true}).click();
    await el("learning-player").waitFor({state:"detached"});
    assert.ok(await old.evaluate(a=>a.paused));
    await page.goto(origin+"/#/theory?subject=pharmacology&topic=pharm-beta-blockers");
    await el("lesson-start-menu").waitFor();await ready();await paused();
    await page.getByText(/Fortsæt fra trin 2 af 5/).waitFor();
    await el("lesson-start-audio").click();await playing();
    const reviewSource=await audio.evaluate(a=>a.src);
    await page.goto(origin+"/#/theory?subject=pharmacology&topic=pharm-beta-blockers&step=pharm-bb-check");
    await nextReady(reviewSource);await paused();
    assert.ok(await el("learning-submit").isDisabled());
    await el("lesson-play-pause").click();await playing();await audio.evaluate(a=>{a.currentTime=a.duration-.1;});
    await page.waitForTimeout(2400);assert.match(page.url(),/step=pharm-bb-check/);
    assert.ok(await el("learning-submit").isDisabled());
    for(const [route,lesson,manual] of [["vgas","gas-sample",true],["drug-calculation","drug-units",false]]){
      await page.goto(origin+"/#/"+route+"/learn?lesson="+lesson);
      await el("lesson-start-menu").waitFor();await ready();await paused();
      if(manual){
        await el("lesson-start-silent").click();await paused();
        await el("lesson-play-pause").click();
      }else await el("lesson-start-audio").click();
      await playing();
      await el("lesson-settings-toggle").click();
      await el("lesson-speed").click();assert.equal(await audio.evaluate(a=>a.playbackRate),1.5);
      assert.equal(await el("lesson-cc").getAttribute("aria-label"),"Vis undertekster");
      await el("lesson-cc").click();await el("private-caption-area").waitFor();await el("lesson-cc").click();await el("lesson-settings-toggle").click();
      await el("lesson-text-mode").click();
      await audio.evaluate(a=>{a.currentTime=a.duration-.1;});
      await page.getByText("Næste trin…",{exact:true}).waitFor();
      const before=await page.locator('[data-testid^="module-step-"]').first().getAttribute("data-testid");
      await page.waitForTimeout(1000);
      assert.equal(await page.locator('[data-testid^="module-step-"]').first().getAttribute("data-testid"),before);
      await page.waitForFunction(old=>document.querySelector('[data-testid^="module-step-"]')?.getAttribute("data-testid")!==old,before,{timeout:10000});
      await ready();
      if(manual){
        await el("module-step-gas-first-value").waitFor();await paused();
        assert.ok(await el("module-submit").isDisabled());
        await el("lesson-play-pause").click();await playing();
        await audio.evaluate(a=>{a.currentTime=a.duration-.1;});await page.waitForTimeout(2300);
        await el("module-step-gas-first-value").waitFor();
        assert.ok(await el("module-submit").isDisabled());
        await el("gas-row-ph").click();await el("module-submit").click();await el("module-next").click();
        await el("module-step-gas-observation").waitFor();await ready();await playing();
      }else{
        await el("module-step-units-example").waitFor();await playing();
      }
      assert.equal(await audio.evaluate(a=>a.playbackRate),1.5);
      await el("lesson-settings-toggle").click();
      assert.equal(await el("lesson-cc").getAttribute("aria-label"),"Vis undertekster");
      await page.getByRole("button",{name:"Fortsæt uden lyd",exact:true}).click();await paused();
      // Authored module footer controls stay within narrow viewports.
      for(const id of ["lesson-play-pause","lesson-seek-toggle","lesson-settings-toggle","lesson-text-mode","module-next"]){
        const box=await el(id).boundingBox();
        assert.ok(box&&box.x>=0&&box.x+box.width<=width+1&&box.y+box.height<=page.viewportSize().height+1,id+" in "+route);
      }
      // Restore text preference for the next lesson.
      const mode=await el("lesson-text-mode").getAttribute("aria-label");
      if(mode?.includes("Punkter"))await el("lesson-text-mode").click();
      if(!(await el("lesson-text-mode").getAttribute("aria-label"))?.includes("Fuld tekst"))await el("lesson-text-mode").click();
    }
    await page.goto(origin+"/#/theory?subject=heart&topic=heart-anatomy");
    await el("lesson-start-menu").waitFor();await el("lesson-start-silent").click();
    await el("learning-step").waitFor();assert.equal(await audio.getAttribute("src"),null);
    await el("lesson-play-pause").click();await playing();
    await el("lesson-settings-toggle").click();await el("lesson-settings-panel").waitFor();
    await checkFooter();
    // Exact user-reported lesson: fixed page geometry while the actual
    // verified spoken points, captions and mechanism frames change.
    await page.goto(origin+"/#/theory?subject=pharmacology&topic=pharm-fentanyl-naloxone");
    await el("lesson-start-menu").waitFor();await ready();await paused();
    await el("lesson-start-audio").click();await playing();
    const fentanylSource=await audio.evaluate(a=>{window.__fentanylAudio=a;a.currentTime=a.duration-.1;return a.src;});
    await page.getByText("Næste trin…",{exact:true}).waitFor();
    const dwellAt=Date.now();
    await page.waitForTimeout(1000);assert.doesNotMatch(page.url(),/step=pharm-fentanyl-drive/);
    await page.waitForURL(/step=pharm-fentanyl-drive/);assert.ok(Date.now()-dwellAt>=1750);
    await nextReady(fentanylSource);await playing();assert.ok(await audio.evaluate(a=>a===window.__fentanylAudio));
    assert.equal(await audio.evaluate(a=>a.playbackRate),1);
    // Pause deliberately and seek: the same teaching page stays fixed and
    // earlier points remain reachable in their own reading area.
    await el("lesson-play-pause").click();await paused();
    while(!(await el("lesson-text-mode").getAttribute("aria-label"))?.includes("Punkter"))await el("lesson-text-mode").click();
    await el("mechanism-canvas").waitFor();
    const viewport={width:466,height:800};
    await page.setViewportSize(viewport);
    const safeStyle=await page.addStyleTag({content:":root{--fm-safe-right:84px;--fm-safe-bottom:20px;}"});
    const snapshots=[];
    for(const t of [.2,5,11,18,21]){
      await audio.evaluate((a,t)=>a.currentTime=Math.min(t,a.duration-.3),t);
      await page.waitForTimeout(180);
      snapshots.push(await page.evaluate(()=>({
        canvas:document.querySelector('[data-testid="mechanism-canvas"]').getBoundingClientRect().y,
        footer:document.querySelector('[data-testid="lesson-footer-actions"]').getBoundingClientRect().y,
        points:document.querySelectorAll('[data-testid="narration-teaching-point"]').length,
      })));
    }
    assert.ok(snapshots.at(-1).points>snapshots[0].points,"Progressive points still reveal");
    assert.ok(Math.max(...snapshots.map(s=>s.canvas))-Math.min(...snapshots.map(s=>s.canvas))<=2,JSON.stringify(snapshots));
    assert.ok(Math.max(...snapshots.map(s=>s.footer))-Math.min(...snapshots.map(s=>s.footer))<=2,JSON.stringify(snapshots));
    const nextBox=await el("guided-audio-next").boundingBox();assert.ok(nextBox.x+nextBox.width<=382.5&&nextBox.y+nextBox.height<=780.5);
    await el("mechanism-source").click();await el("mechanism-source-dialog").waitFor();
    await el("mechanism-source-dialog").getByRole("link",{name:/Læs licensen/}).waitFor();
    await page.keyboard.press("Escape");await el("mechanism-source-dialog").waitFor({state:"detached"});
    await el("lesson-settings-toggle").click();await el("lesson-cc").click();await el("private-caption-area").waitFor();
    await el("lesson-settings-toggle").click();
    const captionYs=[];
    for(const t of [4,10,15]){
      await audio.evaluate((a,t)=>a.currentTime=t,t);await page.waitForTimeout(180);
      captionYs.push((await el("guided-audio-next").boundingBox()).y);
    }
    assert.ok(Math.max(...captionYs)-Math.min(...captionYs)<=2,JSON.stringify(captionYs));
    await safeStyle.evaluate(node=>node.remove());
    await page.setViewportSize({width:1280,height:800});
    await el("lesson-settings-toggle").click();await el("lesson-speed").click();await el("lesson-settings-toggle").click();
    await el("lesson-play-pause").click();await playing();
    // Previous/next are deliberate navigation and preserve the running session.
    const driveSource=await audio.evaluate(a=>a.src);
    await page.getByRole("button",{name:"Forrige trin",exact:true}).click();await page.waitForURL(/step=pharm-fentanyl-pain/);
    await nextReady(driveSource);await playing();
    const painSource=await audio.evaluate(a=>a.src);
    await el("guided-audio-next").click();await page.waitForURL(/step=pharm-fentanyl-drive/);
    await nextReady(painSource);await playing();
    // Hold one exact public segment to exercise a slow page transition.
    // The learner must be able to pause the pending autoplay before it loads.
    let releaseSlow; const slow=new Promise(resolve=>{releaseSlow=resolve;});
    const slowPattern="**/segments/pharmacology/pharm-fentanyl-naloxone/pharm-fentanyl-return.mp3";
    await page.route(slowPattern,async route=>{
      await slow;
      // The application may cancel a superseded prefetch while this route is
      // held. That cancellation is allowed; the actual entered clip must
      // still load and obey the explicit pause below.
      try{await route.continue();}catch(e){if(!/Route is already handled|Target page, context or browser has been closed/.test(e.message))throw e;}
    });
    // Intentional skips keep playing at the chosen rate; the actual check
    // must not start itself or advance without the learner.
    try{for(const step of ["pharm-fentanyl-saturation","pharm-fentanyl-antidote","pharm-fentanyl-return","pharm-fentanyl-check"]){
      const previousSource=await audio.evaluate(a=>a.src);
      await el("guided-audio-next").click();await page.waitForURL(new RegExp("step="+step));
      if(step.endsWith("return")){
        await page.waitForFunction(()=>{const a=document.querySelector('[data-testid="lesson-audio"]');return a&&(!a.getAttribute("src")||a.readyState<1);});
        if(width===390)await page.evaluate(()=>window.dispatchEvent(new Event("pagehide")));
        else await page.getByRole("button",{name:"Sæt lyd på pause",exact:true}).click();
        releaseSlow();await nextReady(previousSource);await paused();
        if(width===390)await page.evaluate(()=>window.dispatchEvent(new Event("pageshow")));
        await page.waitForTimeout(300);assert.ok(await audio.evaluate(a=>a.paused),"Cancelled pending autoplay must stay cancelled");
        await el("lesson-play-pause").click();
      }else await nextReady(previousSource);
      assert.ok(await audio.evaluate(a=>a===window.__fentanylAudio));
      if(step.endsWith("check")){await paused();assert.ok(await el("learning-submit").isDisabled());}
      else {await playing();assert.equal(await audio.evaluate(a=>a.playbackRate),1.5);}
    }}finally{releaseSlow();await page.unroute(slowPattern);}
    await page.waitForTimeout(2300);assert.match(page.url(),/step=pharm-fentanyl-check/);
    assert.ok(await audio.evaluate(a=>a.paused));assert.ok(await el("learning-submit").isDisabled());
    await page.setViewportSize({width,height:width===320?568:844});
    await page.goto(origin+"/#/theory?subject=heart&topic=cardiac-cycle");
    await el("lesson-start-menu").waitFor();await el("lesson-start-audio").click();await playing();
    await el("lesson-settings-toggle").click();await el("lesson-cc").click();await el("lesson-settings-toggle").click();
    await el("lesson-play-pause").click();await paused();
    const legacyCaptionSamples=[];
    for(const t of [6.5,10,16]){
      await audio.evaluate((a,t)=>a.currentTime=t,t);await page.waitForTimeout(150);
      legacyCaptionSamples.push({height:(await el("timed-caption-area").boundingBox()).height,footer:(await el("guided-audio-next").boundingBox()).y});
    }
    assert.ok(Math.max(...legacyCaptionSamples.map(x=>x.height))-Math.min(...legacyCaptionSamples.map(x=>x.height))<=2,JSON.stringify(legacyCaptionSamples));
    assert.ok(Math.max(...legacyCaptionSamples.map(x=>x.footer))-Math.min(...legacyCaptionSamples.map(x=>x.footer))<=2,JSON.stringify(legacyCaptionSamples));
    await el("lesson-play-pause").click();await playing();
    await audio.evaluate(a=>{window.__heartAudio=a;a.currentTime=19;});
    await page.waitForFunction(()=>document.querySelector('[data-testid="lesson-audio"]')?.paused);
    await page.getByRole("heading",{name:"Et elektrisk startsignal",exact:true}).waitFor();
    const heartPauseAt=Date.now();
    await page.waitForTimeout(1000);assert.ok(await audio.evaluate(a=>a.paused));
    await page.getByRole("heading",{name:"Sinusknuden",exact:true}).waitFor();
    await playing();assert.ok(Date.now()-heartPauseAt>=1700);
    assert.ok(await audio.evaluate(a=>a===window.__heartAudio));
    // Separate plate-to-mechanism and text-to-diagram paths, rather than
    // assuming the Fentanyl example exercises all displayed page kinds.
    if(width===390)for(const [topic,next,plate] of [["pharm-adrenergic","pharm-adr-alpha",true],["pharm-crystalloids","pharm-fluid-distribution",false]]){
      await page.goto(origin+"/#/theory?subject=pharmacology&topic="+topic);await el("lesson-start-menu").waitFor();await ready();
      await el("lesson-start-audio").click();await playing();await el("lesson-play-pause").click();await paused();
      while(!(await el("lesson-text-mode").getAttribute("aria-label"))?.includes("Punkter"))await el("lesson-text-mode").click();
      const sample=[];
      for(const ratio of [.1,.45,.8]){
        await audio.evaluate((a,r)=>a.currentTime=a.duration*r,ratio);await page.waitForTimeout(150);
        sample.push({points:await el("narration-teaching-point").count(),area:(await el("narration-point-area").boundingBox()).height,
          visual:plate?(await el("art-viewport").boundingBox()).y:null,footer:(await el("guided-audio-next").boundingBox()).y});
      }
      assert.ok(Math.max(...sample.map(x=>x.area))-Math.min(...sample.map(x=>x.area))<=2,JSON.stringify(sample));
      assert.ok(Math.max(...sample.map(x=>x.footer))-Math.min(...sample.map(x=>x.footer))<=2,JSON.stringify(sample));
      if(plate)assert.ok(Math.max(...sample.map(x=>x.visual))-Math.min(...sample.map(x=>x.visual))<=2,JSON.stringify(sample));
      await el("lesson-play-pause").click();await playing();const sourceBefore=await audio.evaluate(a=>{window.__representativeAudio=a;window.__representativeEnd=0;a.addEventListener("ended",()=>{window.__representativeEnd=performance.now();},{once:true});a.currentTime=a.duration-.1;return a.src;});
      await page.waitForFunction(()=>window.__representativeEnd>0);const before=Date.now();
      await page.waitForTimeout(1000);assert.doesNotMatch(page.url(),new RegExp("step="+next));
      await page.waitForURL(new RegExp("step="+next));
      await nextReady(sourceBefore);await playing();assert.ok(Date.now()-before>=1750);assert.ok(await audio.evaluate(a=>a===window.__representativeAudio));
      // Arrow navigation outside controls must preserve the same audio intent.
      const forwardSource=await audio.evaluate(a=>a.src);
      await page.evaluate(()=>document.activeElement?.blur());await page.keyboard.press("ArrowLeft");
      await nextReady(forwardSource);await playing();
      const backwardSource=await audio.evaluate(a=>a.src);
      await page.evaluate(()=>document.activeElement?.blur());await page.keyboard.press("ArrowRight");
      await page.waitForURL(new RegExp("step="+next));await nextReady(backwardSource);await playing();
      assert.ok(await audio.evaluate(a=>a===window.__representativeAudio));
      console.log("Shared theory path",topic,sample);
    }
    // Check an older ordinary theory track (continuous audio) and both
    // separately rendered ECG walkthroughs against real released media.
    await page.goto(origin+"/#/theory?subject=heart&topic=heart-anatomy");
    await el("lesson-start-menu").waitFor(); await el("lesson-start-audio").click(); await playing();
    // The released chamber page runs from 11.69 to 35.074 s. Seeking only
    // 0.274 s before its end could finish after the boundary on a slower
    // WebKit runner, testing an explicit seek instead of automatic advance.
    // Start well inside the preceding page and confirm the seek has settled.
    await audio.evaluate(a=>{window.__legacyAudio=a;a.currentTime=29;});
    await page.waitForFunction(()=>{const a=document.querySelector('[data-testid="lesson-audio"]');return a&&!a.seeking&&!a.paused&&a.currentTime>=28.9&&a.currentTime<34.5;});
    await paused(); const legacyPause=Date.now();
    await page.waitForTimeout(1000); assert.ok(await audio.evaluate(a=>a.paused));
    await page.getByRole("heading",{name:"Hvorfor er venstre væg tykkere?",exact:true}).waitFor();
    await playing(); assert.ok(Date.now()-legacyPause>=1700); assert.ok(await audio.evaluate(a=>a===window.__legacyAudio));
    // ECG audio uses a separate renderer but the same continuous controller.
    for (const [route, current, boundary, next, testTimes] of [["intro","conduction",29.54,"waves",[19,23.5,28.5]],["rhythm","rate",23.85,"regularity",[11,15,20]]]) {
      await page.goto(origin+"/#/ekg/"+route);
      await el("lesson-start-menu").waitFor();
      await el("lesson-start-silent").click();
      await el(route === "intro" ? "ekg-intro-screen" : "ekg-rhythm-trainer-screen").waitFor();
      assert.equal(await el("lesson-audio").count(), 0);
      await el("ekg-open-narration").click();
      await el("lesson-start-audio").click(); await playing();
      await el("lesson-play-pause").click(); await paused();
      while(!(await el("lesson-text-mode").getAttribute("aria-label"))?.includes("Punkter"))await el("lesson-text-mode").click();
      const testSamples=[];
      for(const t of testTimes){
        await audio.evaluate((a,t)=>a.currentTime=t,t); await el("ekg-narration-cue-"+current).waitFor(); await page.waitForTimeout(180);
        testSamples.push({points:await el("narration-teaching-point").count(),area:(await el("narration-point-area").boundingBox())?.height,
          footer:(await el("ekg-audio-next").boundingBox()).y});
      }
      assert.ok(testSamples.at(-1).points>testSamples[0].points,JSON.stringify(testSamples));
      assert.ok(Math.max(...testSamples.map(x=>x.area))-Math.min(...testSamples.map(x=>x.area))<=2,JSON.stringify(testSamples));
      assert.ok(Math.max(...testSamples.map(x=>x.footer))-Math.min(...testSamples.map(x=>x.footer))<=2,JSON.stringify(testSamples));
      await audio.evaluate((a,t)=>{window.__ekgAudio=a;a.currentTime=t-.3;},boundary);
      await el("lesson-play-pause").click();await paused();const gapAt=Date.now();
      await page.waitForTimeout(1000); assert.equal(await el("ekg-narration-cue-"+next).count(),0);
      await el("ekg-narration-cue-"+next).waitFor();await playing();
      assert.ok(Date.now()-gapAt>=1700);assert.ok(await audio.evaluate(a=>a===window.__ekgAudio));
      if(route==="intro"){
        await audio.evaluate(a=>a.currentTime=44);await el("ekg-narration-cue-leads").waitFor();
      }
      await el("lesson-play-pause").click();await paused();
      await page.getByRole("button",{name:"Billedkilde og licens",exact:true}).click();
      await el("ekg-picture-source-dialog").waitFor();
      assert.ok(await el("ekg-picture-source-dialog").getByRole("link").count()>=2);
      await page.keyboard.press("Escape"); await el("ekg-picture-source-dialog").waitFor({state:"detached"});
      console.log("Older ECG player",route,testSamples);
    }
    assert.equal(await page.evaluate(()=>window.__deniedMediaElements??0),0);
    console.log("Fentanyl cue layout",JSON.stringify(snapshots),"caption footer Y",captionYs);
    assert.deepEqual(errors,[]);
    console.log(engine,width,"passed real hosted segmented and legacy narration opening, explicit silence, controls, speed/CC persistence, seek/dwell, resume and manual question",width===390?"plus missing manifest, visibility and pending playback interruption":"");
    await context.close();
   }
  }finally{await browser.close();}
 }
}finally{await new Promise(ok=>server.close(ok));}
