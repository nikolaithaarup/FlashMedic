import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";

export async function assertEkgIntroBrowser(browser, origin, engine = "chromium", enabled = true) {
  const viewports = enabled ? [{width:320,height:568},{width:375,height:667},{width:390,height:844},{width:430,height:932},{width:768,height:1024},{width:1280,height:800},{width:1440,height:900},{width:1280,height:540}] : [{width:390,height:844}];
  const steps = ["conduction","waves","leads","grid","rate","regularity","p-wave","pr","qrs","normal","clinical"];
  const correct = {grid:1,rate:1,regularity:1,"p-wave":0,pr:1,qrs:0,normal:2,clinical:1};
  await mkdir("artifacts", { recursive: true });
  for (const viewport of viewports) {
    const context = await browser.newContext({ viewport, serviceWorkers:"block", reducedMotion:"reduce", hasTouch:viewport.width<768 });
    await context.route("**/*",route=>new URL(route.request().url()).origin===origin ? route.continue() : route.abort());
    const page = await context.newPage();
    try {
      await page.goto(origin);
      await page.getByRole("button",{name:"Fortsæt som gæst",exact:true}).click({timeout:30000});
      await page.getByTestId("flash-home-menu").waitFor();
      await page.goto(origin + "/#/ekg");
      await page.getByTestId("ekg-training-screen").waitFor();
      if (!enabled) {
        assert.equal(await page.getByTestId("start-ekg-intro").count(),0);
        await page.goto(origin + "/#/ekg/intro");
        await page.getByTestId("ekg-training-screen").waitFor();
        assert.equal(await page.getByTestId("ekg-intro-screen").count(),0);
        assert.equal(new URL(page.url()).hash,"#/ekg");
        continue;
      }
      await page.getByTestId("start-ekg-intro").click();
      const exercise = page.getByTestId("ekg-intro-screen");
      const silent = page.getByTestId("lesson-start-silent");
      await exercise.or(silent).waitFor();
      if (await silent.isVisible()) await silent.click();
      await exercise.waitFor();
      assert.equal(new URL(page.url()).hash,"#/ekg/intro");
      const next = page.getByTestId("ekg-intro-next");
      const progress = page.getByRole("progressbar", { name: "Trin i Grundlæggende EKG" });
      const stage = page.getByTestId("ekg-intro-reading-stage");
      await progress.waitFor();
      await stage.waitFor();
      for (const id of steps) {
        const step = page.getByTestId("ekg-intro-step-"+id);
        await step.waitFor();
        assert.equal(await progress.getAttribute("aria-valuenow"), String(steps.indexOf(id) + 1));
        assert.ok(await stage.evaluate(el => el.scrollTop <= 1), id + " starts at the top");
        if (id === "conduction") {
          for (let i=0;i<7;i++) await page.getByTestId("ekg-conduction-next").click();
          await step.getByText("Elektrisk aktivering kommer før sammentrækningen.",{exact:true}).waitFor();
          await page.getByTestId("ekg-conduction-next").click();
          await step.getByText("Elektrisk aktivitet starter et normalt hjerteslag.",{exact:true}).waitFor();
        }
        if (id === "waves") {
          await page.getByTestId("ecg-teaching-select-qrs").click();
          await page.getByTestId("ecg-teaching-explanation").getByText(/Ventriklernes depolarisering/).waitFor();
        }
        const image = step.locator('[data-testid^="ekg-intro-image-"]');
        if(await image.count()) {
          await image.waitFor();
          // React Native Web applies the image background only after its async
          // loader finishes; visibility of its wrapper alone is not readiness.
          await page.waitForFunction(stepId => {
            const el = document.querySelector('[data-testid="ekg-intro-step-'+stepId+'"] [data-testid^="ekg-intro-image-"]');
            if (!el) return false;
            const img = el.tagName === "IMG" ? el : el.querySelector("img");
            return (img && img.complete && img.naturalWidth > 0) || getComputedStyle(el).backgroundImage !== "none";
          }, id);
          await image.evaluate(async el => {
            const img = el.tagName === "IMG" ? el : el.querySelector("img");
            if (img && img.complete && img.naturalWidth > 0) await img.decode();
            else {
              const url = getComputedStyle(el).backgroundImage.match(/^url\(["']?(.*?)["']?\)$/)?.[1];
              if (!url) throw new Error("Missing ECG visual");
              const probe = new Image(); probe.src = url; await probe.decode();
            }
          });
        }
        if(id === "leads" && (viewport.width===390 || viewport.width===1280)) {
          await page.getByTestId("ekg-intro-enlarge").click();
          await page.getByTestId("ekg-image-zoom-in-button").click();
          await page.getByRole("button",{name:"Luk billede",exact:true}).click();
        }
        if (["grid","rate","regularity","p-wave","pr","qrs"].includes(id)) {
          const guide = page.getByTestId("ekg-intro-measure-guide");
          await guide.click();
          await step.getByText(/Markeringerne er skematiske/).waitFor();
          await guide.click();
        }
        if (id in correct) {
          assert.equal(await next.getAttribute("aria-disabled"),"true",id+" initial check");
          const wrong=(correct[id]+1)%3;
          await page.getByTestId("ekg-intro-answer-"+wrong).click();
          assert.match(await page.getByTestId("ekg-intro-feedback").innerText(),/Prøv igen/);
          assert.equal(await next.getAttribute("aria-disabled"),"true");
          const right=page.getByTestId("ekg-intro-answer-"+correct[id]);
          if (viewport.width===1280) { await right.focus(); await page.keyboard.press("Enter"); } else await right.click();
          assert.match(await page.getByTestId("ekg-intro-feedback").innerText(),/Korrekt/);
          assert.notEqual(await next.getAttribute("aria-disabled"),"true");
        }
        const pinnedHeader = await progress.boundingBox();
        assert.ok(pinnedHeader && pinnedHeader.y >= 0, "progress stays visible while reading");
        const bounds=await next.boundingBox();
        assert.ok(bounds && bounds.x>=-1 && bounds.y>=-1 && bounds.x+bounds.width<=viewport.width+1 && bounds.y+bounds.height<=viewport.height+1,JSON.stringify({id,viewport,bounds}));
        const horizontal=await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth);
        assert.ok(horizontal<=1,JSON.stringify({id,viewport,horizontal}));
        if ((viewport.width===390 || (viewport.width===1280 && viewport.height===800)) && ["conduction","normal","grid"].includes(id)) {
          await page.screenshot({path:"artifacts/ekg-intro-"+engine+"-"+id+"-"+viewport.width+".png"});
        }
        await next.click();
      }
      await page.getByTestId("ekg-intro-summary").waitFor();
      await page.getByTestId("ekg-intro-prev").click();
      await page.getByTestId("ekg-intro-feedback").getByText(/Korrekt/).waitFor();
      await next.click();
      await page.getByTestId("ekg-intro-restart").click();
      await page.getByTestId("ekg-intro-step-conduction").waitFor();
      await page.getByRole("button",{name:"Kilder og faglig afgrænsning"}).click();
      await page.getByTestId("ekg-intro-sources").getByRole("button",{name:"Luk",exact:true}).click();
      await page.goBack();
      await page.getByTestId("ekg-training-screen").waitFor();
      await page.getByText("Opslagsværk",{exact:true}).click();
      await page.getByRole("textbox",{name:"Søg i EKG-opslagsværket"}).fill("Sinusrytme");
      await page.getByText("Sinusrytme",{exact:true}).click();
      await page.getByRole("button",{name:"Åbn eksempel-EKG for Sinusrytme"}).waitFor();
      console.log(engine+" EKG introduction "+viewport.width+"×"+viewport.height+" passed");
    } finally { await context.close(); }
  }
}
