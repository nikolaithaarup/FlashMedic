import assert from "node:assert/strict";
import { readFile,stat } from "node:fs/promises";
import { createHash } from "node:crypto";
import { createServer } from "node:http";
import { resolve, extname, sep } from "node:path";
import { chromium, webkit } from "playwright";

const corrected="https://flashmedic-lesson-media.pages.dev/releases/20261229-narration-v1/cardiac-output.mp3";
const oldBase="https://flashmedic-media.pages.dev/releases/20261219-heart-wording-v2";
const oldUrl=oldBase+"/cardiac-output.mp3";
const sha="cd7061e33d76700d2ac2cc6f50c5cbcd51723a99ae78b01c7d4d6bd4f1f3dbf6";
const earlier="abef0f928765be6d732d0843cba3503ac5c91e67e79cc768db4068c639c7c133";
const hash=bytes=>createHash("sha256").update(bytes).digest("hex");
// Independently verify the real released bytes before running actual hosted
// playback. No provider credentials or production application endpoints.
for(const [url,digest] of [[corrected,sha],[oldUrl,earlier]]){
  const res=await fetch(url,{redirect:"error"});
  assert.ok(res.ok,url+" unavailable");
  assert.equal(hash(Buffer.from(await res.arrayBuffer())),digest,url+" SHA");
}
const root=resolve("dist");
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
const engines=process.env.FLASHMEDIC_CARDIAC_ENGINE?[process.env.FLASHMEDIC_CARDIAC_ENGINE]:["chromium","webkit"];
try{
 for(const name of engines){
  const engine=({chromium,webkit})[name];
  const browser=await engine.launch({headless:true,...(name==="chromium"&&process.env.CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.CHROMIUM_EXECUTABLE_PATH}:{})});
  try{
   for(const width of [320,390]){
    for(const fallback of [false,true]){
      const context=await browser.newContext({viewport:{width,height:width===320?568:844},serviceWorkers:"block",reducedMotion:"reduce"});
      const page=await context.newPage();page.setDefaultTimeout(45000);
      await page.route("**/*",route=>{
        const url=new URL(route.request().url());
        if(url.protocol==="blob:")return route.continue();
        if(route.request().method()!=="GET")return route.abort();
        if(url.href===corrected)return fallback?route.fulfill({status:503,headers:{"access-control-allow-origin":"*"}}):route.continue();
        if(url.href===oldUrl||url.href===oldBase+"/timelines.json"||url.origin===origin)return route.continue();
        return route.abort();
      });
      const el=id=>page.getByTestId(id);
      const audio=el("lesson-audio");
      await page.goto(origin);await page.getByRole("button",{name:"Fortsæt som gæst",exact:true}).click();
      await el("flash-home-menu").waitFor();
      await page.goto(origin+"/#/theory?subject=heart&topic=cardiac-output");
      await el("lesson-start-menu").waitFor();
      if(fallback)await page.getByText(/tidligere optagelse/).waitFor();
      await el("lesson-start-audio").click();
      await page.waitForFunction(()=>{const a=document.querySelector("audio[data-testid=lesson-audio]");return a&&!a.paused&&a.readyState>=2});
      if(fallback){
        assert.equal(await audio.getAttribute("src"),oldUrl);
        assert.ok(Math.abs(await audio.evaluate(a=>a.duration)-122.76)<.2);
        // Confirm the original visual cue is actually active after the
        // old recording's first teaching boundary, not just metadata.
        await page.waitForFunction(()=>document.querySelector("audio[data-testid=lesson-audio]")?.currentTime>=12);
        await el("audio-guided-step").getByRole("heading",{name:"Mængde pr. slag og pr. minut"}).waitFor();
        // Fallback uses its original timing map, not the corrected points/captions.
        await el("lesson-settings-toggle").click();
        assert.ok(await el("lesson-cc").isDisabled());
        await el("lesson-settings-toggle").click();
      }else{
        assert.match(await audio.getAttribute("src"),/^blob:/);
        assert.ok(Math.abs(await audio.evaluate(a=>a.duration)-138.396735)<.2);
        await el("lesson-settings-toggle").click();
        await el("lesson-cc").click();await el("lesson-settings-toggle").click();
        await audio.evaluate(a=>{a.currentTime=20;});
        await el("timed-lesson-caption").waitFor();
        assert.match(await el("timed-lesson-caption").innerText(),/Minutvolumen/);
        await el("audio-guided-step").getByRole("heading",{name:"Mængde pr. slag og pr. minut"}).waitFor();
        await audio.evaluate(a=>{a.currentTime=43.2;});
        await page.waitForFunction(()=>document.querySelector("audio[data-testid=lesson-audio]").paused);
        await page.waitForTimeout(1000);
        assert.ok(await el("audio-guided-step").getByRole("heading",{name:"Mængde pr. slag og pr. minut"}).isVisible());
        await el("audio-guided-step").getByRole("heading",{name:"Forudsig ændringen"}).waitFor();
      }
      const previous=await audio.elementHandle();
      await page.getByRole("button",{name:"Tilbage til emner",exact:true}).click();
      await el("learning-player").waitFor({state:"detached"});
      assert.ok(await previous.evaluate(a=>a.paused));
      console.log(name,width,fallback?"verified old hosted fallback, old duration and unavailable corrected captions":"verified actual hosted corrected bytes via seekable Blob, measured caption and 2 s page dwell");
      await context.close();
    }
   }
  }finally{await browser.close();}
 }
}finally{await new Promise(ok=>server.close(ok));}
