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
    // Every existing subject opens its own honest broad method menu, on this viewport.
    const expected = [["foundations", 9, 18, 0, 0, 0, 0, false], ["skin", 6, 0, 0, 0, 0, 0, false], ["heart", 36, 44, 3, 0, 0, 2, true], ["musculoskeletal", 13, 23, 0, 0, 0, 0, false], ["respiration", 26, 23, 4, 3, 0, 0, false], ["nervous", 23, 81, 5, 0, 0, 0, false], ["endocrine", 15, 77, 13, 0, 0, 0, false], ["renal", 19, 42, 11, 1, 0, 0, false], ["digestion", 12, 62, 4, 0, 0, 0, false], ["assessment", 21, 47, 1, 1, 1, 2, false], ["cardiology", 27, 128, 8, 0, 0, 0, true], ["respiratory-emergencies", 17, 42, 5, 0, 0, 2, false], ["resuscitation", 16, 12, 0, 0, 0, 0, true], ["infection", 30, 154, 29, 1, 0, 0, false], ["trauma", 22, 103, 8, 0, 0, 0, false], ["environment", 14, 0, 3, 0, 1, 0, false], ["pharmacology", 44, 102, 6, 0, 11, 0, false], ["poisoning", 13, 18, 1, 0, 0, 0, false], ["paediatrics", 16, 19, 2, 0, 0, 0, false], ["obstetrics", 22, 39, 3, 0, 0, 0, false], ["geriatrics", 19, 21, 1, 0, 0, 0, false], ["psychiatry", 13, 24, 1, 0, 0, 0, false], ["communication", 20, 96, 1, 1, 0, 0, false], ["law", 21, 0, 0, 0, 0, 0, false], ["operations", 15, 0, 0, 0, 0, 0, false], ["transport", 12, 0, 0, 0, 0, 0, false], ["research", 13, 24, 0, 0, 0, 0, false]];
    for (const [id,questions,cards,cases,gas,drug,aus,ekg] of expected) {
      await page.goto(origin+"/#/theory?subject="+id);
      await page.getByTestId(id+"-practice-open").click();
      const menu=page.getByTestId("related-practice-activities");
      await menu.waitFor();
      assert.match(await page.getByTestId("related-practice-questions").innerText(), new RegExp(questions+" spørgsmål"));
      for(const [kind,count,label] of [["cards",cards,"kort"],["cases",cases,"relevant"],["vgas",gas,"relatere"],["drug",drug,"relatere"],["auscultation",aus,"relatere"]]){
        const row=page.getByTestId("related-practice-"+kind);
        assert.equal(await row.count(),count?1:0,id+" "+kind);
        if(count) assert.match(await row.innerText(),new RegExp(count+" "+label));
      }
      assert.equal(await page.getByTestId("related-practice-ekg").count(),ekg?1:0);
      if(ekg) assert.match(await page.getByTestId("related-practice-ekg").innerText(),/ikke filtreret/);
      await page.getByTestId("learning-library-dialog").getByRole("button",{name:"Luk",exact:true}).click();
    }
    await page.goto(origin+"/#/theory?subject=cardiology");
    await page.getByTestId("cardiology-practice-open").click();
    await page.getByTestId("related-practice-ekg").click();
    await page.getByTestId("ekg-training-screen").waitFor();
    assert.match(new URL(page.url()).hash,/practiceSubject=cardiology/);
    await page.reload();
    await page.getByTestId("ekg-training-screen").waitFor();
    await page.getByRole("button",{name:"Tilbage til forsiden",exact:true}).click();
    await page.getByTestId("cardiology-practice-open").waitFor();
    // A second subject has its own QBank focus and correct dynamic return label.
    await page.getByTestId("cardiology-practice-open").click();
    await page.getByTestId("related-practice-questions").click();
    await page.getByTestId("question-bank-session").waitFor();
    assert.match(await page.getByTestId("question-bank-session").innerText(),/1 \/ 27/);
    await page.getByRole("button",{name:"Afslut træning",exact:true}).click();
    await page.getByRole("button",{name:"Tilbage til akut hjertesygdom",exact:true}).click();
    await page.getByTestId("cardiology-practice-open").waitFor();
    await page.goto(origin+"/#/theory?subject=heart");
    await page.getByTestId("heart-practice-open").click();
    await page.getByTestId("related-practice-auscultation").click();
    await page.getByTestId("related-practice-aus-cycle").click();
    assert.match(new URL(page.url()).hash,/practiceSubject=heart/);
    await page.reload();
    await page.getByText("Hjertets lytteområder og toner",{exact:false}).first().waitFor();
    await page.goBack();
    await page.getByTestId("heart-practice-open").waitFor();
    await page.goto(origin+"/#/theory?subject=pharmacology");
    await page.getByTestId("pharmacology-practice-open").click();
    await page.getByTestId("related-practice-drug").click();
    await page.getByTestId("related-practice-drug-dose").click();
    assert.match(new URL(page.url()).hash,/practiceSubject=pharmacology/);
    await page.reload();
    await page.getByText("Dosis, styrke og volumen",{exact:true}).first().waitFor();
    await page.goBack();
    await page.getByTestId("pharmacology-practice-open").waitFor();
    // A reloaded finished lesson must retain its subject when a real guided
    // round replaces that URL. Seed only synthetic local guest progress; do not
    // answer any assessment or create production learner activity.
    await page.evaluate(async()=>{
      const db=await new Promise((resolve,reject)=>{const r=indexedDB.open("flashmedic",1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
      const ids=["dose-start","dose-example","dose-setup","dose-check"];
      const raw=JSON.stringify({version:1,topics:{"drug-dose":{viewedStepIds:ids,completedStepIds:ids,lastStepId:"dose-check",updatedAt:"2026-12-30T12:00:00.000Z",bookmark:false,attempts:[]}},lastTopicId:"drug-dose"});
      await new Promise((resolve,reject)=>{const tx=db.transaction("key-value","readwrite");tx.objectStore("key-value").put(raw,"flashmedic:guided-module:v1:drug:local-guest");tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});db.close();
    });
    await page.getByTestId("pharmacology-practice-open").click();
    await page.getByTestId("related-practice-drug").click();
    await page.getByTestId("related-practice-drug-dose").click();
    await page.reload();
    await page.getByTestId("module-finish").waitFor();
    await page.getByTestId("module-round").click();
    await page.getByTestId("module-player").waitFor();
    assert.match(new URL(page.url()).hash,/practiceSubject=pharmacology/);
    await page.reload();
    await page.getByTestId("module-exit").click();
    await page.getByTestId("module-finish").waitFor();
    assert.match(new URL(page.url()).hash,/practiceSubject=pharmacology/);
    await page.getByTestId("module-exit").click();
    await page.getByTestId("pharmacology-practice-open").waitFor();
    await page.goto(origin+"/#/question-bank");
    await page.getByTestId("question-bank-setup").waitFor();
    assert.equal(await page.getByTestId("question-bank-lesson-focus").count(),0);
    await page.goto(origin+"/#/patient-cases");
    await page.getByTestId("patient-cases-screen").waitFor();
    assert.doesNotMatch(await page.getByTestId("patient-cases-screen").innerText(),/Relaterede patientcases/);
    console.log("All 27 whole-subject menus and representative scoped practice routes passed",viewport.width);
  } finally {await context.close();}
}
