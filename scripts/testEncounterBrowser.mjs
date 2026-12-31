import assert from "node:assert/strict";
import { require as load } from "tsx/cjs/api";
const { encounters, firstAction } = load("../src/features/patientCases/encounters.ts",import.meta.url);

export async function assertEncounters(browser,origin) {
  const context=await browser.newContext({ viewport:{width:390,height:720}, serviceWorkers:"block", reducedMotion:"reduce" });
  await context.route("**/*",route=>new URL(route.request().url()).origin===origin ? route.continue() : route.abort());
  const page=await context.newPage();
  const errors=[];
  page.on("pageerror",error=>errors.push(error.message));
  page.setDefaultTimeout(12000);
  const label=text=>page.getByText(text,{exact:true}).first();
  const tap=async text=>label(text).click();
  try{
    await page.goto(origin);
    await tap("Fortsæt som gæst");
    await page.getByTestId("flash-home-menu").waitFor();
    await tap("Patientcases");
    await tap("Patientforløb");
    await page.getByTestId("encounter-review").waitFor();
    await context.setOffline(true);
    for(const e of encounters) {
      await tap(e.title);
      assert.equal(await label(e.arrival).count(),0);
      await tap("Ankom til patienten");
      await label(e.arrival).waitFor();
      for(const [index,observation] of e.survey.entries()) {
        assert.equal(await label(observation).count(),0);
        await page.getByRole("button",{name:new RegExp("^Undersøg "+"ABCDE"[index])}).click();
        await label(observation).waitFor();
        const danger=firstAction(e,index+1);
        if(danger){
          const next=page.getByRole("button",{name:new RegExp("^Undersøg "+"ABCDE"[index+1])});
          assert.equal(await next.count(),0);
          await tap(danger.actions[1-danger.immediate]);
          await label("Stop og vælg igen. "+danger.feedback).waitFor();
          assert.equal(await next.count(),0);
          await tap(danger.actions[danger.immediate]);
          await next.waitFor();
        }
      }
      await tap(e.decision[1-e.priority]);
      await label(e.recovery).waitFor();
      assert.equal(await label(e.change).count(),0);
      await tap("Vælg prioritet igen");
      await tap(e.decision[e.priority]);
      await tap("Gentag ABCDE");
      await label(e.change).waitFor();
      await tap(e.check[1-e.repeat]);
      await tap("Sammenhold fundene igen");
      await tap(e.check[e.repeat]);
      await tap("Sammenlign med et eksempel");
      for(const statement of e.handover) await label(statement).waitFor();
      if(e.id==="child"){
        const field=page.getByRole("textbox",{name:"Volumen i mL"});
        for(const [value,result] of [["0,4",/Kontrollér enhederne/],["4,0",/Korrekt\. 16 kg/]]){
          await field.fill(value);
          await tap("Tjek beregning");
          await page.getByText(result).waitFor();
        }
      }
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
      if(e===encounters.at(-1)) {
        await tap("Øv en beslægtet case");
        await page.getByTestId("patient-cases-screen").waitFor();
        await page.getByRole("progressbar").first().waitFor();
      }else await tap("Vælg et nyt forløb");
    }
    assert.deepEqual(errors,[]);
    console.log("All protected encounters, feedback branches, calculation, handover and case entry passed",browser.browserType().name());
  }catch(e){
    console.error((await page.locator("body").innerText().catch(()=>"")).slice(-700));
    throw e;
  }finally{ await context.close(); }
}
