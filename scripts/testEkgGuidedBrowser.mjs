import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
const keys=["rate","regularity","p","pr","qrs","rhythm","clinical"];
const correct=[
  [1,0,0,0,0,1,2], [2,0,0,0,0,2,0], [0,0,0,0,0,0,1],
  [1,1,1,2,0,1,2], [2,0,1,2,0,1,0], [2,0,1,2,1,1,2],
  [3,3,1,2,2,1,0], [1,0,0,1,0,0,1], [1,2,2,1,0,1,2],
  [1,0,0,1,1,2,0], [0,0,0,1,1,0,1],
];
const summaries=["Sinusrytme","Sinustakykardi","Sinusbradykardi","Atrieflimren","Regelmæssig smalkomplekset takykardi (mulig SVT)","Bredkomplekset takykardi (mistanke om VT)","Asystoli (ved validt signal)","Sinusrytme med 1. grads AV-blok","2. grads AV-blok, foreneligt med Mobitz II","Sinusrytme med venstresidigt grenblok (LBBB)","Sinusrytme med højresidigt grenblok og venstre anteriort fascikelblok"];
async function loaded(page) {
  const img=page.getByTestId("ekg-guided-image");
  await img.waitFor();
  await page.waitForFunction(()=>{
    const el=document.querySelector('[data-testid="ekg-guided-image"]');
    if(!el)return false;
    const im=el.tagName==="IMG"?el:el.querySelector("img");
    return (im&&im.complete&&im.naturalWidth>0)||getComputedStyle(el).backgroundImage!=="none";
  });
  await img.evaluate(async el=>{
    const im=el.tagName==="IMG"?el:el.querySelector("img");
    if(im&&im.complete&&im.naturalWidth>0) await im.decode();
    else {
      const url=getComputedStyle(el).backgroundImage.match(/^url\(["']?(.*?)["']?\)$/)?.[1];
      if(!url)throw new Error("Missing EKG image");
      const probe=new Image();probe.src=url;await probe.decode();
    }
  });
}
export async function assertEkgGuidedBrowser(browser,origin,engine="chromium",enabled=true) {
  const viewports = enabled ? [{width:320,height:568},{width:375,height:667},{width:390,height:844},{width:430,height:932},{width:768,height:1024},{width:1280,height:800},{width:1440,height:900},{width:1280,height:540}] : [{width:390,height:844}];
  await mkdir("artifacts",{recursive:true});
  for(const viewport of viewports) {
    const context=await browser.newContext({viewport,serviceWorkers:"block",reducedMotion:"reduce",hasTouch:viewport.width<768});
    await context.route("**/*",route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
    const page=await context.newPage();
    try {
      await page.goto(origin);
      await page.getByRole("button",{name:"Fortsæt som gæst",exact:true}).click({timeout:30000});
      await page.getByTestId("flash-home-menu").waitFor();
      await page.goto(origin+"/#/ekg");
      await page.getByTestId("ekg-training-screen").waitFor();
      const entry=page.getByTestId("start-ekg-guided");
      if(!enabled) {assert.equal(await entry.count(),0);continue;}
      await entry.click();
      const exercise = page.getByTestId("ekg-rhythm-trainer-screen");
      const silent = page.getByTestId("lesson-start-silent");
      await exercise.or(silent).waitFor();
      if (await silent.isVisible()) await silent.click();
      await exercise.waitFor();
      assert.equal(new URL(page.url()).hash,"#/ekg/rhythm");
      const full = viewport.width===390||viewport.width===1280;
      const count = full ? 11 : 1;
      for(let ci=0;ci<count;ci++) {
        await page.getByTestId("ekg-guided-case").getByText("EKG "+(ci+1)+" af 11",{exact:true}).waitFor();
        for(let si=0;si<keys.length;si++) {
          const step=page.getByTestId("ekg-guided-step-"+keys[si]);
          await step.waitFor();await loaded(page);
          assert.equal(await page.getByTestId("ekg-guided-summary").count(),0);
          const next=page.getByTestId("ekg-step-action-button");
          assert.equal(await next.getAttribute("aria-disabled"),"true");
          if(ci===0&&si===0) {
            assert.equal(await step.getByText("Sinusrytme",{exact:true}).count(),0);
            await page.getByTestId("ekg-guided-guide").click();
            await page.getByTestId("ekg-guided-guide-caption").waitFor();
            await page.getByTestId("ekg-guided-guide").click();
            if(viewport.width===390||viewport.width===1280) {
              await page.getByTestId("ekg-guided-enlarge").click();
              await page.getByTestId("ekg-image-zoom-in-button").click();
              await page.getByRole("button",{name:"Luk billede",exact:true}).click();
            }
            await page.screenshot({path:"artifacts/ekg-guided-"+engine+"-start-"+viewport.width+"-"+viewport.height+".png"});
          }
          if(ci===0&&si===2) {
            await page.getByTestId("ekg-guided-detail").click();await loaded(page);
            await page.getByTestId("ekg-guided-detail").click();await loaded(page);
            await page.getByTestId("ekg-guided-guide").click();
            await page.getByTestId("ekg-guided-guide-caption").waitFor();
            await page.getByTestId("ekg-guided-guide").click();
          }
          if(ci===0&&si===0||ci===8&&si===2) {
            const wrong=(correct[ci][si]+1)%3;
            await page.getByTestId("ekg-guided-answer-"+wrong).click();
            await page.getByTestId("ekg-guided-feedback").getByText(/Prøv igen/).waitFor();
            assert.equal(await next.getAttribute("aria-disabled"),"true");
          }
          if(ci===4&&si===3) {
            await page.getByTestId("ekg-guided-reveal").click();
            await page.getByTestId("ekg-guided-feedback").getByText(/Forklaring/).waitFor();
          } else {
            const choice=page.getByTestId("ekg-guided-answer-"+correct[ci][si]);
            if(viewport.width===1280&&si===1) {await choice.focus();await page.keyboard.press("Enter");}
            else await choice.click();
            await page.getByTestId("ekg-guided-feedback").getByText(/Korrekt/).waitFor();
          }
          if(ci===0&&si===0) await page.screenshot({path:"artifacts/ekg-guided-"+engine+"-feedback-"+viewport.width+"-"+viewport.height+".png"});
          assert.notEqual(await next.getAttribute("aria-disabled"),"true");
          const bounds=await next.boundingBox();
          assert.ok(bounds&&bounds.x>=-1&&bounds.y>=-1&&bounds.x+bounds.width<=viewport.width+1&&bounds.y+bounds.height<=viewport.height+1,JSON.stringify({ci,si,viewport,bounds}));
          assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth)<=1);
          await next.click();
        }
        await page.getByTestId("ekg-guided-summary").getByText(summaries[ci],{exact:true}).waitFor();
        await loaded(page);
        if(ci===0) {
          await page.getByTestId("ekg-guided-prev").click();
          await page.getByTestId("ekg-guided-feedback").getByText(/Korrekt/).waitFor();
          await page.getByTestId("ekg-step-action-button").click();
          await page.getByTestId("ekg-guided-summary").waitFor();
          await page.getByTestId("ekg-guided-sources").click();
          await page.getByTestId("ekg-guided-source-dialog").getByRole("button",{name:"Luk",exact:true}).click();
        }
        if(ci===9||ci===10) await page.screenshot({path:"artifacts/ekg-guided-"+engine+"-summary-"+ci+"-"+viewport.width+".png"});
        await page.getByTestId("ekg-next-rhythm-button").click();
      }
      if(full) await page.getByTestId("ekg-guided-case").getByText("EKG 1 af 11",{exact:true}).waitFor();
      // Review entry and route return must not disturb the existing landing.
      await page.goBack();
      await page.getByTestId("ekg-training-screen").waitFor();
      console.log(engine+" guided rhythm analysis "+viewport.width+"×"+viewport.height+" passed ("+count+" cases)");
    } catch (e) {
      await page.screenshot({path:"artifacts/ekg-guided-failure-"+engine+"-"+viewport.width+".png",fullPage:true}).catch(()=>undefined);
      throw e;
    } finally {await context.close();}
  }
}
