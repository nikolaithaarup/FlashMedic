// Run only with firebase emulators:exec. Export an isolated copy with Firebase
// connected before the first auth observer. No test hooks in the deployed app.
import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { execFileSync } from "node:child_process";
import { createServer } from "node:http";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { extname, join, resolve, sep } from "node:path";
import { chromium } from "playwright";
import { require as load } from "tsx/cjs/api";
const {patientCases}=load("../src/features/patientCases/cases.ts",import.meta.url);
const {createCaseCheckpoint}=load("../src/features/patientCases/caseCheckpoint.ts",import.meta.url);
const {monthlyCase}=load("../src/features/patientCases/monthlyCase.ts",import.meta.url);

const authHost = process.env.FIREBASE_AUTH_EMULATOR_HOST;
const storeHost = process.env.FIRESTORE_EMULATOR_HOST;
for (const host of [authHost, storeHost]) assert.match(host ?? "", /^(?:127\.0\.0\.1|localhost):\d+$/);
const [storeAddress, port] = storeHost.split(":");
const projectId = "demo-flashmedic";
const dir = await mkdtemp(join(tmpdir(), "fm-screen-"));
const root = join(dir, "test-export");
const mime = { ".html":"text/html", ".js":"text/javascript", ".css":"text/css", ".png":"image/png", ".ttf":"font/ttf", ".json":"application/json" };
const server = createServer(async (req, res) => {
  try {
    const path = new URL(req.url, "http://127.0.0.1").pathname;
    const file = resolve(root, path === "/" ? "index.html" : "." + decodeURIComponent(path));
    if (!file.startsWith(root + sep)) return res.writeHead(403).end();
    const data = await readFile(file);
    res.writeHead(200, { "Content-Type": mime[extname(file)] ?? "application/octet-stream" });
    res.end(data);
  } catch { res.writeHead(404).end(); }
});

async function journey(browser, origin, width) {
  const context = await browser.newContext({ viewport: {width, height: 800}, reducedMotion:"reduce", serviceWorkers:"block" });
  const allowed = new Set([origin,"http://"+authHost,"http://"+storeHost]);
  await context.route("**/*",route => allowed.has(new URL(route.request().url()).origin) ? route.continue() : route.abort());
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.setDefaultTimeout(25000);
  const a = "screen-first-" + width, b = "screen-second-" + width;
  const click = name => page.getByRole("button",{name,exact:typeof name==="string"}).first().click();
  const id = name => page.getByTestId(name);
  const customToken = uid => {
    const b64 = v => Buffer.from(JSON.stringify(v)).toString("base64url");
    // Auth emulator's documented test-token format. A real project is never contacted.
    const token = [b64({alg:"none",typ:"JWT"}), b64({uid, aud:"https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit",
      claims:{synapse_email_verified:true,synapse_portal_user_id:uid}}), ""].join(".");
    return token;
  };
  const login = async uid => {
    assert.equal(await page.evaluate(token => window.accountFixture(token),customToken(uid)),uid);
  };
  const dump = async uid => {
    await page.goto(origin+"/?owner="+uid+"#/profile");
    await id("flash-settings-account").getByRole("button",{name:"Log ud",exact:true}).waitFor();
    const download=page.waitForEvent("download");
    await click("Eksportér backup");
    const file=JSON.parse(await readFile(await (await download).path(),"utf8"));
    assert.deepEqual(file.owner,{uid,guest:false});
    assert.ok(!JSON.stringify(file).includes(uid===a ? b : a));
    return JSON.parse(file.values["flashmedic:question-bank:v1:"+uid]??"{}");
  };
  try {
    await page.goto(origin);
    await page.getByRole("button",{name:"Fortsæt som gæst",exact:true}).waitFor();
    await page.waitForFunction(()=>window.fixtureGuestReady?.());
    // Only the loopback export receives this deterministic challenge. The
    // real form and Firebase Auth emulator handle the rest of the flow.
    const email=a+"@example.invalid";
    const operations=[];
    await page.route(origin+"/api/synapse-email",async route=>{
      const body=route.request().postDataJSON();
      operations.push(body.operation);
      if(body.operation==="request"&&body.email===email)
        return route.fulfill({json:{challengeToken:"synthetic-challenge-"+width}});
      if(body.operation==="verify"&&body.challengeToken==="synthetic-challenge-"+width&&body.code==="142857")
        return route.fulfill({json:{customToken:customToken(a)}});
      return route.fulfill({status:400,json:{error:"OTP_INVALID"}});
    });
    await page.getByLabel("E-mail til login").fill(email);
    await click("Send kode");
    const code=page.getByLabel("Seks-cifret bekræftelseskode");
    await code.fill("123456");await click("Bekræft");
    await page.getByText("Koden er ugyldig eller udløbet.",{exact:true}).waitFor();
    await code.fill("142857");await click("Bekræft");
    await id("flash-home-menu").waitFor();
    assert.deepEqual(operations,["request","verify","verify"]);
    console.log("Synthetic loopback OTP form, rejected code, retry and emulator login passed",width);
    await id("flash-home-menu").waitFor();
    await click("Spørgsmålsbank");
    await click(/Hurtig træning/);
    const prompt=await id("question-bank-prompt").innerText();
    await id("question-bank-choice-0").click();
    await click("Tjek svar");
    await id("question-bank-feedback").waitFor();
    await login(b);
    await id("flash-home-menu").waitFor();
    await click("Spørgsmålsbank");
    await page.getByText("Ingen besvarelser endnu",{exact:true}).waitFor();
    assert.equal(await id("question-bank-feedback").count(),0);
    assert.equal(await page.getByRole("button",{name:/Fortsæt runde/}).count(),0);
    assert.deepEqual(await dump(b),{});
    await login(a);
    await id("flash-home-menu").waitFor();
    await page.goto(origin+"/?return#/question-bank");
    await click(/Fortsæt runde/);
    assert.equal(await id("question-bank-prompt").innerText(),prompt);
    await id("question-bank-feedback").waitFor();
    assert.equal(Object.values(await dump(a)).reduce((n,r)=>n+r.attempts,0),1);
    const fixture=monthlyCase(patientCases.find(c=>c.id==="glucose-01"),new Date("2026-12-15T12:00:00Z"));
    const last=fixture.steps.at(-1);
    assert.equal(last.kind,"choice");
    const cp=createCaseCheckpoint({...fixture,edition:"2026-12"},fixture.steps.slice(1).map(()=>true),"case-test-"+width);
    const checkpointKey="flashmedic:case-checkpoint:v1:"+a;
    const historyKey="flashmedic:patientcases:v1:"+a;
    await page.evaluate(([key,cp])=>localStorage.setItem(key,JSON.stringify(cp)),[checkpointKey,cp]);
    await page.goto(origin+"/?resume-case#/patient-cases");
    await click(/^Fortsæt case/);
    await page.getByText(last.options.find(o=>o.id===last.correct).text,{exact:true}).click();
    await click("Bekræft svar");
    const stored=key=>page.evaluate(key=>new Promise((resolve,reject)=>{
      const req=indexedDB.open("flashmedic");
      req.onerror=()=>reject(req.error);
      req.onsuccess=()=>{
        const db=req.result;
        const read=db.transaction("key-value").objectStore("key-value").get(key);
        read.onsuccess=()=>{db.close();resolve(JSON.parse(read.result??"null"));};
        read.onerror=()=>reject(read.error);
      };
    }),key);
    await page.evaluate(key=>{
      const put=IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put=function(value,k){
        if(k===key){
          IDBObjectStore.prototype.put=put;
          throw new DOMException("Test quota","QuotaExceededError");
        }
        return put.apply(this,arguments);
      };
    },historyKey);
    await click("Se resultat");
    await page.getByText("Prøv at gemme igen",{exact:true}).waitFor();
    assert.equal(await page.getByText("CASE AFSLUTTET",{exact:true}).count(),0);
    assert.equal((await stored(checkpointKey)).attemptId,cp.attemptId);
    assert.equal(await stored(historyKey),null);
    await click("Prøv at gemme igen");
    await page.getByText("CASE AFSLUTTET",{exact:true}).waitFor();
    assert.equal(await stored(checkpointKey),null);
    await page.reload();
    await id("patient-cases-screen").waitFor();
    const saved=(await stored(historyKey))[fixture.id];
    assert.equal(saved.attempts,1);
    assert.deepEqual(saved.receipts,[{attemptId:cp.attemptId,correct:fixture.steps.length,total:fixture.steps.length}]);
    console.log("Interrupted case save, visible retry, checkpoint cleanup and durable score passed",width);
    assert.deepEqual(errors,[]);
    console.log("Account switch, isolated settings exports and one restored answer passed",width);
  } catch(error) {
    console.error(width,page.url(),(await page.locator("body").innerText().catch(()=>"")).slice(0,480),errors.slice(0,3));
    throw error;
  } finally { await context.close(); }
}

let browser;
try {
  const archive = join(dir,"app.tar");
  execFileSync("git",["archive","--output="+archive,"HEAD"]);
  execFileSync("tar",["-xf",archive,"-C",dir]);
  await rm(archive);
  execFileSync("cp",["-a","node_modules",dir]);
  await writeFile(join(dir,"src/firebase/firebase.ts"),`
    import {initializeApp} from "firebase/app";
    import {getAuth,connectAuthEmulator,signInWithCustomToken} from "firebase/auth";
    import {getFirestore,connectFirestoreEmulator} from "firebase/firestore";
    export const app=initializeApp({projectId:${JSON.stringify(projectId)},apiKey:"emulator-demo-key"});
    export const auth=getAuth(app);
    connectAuthEmulator(auth,${JSON.stringify("http://"+authHost)},{disableWarnings:true});
    export const db=getFirestore(app);
    connectFirestoreEmulator(db,${JSON.stringify(storeAddress)},${Number(port)});
    if(typeof window!=="undefined"){
      window.fixtureGuestReady=()=>auth.currentUser?.isAnonymous===true;
      window.accountFixture=async token=>(await signInWithCustomToken(auth,token)).user.uid;
    }
  `);
  execFileSync("node_modules/.bin/expo",["export","--platform","web","--output-dir",root],{cwd:dir,stdio:"inherit",env:{...process.env,EXPO_NO_TELEMETRY:"1"}});
  await new Promise((ok,fail)=>{server.once("error",fail);server.listen(0,"127.0.0.1",ok);});
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE_PATH});
  for(const width of [375,1280])await journey(browser,"http://127.0.0.1:"+server.address().port,width);
} finally {
  await browser?.close();
  server.close();
  await rm(dir,{recursive:true,force:true});
}
