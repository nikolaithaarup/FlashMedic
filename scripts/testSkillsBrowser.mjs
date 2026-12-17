// Run with node --import tsx, against the actual static web export. Network is
// restricted to the test server. Browser profiles and all accounts are synthetic.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { resolve, sep, extname } from "node:path";
import { chromium, webkit } from "playwright";
const { stations } = createRequire(import.meta.url)("../src/features/skills/catalogue.ts");
const production = process.argv.includes("--production");
const dir = resolve(process.env.SKILLS_DIST || "dist");
const server = createServer(async (req, res) => {
  const path = resolve(dir, "." + new URL(req.url, "http://localhost").pathname);
  try {
    if (path !== dir && !path.startsWith(dir + sep)) throw Error();
    const file = path === dir ? resolve(dir, "index.html") : path;
    res.setHeader(
      "Content-Type",
      {
        ".js": "application/javascript",
        ".html": "text/html",
        ".jpg": "image/jpeg",
        ".png": "image/png",
        ".ttf": "font/ttf",
        ".svg": "image/svg+xml",
      }[extname(file)] || "application/octet-stream",
    );
    res.end(await readFile(file));
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const origin = "http://127.0.0.1:" + server.address().port;
await mkdir("artifacts", { recursive: true });
async function check(browser, width, height, all) {
  const c = await browser.newContext({
    viewport: { width, height },
    serviceWorkers: "block",
    reducedMotion: "reduce",
  });
  const errors = [];
  await c.route("**/*", (route) =>
    new URL(route.request().url()).origin === origin ? route.continue() : route.abort(),
  );
  const p = await c.newPage();
  p.setDefaultTimeout(15000);
  p.on("pageerror", (err) => errors.push(err.message));
  const btn = (name) => p.getByRole("button", { name, exact: true });
  const stage = p.locator(".fmSkills");
  const next = () => p.locator(".fmActions [role=button]").last().click();
  const pick = (id) => p.locator('[data-pick="' + id + '"]');
  const open = async (s) => {
    const button = stage.locator('[data-group="' + s.group + '"] button.group');
    if ((await button.getAttribute("aria-expanded")) !== "true") await button.click();
    await stage.locator('[data-station="' + s.id + '"]').click();
    await btn("Øv uden hjælp").waitFor();
  };
  const fit = async () => {
    assert(await stage.evaluate((el) => el.scrollWidth <= el.clientWidth + 1), await stage.innerText());
    const footer = p.locator(".fmActions");
    if (await footer.count()) {
      const box = await footer.boundingBox();
      assert(box && box.y + box.height <= height + 1 && box.x >= 0 && box.x + box.width <= width + 1);
    }
    await p.waitForFunction(() =>
      Array.from(document.querySelectorAll(".fmSkills img")).every((x) => x.complete && x.naturalWidth > 0),
    );
  };
  const shot = async (n) =>
    p.screenshot({
      path: "artifacts/skills-" + browser.browserType().name() + "-" + width + "-" + n + ".png",
    });
  const press = async (loc) => {
    await loc.focus();
    await p.keyboard.press("Enter");
  };
  const goHome = async () => {
    await p.goto(origin);
    await btn("Fortsæt som gæst").click();
    await p.getByText("Flashcards", { exact: true }).last().waitFor();
  };
  async function profile(userId) {
    await p.evaluate(
      (uid) =>
        new Promise((ok, fail) => {
          const req = indexedDB.open("flashmedic");
          req.onerror = fail;
          req.onsuccess = () => {
            const tx = req.result.transaction("key-value", "readwrite");
            tx.objectStore("key-value").put(
              JSON.stringify({ userId: uid, nickname: "Øvelse", classId: null, isAnonymous: uid === null }),
              "flashmedic_profile",
            );
            tx.oncomplete = () => {
              req.result.close();
              ok();
            };
            tx.onabort = fail;
          };
        }),
      userId,
    );
    await p.reload();
    await stage.locator(".group").first().waitFor();
  }
  async function checkPilot() {
    // A cold deep link must resolve to the ordinary heart library. Run on a
    // fresh document to avoid racing a client-side hash change with a reload.
    const probe = await c.newPage();
    try {
      await probe.goto(origin + "/#/theory?pilot=heart-impulse");
      await probe.getByText("Hjertets anatomi", { exact: true }).first().waitFor({ timeout: 20000 });
      assert(!probe.url().includes("pilot"), probe.url());
      for (const id of ["learning-open-narration", "narration-controls", "narration-scroll"])
        assert.equal(await probe.getByTestId(id).count(), 0);
      assert.equal(await probe.locator("audio").count(), 0);
    } finally {
      await probe.close();
    }
  }
  async function answer(t) {
    await stage.getByText(t.prompt, { exact: true }).waitFor();
    await fit();
    if (t.kind === "say") {
      await next();
      await stage.locator("input").first().check();
      await next();
      return;
    }
    if (t.visual === "pvk") {
      const field = stage.locator('[role="group"] button[aria-label*="Uåbnet PVK"]');
      await press(field);
      assert.equal(await pick("catheter").getAttribute("aria-pressed"), "true");
      await pick("catheter").click();
      assert.equal(await field.getAttribute("aria-pressed"), "false");
    }
    if (t.kind === "measure") await stage.locator("input").fill(String(t.min).replace(".", ","));
    else if (t.kind === "match") {
      for (const [i, [id]] of t.options.entries())
        await stage.locator("select").nth(i).selectOption(t.pairs[id]);
    } else if (t.kind === "spot") await press(pick(t.correct));
    else
      for (const id of t.kind === "tray"
        ? [...t.correct].reverse()
        : t.kind === "order"
          ? t.orders[0]
          : [t.correct])
        await pick(id).click();
    await next();
    await stage.getByText("Det passer her", { exact: true }).waitFor();
    await next();
  }
  try {
    await goHome();
    if (production) {
      assert.equal(await p.getByText("Skillsstationer", { exact: true }).count(), 0);
      await p.goto(origin + "/#/skills");
      await p.reload();
      await p.getByText("Flashcards", { exact: true }).last().waitFor();
      assert.equal(await stage.count(), 0);
      await checkPilot();
      console.log("Public export hides skills and strips narration pilot");
      return;
    }
    await p.getByText("Skillsstationer", { exact: true }).last().click();
    await stage.locator(".group").first().waitFor();
    await fit();
    await shot("index");
    const mask = stations.find((s) => s.id === "mask");
    await open(mask);
    await press(btn("Gå trin for trin"));
    await stage.getByText(mask.tasks[0].guide, { exact: true }).waitFor();
    await next();
    await stage.getByText(mask.tasks[1].guide, { exact: true }).waitFor();
    await btn("Tilbage").click();
    await btn("Øv uden hjælp").click();
    await answer(mask.tasks[0]);
    const imageButton = stage.locator('[role="group"] button[aria-label*="blå ballon"]');
    await imageButton.waitFor();
    await fit();
    await shot("mask");
    await press(imageButton);
    assert.equal(await pick("balloon").getAttribute("aria-pressed"), "true");
    await press(btn("Tjek svar"));
    await stage.getByText(/Ballonen er den del/).waitFor();
    await btn("Se hvad der sker").click();
    await stage.getByText(mask.tasks[1].recovery.scene, { exact: true }).waitFor();
    await p.reload();
    await stage.locator(".resume").click();
    await btn("Fortsæt øvelsen").click();
    await stage.getByText(mask.tasks[1].recovery.scene, { exact: true }).waitFor();
    await shot("repair");
    await pick("open").click();
    await next();
    await next();
    for (const t of mask.tasks.slice(2)) await answer(t);
    await stage.getByText("Du rettede op i næste situation.", { exact: true }).waitFor();
    await btn("Tjekliste").click();
    await stage.locator("input").first().check();
    await btn("Prøv igen").click();
    await stage.getByText(mask.tasks[0].prompt, { exact: true }).waitFor();
    await btn("Tilbage").click();
    await btn("Tjekliste til makker").click();
    assert(await stage.locator("input").first().isChecked());
    await btn("Tilbage").click();
    await btn("Alle stationer").click();
    if (all) {
      for (const uid of ["synthetic/A", "synthetic%2FA", null]) {
        await profile(uid);
        assert.equal(await stage.locator(".resume").count(), uid ? 0 : 1);
        await open(mask);
        await btn("Tjekliste til makker").click();
        assert.equal(await stage.locator("input").first().isChecked(), !uid);
        if (uid) await stage.locator("input").first().check();
        await btn("Tilbage").click();
        await btn("Alle stationer").click();
      }
      await c.setOffline(true);
      await open(mask);
      await btn("Øv uden hjælp").click();
      await answer(mask.tasks[0]);
      await c.setOffline(false);
      await p.reload();
      await stage.locator(".resume").click();
      await btn("Fortsæt øvelsen").click();
      await stage.getByText(mask.tasks[1].prompt, { exact: true }).waitFor();
      await btn("Tilbage").click();
      await btn("Alle stationer").click();
    }
    for (const s of stations.filter(
      (s) => s.id !== "mask" && (all || ["capno", "ekg12", "pvk"].includes(s.id)),
    )) {
      await open(s);
      await fit();
      await btn("Øv uden hjælp").click();
      for (const t of s.tasks) {
        if (
          t.visual &&
          ["ecg", "capno", "precordial", "pvk", "bp", "label", "rhythm-sinus"].includes(t.visual)
        )
          await shot(t.visual);
        await answer(t);
      }
      await stage.getByText("Det kan du øve videre", { exact: true }).waitFor();
      await btn("Tilbage").click();
      await btn("Alle stationer").click();
      console.log(width, s.id);
    }
    await checkPilot();
    assert.deepEqual(errors, []);
    console.log("Skills browser passed", browser.browserType().name(), width, height);
  } catch (err) {
    await shot("error").catch(() => {});
    console.error(
      errors,
      await p
        .locator("body")
        .innerText()
        .catch(() => ""),
    );
    throw err;
  } finally {
    await c.close();
  }
}
try {
  const browser = await (process.env.WEBKIT ? webkit : chromium).launch();
  try {
    await check(browser, 320, 640, !process.env.WEBKIT);
    if (!production) await check(browser, 1366, 800, false);
  } finally {
    await browser.close();
  }
} finally {
  server.close();
}
