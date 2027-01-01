import assert from "node:assert/strict";
import { readFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";

// Use the real RN Web screen, API client, navigation frame and auth hooks.
// Substitute Firebase and the HTTP endpoint only inside this isolated fixture.
async function bundle() {
  const fonts = "node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/";
  const glyphs = await readFile(fonts + "glyphmaps/Feather.json", "utf8");
  const ttf = (await readFile(fonts + "Fonts/Feather.ttf")).toString("base64");
  const mock = {
    "expo-status-bar": "export const StatusBar = () => null;",
    "@expo/vector-icons": `
      const icons = ${glyphs};
      const sheet = document.createElement('style');
      sheet.textContent = '@font-face{font-family:Feather;src:url(data:font/ttf;base64,${ttf})}';
      document.head.append(sheet);
      export function Feather({ name, color, size }) {
        return <span aria-hidden style={{fontFamily:"Feather", color, fontSize:size}}>{String.fromCodePoint(icons[name])}</span>;
      }
    `,
    "firebase": `
      const listeners = new Set();
      const listen = callback => {
        listeners.add(callback);
        queueMicrotask(() => { if (listeners.has(callback)) callback(auth.currentUser); });
        return () => listeners.delete(callback);
      };
      export const auth = { currentUser: null, onAuthStateChanged: listen, onIdTokenChanged: listen };
      window.signIn = (uid, guest = false) => {
        auth.currentUser = uid ? { uid, isAnonymous:guest, getIdToken: async () => 'synthetic-' + uid } : null;
        for (const listener of listeners) listener(auth.currentUser);
      };
    `,
  };
  const fixture = await build({
    stdin: {
      resolveDir: resolve("."), loader: "tsx", contents: `
        import {createRoot} from "react-dom/client";
        import {flushSync} from "react-dom";
        import {AdminScreen} from "./src/features/admin/AdminScreen";
        import HomeScreen from "./src/features/home/HomeScreen";
        import {useAdminAccess} from "./src/features/admin/useAdminAccess";
        import {DesktopShell} from "./src/ui/DesktopShell";
        import {createNavigationGuardRegistry} from "./src/ui/navigationGuards";
        const guards = createNavigationGuardRegistry();
        const root = createRoot(document.getElementById("root"));
        function Harness({ owner, surface = "admin", guest = false }) {
          const access = useAdminAccess(owner);
          return <>
            <span data-testid="access" hidden>{access}</span>
            <DesktopShell guards={guards} enabled active={surface === "home" ? "home" : "settings"} onNavigate={() => {}}>
              {surface === "home" ? <HomeScreen
                onSelectTab={() => {}} headingFont={24} subtitleFont={14} loadingCards={false}
                loadError={null} profileIsAnonymous={guest} classLabel="Test" appLogo={null}
                onOpenProfile={() => window.homeActions.push("profile")}
                onOpenAdmin={access === "allowed" && !guest ? () => window.homeActions.push("admin") : undefined}
                onOpenWeeklyHome={() => {}} onOpenTheory={() => {}} onOpenQuestionBank={() => {}}
                onOpenFlashcardsHome={() => {}} onOpenPatientCases={() => {}} onOpenDrugCalcHome={() => {}}
                onOpenAuscultation={() => {}} onOpenEkgTraining={() => {}} onOpenBloodGasTraining={() => {}}
              /> : access === "allowed" && <AdminScreen owner={owner} onBack={() => {}} />}
            </DesktopShell>
          </>;
        }
        window.homeActions = [];
        window.showHome = (owner,guest=false) => flushSync(() => root.render(<Harness owner={owner} surface="home" guest={guest} />));
        window.show = (owner) => flushSync(() => root.render(<Harness owner={owner} />));
        window.show(null);
      `,
    },
    bundle: true, write: false, format: "iife", platform: "browser", jsx: "automatic",
    resolveExtensions: [".web.tsx", ".web.ts", ".web.js", ".tsx", ".ts", ".js", ".json"],
    loader: { ".js": "jsx", ".png": "dataurl" },
    define: { "process.env": JSON.stringify({ NODE_ENV: "production" }), __DEV__: "false" },
    alias: { "react-native": "react-native-web" },
    plugins: [{
      name: "no-network-admin",
      setup(builder) {
        builder.onResolve({ filter: /firebase\/firebase$/ }, () => ({ path: "firebase", namespace: "mock" }));
        builder.onResolve({ filter: /^(@expo\/vector-icons|expo-status-bar)$/ }, ({path}) => ({ path, namespace: "mock" }));
        builder.onLoad({ filter: /.*/, namespace: "mock" }, ({path}) => ({ contents: mock[path], loader: "jsx", resolveDir: resolve(".") }));
      },
    }],
  });
  return fixture.outputFiles[0].text;
}

const generatedAt = "2027-01-12T13:15:00Z";
const accounts = Array.from({ length: 10 }, (_, index) => ({
  name: index === 1 ? null : "Testperson " + (index + 1),
  email: index === 2 ? "ekstra-lang-epost-adresse.til-test-af-layout-og-ombrydning@example.invalid" : "test" + (index + 1) + "@example.invalid",
  createdAt: generatedAt, lastSignInAt: index === 2 ? null : generatedAt, disabled: index === 4,
}));
const info = {
  generatedAt, accounts: { registered: 10, likelyAnonymous: 901, unknown: 2, disabled: 1, newRegistered30d: 3, signedInRegistered30d: 8, partial: false },
  activity: { drug: 320, ekg: 200, vgas: 120, flashcards: 28110, cases: null },
  weeks: ["2027-W02", "2027-W01", "2026-W53", "2026-W52"].map((weekKey, i) => ({ weekKey, participants: 15 + i, submissions: 23 + i })),
  supportNew: 0,
};
const history = [
  { title: "Kulde på skadestedet", participants: 1, submissions: 2, legacy: 1, state: "recorded" },
  { title: "Når næste vagt tager over", participants: 0, submissions: 0, legacy: 0, state: "none" },
  { title: "Kredsløb", participants: null, submissions: null, legacy: 3, state: "legacy" },
  { title: null, participants: null, submissions: null, legacy: null, state: "missing" },
  { title: "Observationer", participants: null, submissions: null, legacy: null, state: "unavailable" },
  { title: "Fra observation til vurdering af den tilskadekomne patient", participants: 15, submissions: 17, legacy: 0, state: "recorded" },
  { title: "Transport", participants: 4, submissions: 5, legacy: 0, state: "recorded" },
].map((row, i) => ({ ...row, weekKey: i === 0 ? "2027-W01" : "2026-W" + (54 - i) }));

export async function assertAdminBrowser(browser) {
  const script = await bundle();
  const url = "https://admin-fixture.invalid/";
  for (const viewport of [{ width: 320, height: 640 }, { width: 390, height: 844 }, { width: 430, height: 932 }, { width: 768, height: 850 }, { width: 1280, height: 800 }]) {
    const context = await browser.newContext({ viewport, hasTouch: viewport.width < 700, serviceWorkers: "block" });
    const page = await context.newPage();
    page.setDefaultTimeout(7500);
    const errors = [], events = [];
    let mode = "normal";
    let release, markStarted;
    const pending = new Promise(resolve => { release = resolve; });
    const started = new Promise(resolve => { markStarted = resolve; });
    page.on("pageerror", error => errors.push(error.message));
    await context.route("**/*", async route => {
      const request = route.request();
      if (request.url() === url) return route.fulfill({ contentType: "text/html",
        body: '<!doctype html><html lang="da"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}#root{display:flex;flex-direction:column;height:100dvh}</style></head><body><div id="root"></div></body></html>' });
      if (request.url() !== url + "api/admin" || request.method() !== "POST") {
        errors.push(request.url());
        return route.abort();
      }
      const body = request.postDataJSON();
      const token = request.headers().authorization;
      events.push({ body, token });
      const reply = (json, status = 200) => route.fulfill({ json, status });
      if (token !== "Bearer synthetic-owner" || mode === "revoked") return reply({ error: "forbidden" }, 403);
      if (body.operation === "capability") return reply({ allowed: true });
      if (mode === "error") return reply({ error: "unavailable" }, 503);
      if (mode === "delayed") { markStarted(); await pending; }
      if (body.operation === "overview") {
        if (mode === "partial") return reply({ ...info, accounts: { ...info.accounts, partial: true } });
        if (mode === "sparse") return reply({
          ...info, accounts: null, supportNew: null,
          weeks: info.weeks.map((row, i) => i === 0 ? { ...row, participants: null, submissions: null } :
            i === 1 ? { ...row, participants: 0, submissions: 0 } : row),
        });
        return reply(info);
      }
      if (body.operation === "history") {
        assert.deepEqual(Object.keys(body).sort(), ["operation", "page"]);
        const from = (body.page - 1) * 6;
        const weeks = mode === "empty" ? [] : history.slice(from, from + 6);
        if (mode === "refreshed") weeks[0] = { ...weeks[0], title: "Transport og overlevering" };
        if (mode === "invalid") weeks[0] = { ...weeks[0], state: "unavailable", participants: 0, submissions: 0 };
        return reply({ generatedAt, page: body.page, pageSize: 6, total: mode === "empty" ? 0 : history.length, weeks });
      }
      assert.equal(body.operation, "users");
      const list = accounts.filter(user => user.email.includes(body.query) || user.name?.includes(body.query));
      const from = (body.page - 1) * 6;
      return reply({ generatedAt, page: body.page, pageSize: 6, total: list.length, partial: false, users: list.slice(from, from + 6) });
    });
    try {
      await page.goto(url);
      await page.addScriptTag({ content: script });
      const access = expected => page.waitForFunction(value =>
        document.querySelector('[data-testid="access"]')?.textContent === value, expected);
      const button = name => page.getByRole("button", { name, exact: true });
      const screenshot = async area => {
        await page.evaluate(() => document.fonts.ready);
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
        const layout = await page.getByTestId("admin-screen").boundingBox();
        assert.ok(layout.x >= 0 && layout.x + layout.width <= viewport.width + 1);
        const tabBounds = [];
        for (const name of ["Overblik", "Brugere", "Aktivitet", "Historik"]) {
          const tab = page.getByTestId("admin-tab-" + name);
          assert.ok(await tab.evaluate(node => node.scrollWidth <= node.clientWidth + 1 && node.scrollHeight <= node.clientHeight + 1), name + " tab overflow");
          const bounds = await tab.boundingBox();
          assert.ok(bounds && bounds.height >= 44 && bounds.width >= 44);
          tabBounds.push(bounds);
        }
        assert.ok(tabBounds.every(bounds => Math.abs(bounds.y - tabBounds[0].y) <= 1), "All four tabs must fit on one row");
        assert.ok(tabBounds.every((bounds, index) => !index || bounds.x >= tabBounds[index - 1].x + tabBounds[index - 1].width - 1));
        assert.equal(await page.locator('[data-testid^="admin-tab-"][aria-label$=". Valgt"]').count(), 1);

        await mkdir("artifacts", { recursive: true });
        await page.screenshot({ path: "artifacts/admin-" + viewport.width + "-" + area + ".png" });
      };
      await access("denied");
      await page.evaluate(() => { window.signIn("guest", true); window.show("guest"); });
      await access("denied");
      assert.deepEqual(events, []);
      await page.evaluate(() => { window.signIn("learner"); window.show("learner"); });
      await access("denied");
      assert.ok(events.every(e => e.body.operation === "capability"));
      await page.evaluate(() => window.showHome("learner"));
      await access("denied");
      const profile = page.getByTestId("flash-home-profile");
      await profile.waitFor();
      assert.equal(await page.getByTestId("flash-home-admin").count(),0);
      assert.equal(await profile.getAttribute("aria-label"),"Profil");
      const homeGeometry = async shortcut => {
        await page.evaluate(() => document.fonts.ready);
        const box = await shortcut.boundingBox();
        const header = await page.getByTestId("flash-home-header").boundingBox();
        const menu = await page.getByTestId("flash-home-menu").boundingBox();
        const brand = await page.getByTestId("home-brand-icon").boundingBox();
        assert.ok(box && header && menu && brand);
        assert.ok(box.width >= 44 && box.height >= 44 && box.x >= 0 && box.x+box.width <= viewport.width+1);
        assert.ok(box.x >= brand.x+brand.width-1, "Shortcut must not overlap the centered brand mark");
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth+1), "Home fits viewport");
        return {box,header,menu,brand};
      };
      const regularGeometry=await homeGeometry(profile);
      await profile.click();
      assert.deepEqual(await page.evaluate(() => window.homeActions),["profile"]);
      await page.evaluate(() => {window.signIn("owner");window.showHome("owner");});
      await access("allowed");
      const adminShortcut=page.getByTestId("flash-home-admin");
      await adminShortcut.waitFor();
      assert.equal(await adminShortcut.getAttribute("aria-label"),"Administration");
      assert.equal(await page.getByTestId("flash-home-profile").count(),0);
      assert.equal(await adminShortcut.getByText("Administration",{exact:true}).count(),0,"Icon only, no visible button label");
      const adminGeometry=await homeGeometry(adminShortcut);
      for(const field of ["box","header","menu","brand"]) for(const key of ["x","y","width","height"]) {
        assert.ok(Math.abs(adminGeometry[field][key]-regularGeometry[field][key])<=1,field+" "+key+" changes when admin role appears");
      }
      await adminShortcut.focus();
      await page.getByTestId("flash-home-account-tooltip").getByText("Administration",{exact:true}).waitFor();
      await page.keyboard.press("Enter");
      assert.deepEqual(await page.evaluate(() => window.homeActions),["profile","admin"]);
      console.log("Home compact icon passed",viewport.width,"normal and admin identical geometry, accessible tooltip and gated action");
      await page.evaluate(() => { window.signIn("owner"); window.show("owner"); });
      await access("allowed");
      await page.getByText("901", { exact: true }).waitFor();
      await screenshot("overview");
      const bar = key => page.getByTestId("admin-week-bar-" + key);
      const olderBar = await bar("2026-W52").boundingBox();
      const currentBar = await bar("2027-W02").boundingBox();
      assert.ok(olderBar && currentBar && olderBar.width > 8 && currentBar.width > 8, "Trend markers must be visibly sized at phone widths");
      assert.ok(olderBar.height > currentBar.height && currentBar.height > 8, "Trend reflects reported participation");
      mode = "sparse";
      await button("Opdater oplysninger").click();
      await page.getByTestId("admin-overview-accounts").getByText("–", { exact: true }).first().waitFor();
      assert.equal(await bar("2027-W02").count(), 0, "Missing counts do not draw a zero bar");
      assert.ok((await bar("2027-W01").boundingBox()).height <= 2.5, "A reported zero remains distinct from missing data");
      mode = "normal";
      await button("Opdater oplysninger").click();
      await page.getByText("901", { exact: true }).waitFor();
      await button("Se al aktivitet").click();
      await page.getByText("2 / 2027", { exact: true }).waitFor();
      await button("Overblik").click();
      await button("Se tilmeldte brugere").click();
      await button("Vis konto for Testperson 1").waitFor();
      await button("Overblik").click();
      await page.getByText("901", { exact: true }).waitFor();
      await button("Aktivitet").focus();
      await page.keyboard.press("Enter");
      await page.getByText("2 / 2027", { exact: true }).waitFor();
      await page.getByText(/Enkelte tal kunne/).waitFor();
      await screenshot("activity");
      assert.ok(!events.some(e => e.body.operation === "history"));
      await button("Historik").click();
      const archive = key => page.getByTestId("admin-week-" + key);
      const latest = archive("2027-W01");
      const emptyWeek = archive("2026-W53");
      const legacy = archive("2026-W52");
      await latest.waitFor();
      await page.getByText("1–6 af 7", { exact: true }).waitFor();
      assert.ok(await button("Forrige side").isDisabled());
      await latest.getByText("Uge 1 / 2027", { exact: true }).waitFor();
      await emptyWeek.getByText("Uge 53 / 2026", { exact: true }).waitFor();
      assert.equal(await archive("2027-W02").count(), 0);
      await screenshot("history");
      if (await page.getByText("Uge og udfordring", { exact: true }).count()) {
        assert.deepEqual(await latest.locator(":scope > div").allTextContents(), ["Uge 1 / 2027 · Kulde på skadestedet", "1", "2", "1"]);
        assert.equal(await emptyWeek.getByText("0", { exact: true }).count(), 3);
        assert.equal(await legacy.getByText("–", { exact: true }).count(), 2);
        await legacy.getByText("Kun ældre resultater", { exact: true }).waitFor();
      } else {
        await latest.getByText("1 deltager · 2 indsendelser").waitFor();
        await emptyWeek.getByText("0 deltagere · 0 indsendelser").waitFor();
        await legacy.getByText("Kun ældre resultater · 3").waitFor();
      }
      await archive("2026-W51").getByText("Mangler i arkivet").waitFor();
      await archive("2026-W50").getByText("Tal kan ikke bekræftes").waitFor();
      for (const week of ["2026-W52", "2026-W51", "2026-W50"]) assert.doesNotMatch(await archive(week).innerText(), /\b0\b/);
      await button("Næste side").click();
      await archive("2026-W48").waitFor();
      assert.ok(await button("Næste side").isDisabled());
      assert.deepEqual(events.at(-1).body, { operation: "history", page: 2 });
      mode = "refreshed";
      await button("Opdater oplysninger").click();
      await archive("2026-W48").getByText(/Transport og overlevering/).waitFor();
      assert.deepEqual(events.at(-1).body, { operation: "history", page: 2 });
      mode = "normal";
      await button("Forrige side").click();
      await latest.waitFor();
      mode = "invalid";
      await button("Opdater oplysninger").click();
      await button("Prøv igen").waitFor();
      assert.equal(await latest.count(), 0);
      mode = "empty";
      await button("Prøv igen").click();
      await page.getByText("Ingen afsluttede uger").waitFor();
      assert.ok(await button("Næste side").isDisabled());
      mode = "normal";
      await button("Brugere").click();
      await button("Vis konto for Testperson 3").waitFor();
      await screenshot("users");
      await button("Vis konto for Testperson 3").click();
      const dialog = page.getByTestId("admin-account-detail");
      await dialog.getByText(accounts[2].email, { exact: true }).waitFor();
      await page.keyboard.press("Escape");
      await dialog.waitFor({ state: "hidden" });
      await button("Næste side").click();
      await button("Vis konto for Testperson 7").waitFor();
      const search = page.getByTestId("admin-search");
      await search.fill("test4@");
      await search.press("Enter");
      await button("Vis konto for Testperson 4").waitFor();
      assert.equal(await page.getByRole("button", { name: /^Vis konto for/ }).count(), 1);
      await button("Historik").click();
      await latest.waitFor();
      assert.deepEqual(events.at(-1).body, { operation: "history", page: 1 });
      await button("Brugere").click();
      await button("Vis konto for Testperson 4").waitFor();
      assert.equal(await search.inputValue(), "test4@");
      await button("Ryd søgning").click();
      await button("Vis konto for Testperson 1").waitFor();
      mode = "error";
      await button("Opdater oplysninger").click();
      await button("Prøv igen").waitFor();
      assert.ok(!(await page.locator("body").textContent()).includes("test1@example.invalid"));
      mode = "normal";
      await button("Prøv igen").click();
      await button("Vis konto for Testperson 1").waitFor();
      mode = "partial";
      await button("Overblik").click();
      await page.getByText(/Ufuldstændig optælling/).waitFor();
      mode = "delayed";
      await button("Brugere").click();
      await started;
      await page.evaluate(() => { window.signIn("learner"); window.show("learner"); });
      mode = "normal";
      release();
      await access("denied");
      assert.equal(await page.getByTestId("admin-screen").count(), 0);
      assert.ok(events.filter(e => e.token !== "Bearer synthetic-owner").every(e => e.body.operation === "capability"));
      await page.evaluate(() => { window.signIn("owner"); window.show("owner"); });
      await page.getByText("901", { exact: true }).waitFor();
      await button("Historik").click();
      await latest.waitFor();
      mode = "revoked";
      await button("Opdater oplysninger").click();
      await access("denied");
      assert.equal(await page.getByTestId("admin-screen").count(), 0);
      assert.equal(await page.evaluate(() => localStorage.length + sessionStorage.length), 0);
      assert.deepEqual(errors, []);
      console.log("Admin browser passed", browser.browserType().name(), viewport.width,
        "synthetic access, account switching, revocation, metrics, history, refresh, search, pagination and recovery");
    } catch (error) {
      console.error(errors, (await page.locator("body").innerText()).slice(0, 1000));
      throw error;
    } finally { release(); await context.close(); }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { chromium } = await import("playwright");
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH });
  try { await assertAdminBrowser(browser); } finally { await browser.close(); }
}
