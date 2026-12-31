import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium, webkit } from "playwright";

// app/index.tsx uses userService; profileStorage.ts's older key is not its gate.
const profileKey = "flashmedic_profile";
const topicId = "skin-layers";
const stepId = "skin-layers-tissues";
const fixtures = [
  { name: "guest", owner: "local-guest", bookmark: false, profile: { userId: null, nickname: "Bootstrap guest fixture", classId: null, isAnonymous: true } },
  { name: "cached-a", owner: "bootstrap-synthetic/a", bookmark: true, profile: { userId: "bootstrap-synthetic/a", nickname: "Bootstrap account A fixture", classId: null, isAnonymous: false } },
  { name: "cached-b", owner: "bootstrap-synthetic%2Fa", bookmark: false, profile: { userId: "bootstrap-synthetic%2Fa", nickname: "Bootstrap account B fixture", classId: null, isAnonymous: false } },
];
const progressKey = owner => "flashmedic:theory-course:v1:" + encodeURIComponent(owner);
const seededProgress = Object.fromEntries(fixtures.map(fixture => [progressKey(fixture.owner), JSON.stringify({
  version: 1,
  fixtureOwner: fixture.owner,
  topics: { [topicId]: { viewedStepIds: [], completedStepIds: [], updatedAt: "2026-12-15T12:00:00.000Z", bookmark: fixture.bookmark, attempts: [] } },
})]));

/**
 * Force the network failure to precede the stored-profile result in the real UI.
 * Only the first profile transaction's completion callback is delayed. IndexedDB
 * still supplies the actual value; all other transactions and auth gates run as
 * shipped. The two cached accounts are local fixtures, never authenticated users.
 */
export async function assertProfileBootstrapBrowser(browser, origin, engine = "chromium", theoryPreview = false) {
  const report = { engine, theoryPreview, cases: [], errors: [] };
  const artifactDirectory = process.env.PROFILE_BOOTSTRAP_ARTIFACTS || "artifacts";
  await mkdir(artifactDirectory, { recursive: true });
  const hash = theoryPreview ? `#/theory?subject=skin&topic=${topicId}&step=${stepId}` : "#/profile";
  for (const fixture of [...fixtures, { name: "empty", profile: null }]) {
    const context = await browser.newContext({ viewport: { width: 375, height: 667 }, serviceWorkers: "block", reducedMotion: "reduce" });
    const fixtureUrl = new URL("/__profile_bootstrap_fixture", origin).href;
    await context.route("**/*", route => {
      if (route.request().url() === fixtureUrl) return route.fulfill({ contentType: "text/html", body: "<!doctype html><html><body></body></html>" });
      // An unavailable anonymous connection must never turn this into a real login.
      return new URL(route.request().url()).origin === origin ? route.continue() : route.abort();
    });
    await context.addInitScript(key => {
      const state = window.profileBootstrapAudit = { reads: 0, history: [], timedOut: false };
      for (const method of ["pushState", "replaceState"]) {
        const original = window.history[method].bind(window.history);
        window.history[method] = (...args) => {
          state.history.push({ method, url: args[2], at: performance.now() });
          return original(...args);
        };
      }
      let heldCallback, releaseTimer, deadline;
      const release = () => {
        if (!heldCallback || state.releasedAt !== undefined) return;
        clearTimeout(deadline);
        state.releasedAt = performance.now();
        heldCallback();
      };
      const releaseAfterFailure = () => {
        if (!heldCallback || state.authFailureAt === undefined || releaseTimer) return;
        // Let React commit the failure branch before returning the local profile.
        releaseTimer = setTimeout(release, 350);
      };
      const originalError = console.error;
      console.error = (...args) => {
        if (typeof args[0] === "string" && args[0].includes("Anonymous sign-in failed")) {
          state.authFailureAt ??= performance.now();
          releaseAfterFailure();
        }
        originalError.apply(console, args);
      };
      const originalGet = IDBObjectStore.prototype.get;
      const completeDescriptor = Object.getOwnPropertyDescriptor(IDBTransaction.prototype, "oncomplete");
      IDBObjectStore.prototype.get = function (requestedKey) {
        const transaction = this.transaction;
        if (requestedKey === key && transaction.db.name === "flashmedic" && transaction.mode === "readonly") {
          state.reads++;
          if (state.reads === 1) {
            state.requestedAt = performance.now();
            let assignedHandler;
            Object.defineProperty(transaction, "oncomplete", {
              configurable: true,
              get: () => assignedHandler,
              set: handler => {
                assignedHandler = handler;
                completeDescriptor.set.call(transaction, event => {
                  state.completedAt = performance.now();
                  heldCallback = () => handler.call(transaction, event);
                  releaseAfterFailure();
                });
              },
            });
            // A missing failure or unresponsive database is a failed test setup,
            // not permission to drift into the application's 2500 ms fallback.
            deadline = setTimeout(() => { state.timedOut = true; release(); }, 2100);
          }
        }
        return originalGet.call(this, requestedKey);
      };
    }, profileKey);
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    page.on("pageerror", error => report.errors.push({ fixture: fixture.name, message: error.message }));
    const snapshot = () => page.evaluate(async keys => {
      const database = await new Promise((ok, reject) => {
        const request = indexedDB.open("flashmedic", 1);
        request.onsuccess = () => ok(request.result);
        request.onerror = () => reject(request.error);
      });
      try {
        const values = await Promise.all(keys.map(key => new Promise((ok, reject) => {
          const request = database.transaction("key-value", "readonly").objectStore("key-value").get(key);
          request.onsuccess = () => ok([key, request.result ?? null]);
          request.onerror = () => reject(request.error);
        })));
        return Object.fromEntries(values);
      } finally { database.close(); }
    }, [profileKey, ...Object.keys(seededProgress)]);
    try {
      await page.goto(fixtureUrl);
      await page.evaluate(async ({ key, profile, progress }) => {
        const database = await new Promise((ok, reject) => {
          const request = indexedDB.open("flashmedic", 1);
          request.onupgradeneeded = () => request.result.createObjectStore("key-value");
          request.onsuccess = () => ok(request.result);
          request.onerror = () => reject(request.error);
        });
        try {
          await new Promise((ok, reject) => {
            const transaction = database.transaction("key-value", "readwrite");
            const store = transaction.objectStore("key-value");
            if (profile) store.put(JSON.stringify(profile), key);
            for (const [progressKey, raw] of Object.entries(progress)) store.put(raw, progressKey);
            transaction.oncomplete = ok;
            transaction.onerror = transaction.onabort = () => reject(transaction.error);
          });
        } finally { database.close(); }
      }, { key: profileKey, profile: fixture.profile, progress: seededProgress });

      for (const phase of fixture.profile ? ["open", "reload"] : ["empty"]) {
        if (phase === "reload") await page.reload();
        else await page.goto(origin + "/" + hash);
        await page.waitForFunction(() => window.profileBootstrapAudit?.releasedAt !== undefined);
        await page.waitForFunction(() => !document.getElementById("synapse-startup"));
        const timing = await page.evaluate(() => window.profileBootstrapAudit);
        const result = { fixture: fixture.name, phase, url: page.url(), timing };
        report.cases.push(result);
        assert.equal(timing.timedOut, false, fixture.name + ": network failure and local read must both reach the test gate");
        assert.ok(timing.authFailureAt < timing.releasedAt, fixture.name + ": anonymous failure precedes the stored-profile result");
        assert.ok(timing.completedAt < timing.releasedAt && timing.releasedAt - timing.requestedAt < 2300,
          fixture.name + ": delay exercises the catch race, not the unchanged 2500 ms fallback");

        if (fixture.profile && !fixture.profile.isAnonymous) {
          // A cached nickname without a restored Firebase session must never
          // open this person's course, reveal settings or record new views.
          await page.getByRole("button", { name: "Fortsæt som gæst", exact: true }).waitFor();
          await page.waitForURL(/#\/welcome$/);
          assert.equal(await page.getByTestId("learning-step").count(), 0);
          assert.equal(await page.getByTestId("flash-settings").count(), 0);
          assert.ok(!(await page.locator("body").innerText()).includes(fixture.profile.nickname));
          assert.deepEqual(await snapshot(), { [profileKey]: JSON.stringify(fixture.profile), ...seededProgress });
          continue;
        }
        if (!fixture.profile) {
          await page.getByRole("button", { name: "Fortsæt som gæst", exact: true }).waitFor({ state: "visible" });
          assert.equal(new URL(page.url()).hash, "#/welcome", "An empty profile still requires an explicit guest/account choice");
          assert.deepEqual(await snapshot(), { [profileKey]: null, ...seededProgress }, "Opening a route cannot create a profile or alter another owner's progress");
          await page.getByRole("button", { name: "Fortsæt som gæst", exact: true }).click();
          await page.getByTestId("flash-home-menu").waitFor({ state: "visible" });
          const afterChoice = await snapshot();
          const chosenProfile = JSON.parse(afterChoice[profileKey]);
          assert.equal(chosenProfile.isAnonymous, true);
          assert.equal(chosenProfile.userId, null, "Offline guest selection does not invent an authenticated UID");
          for (const [key, raw] of Object.entries(seededProgress)) assert.equal(afterChoice[key], raw);
          continue;
        }

        assert.equal(new URL(page.url()).hash, hash, fixture.name + ": an unavailable network identity must not discard the requested route");
        assert.ok(!timing.history.some(entry => String(entry.url).includes("#/welcome")), fixture.name + ": cached local profile must not be sent through the first-launch gate");
        if (theoryPreview) {
          await page.getByTestId("learning-step").waitFor({ state: "visible" });
          await page.getByRole("button", { name: fixture.bookmark ? "Fjern bogmærke" : "Gem emne", exact: true }).waitFor({ state: "visible" });
          await page.waitForFunction(async ({ key, topic, step }) => {
            const database = await new Promise((ok, reject) => {
              const request = indexedDB.open("flashmedic", 1);
              request.onsuccess = () => ok(request.result); request.onerror = () => reject(request.error);
            });
            try {
              const raw = await new Promise((ok, reject) => {
                const request = database.transaction("key-value", "readonly").objectStore("key-value").get(key);
                request.onsuccess = () => ok(request.result); request.onerror = () => reject(request.error);
              });
              return JSON.parse(raw).topics[topic].viewedStepIds.includes(step);
            } finally { database.close(); }
          }, { key: progressKey(fixture.owner), topic: topicId, step: stepId });
        } else {
          const nickname = page.getByRole("textbox", { name: "Kaldenavn", exact: true });
          await nickname.waitFor({ state: "visible" });
          assert.equal(await nickname.inputValue(), fixture.profile.nickname);
        }
        const stored = await snapshot();
        assert.deepEqual(JSON.parse(stored[profileKey]), fixture.profile, "Network failure must not rewrite a cached local profile");
        for (const ownerFixture of fixtures) {
          const key = progressKey(ownerFixture.owner);
          if (!theoryPreview || ownerFixture.owner !== fixture.owner) assert.equal(stored[key], seededProgress[key], "Other owners' progress must stay unchanged");
          else {
            const progress = JSON.parse(stored[key]);
            assert.equal(progress.fixtureOwner, fixture.owner);
            assert.equal(progress.topics[topicId].bookmark, fixture.bookmark);
            assert.deepEqual(progress.topics[topicId].completedStepIds, []);
            assert.deepEqual(progress.topics[topicId].attempts, []);
          }
        }
      }
    } catch (error) {
      report.failure = { fixture: fixture.name, message: error.message, url: page.url(), timing: await page.evaluate(() => window.profileBootstrapAudit).catch(() => null), body: (await page.locator("body").innerText().catch(() => "")).slice(0, 1800) };
      await page.screenshot({ path: resolve(artifactDirectory, `profile-bootstrap-${engine}-failure.png`), fullPage: true }).catch(() => undefined);
      throw error;
    } finally {
      await context.close();
      await writeFile(resolve(artifactDirectory, `profile-bootstrap-${engine}.json`), JSON.stringify(report, null, 2));
    }
  }
  assert.deepEqual(report.errors, [], "No profile-bootstrap runtime errors");
  console.log(`Profile bootstrap ${engine}: delayed local profile after anonymous-network failure, guest recovery and two cached accounts gated on open/reload, owner preservation and explicit first-use choice passed (${report.cases.length} states).`);
}

async function standalone() {
  const engine = process.env.PROFILE_BOOTSTRAP_ENGINE || "chromium";
  assert.ok(["chromium", "webkit"].includes(engine), "PROFILE_BOOTSTRAP_ENGINE must be chromium or webkit");
  const root = resolve(process.env.PROFILE_BOOTSTRAP_DIST || "dist");
  const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".ttf": "font/ttf" };
  const server = createServer(async (request, response) => {
    try {
      const path = resolve(root, "." + decodeURIComponent(new URL(request.url, "http://127.0.0.1").pathname));
      if (path !== root && !path.startsWith(root + sep)) { response.writeHead(403).end(); return; }
      for (const candidate of [path, path + ".html", resolve(path, "index.html")]) {
        if (!(await stat(candidate).catch(() => null))?.isFile()) continue;
        response.writeHead(200, { "Content-Type": types[extname(candidate)] ?? "application/octet-stream" }); response.end(await readFile(candidate)); return;
      }
      response.writeHead(404).end();
    } catch { response.writeHead(500).end(); }
  });
  let browser;
  try {
    await new Promise((ok, reject) => { server.once("error", reject); server.listen(0, "127.0.0.1", ok); });
    browser = await (engine === "webkit" ? webkit : chromium).launch({ headless: true });
    await assertProfileBootstrapBrowser(browser, `http://127.0.0.1:${server.address().port}`, engine, (process.env.EXPO_PUBLIC_THEORY_PREVIEW === "true" || process.env.EXPO_PUBLIC_THEORY_RELEASE === "true"));
  } finally {
    await browser?.close();
    await new Promise(ok => server.close(ok));
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) standalone().catch(error => { console.error(error); process.exitCode = 1; });
