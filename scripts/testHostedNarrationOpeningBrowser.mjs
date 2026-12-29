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
   for(const width of [320,390]){
    const context=await browser.newContext({viewport:{width,height:width===320?568:844},hasTouch:true,serviceWorkers:"block",reducedMotion:"reduce"});
    await context.route("**/*",route=>{
      const url=new URL(route.request().url());
      return (url.origin===origin||publicMedia.has(url.origin)||url.protocol==="blob:")&&route.request().method()==="GET"?route.continue():route.abort();
    });
    const page=await context.newPage();page.setDefaultTimeout(30000);
    const errors=[];page.on("pageerror",error=>errors.push(error.message));
    const el=id=>page.getByTestId(id); const audio=el("lesson-audio");
    const ready=()=>page.waitForFunction(()=>{const a=document.querySelector('[data-testid="lesson-audio"]');return a&&a.readyState>=1&&a.duration>1;});
    const playing=()=>page.waitForFunction(()=>{const a=document.querySelector('[data-testid="lesson-audio"]');return a&&!a.paused&&a.currentTime>1;});
    const paused=()=>page.waitForFunction(()=>document.querySelector('[data-testid="lesson-audio"]')?.paused);
    const checkFooter=async()=>{
      for(const id of ["lesson-play-pause","lesson-seek-toggle","lesson-settings-toggle","lesson-text-mode","guided-audio-next"]){
        const box=await el(id).boundingBox();
        assert.ok(box&&box.x>=0&&box.x+box.width<=width+1&&box.y>=0&&box.y+box.height<=page.viewportSize().height+1,id+" at "+width+" "+JSON.stringify(box));
      }
    };
    await page.goto(origin);
    await page.getByRole("button",{name:"Fortsæt som gæst",exact:true}).click();
    await el("flash-home-menu").waitFor();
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
    await el("lesson-cc").click();assert.equal(await el("private-timed-caption").count(),0);
    await el("lesson-settings-toggle").click();
    await el("lesson-seek-toggle").click();
    await el("lesson-seek-panel").getByRole("slider").fill("8");
    await page.waitForFunction(()=>document.querySelector('[data-testid="lesson-audio"]').currentTime>=8);
    await el("lesson-seek-toggle").click();
    // Verified per-segment clock drives the natural page dwell.
    await audio.evaluate(a=>{a.currentTime=a.duration-.1;});
    await page.getByText("Næste trin…",{exact:true}).waitFor();
    await page.waitForTimeout(1000);assert.doesNotMatch(page.url(),/step=pharm-bb-selectivity/);
    await page.waitForURL(/step=pharm-bb-selectivity/,{timeout:10000});
    await ready();await playing();assert.equal(await audio.evaluate(a=>a.playbackRate),1.5);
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
    await page.goto(origin+"/#/theory?subject=pharmacology&topic=pharm-beta-blockers&step=pharm-bb-check");
    await ready();await paused();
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
      await el("lesson-cc").click();await el("lesson-settings-toggle").click();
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
    assert.deepEqual(errors,[]);
    console.log(engine,width,"passed real hosted segmented and legacy narration opening, explicit silence, controls, speed/CC persistence, seek/dwell, resume and manual question");
    await context.close();
   }
  }finally{await browser.close();}
 }
}finally{await new Promise(ok=>server.close(ok));}
