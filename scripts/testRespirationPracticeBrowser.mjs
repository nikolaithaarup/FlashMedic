import assert from "node:assert/strict";
export async function assertRespirationPracticeBrowser(browser, origin, viewport) {
  const context = await browser.newContext({ viewport, serviceWorkers: "block", reducedMotion: "reduce" });
  await context.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
  const page = await context.newPage();
  try {
    await page.goto(origin);
    await page.getByRole("button", { name: "Fortsæt som gæst", exact: true }).click({ timeout: 30000 });
    await page.getByRole("button", { name: /^Faglig teori(?:\.|$)/ }).first().click();
    await page.getByTestId("theory-library").waitFor();
    await page.getByTestId("learning-subject-respiration").click();
    const open = async (id) => {
      await page.getByTestId("respiration-practice-open").click();
      await page.getByTestId("related-practice-topic-"+id).click();
      await page.getByTestId("related-practice-activities").waitFor();
      const dialog=await page.getByTestId("learning-library-dialog").boundingBox();
      assert.ok(dialog && dialog.x >= -1 && dialog.x+dialog.width <= viewport.width+1);
    };
    await open("resp-effective-ventilation");
    await page.getByTestId("related-practice-questions").click();
    await page.getByTestId("question-bank-session").waitFor();
    assert.match(await page.getByTestId("question-bank-session").innerText(),/1 \/ 8/);
    assert.equal(await page.getByTestId("question-bank-lesson-focus").innerText(),"Hvor meget luft når frem?");
    await page.getByRole("button", { name: "Afslut træning", exact: true }).click();
    await page.getByRole("button", { name: "Tilbage til lektion", exact: true }).click();
    await page.getByTestId("respiration-practice-open").waitFor();
    await open("resp-effective-ventilation");
    await page.getByTestId("related-practice-cards-easy").click();
    await page.getByRole("button",{name:"Vis svar",exact:true}).waitFor();
    assert.match(await page.locator("body").innerText(),/Respiration/);
    await page.getByRole("button",{name:"Afslut træningen",exact:true}).click();
    await page.getByTestId("respiration-practice-open").waitFor();
    await open("resp-effective-ventilation");
    await page.getByTestId("related-practice-cases").click();
    await page.getByTestId("patient-cases-screen").waitFor();
    await page.getByRole("button",{name:/^Behandler\./}).click();
    assert.match(await page.getByTestId("patient-cases-screen").innerText(),/Åndenød på trappen/);
    assert.doesNotMatch(await page.getByTestId("patient-cases-screen").innerText(),/Ulykke på byggepladsen/);
    await page.getByRole("button",{name:"Niveau",exact:true}).click();
    await page.getByTestId("patient-cases-screen").getByRole("button",{name:"Faglig teori",exact:true}).click();
    await page.getByTestId("respiration-practice-open").waitFor();
    await open("resp-oxygen-carbon-dioxide");
    await page.getByTestId("related-practice-gas-patterns").click();
    await page.getByText("Fire grundmønstre",{exact:true}).first().waitFor();
    // Browser Back from the precise guided lesson restores Respiration.
    await page.goBack();
    await page.getByTestId("respiration-practice-open").waitFor();
    await page.getByRole("button",{name:"Til alle fag",exact:true}).click();
    await page.getByTestId("learning-subject-heart").click();
    assert.equal(await page.getByTestId("respiration-practice-open").count(),0);
    console.log("Respiration practice browser passed", viewport.width);
  } finally { await context.close(); }
}

// Run against the hosted narration-enabled export as well as the ordinary
// release smoke. The media host is intentionally blocked for this particular
// test: choosing practice must never depend on an audio download or start.
export async function assertRespirationOpeningBrowser(browser, origin, viewport) {
  const context = await browser.newContext({ viewport, serviceWorkers: "block", reducedMotion: "reduce" });
  await context.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
  await context.addInitScript(() => {
    window.practiceAudioStarts = 0;
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function (...args) { window.practiceAudioStarts++; return play.apply(this,args); };
  });
  const page = await context.newPage();
  try {
    await page.goto(origin);
    await page.getByRole("button",{name:"Fortsæt som gæst",exact:true}).click({timeout:30000});
    await page.getByRole("button",{name:/^Faglig teori(?:\.|$)/}).first().click();
    await page.getByTestId("learning-subject-respiration").click();
    // Seed ordinary owner-local resume progress for this synthetic guest only.
    const seeded = await page.evaluate(async () => {
      const db = await new Promise((resolve,reject) => {const r=indexedDB.open("flashmedic",1); r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
      const key = "flashmedic:theory-course:v1:local-guest";
      const data = JSON.stringify({version:1,topics:{"resp-gas-exchange":{viewedStepIds:["resp-perfusion-route"],completedStepIds:[],lastStepId:"resp-perfusion-route",updatedAt:"2026-12-30T12:00:00.000Z",bookmark:false,attempts:[]}},lastTopicId:"resp-gas-exchange"});
      await new Promise((resolve,reject)=>{const tx=db.transaction("key-value","readwrite");tx.objectStore("key-value").put(data,key);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);}); db.close(); return {key,data};
    });
    await page.reload();
    await page.getByTestId("learning-topic-resp-gas-exchange").click();
    await page.getByTestId("lesson-start-menu").waitFor();
    const firstUrl=page.url();
    assert.ok(!new URL(firstUrl).hash.includes("test=1"));
    await page.getByTestId("lesson-start-audio").waitFor();
    await page.getByTestId("lesson-related-practice-open").click();
    assert.match(await page.getByTestId("lesson-related-practice-dialog").innerText(),/Luft og blod skal mødes/);
    await page.getByTestId("lesson-related-practice-dialog").getByRole("button",{name:"Luk",exact:true}).click();
    await page.getByTestId("lesson-start-menu").waitFor();
    assert.equal(page.url(),firstUrl);
    await page.getByTestId("lesson-related-practice-open").click();
    await page.getByTestId("related-practice-questions").click();
    await page.getByTestId("question-bank-session").waitFor();
    assert.equal(await page.getByTestId("question-bank-lesson-focus").innerText(),"Luft og blod skal mødes");
    await page.getByRole("button",{name:"Afslut træning",exact:true}).click();
    await page.getByRole("button",{name:"Tilbage til lektion",exact:true}).click();
    await page.getByTestId("lesson-start-menu").waitFor();
    assert.equal(page.url(),firstUrl);
    assert.equal(await page.evaluate(()=>window.practiceAudioStarts),0);
    assert.equal(await page.evaluate(async key=>{const db=await new Promise((resolve,reject)=>{const r=indexedDB.open("flashmedic",1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});return await new Promise((resolve,reject)=>{const tx=db.transaction("key-value","readonly"); const req=tx.objectStore("key-value").get(key);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);tx.oncomplete=()=>db.close();});},seeded.key),seeded.data);
    await page.getByTestId("lesson-start-silent").click();
    await page.getByTestId("learning-step").waitFor();
    await page.getByText("Blodet skal også frem", {exact:true}).first().waitFor();
    assert.equal(await page.evaluate(()=>window.practiceAudioStarts),0);
    console.log("Respiration lesson opening and unaltered resume passed",viewport.width);
  } finally { await context.close(); }
}
