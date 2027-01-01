import { assertRespirationPracticeBrowser } from "./testRespirationPracticeBrowser.mjs";
import { assertEkgContainmentBrowser } from "./testEkgContainmentBrowser.mjs";
import { assertFocusedFeedback } from "./testFocusedFeedback.mjs";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile, stat, mkdir } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
import { chromium, webkit } from "playwright";
import { assertTheoryStorage } from "./testTheoryStorage.mjs";
import { assertTheoryLearningStorage } from "./testTheoryLearningStorage.mjs";
import { assertTheoryLearningBrowser } from "./testTheoryLearningBrowser.mjs";
import { assertTheoryLearningOffline } from "./testTheoryLearningOffline.mjs";
import { assertTheoryInteractionBrowser } from "./testTheoryInteractionBrowser.mjs";
import { assertTheoryCurriculumBrowser } from "./testTheoryCurriculumBrowser.mjs";
import { assertTheoryExpansionBrowser } from "./testTheoryExpansionBrowser.mjs";
import { assertTheoryScenarioBrowser } from "./testTheoryScenarioBrowser.mjs";
import { assertTheoryDepthBrowser } from "./testTheoryDepthBrowser.mjs";
import { assertTheoryLibraryBrowser } from "./testTheoryLibraryBrowser.mjs";
import { assertLearningSearchBrowser } from "./testLearningSearchBrowser.mjs";
import { assertTheoryDiscoveryBrowser } from "./testTheoryDiscoveryBrowser.mjs";
import { assertTheoryMotionBrowser } from "./testTheoryMotionBrowser.mjs";
import { assertTheoryBrowser } from "./testTheoryBrowser.mjs";
import { assertTheoryProgressBrowser } from "./testTheoryProgressBrowser.mjs";
import { assertDesktopBrowser, assertHomeRows } from "./testDesktopBrowser.mjs";
import { assertProfileBootstrapBrowser } from "./testProfileBootstrapBrowser.mjs";
import { assertNarrationBrowser } from "./testNarrationBrowser.mjs";
import { assertTheoryMechanismsBrowser } from "./testTheoryMechanismsBrowser.mjs";
import { assertTheoryDanishVisualsBrowser } from "./testTheoryDanishVisualsBrowser.mjs";
import { assertTheoryCompleteVisualsBrowser } from "./testTheoryCompleteVisualsBrowser.mjs";
import { assertClinicalPharmacologyBrowser } from "./testClinicalPharmacologyBrowser.mjs";

import { assertEkgIntroBrowser } from "./testEkgIntroBrowser.mjs";
import { assertEkgGuidedBrowser } from "./testEkgGuidedBrowser.mjs";
import { assertAdminBrowser } from "./testAdminBrowser.mjs";
import { assertWeeklySeasonBrowser } from "./testWeeklySeasonBrowser.mjs";
import { assertGuidedModulesBrowser } from "./testGuidedModulesBrowser.mjs";
import { assertSupportBrowser } from "./testSupportBrowser.mjs";

import { assertGuardBrowser } from "./testGuardBrowser.mjs";
import { assertProgressSettings } from "./testProgressSettings.mjs";

const narrationPreview = process.env.EXPO_PUBLIC_THEORY_PREVIEW === "true";
const theoryEnabled = narrationPreview || process.env.EXPO_PUBLIC_THEORY_RELEASE === "true";
const root = resolve("dist");
const port = Number(process.env.BROWSER_AUDIT_PORT || 4173);
const origin = `http://127.0.0.1:${port}`;
const types = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".ttf": "font/ttf", ".wav": "audio/wav", ".webp": "image/webp" };
const server = createServer(async (req, res) => {
  try {
    const path = resolve(root, "." + decodeURIComponent(new URL(req.url, origin).pathname));
    if (path !== root && !path.startsWith(root + sep)) { res.writeHead(403).end(); return; }
    for (const candidate of [path, path + ".html", resolve(path, "index.html")]) {
      if (!(await stat(candidate).catch(() => null))?.isFile()) continue;
      res.writeHead(200, { "Content-Type": types[extname(candidate)] ?? "application/octet-stream" });
      res.end(await readFile(candidate)); return;
    }
    res.writeHead(404).end();
  } catch { res.writeHead(500).end(); }
});
async function assertVisibleInViewport(locator, viewport) {
  await locator.waitFor({ state: "visible", timeout: 30000 });
  const box = await locator.boundingBox();
  assert.ok(box && box.x >= -1 && box.y >= -1 && box.x + box.width <= viewport.width + 1 && box.y + box.height <= viewport.height + 1, JSON.stringify({ box, viewport }));
}
async function runWebKit() {
  const safariEngine = await webkit.launch({ headless: true });
  try {
    if (theoryEnabled) await assertRespirationPracticeBrowser(safariEngine, origin, { width:390, height:844 });
    await assertEkgContainmentBrowser(safariEngine, origin, 390, false);
    if (process.argv.includes("--ecg-containment")) return;
    await assertGuardBrowser(safariEngine, origin);
    await assertFocusedFeedback(safariEngine, origin);
    await assertProgressSettings(safariEngine, origin);
    await assertHomeRows(safariEngine, origin);
    await assertGuidedModulesBrowser(safariEngine, origin, theoryEnabled);
    await assertAdminBrowser(safariEngine);
    await assertWeeklySeasonBrowser(safariEngine, origin);
    await assertEkgIntroBrowser(safariEngine, origin, "webkit");
    await assertEkgGuidedBrowser(safariEngine, origin, "webkit");
    await assertTheoryMotionBrowser(safariEngine, origin, "webkit");
    await assertProfileBootstrapBrowser(safariEngine, origin, "webkit", theoryEnabled);
    await assertTheoryLibraryBrowser(safariEngine, origin, "webkit");
    await assertLearningSearchBrowser(safariEngine, origin);
    await assertTheoryDiscoveryBrowser(safariEngine, origin, "webkit");
    if (narrationPreview) await assertNarrationBrowser(safariEngine, origin, "webkit");
    await assertSupportBrowser(safariEngine, origin, "webkit");
    await assertTheoryExpansionBrowser(safariEngine, origin, "webkit");
    await assertTheoryScenarioBrowser(safariEngine, origin, "webkit");
    await assertTheoryDepthBrowser(safariEngine, origin, "webkit");
    await assertTheoryMechanismsBrowser(safariEngine, origin, "webkit");
    await assertTheoryDanishVisualsBrowser(safariEngine, origin, "webkit");
    await assertTheoryCompleteVisualsBrowser(safariEngine, origin, "webkit");
  }
  finally { await safariEngine.close(); }
}
async function run() {
  await new Promise((ok, reject) => { server.once("error", reject); server.listen(port, "127.0.0.1", ok); });
  const engine=process.env.FLASHMEDIC_AUDIT_ENGINE ?? "both";
  assert.ok(["both","chromium","webkit"].includes(engine));
  if(engine==="webkit"){
    assert.ok(theoryEnabled);
    return runWebKit();
  }
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_EXECUTABLE_PATH });
  try {
    if (process.argv.includes("--ecg-containment")) {
      if (theoryEnabled) for (const viewport of [{width:390,height:844}, {width:1280,height:800}]) await assertRespirationPracticeBrowser(browser, origin, viewport);
    await assertEkgContainmentBrowser(browser, origin);
      await assertEkgContainmentBrowser(browser, origin, 1280);
      return;
    }
    if (process.argv.includes("--admin-weekly")) {
      await assertAdminBrowser(browser);
      await assertWeeklySeasonBrowser(browser, origin);
      return;
    }
    await assertEkgContainmentBrowser(browser, origin);
    await assertGuardBrowser(browser, origin);
    if(theoryEnabled) await assertFocusedFeedback(browser, origin);
    await assertProgressSettings(browser, origin);
    await assertProgressSettings(browser, origin, 1280);
    if(process.argv.includes("--quality")) return;
    await assertGuidedModulesBrowser(browser, origin, theoryEnabled);
    if (process.argv.includes("--guided-modules")) return;
    await assertAdminBrowser(browser);
    await assertWeeklySeasonBrowser(browser, origin);
    for (const viewport of [{ width: 320, height: 640 }, { width: 430, height: 780 }, { width: 1280, height: 800 }]) {
      const context = await browser.newContext({ viewport, serviceWorkers: "block" });
      // Exercise genuine offline guest mode; never touch production Firebase or Portal.
      await context.route("**/*", (route) => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
      await context.addInitScript(() => {
        window.auditHistory = [];
        for (const method of ["pushState", "replaceState"]) {
          const original = window.history[method].bind(window.history);
          window.history[method] = (...args) => { window.auditHistory.push({ method, url: args[2], state: args[0] }); return original(...args); };
        }
        window.addEventListener("popstate", event => window.auditHistory.push({ method: "pop", url: window.location.hash, state: event.state }), true);
      });
      const page = await context.newPage();
      try {
      await page.goto(origin);
      await page.getByRole("button", { name: "Fortsæt som gæst", exact: true }).click({ timeout: 30000 });
      const desktop = viewport.width >= 1100;
      const nav = page.getByTestId(desktop ? "flash-desktop-navigation" : "flash-bottom-navigation");
      const navigation = name => nav.getByRole(desktop ? "button" : "tab", { name, exact: true });
      await assertVisibleInViewport(nav, viewport);
      await mkdir("artifacts", { recursive: true });
      await page.screenshot({ path: "artifacts/home-" + viewport.width + ".png" });
      await navigation("Kontakt").click();
      const message = page.getByRole("textbox", { name: "Besked", exact: true });
      await message.fill("Lokal browser regressionstest");
      await message.scrollIntoViewIfNeeded();
      await assertVisibleInViewport(message, viewport);
      await page.screenshot({ path: "artifacts/contact-" + viewport.width + ".png" });
      await navigation("Statistik").click();
      await assertVisibleInViewport(page.getByTestId("flash-statistics").getByRole("heading", { name: "Statistik", exact: true }), viewport);
      const overview = page.getByTestId("learning-overview");
      await assertVisibleInViewport(overview.getByText("Spørgsmålsbank", { exact:true }), viewport);
      for (const label of ["Patientcases","Auskultation","VGAS & CRP","Lægemiddelregning","Ugens udfordringer",...(theoryEnabled ? ["Faglig teori"] : [])]) {
        await overview.getByText(label,{exact:true}).waitFor();
      }
      await page.getByTestId("flash-statistics").getByText("Andel »kunne«",{exact:true}).waitFor();
      await assertVisibleInViewport(nav, viewport);
      await navigation("Kontakt").click();
      assert.equal(await page.getByRole("textbox", { name: "Besked", exact: true }).inputValue(), "Lokal browser regressionstest");
      await navigation("Indstillinger").click();
      await assertVisibleInViewport(page.getByTestId("flash-settings").getByRole("heading", { name: "Indstillinger", exact: true }), viewport);
      await page.getByRole("textbox", { name: "Kaldenavn", exact: true }).waitFor({ state: "visible" });
      await assertVisibleInViewport(nav, viewport);
      await page.screenshot({ path: "artifacts/settings-" + viewport.width + ".png" });
      await navigation("Hjem").click();
      await assertVisibleInViewport(nav, viewport);
      const navBox = await nav.boundingBox();
      if (viewport.width >= 1100) assert.ok(navBox.x < 220 && navBox.height > navBox.width, "Desktop navigation must be a left rail");
      if (theoryEnabled) {
      await page.getByTestId("flash-home-group-core").getByRole("button",{name:/^Faglig teori(?:\.|$)/}).click();
      // Exercise retained lesson/history/QBank paths through the canonical legacy URL.
      await page.goto(origin + "/#/theory?archive=1");
      await page.getByTestId("theory-course-circulation").click();
      await page.getByTestId("theory-lesson-cardiac-output").click();
      await page.getByTestId("theory-lesson").waitFor({state:"visible"});
      await page.getByTestId("theory-model-output").scrollIntoViewIfNeeded();
      assert.match(await page.getByTestId("theory-model-output").innerText(),/5,6/);
      await page.getByRole("slider",{name:"Puls"}).focus();
      await page.keyboard.press("ArrowRight");
      assert.match(await page.getByTestId("theory-model-output").innerText(),/5,95/);
      await page.getByRole("button",{name:"Vis nøglepunkter",exact:true}).click();
      await page.getByTestId("theory-recall").waitFor({state:"visible"});
      await page.getByRole("button",{name:"Markér som læst",exact:true}).click();
      await page.getByRole("button",{name:"Markér som ulæst",exact:true}).waitFor({state:"visible"});
      const lessonAction=page.getByRole("button",{name:"Træn 4 spørgsmål",exact:true});
      await assertVisibleInViewport(lessonAction,viewport);
      await lessonAction.click();
      await page.getByTestId("question-bank-lesson-focus").waitFor({state:"visible"});
      assert.equal(await page.getByTestId("question-bank-lesson-focus").innerText(),"Slagvolumen og minutvolumen");
      await page.getByRole("button",{name:"Afslut træning",exact:true}).click();
      await page.getByRole("button",{name:"Tilbage til lektion",exact:true}).click();
      await page.getByTestId("theory-lesson").waitFor({state:"visible"});
      await page.getByRole("button",{name:"Markér som ulæst",exact:true}).waitFor({state:"visible"});
      await page.getByRole("button",{name:"Tilbage til lektioner",exact:true}).click();
      await page.getByRole("button",{name:"Tilbage til fag",exact:true}).click();
      await page.getByRole("button",{name:"Til forsiden",exact:true}).click();
      await page.getByTestId("flash-home-group-core").waitFor({state:"visible"});
      await page.goBack();
      await page.getByTestId("theory-library").waitFor({state:"visible"});
      assert.equal(await page.getByTestId("theory-lesson").count(),0,"Back to the library must not reopen a stale focused lesson");
      await page.goForward();
      await page.getByTestId("flash-home-group-core").waitFor({state:"visible"});
      } else {
        assert.equal(await page.getByRole("button",{name:/^Faglig teori(?:\.|$)/}).count(),0,"Theory is not visible in public navigation");
        await page.goto(origin+"/#/theory?lesson=heart-anatomy");
        await page.getByTestId("flash-home-menu").waitFor({state:"visible"});
        assert.equal(await page.getByTestId("theory-library").count(),0);
        assert.equal(new URL(page.url()).hash,"");
        await page.goto(origin+"/#/theory?pilot=heart-impulse");
        await page.getByTestId("flash-home-menu").waitFor({state:"visible"});
        assert.equal(await page.getByTestId("narrated-heart-pilot").count(),0,"Narrated pilot must respect the public release hold");
        assert.equal(new URL(page.url()).hash,"");
        await page.goto(origin+"/#/theory?subject=skin&topic=skin-layers&step=skin-layers-dermis");
        await page.getByTestId("flash-home-menu").waitFor({state:"visible"});
        assert.equal(await page.getByTestId("learning-player").count(),0,"New course URLs must also respect the public release hold");
        assert.equal(new URL(page.url()).hash,"");
        await page.goto(origin+"/#/question-bank?lesson=heart-anatomy");
        await page.getByTestId("question-bank-setup").waitFor({state:"visible"});
        assert.equal(new URL(page.url()).hash,"#/question-bank");
        assert.equal(await page.getByTestId("question-bank-lesson-focus").count(),0);
        await page.goto(origin);
        await page.getByTestId("flash-home-menu").waitFor({state:"visible"});
      }
      if (theoryEnabled && !narrationPreview) {
        // Public courses and ECG are available, but even a saved pilot URL
        // or a reload must land on the ordinary heart subject instead.
        await page.goto(origin + "/#/theory?pilot=heart-impulse");
        await page.getByTestId("learning-subject").waitFor({state:"visible"});
        assert.equal(await page.getByTestId("narrated-heart-pilot").count(),0);
        assert.equal(await page.getByTestId("learning-open-narration").count(),0);
        assert.equal(new URL(page.url()).hash,"#/theory?subject=heart");
        await page.reload();
        await page.getByTestId("learning-subject").waitFor({state:"visible"});
        assert.equal(await page.getByTestId("learning-open-narration").count(),0);
        await page.goto(origin);
        await page.getByTestId("flash-home-menu").waitFor({state:"visible"});
      }
      if (viewport.width === 430) {
        for (const id of ["core","specialised","challenges"]) await page.getByTestId("flash-home-group-"+id).waitFor({state:"visible"});
        await page.getByRole("button", { name: "EKG-træning", exact: true }).click();
        await assertVisibleInViewport(page.getByTestId("ekg-training-menu"),viewport);
        await page.getByTestId("ekg-theory-menu").getByRole("button",{name:/Opslagsværk/}).click();
        await page.getByRole("textbox",{name:"Søg i EKG-opslagsværket"}).waitFor({state:"visible"});
        await page.getByRole("button",{name:"Tilbage til EKG-træning",exact:true}).click();
        await page.getByRole("button",{name:"Tilbage til forsiden",exact:true}).click();
        await page.getByRole("button",{name:"VGAS & CRP",exact:true}).click();
        await assertVisibleInViewport(page.getByTestId("vgas-training-menu"),viewport);
        await page.getByTestId("module-start").click();
        await assertVisibleInViewport(page.getByTestId("module-next"),viewport);
        await page.getByTestId("module-exit").click();
        await page.getByRole("button",{name:"Tilbage til forsiden",exact:true}).click();
        await page.getByRole("button", { name: "Spørgsmålsbank", exact: true }).click();
        await page.getByRole("button",{name:"Tilpas træning",exact:true}).click();
        const setup=page.getByTestId("question-bank-dialog");
        await assertVisibleInViewport(setup,viewport);
        await setup.getByRole("button",{name:/^Emner/}).click();
        await setup.getByRole("button",{name:"Bekræft emner",exact:true}).click();
        await setup.getByRole("button",{name:"Luk",exact:true}).click();
        await setup.waitFor({state:"hidden"});
        await page.getByRole("button",{name:"Tilpas træning",exact:true}).click();
        await page.getByTestId("question-bank-dialog-backdrop").click({position:{x:4,y:4}});
        await setup.waitFor({state:"hidden"});
        await page.getByRole("button",{name:"Tilpas træning",exact:true}).click();
        await page.keyboard.press("Escape");
        await setup.waitFor({state:"hidden"});
        await page.getByRole("button", { name: "Hurtig træning · 10 spørgsmål", exact: true }).click();
        const actions=page.getByTestId("question-bank-actions");
        await assertVisibleInViewport(actions,viewport);
        await page.getByTestId("question-bank-prompt").waitFor({state:"visible"});
        await page.getByTestId("question-bank-options").waitFor({state:"visible"});
        await page.getByTestId("question-bank-choice-0").click();
        await page.getByRole("button", { name: "Tjek svar", exact: true }).click();
        await page.getByTestId("question-bank-feedback").waitFor({state:"visible"});
        await assertVisibleInViewport(actions,viewport);
        await page.getByRole("button", { name: "Næste spørgsmål", exact: true }).click();
        for(let i=1;i<10;i++){
          await page.getByTestId("question-bank-choice-0").click();
          await page.getByRole("button",{name:"Tjek svar",exact:true}).click();
          await page.getByTestId("question-bank-feedback").waitFor({state:"visible"});
          await page.getByRole("button",{name:i===9?"Se resultat":"Næste spørgsmål",exact:true}).click();
        }
        await page.getByText("RESULTAT PR. EMNE",{exact:true}).waitFor({state:"visible"});
        await page.getByRole("button",{name:"Gennemgå svar",exact:true}).click();
        await page.getByRole("button",{name:"Skjul gennemgang",exact:true}).click();
        await page.getByRole("button",{name:"Ny træning",exact:true}).click();
        await page.getByRole("button", { name: "Til forsiden", exact: true }).click();
        await page.getByRole("button", { name: "Flashcards", exact: true }).click();
        await page.getByRole("button", { name: /Blandede kort/ }).click();
        await page.getByRole("button", { name: "Vis svar", exact: true }).click();
        const known=page.getByRole("button",{name:"Kunne",exact:true});
        const unknown=page.getByRole("button",{name:"Kunne ikke",exact:true});
        await known.waitFor({state:"visible"});
        const a=await known.boundingBox(),b=await unknown.boundingBox();
        assert.ok(a&&b&&Math.max(b.x-a.x-a.width,b.y-a.y-a.height)>=15, "Flashcard grading controls require at least 16px separation");
        const pause=page.getByRole("button", { name: "Sæt træning på pause", exact: true });
        const c=await pause.boundingBox();
        assert.ok(c&&a&&b&&c.y-Math.max(a.y+a.height,b.y+b.height)>=23,"Pause action must be separated from grading");
        await pause.click();
        await page.getByRole("button", { name: /Fortsæt træning/ }).waitFor({ state: "visible" });
        await page.reload();
        await page.getByRole("button", { name: /Fortsæt træning/ }).click({ timeout: 30000 });
        await page.getByRole("button", { name: "Kunne", exact: true }).waitFor({ state: "visible" });
      }
      if (viewport.width === 320) {
        await page.getByRole("button",{name:/Lægemiddelregning/}).click();
        await page.getByTestId("drug-open-training").click();
        await page.getByRole("button",{name:"Vælg selv emner",exact:true}).click();
        await assertVisibleInViewport(page.getByTestId("drug-setup-dialog"),viewport);
        await page.getByText("Enheder",{exact:true}).click();
        await page.getByRole("button",{name:/Start valgte emner/}).click();
        for(let i=1;i<=12;i++){
          await page.getByTestId("drug-question-number").filter({hasText:new RegExp("^Opgave "+i+" ·")}).waitFor({state:"visible"});
          const inputs=page.getByTestId("drug-calc-practice-screen").getByRole("textbox");
          for(let n=0;n<await inputs.count();n++)await inputs.nth(n).fill("1");
          await page.getByRole("button",{name:"Tjek svar",exact:true}).click();
          await page.getByRole("button",{name:"Næste opgave",exact:true}).click();
        }
        await page.getByTestId("drug-question-number").filter({hasText:/^Opgave 13 ·/}).waitFor({state:"visible"});
      }
      if (viewport.width === 1280) {
        await page.getByTestId("flash-home-group-core").getByRole("button", { name: /^Patientcases(?:\.|$)/ }).click();
        await page.getByRole("button", { name: /Elev/ }).click();
        await page.getByRole("textbox").fill("Forvirret ved morgenbordet");
        await page.getByRole("button", { name: "Forvirret ved morgenbordet", exact: true }).click();
        await page.getByRole("textbox", { name: "Skriv kort fagligt svar" }).fill("Blodsukker");
        assert.equal(await page.getByText("VITALE VÆRDIER",{exact:true}).count(),0);
        assert.equal(await page.getByText("108/min",{exact:true}).count(),0);
        assert.equal(await page.getByText("132/78 mmHg",{exact:true}).count(),0);
        await page.getByTestId("patient-case-defi").click();
        await page.getByText("Patientmonitor",{exact:true}).waitFor({state:"visible"});
        await page.getByText("FLASHMEDIC · SIMULATION",{exact:true}).waitFor({state:"visible"});
        await assertVisibleInViewport(page.getByTestId("patient-monitor-shell"),viewport);
        await page.setViewportSize({width:320,height:640});
        await assertVisibleInViewport(page.getByTestId("patient-monitor-shell"),{width:320,height:640});
        const strips=await Promise.all(["pulse","pressure","co2","saturation"].map(id=>page.getByTestId("defi-reading-"+id).boundingBox()));
        assert.ok(strips.every(Boolean)&&strips.every((box,i)=>i===0||box.x>strips[i-1].x),"Monitor readings must be ordered left to right");
        assert.ok(strips.every(box=>Math.abs(box.y-strips[0].y)<2),"Monitor headings must share the same horizontal row");
        await page.getByTestId("defi-reading-pulse").getByText("108",{exact:true}).waitFor({state:"visible"});
        await page.getByTestId("defi-reading-pressure").getByText("132",{exact:true}).waitFor({state:"visible"});
        await page.getByTestId("defi-reading-pressure").getByText("78",{exact:true}).waitFor({state:"visible"});
        assert.equal(await page.getByRole("button",{name:/Sæt kurver på pause|Afspil kurver/}).count(),0);
        await page.getByText("Patientmonitor",{exact:true}).click();
        await page.getByTestId("patient-monitor-shell").waitFor({state:"visible"});
        await page.getByTestId("patient-monitor-backdrop").click({position:{x:5,y:5}});
        await page.getByTestId("patient-monitor-shell").waitFor({state:"hidden"});
        assert.equal(await page.getByRole("textbox",{name:"Skriv kort fagligt svar"}).inputValue(),"Blodsukker");
        await page.getByTestId("patient-case-defi").click();
        await page.getByTestId("patient-monitor-shell").waitFor({state:"visible"});
        await page.setViewportSize(viewport);
        await page.getByRole("button",{name:"Luk Defi"}).click();
        await page.getByText("Patientmonitor",{exact:true}).waitFor({state:"hidden"});
        if(await page.getByRole("textbox",{name:"Skriv kort fagligt svar"}).inputValue()!=="Blodsukker")throw new Error("Defi changed the learner's answer");
        await page.getByRole("button", { name: "Bekræft svar", exact: true }).click();
        await page.getByRole("button", { name: "Næste spørgsmål", exact: true }).click();
        await page.getByRole("progressbar").waitFor({ state: "visible" });
        await page.getByText(/^2 \/ \d+$/, { exact: true }).waitFor({ state: "visible" });
        // Wait for the durable transaction, not merely the in-memory state update.
        await page.waitForFunction(async () => {
          const db = await new Promise((resolve,reject) => {const request=indexedDB.open("flashmedic",1);request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});
          try {
            const values=await new Promise((resolve,reject)=>{const request=db.transaction("key-value","readonly").objectStore("key-value").getAll();request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});
            return values.some(raw=>{try {const saved=JSON.parse(raw);return saved?.caseId==="glucose-01"&&saved.results?.length===1&&saved.results[0]===true;} catch{return false;}});
          } finally {db.close();}
        });
        await page.goto(origin);
        await page.getByTestId("flash-home-group-core").getByRole("button", { name: /^Patientcases(?:\.|$)/ }).click({ timeout: 30000 });
        await page.getByRole("button", { name: /Fortsæt case: Forvirret ved morgenbordet/ }).click();
        await page.getByText(/^2 \/ \d+$/, { exact: true }).waitFor({ state: "visible" });
      }
      console.log("Browser baseline passed:", viewport.width);
      } catch (error) {
        await mkdir("artifacts", {recursive:true});
        await page.screenshot({path:"artifacts/browser-failure-"+viewport.width+".png",fullPage:true}).catch(()=>undefined);
        console.error("Browser failure", viewport, page.url(), (await page.locator("body").innerText().catch(()=>"")).slice(0,1600));
        console.error("History trace", JSON.stringify(await page.evaluate(() => window.auditHistory)));
        throw error;
      } finally { await context.close(); }
    }
    await assertEkgIntroBrowser(browser, origin, "chromium", theoryEnabled);
    await assertEkgGuidedBrowser(browser, origin, "chromium", theoryEnabled);
    await assertProfileBootstrapBrowser(browser, origin, "chromium", theoryEnabled);
    await assertSupportBrowser(browser, origin);
    await assertTheoryStorage(browser, origin);
    await assertTheoryLearningStorage(browser, origin);
    if (theoryEnabled) {
      await assertTheoryMotionBrowser(browser, origin, "chromium");
      await assertTheoryLibraryBrowser(browser, origin, "chromium");
      await assertLearningSearchBrowser(browser, origin);
      await assertTheoryDiscoveryBrowser(browser, origin);
      if (narrationPreview) await assertNarrationBrowser(browser, origin);
      await assertTheoryBrowser(browser, origin);
      await assertTheoryProgressBrowser(browser, origin);
      await assertTheoryLearningBrowser(browser, origin);
      await assertTheoryInteractionBrowser(browser, origin);
      await assertTheoryCurriculumBrowser(browser, origin);
      await assertTheoryExpansionBrowser(browser, origin);
      await assertTheoryScenarioBrowser(browser, origin);
      await assertTheoryDepthBrowser(browser, origin);
      await assertTheoryMechanismsBrowser(browser, origin);
      await assertTheoryDanishVisualsBrowser(browser, origin);
      await assertTheoryCompleteVisualsBrowser(browser, origin);
      await assertTheoryLearningOffline(browser, origin);
    }
    await assertClinicalPharmacologyBrowser(browser, origin);
    await assertHomeRows(browser, origin);
    await assertDesktopBrowser(browser, origin);
    if (theoryEnabled && engine !== "chromium") await runWebKit();
    console.log("Browser smoke tests passed.");
  } finally { await browser.close(); }
}
try { await run(); } finally { server.close(); }
