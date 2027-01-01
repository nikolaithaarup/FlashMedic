import assert from "node:assert/strict";
export async function assertRespirationPracticeBrowser(browser, origin, viewport) {
  const context = await browser.newContext({ viewport, serviceWorkers: "block", reducedMotion: "reduce" });
  await context.route("**/*", route=>new URL(route.request().url()).origin===origin ? route.continue() : route.abort());
  const page=await context.newPage();
  try {
    await page.goto(origin);
    await page.getByRole("button",{name:"Fortsæt som gæst",exact:true}).click({timeout:30000});
    await page.getByRole("button",{name:/^Faglig teori(?:\.|$)/}).first().click();
    await page.getByTestId("theory-library").waitFor();
    await page.getByTestId("learning-subject-respiration").click();
    const subjectUrl=page.url();
    const progressKey="flashmedic:theory-course:v1:local-guest";
    // Synthetic existing learning progress: the broad practice journey must
    // leave it byte-identical, including the saved resume location.
    const progress=await page.evaluate(async key=>{
      const db=await new Promise((resolve,reject)=>{const r=indexedDB.open("flashmedic",1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
      const raw=JSON.stringify({version:1,topics:{"resp-gas-exchange":{viewedStepIds:["resp-perfusion-route"],completedStepIds:["resp-diffusion-gradient"],lastStepId:"resp-perfusion-route",updatedAt:"2026-12-30T12:00:00.000Z",bookmark:false,attempts:[]}},lastTopicId:"resp-gas-exchange"});
      await new Promise((resolve,reject)=>{const tx=db.transaction("key-value","readwrite");tx.objectStore("key-value").put(raw,key);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});db.close();return raw;
    },progressKey);
    await page.reload();
    await page.getByTestId("respiration-practice-open").waitFor();
    const open=async()=>{
      await page.getByTestId("respiration-practice-open").click();
      await page.getByTestId("related-practice-activities").waitFor();
      const dialog=await page.getByTestId("learning-library-dialog").boundingBox();
      assert.ok(dialog&&dialog.x>=-1&&dialog.x+dialog.width<=viewport.width+1);
      assert.match(await page.getByTestId("related-practice-activities").innerText(),/26 spørgsmål/);
      assert.match(await page.getByTestId("related-practice-activities").innerText(),/23 kort/);
      assert.match(await page.getByTestId("related-practice-activities").innerText(),/4 relevante cases/);
      assert.match(await page.getByTestId("related-practice-activities").innerText(),/3 relaterede øvelser/);
    };
    // One subject button opens four methods immediately, without a lesson picker.
    await open();
    await page.getByTestId("related-practice-questions").click();
    await page.getByTestId("question-bank-session").waitFor();
    assert.match(await page.getByTestId("question-bank-session").innerText(),/1 \/ 26/);
    assert.equal(await page.getByTestId("question-bank-lesson-focus").innerText(),"Respiration");
    assert.match(new URL(page.url()).hash,/practiceSubject=respiration/);
    await page.reload();
    await page.getByTestId("question-bank-session").waitFor();
    assert.match(await page.getByTestId("question-bank-session").innerText(),/1 \/ 26/);
    await page.getByRole("button",{name:"Afslut træning",exact:true}).click();
    await page.getByRole("button",{name:"Tilbage til respiration",exact:true}).click();
    await page.getByTestId("respiration-practice-open").waitFor();
    await open();
    await page.getByTestId("related-practice-cards").click();
    await page.getByTestId("related-practice-cards-all").click();
    await page.getByRole("button",{name:"Vis svar",exact:true}).waitFor();
    assert.match(await page.locator("body").innerText(),/Respiration/);
    assert.match(await page.locator("body").innerText(),/1\s*\/\s*23/);
    await page.getByRole("button",{name:"Afslut træningen",exact:true}).click();
    await page.getByTestId("respiration-practice-open").waitFor();
    await open();
    await page.getByTestId("related-practice-cases").click();
    await page.getByTestId("patient-cases-screen").waitFor();
    assert.match(new URL(page.url()).hash,/practiceSubject=respiration/);
    await page.reload();
    await page.getByTestId("patient-cases-screen").waitFor();
    assert.match(new URL(page.url()).hash,/practiceSubject=respiration/);
    await page.getByRole("button",{name:/^Behandler\./}).click();
    assert.match(await page.getByTestId("patient-cases-screen").innerText(),/Åndenød på trappen/);
    assert.doesNotMatch(await page.getByTestId("patient-cases-screen").innerText(),/Ulykke på byggepladsen/);
    await page.getByRole("button",{name:"Niveau",exact:true}).click();
    await page.getByTestId("patient-cases-screen").getByRole("button",{name:"Faglig teori",exact:true}).click();
    await page.getByTestId("respiration-practice-open").waitFor();
    await open();
    await page.getByTestId("related-practice-vgas").click();
    await page.getByTestId("related-practice-gas-patterns").click();
    await page.getByText("Fire grundmønstre",{exact:true}).first().waitFor();
    await page.goBack();
    await page.getByTestId("respiration-practice-open").waitFor();
    assert.equal(new URL(page.url()).hash,new URL(subjectUrl).hash);
    // Practice navigation neither completes theory nor creates an assessment.
    assert.equal(await page.evaluate(async key=>{const db=await new Promise((resolve,reject)=>{const r=indexedDB.open("flashmedic",1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});return await new Promise((resolve,reject)=>{const tx=db.transaction("key-value","readonly");const req=tx.objectStore("key-value").get(key);req.onsuccess=()=>resolve(req.result??null);req.onerror=()=>reject(req.error);tx.oncomplete=()=>db.close();});},progressKey),progress);
    await page.getByRole("button",{name:"Til alle fag",exact:true}).click();
    await page.getByTestId("learning-subject-heart").click();
    assert.equal(await page.getByTestId("respiration-practice-open").count(),0);
    await page.goto(origin+"/#/question-bank");
    await page.getByTestId("question-bank-setup").waitFor();
    assert.equal(await page.getByTestId("question-bank-lesson-focus").count(),0);
    await page.goto(origin+"/#/patient-cases");
    await page.getByTestId("patient-cases-screen").waitFor();
    assert.doesNotMatch(await page.getByTestId("patient-cases-screen").innerText(),/Relaterede patientcases/);
    console.log("Respiration whole-subject practice browser passed",viewport.width);
  } finally {await context.close();}
}
