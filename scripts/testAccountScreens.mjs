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
  const login = async uid => {
    const b64 = v => Buffer.from(JSON.stringify(v)).toString("base64url");
    // Auth emulator's documented test-token format. A real project is never contacted.
    const token = [b64({alg:"none",typ:"JWT"}), b64({uid, aud:"https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit",
      claims:{synapse_email_verified:true,synapse_portal_user_id:uid}}), ""].join(".");
    assert.equal(await page.evaluate(token => window.accountFixture(token),token),uid);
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
    await login(a);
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
