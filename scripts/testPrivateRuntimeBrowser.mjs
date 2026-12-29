// Run against scripts/servePrivateNarrationRuntime.py only; never against a hosted deployment.
import {chromium, webkit} from "playwright";
import assert from "node:assert/strict";
const origin = new URL(process.argv[2] ?? "http://127.0.0.1:4829").origin;
if (!["localhost","127.0.0.1","[::1]"].includes(new URL(origin).hostname)) throw Error("Loopback QA only");
const engine=process.env.FLASHMEDIC_RUNTIME_ENGINE==="webkit"?webkit:chromium;
const browser=await engine.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
  ...(engine===chromium?{args:["--no-sandbox","--disable-dev-shm-usage"]}:{})});
try {
 for(const width of [320,390,430,1280]){
  const context=await browser.newContext({viewport:{width,height:width===320?568:width===390?844:width===430?932:900},serviceWorkers:'block'});
  await context.route('**/*',r=>new URL(r.request().url()).origin===origin||r.request().url().startsWith('blob:')?r.continue():r.abort());
  const page=await context.newPage();page.on('pageerror',e=>console.log('pageerror',e.message));
  const play=page.locator('[data-testid=private-narration-play], [data-testid=lesson-play-pause]');
  await page.goto(origin);await page.getByRole('button',{name:'Fortsæt som gæst',exact:true}).click();await page.getByTestId('flash-home-menu').waitFor();
  await page.goto(origin+'/#/theory?subject=pharmacology&topic=pharm-adrenergic&step=pharm-adr-signal');
  await page.waitForFunction(()=>!!document.querySelector('[data-testid=lesson-play-pause]:not([aria-disabled=true])'),{},{timeout:20000});
  await play.click();await page.waitForFunction(()=>{const a=document.querySelector('audio');return a&&!a.paused&&a.currentTime>1;});
  await page.getByTestId('private-timed-caption').waitFor();
  assert.ok(await page.evaluate(()=>document.querySelector('audio').duration>30));
  await play.click();const pause=await page.evaluate(()=>document.querySelector('audio').currentTime);await page.waitForTimeout(300);
  assert.ok(Math.abs((await page.evaluate(()=>document.querySelector('audio').currentTime))-pause)<.1);
  await play.click();
  await page.evaluate(()=>{const a=document.querySelector('audio');a.currentTime=a.duration-.12;});
  await page.getByText('Næste trin…',{exact:true}).waitFor();
  await page.waitForTimeout(1300);assert.match(page.url(),/pharm-adr-signal$/);
  await page.waitForURL(/pharm-adr-alpha$/,{timeout:5000});
  await page.waitForFunction(()=>{const a=document.querySelector('audio');return a&&!a.paused});
  // Direct route to manual question must never autoplay.
  await page.goto(origin+'/#/theory?subject=pharmacology&topic=pharm-adrenergic&step=pharm-adr-check');
  await play.waitFor();await page.waitForFunction(()=>!!document.querySelector('audio')&&document.querySelector('audio').readyState>=1);
  assert.ok(await page.evaluate(()=>document.querySelector('audio').paused));
  await play.click();await page.waitForFunction(()=>!document.querySelector('audio')?.paused);
  await page.evaluate(()=>{const a=document.querySelector('audio');a.currentTime=a.duration-.12;});
  await page.waitForTimeout(2400);assert.match(page.url(),/pharm-adr-check$/);
  assert.ok(await page.getByTestId('learning-submit').isDisabled());
  console.log('Theory actual segment, pause, exact captions, auto dwell/next, manual question held',width);
  for(const [route,id,testId] of [['vgas','gas-sample','module-player'],['drug-calculation','drug-units','module-player']]){
   await page.goto(origin+'/#/'+route+'/learn?lesson='+id);
   await page.getByTestId(testId).waitFor();
   await page.getByTestId('lesson-start-silent').click();
   await play.waitFor();
   await page.waitForFunction(()=>!!document.querySelector('audio')&&document.querySelector('audio').readyState>=1);
   await play.click();await page.waitForFunction(()=>!document.querySelector('audio')?.paused);
   await page.getByTestId('private-timed-caption').waitFor();
   const before=await page.locator('[data-testid^="module-step-"]').first().getAttribute('data-testid');
   await page.evaluate(()=>{const a=document.querySelector('audio');a.currentTime=a.duration-.12;});
   await page.getByText('Næste trin…',{exact:true}).waitFor();
   await page.waitForTimeout(1000);assert.equal(await page.locator('[data-testid^="module-step-"]').first().getAttribute('data-testid'),before);
   await page.waitForFunction(old=>document.querySelector('[data-testid^="module-step-"]')?.getAttribute('data-testid')!==old,before,{timeout:5000});
   console.log('Specialist actual audio and normal next step',route,width);
  }
  await context.close();
 }

 // Further actual marker and manual-boundary tests in a fresh mobile context.
 const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
 await page.route('**/*',r=>new URL(r.request().url()).origin===origin||r.request().url().startsWith('blob:')?r.continue():r.abort());
 await page.goto(origin);await page.getByRole('button',{name:'Fortsæt som gæst',exact:true}).click();
 await page.getByTestId('flash-home-menu').waitFor();
 const play=page.locator('[data-testid=private-narration-play], [data-testid=lesson-play-pause]');
 const ready=async()=>{await play.waitFor();await page.waitForFunction(()=>!!document.querySelector('audio')&&document.querySelector('audio').readyState>=1);};
 const seek=async time=>page.evaluate(t=>{document.querySelector('audio').currentTime=t;},time);
 const nearEnd=async()=>page.evaluate(()=>{const a=document.querySelector('audio');a.currentTime=a.duration-.1;});
 await page.goto(origin+'/#/vgas/learn?lesson=gas-sample');await page.getByTestId('lesson-start-silent').click();await ready();await play.click();await nearEnd();
 await page.getByTestId('module-step-gas-first-value').waitFor();await ready();
 assert.ok(await page.evaluate(()=>document.querySelector('audio').paused));
 assert.ok(await page.getByTestId('module-submit').isDisabled());
 await play.click();await nearEnd();await page.waitForTimeout(800);
 assert.ok(await page.getByTestId('module-submit').isDisabled());
 await page.getByTestId('gas-row-ph').click();await page.getByTestId('module-submit').click();await page.getByTestId('module-next').click();
 await page.getByTestId('module-step-gas-observation').waitFor();await ready();await page.waitForFunction(()=>!document.querySelector('audio')?.paused);
 await seek(4.1);await page.getByTestId('gas-row-ph').getAttribute('aria-label').then(label=>assert.match(label,/I fokus/));
 const hidden=await page.getByTestId('gas-row-pco2').getAttribute('aria-label').catch(()=>null);
 if(hidden)assert.doesNotMatch(hidden,/I fokus/);
 console.log('Gas manual answer, subsequent autoplay and allowed row focus passed');
 await page.goto(origin+'/#/drug-calculation/learn?lesson=drug-units');await page.getByTestId('lesson-start-silent').click();await ready();await play.click();await nearEnd();
 await page.getByTestId('module-step-units-example').waitFor();await ready();await seek(14.1);await page.getByTestId('spoken-diagram-item').waitFor();
 assert.match(await page.getByTestId('spoken-diagram-item').locator('..').innerText(),/Regn ud/);
 console.log('Drug measured field highlight passed');
 await page.goto(origin+'/#/theory?subject=pharmacology&topic=pharm-adrenergic&step=pharm-adr-alpha');await ready();await play.click();
 await seek(2);await page.getByTestId('spoken-diagram-item').first().waitFor();
 await page.getByTestId('lesson-settings-toggle').click();await page.getByTestId('lesson-speed').click();assert.equal(await page.evaluate(()=>document.querySelector('audio').playbackRate),1.5);
 await page.getByTestId('lesson-cc').click();assert.equal(await page.getByTestId('private-timed-caption').count(),0);
 await nearEnd();await page.getByText('Næste trin…',{exact:true}).waitFor();await page.waitForTimeout(300);await play.click();await page.waitForTimeout(2300);assert.match(page.url(),/pharm-adr-alpha$/);
 await play.click();await page.waitForURL(/pharm-adr-feedback$/);
 console.log('Theory marker + caption toggle + speed + paused/resumed page dwell passed');
 const testedManifest=await page.evaluate(async()=>await (await fetch("/private-narration/runtime/runtime-manifest.json")).json());
 const amended=Boolean(testedManifest.lessons["pharm-thiamin"]);
 await page.goto(origin+'/#/theory?subject=pharmacology&topic=pharm-thiamin&step=pharm-thiamin-urgent');
 await page.getByText('Hvad hvis blodsukkeret også er lavt?',{exact:true}).first().waitFor();
 if(amended){
   await ready();
   await play.click();await page.waitForFunction(()=>!document.querySelector('audio')?.paused);
   assert.ok(await page.evaluate(()=>document.querySelector('audio').duration>27));
   await page.getByTestId('private-timed-caption').waitFor();
   const planned=testedManifest.lessons["pharm-thiamin"]["pharm-thiamin-urgent"];
   const marked=planned.cues.find(c=>c.regions.includes("0"));
   await seek(marked.start+.1);
   await page.getByTestId('private-timed-caption').waitFor();
   console.log("Exact amended thiamin clip plays with measured caption/marker clock");
 } else {
   assert.equal(await play.count(),0);
   console.log("Partial release correctly withholds thiamin narration");
 }

 await page.close();
} finally { await browser.close(); }
