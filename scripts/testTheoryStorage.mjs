import assert from "node:assert/strict";
import { build } from "esbuild";
import { resolve } from "node:path";

// Exercise the real web adapter in Chromium, with synthetic owners and no Firebase access.
export async function assertTheoryStorage(browser, origin) {
  const fixture = await build({
    stdin: {
      contents: 'import {appStorage} from "./src/storage/appStorage.web"; import {theoryProgressKey,decodeTheoryProgress,changeReadingStatus} from "./src/features/theory/progress"; window.theoryStorageFixture={appStorage,theoryProgressKey,decodeTheoryProgress,changeReadingStatus};',
      resolveDir: resolve("."), loader: "ts",
    }, bundle: true, write: false, format: "iife", platform: "browser",
  });
  const context = await browser.newContext({ serviceWorkers: "block" });
  await context.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
  try {
    const page = await context.newPage();
    await page.goto(origin);
    await page.addScriptTag({ content: fixture.outputFiles[0].text });
    await context.setOffline(true);
    const snapshot = await page.evaluate(async () => {
      const { appStorage: storage, theoryProgressKey: key, decodeTheoryProgress: decode, changeReadingStatus: change } = window.theoryStorageFixture;
      const a = key("synthetic-a"), b = key("synthetic-b"), guest = key("local-guest");
      const quizKey = "flashmedic:question-bank:v1:synthetic-a";
      const quiz = '{"ana-01":{"attempts":3,"correct":2,"lastCorrect":false,"lastAnsweredAt":1}}';
      await storage.setItems([[a, '["heart-anatomy","future-lesson"]'], [b, '["ventilation"]'], [quizKey, quiz]]);
      // A write already started for A must still belong to A after switching to B and guest.
      let owner = "synthetic-a";
      const pending = storage.updateItem(key(owner), old => change(old, "blood", true));
      owner = "synthetic-b";
      await storage.updateItem(key(owner), old => change(old, "oxygenation", true));
      owner = "local-guest";
      await storage.updateItem(key(owner), old => change(old, "cardiac-output", true));
      await pending;
      await Promise.all(Array.from({ length: 15 }, (_, index) => storage.updateItem(a, old => change(old, "retained-" + index, true))));
      const aBefore = await storage.getItem(a);
      await storage.setItem(b, '{"corrupt":true}');
      let rejected = false;
      try { await storage.updateItem(b, old => change(old, "blood", true)); } catch { rejected = true; }
      return { a: decode(aBefore), b: await storage.getItem(b), guest: decode(await storage.getItem(guest)), quiz: await storage.getItem(quizKey), rejected };
    });
    assert.equal(snapshot.a.length, 18);
    assert.ok(snapshot.a.includes("heart-anatomy") && snapshot.a.includes("future-lesson") && snapshot.a.includes("blood"));
    assert.deepEqual(snapshot.guest, ["cardiac-output"]);
    assert.equal(snapshot.b, '{"corrupt":true}');
    assert.equal(snapshot.rejected, true);
    assert.equal(JSON.parse(snapshot.quiz)["ana-01"].attempts, 3);
    await context.setOffline(false);
    await page.reload();
    await page.addScriptTag({ content: fixture.outputFiles[0].text });
    const afterReload = await page.evaluate(async () => {
      const { appStorage: storage, theoryProgressKey: key } = window.theoryStorageFixture;
      return { a: JSON.parse(await storage.getItem(key("synthetic-a"))), guest: JSON.parse(await storage.getItem(key("local-guest"))), b: await storage.getItem(key("synthetic-b")) };
    });
    assert.deepEqual(afterReload.a, snapshot.a);
    assert.deepEqual(afterReload.guest, snapshot.guest);
    assert.equal(afterReload.b, snapshot.b);
    console.log("Theory IndexedDB: two synthetic accounts and guest, pending writes, concurrent updates, offline/reconnect, reload and corruption preservation passed.");
  } finally { await context.close(); }
}
