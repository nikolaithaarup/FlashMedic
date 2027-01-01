import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { isHeldEkgAssetPath } from "./heldEkgAssets.mjs";

const oldUrls = [
  "/assets/assets/ekg/Inferior%20STEMI%201.12345678.jpg",
  "/assets/ekg/Osborn-Wave%20hypothermia%20temp-30%C2%B0C.jpg",
];
const caseTitle = "Trykken i brystet ved morgenmad";
const legacyCache = "flashmedic-legacy-ecg-fixture";

// Test the actual browser entry points, cache interception and IndexedDB score.
export async function assertEkgContainmentBrowser(browser, origin, width=390, worker=true) {
  const context = await browser.newContext({ viewport:{width,height:844},serviceWorkers:worker?"allow":"block",reducedMotion:"reduce" });
  await context.route("**/*",route=>new URL(route.request().url()).origin===origin ? route.continue() : route.abort());
  const page=await context.newPage();
  const requested=[];
  page.on("request",r=>requested.push(new URL(r.url()).pathname));
  const click=name=>page.getByRole("button",{name,exact:typeof name==="string"}).first().click();
  const readStored=key=>page.evaluate(async key=>{
    const db=await new Promise((resolve,reject)=>{const request=indexedDB.open("flashmedic",1);request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});
    try {
      return await new Promise((resolve,reject)=>{const req=db.transaction("key-value","readonly").objectStore("key-value").get(key);req.onsuccess=()=>resolve(req.result===undefined?null:JSON.parse(req.result));req.onerror=()=>reject(req.error);});
    } finally {db.close();}
  },key);
  try {
    assert.ok(oldUrls.every(isHeldEkgAssetPath));
    const sw=await readFile("dist/sw.js","utf8");
    assert.ok(!sw.includes("Inferior%20STEMI")&&!sw.includes("Inferior STEMI"));
    // Seed fictional legacy data before the real worker activates.
    if(worker){
    await page.goto(origin+"/offline.html");
    await page.evaluate(async ({urls,name})=>{
      const cache=await caches.open(name);
      for(const path of urls)await cache.put(path,new Response("synthetic-stale-recording"));
    },{urls:oldUrls,name:legacyCache});
    }
    await page.goto(origin);
    await click("Fortsæt som gæst");
    await page.getByTestId("flash-home-menu").waitFor();
    if(worker){
      await page.waitForFunction(()=>!!navigator.serviceWorker.controller,undefined,{timeout:30000});
      assert.equal(await page.evaluate(name=>caches.has(name),legacyCache),false);
    }
    await page.goto(origin+"/#/ekg");
    await page.getByTestId("ekg-training-screen").waitFor();
    assert.equal(await page.getByTestId("start-ekg-image-drill-button").isDisabled(),false);
    const manifest = JSON.parse(await readFile("src/features/ekgTraining/replacementRecordings.json", "utf8"));
    await page.getByText(new RegExp(manifest.length + " kildebelagte eksempler")).waitFor();
    await page.getByTestId("ekg-theory-menu").getByRole("button",{name:/Opslagsværk/}).click();
    await page.getByRole("textbox",{name:"Søg i EKG-opslagsværket"}).fill("VF");
    await page.getByText("VF",{exact:true}).click();
    await page.getByTestId("ekg-reference-provisional").waitFor();
    assert.equal(await page.getByRole("button",{name:"Åbn eksempel-EKG for VF"}).count(),0);
    await page.goto(origin+"/#/ekg/images");
    await page.getByTestId("ekg-image-ungraded").waitFor();
    const historyKey = "flashmedic:module-results:v1:local-guest";
    const history = { ekg: { correct: 19, total: 24 }, drug: { correct: 3, total: 4 } };
    await page.evaluate(async ({ key, value }) => {
      const db = await new Promise((ok, fail) => {
        const req = indexedDB.open("flashmedic", 1);
        req.onsuccess = () => ok(req.result);
        req.onerror = () => fail(req.error);
      });
      try { await new Promise((ok, fail) => {
        const tx = db.transaction("key-value", "readwrite");
        tx.objectStore("key-value").put(JSON.stringify(value), key);
        tx.oncomplete = ok; tx.onerror = () => fail(tx.error);
      }); } finally { db.close(); }
    }, { key: historyKey, value: history });
    const seen = new Set();
    for (let i=0; i<manifest.length; i++) {
      await page.getByTestId("ekg-image-ungraded").waitFor();
      const id = await page.getByTestId(/^ekg-case-/).getAttribute("data-testid");
      assert.ok(id && !seen.has(id)); seen.add(id);
      // Exercise all seven controls on the first item; the entire deck still
      // must show ungraded comparison and leave historical scores unchanged.
      if (i===0 && id !== "ekg-case-ekg_img_wpw") {
        await page.getByRole("button",{name:"Vælg observation. Vis",exact:true}).first().click();
        for (const option of ["Normal frekvens","Regelmæssig","Ingen sikre P-takker","Ikke relevant / kan ikke vurderes","Bredt QRS","Atrieflimren","Kan ikke vurderes ud fra rytmen alene"])
          await click(option);
      }
      if (id === "ekg-case-ekg_img_wpw") {
        await page.getByRole("button",{name:"Vælg observation. Vis",exact:true}).first().click();
        for (const option of ["Normal frekvens","Regelmæssig","Synlige P-takker før hvert QRS","Forkortet","Bredt QRS","Ventrikulær præexcitation (WPW-mønster)","Kan ikke vurderes ud fra rytmen alene"]) await click(option);
      }
      await page.getByRole("button",{name:"Sammenlign observationer"}).click();
      await page.getByText("FORSLAG TIL DRØFTELSE",{exact:true}).waitFor();
      await page.getByText(/PTB-XL 1.0.3|Life in the Fast Lane|Ali, Tahir|Shen, Wu/).first().waitFor();
      assert.equal(await page.getByText("RESULTAT",{exact:true}).count(),0);
      assert.deepEqual(await readStored(historyKey),history);
      await page.getByRole("button",{name:"Næste billede"}).click();
    }
    await page.getByText("Runden er færdig",{exact:true}).waitFor();
    assert.deepEqual([...seen].sort(),manifest.map(r=>"ekg-case-"+r.id).sort());
    assert.deepEqual(await readStored(historyKey),history);
    assert.ok(!requested.some(isHeldEkgAssetPath),"App requested a legacy recording");
    // Even an adversarial stale cache added after activation must not serve old paths.
    if(worker){
    await page.evaluate(async ({urls,name})=>{
      const cache=await caches.open(name);
      for(const path of urls)await cache.put(path,new Response("synthetic-stale-recording"));
    },{urls:oldUrls,name:legacyCache});
    await context.setOffline(true);
    const results=await page.evaluate(async urls=>Promise.all(urls.map(async path=>{
      const response=await fetch(path);
      return [response.status,await response.text()];
    })),oldUrls);
    assert.deepEqual(results,oldUrls.map(()=>[410,"ECG example withheld"]));
    await context.setOffline(false);
    }
    await page.goto(origin+"/#/patient-cases");
    await page.getByTestId("patient-cases-screen").waitFor();
    await page.getByRole("button",{name:/Behandler/}).first().click();
    await page.getByRole("textbox",{name:"Søg i patientcases"}).fill(caseTitle);
    await click(caseTitle);
    await page.getByTestId("patient-case-recording-held").waitFor();
    assert.equal(await page.getByRole("button",{name:"Bekræft svar",exact:true}).count(),0);
    assert.equal(await page.getByRole("button",{name:"Inferior",exact:true}).count(),0);
    await click("Fortsæt uden point");
    const checkpointKey="flashmedic:case-checkpoint:v1:local-guest";
    await page.waitForFunction(async key=>{
      const db=await new Promise((resolve,reject)=>{const req=indexedDB.open("flashmedic",1);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});
      try{
        const raw=await new Promise(resolve=>{const req=db.transaction("key-value","readonly").objectStore("key-value").get(key);req.onsuccess=()=>resolve(req.result);req.onerror=()=>resolve(null);});
        const checkpoint=JSON.parse(raw??"null");
        return checkpoint?.results?.length===1&&checkpoint.results[0]===null;
      }finally{db.close();}
    },checkpointKey);
    const cp=await readStored(checkpointKey);
    assert.equal(cp.imagePolicy,"contained-v1");
    assert.equal(cp.caseId,"ekg-stemi-01");
    await page.reload();
    await click(new RegExp("Fortsæt case: "+caseTitle));
    await page.getByText("Match afledningsgruppe med region.",{exact:true}).waitFor();
    for(const [left,right] of [["II, III, aVF","Inferior"],["V1–V2","Septal"],["I, aVL, V5–V6","Lateral"]]){
      await click(left);await click(right);
    }
    await click("Bekræft svar");await click("Næste spørgsmål");
    for(const option of ["A. coronaria dextra","Myokardieskade med nekrose som følge af iskæmi","Iskæmiske EKG-forandringer kan udvikle sig over tid","Autonome reaktioner kan ledsage smerte og kredsløbspåvirkning"]){
      await click(option);await click("Bekræft svar");
      if(option.startsWith("Autonome"))await click("Se resultat");else await click("Næste spørgsmål");
    }
    await page.getByTestId("patient-case-ungraded-summary").waitFor();
    await page.getByText("5 / 5",{exact:true}).waitFor();
    assert.match(await page.getByTestId("patient-case-ungraded-summary").innerText(),/1 EKG-trin uden point/);
    const result=await readStored("flashmedic:patientcases:v1:local-guest");
    assert.deepEqual(result["ekg-stemi-01"].latest,{correct:5,total:5});
    assert.deepEqual(result["ekg-stemi-01"].missedStepIds,[]);
    assert.deepEqual(result["ekg-stemi-01"].receipts,[{attemptId:cp.attemptId,correct:5,total:5}]);
    assert.equal(await readStored(checkpointKey),null);
    await click("Gennemgang");
    await page.getByText("Uden point · EKG-optagelse tilbageholdt",{exact:true}).waitFor();
    assert.equal(await page.getByText("Inferiort infarkt-mønster ses typisk i II, III og aVF. EKG og klinik vurderes samlet.",{exact:true}).count(),0);
    console.log("ECG containment: actual reference and direct routes, resumed skip and durable 5/5 score passed at",width,worker?"plus stale cache activation and offline 410":"(worker not exercised)");
  } finally {await context.close();}
}
