import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { chromium, webkit } from "playwright";
const origin=process.argv[2];assert.match(origin,/^http:\/\/127\.0\.0\.1:\d+$/);
const bytes=readFileSync(process.argv[3]);
assert.equal(createHash("sha256").update(bytes).digest("hex"),"cd7061e33d76700d2ac2cc6f50c5cbcd51723a99ae78b01c7d4d6bd4f1f3dbf6");
for(const engine of [chromium,webkit]){
 const browser=await engine.launch(engine===chromium?{args:["--no-sandbox","--disable-dev-shm-usage"]}:{});
 try{
 const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:"block",reducedMotion:"reduce"});
 await page.route("**/*",route=>{
   const url=new URL(route.request().url());
   if(url.origin!==origin)return route.abort();
   if(!url.pathname.endsWith("/runtime/cardiac-output.mp3"))return route.continue();
   const range=/^bytes=(\d+)-(\d*)$/.exec(route.request().headers().range??"");
   const start=range?Number(range[1]):0;
   const end=range?.[2]?Math.min(Number(range[2]),bytes.length-1):bytes.length-1;
   return route.fulfill({status:range?206:200,contentType:"audio/mpeg",headers:{"accept-ranges":"bytes",...(range?{"content-range":`bytes ${start}-${end}/${bytes.length}`}:{})},body:bytes.subarray(start,end+1)});
 });
 await page.goto(origin);await page.getByRole("button",{name:"Fortsæt som gæst",exact:true}).click();
 await page.getByTestId("flash-home-menu").waitFor();
 await page.goto(origin+"/#/theory?subject=heart&topic=cardiac-output");
 await page.getByTestId("lesson-start-audio").click();
 const audio=page.getByTestId("lesson-audio");
 await page.waitForFunction(()=>{const a=document.querySelector("audio[data-testid=lesson-audio]");return a&&!a.paused&&a.readyState>=2});
 assert.match(await audio.getAttribute("src"),/\/runtime\/cardiac-output\.mp3$/);
 assert.ok(Math.abs(await audio.evaluate(a=>a.duration)-138.396735)<.2);
 await page.getByTestId("lesson-settings-toggle").click();
 await page.getByTestId("lesson-cc").click();await page.getByTestId("lesson-settings-toggle").click();
 await audio.evaluate(a=>{a.currentTime=20;});
 await page.getByTestId("timed-lesson-caption").waitFor();
 assert.match(await page.getByTestId("timed-lesson-caption").innerText(),/Minutvolumen/);
 await page.getByTestId("audio-guided-step").getByRole("heading",{name:"Mængde pr. slag og pr. minut"}).waitFor();
 await audio.evaluate(a=>{a.currentTime=43.2;});
 await page.waitForFunction(()=>document.querySelector("audio[data-testid=lesson-audio]").paused);
 await page.waitForTimeout(1000);
 assert.ok(await page.getByTestId("audio-guided-step").getByRole("heading",{name:"Mængde pr. slag og pr. minut"}).isVisible());
 await page.getByTestId("audio-guided-step").getByRole("heading",{name:"Forudsig ændringen"}).waitFor();
 console.log(engine.name(),"exact corrected source/hash, measured caption, preserved 2s dwell and subsequent visible page passed");
 }finally{await browser.close();}
}
