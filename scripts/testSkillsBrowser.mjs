// Run with node --import tsx, against the actual static web export. Network is
// restricted to the test server. Browser profiles and all accounts are synthetic.
import assert from "node:assert/strict";
import { assertEncounters } from "./testEncounterBrowser.mjs";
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
  const visit = (no) => stage.locator('[data-station="' + no + '"]').click();
  const back = () => btn("Alle stationer").first().click();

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
  const waitSaved = async () => {
    await p.locator('.fmSkills[data-save="saved"]').waitFor();
    assert.equal(await stage.getAttribute("aria-busy"), "false");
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
    // Changing only IndexedDB can never authenticate a station owner.
    await btn("Fortsæt som gæst").waitFor();
    await p.waitForURL(/#\/welcome$/);
    assert.equal(await stage.count(), 0);
    await btn("Fortsæt som gæst").click();
    await p.getByTestId("flash-home-menu").waitFor();
    await p.goto(origin + "/#/skills");
    await stage.locator(".station").first().waitFor();
  }
  async function checkPilot() {
    // A cold deep link must resolve to the ordinary heart library. Run on a
    // fresh document to avoid racing a client-side hash change with a reload.
    const probe = await c.newPage();
    try {
      await probe.goto(origin + "/#/theory?pilot=heart-impulse");
      await probe.getByText("Hjertets anatomi", { exact: true }).first().waitFor({ timeout: 20000 });
      assert.equal(new URL(probe.url()).hash, "#/theory?subject=heart");
      assert.deepEqual(await probe.evaluate(() => [history.state.flashMedic, history.state.depth, history.state.screen]),
        [true, 0, "theory"]);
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
      const field = stage.locator('[role="group"] button[aria-label*="PVK i intakt"]');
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
    await stage.getByText("Rigtigt", { exact: true }).waitFor();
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
      assert.equal(new URL(p.url()).hash, "");
      await checkPilot();
      console.log("Public export hides skills and strips narration pilot");
      return;
    }
    await p.getByText("Skillsstationer", { exact: true }).last().click();
    await stage.locator(".station").first().waitFor();
    await fit();
    await shot("index");

    assert.equal(await stage.locator(".station").count(), 16);
    const mask = stations[0];
    const search = stage.locator('input[type="search"]');
    await search.fill("kapnogra");
    assert.equal(await stage.locator(".station").count(), 1);
    await search.fill("");
    await press(stage.locator('[data-station="1"]'));
    await stage.getByText(mask.oral[0][1], { exact: true }).waitFor();
    await fit();
    await shot("theory");
    if (width === 320) {
      // Retain the same question through a fold, rotation and a larger reading size.
      const style = await p.addStyleTag({ content: `
        :root { --fm-safe-right:84px; --fm-safe-bottom:20px; }
        .fmSkills .stage p, .fmSkills .stage h2 { font-size:22px; line-height:1.45 }
      ` });
      for (const [w, h] of [[466, 800], [844, 390]]) {
        await p.setViewportSize({ width: w, height: h });
        await p.waitForFunction(([w, h]) => {
          const content = document.querySelector(".fmSkills");
          const footer = document.querySelector(".fmActions");
          if (!content || !footer) return false;
          const box = footer.getBoundingClientRect();
          return content.scrollWidth <= content.clientWidth + 1 &&
            content.getBoundingClientRect().right <= w - 83 &&
            box.right <= w - 83 && box.bottom <= h - 19 && box.top >= 0;
        }, [w, h]);
        await stage.getByText(mask.oral[0][1], { exact: true }).waitFor();
        await shot("inset-" + w);
      }
      await style.evaluate(el => el.remove());
      await p.setViewportSize({ width, height });
    }
    await next();
    await stage.getByText(mask.oral[1][1], { exact: true }).waitFor();
    await fit();
    await shot("bag");
    await press(btn("Svar højt"));
    await stage.getByText(mask.oral[0][1], { exact: true }).waitFor();
    assert.equal(await stage.locator(".lesson").count(), 0);
    await shot("oral");
    await next();
    await stage.locator('input[type="checkbox"]').first().check();
    await shot("answer");
    await next();
    await stage.getByText(mask.oral[1][1], { exact: true }).waitFor();
    await btn("Praktik").click();
    await stage.locator('input[type="checkbox"]').first().check();
    await btn("Opgaver").click();
    const wrong = mask.tasks[0];
    const bad = wrong.options.find(([id]) => id !== wrong.correct);
    await press(pick(bad[0]));
    await press(btn("Tjek svar"));
    await stage.getByText(bad[2], { exact: true }).waitFor();
    await fit();
    await shot("miss");
    await next();
    await stage.getByText(wrong.recovery.prompt, { exact: true }).waitFor();
    await waitSaved();
    await p.reload();
    await stage.locator(".resume").click();
    await stage.getByText(wrong.recovery.prompt, { exact: true }).waitFor();
    await shot("repair");
    await pick(wrong.recovery.correct).click();
    await next();
    await next();
    for (const t of mask.tasks.slice(1)) await answer(t);
    await stage.getByText("Du rettede op i næste situation.", { exact: true }).waitFor();
    await btn("Prøv igen").click();
    await stage.getByText(wrong.prompt, { exact: true }).waitFor();
    await btn("Svar højt").click();
    await stage.getByText(mask.oral[1][1], { exact: true }).waitFor();
    await back();
    await press(stage.locator(".draw"));
    await fit();
    await shot("draw");
    const tickets = await stage.locator(".tickets li").allTextContents();
    assert.equal(new Set(tickets.map((t) => t.slice(1))).size, 4);
    await btn("Alle spørgsmål").click();
    await btn("3 pr. station").click();
    assert.deepEqual(tickets, await stage.locator(".tickets li").allTextContents());
    await next();
    const first = await stage.locator(".spoken").innerText();
    await shot("spoken");
    if (all) await c.setOffline(true);
    await next();
    await stage.locator("input").first().check();
    await fit();
    await next();
    const second = await stage.locator(".spoken").innerText();
    assert.notEqual(first, second);
    if (all) await c.setOffline(false);
    await waitSaved();
    await p.reload();
    await stage.locator(".draw").click();
    assert.equal(await stage.locator(".spoken").innerText(), second);
    let answered = 1;
    while (await stage.locator(".spoken").count()) {
      await fit();
      await next();
      for (const check of await stage.locator('input[type="checkbox"]').all()) await check.check();
      await next();
      answered++;
      assert(answered <= 16);
    }
    assert(answered >= 12);
    await stage.getByText("Det vil du øve igen", { exact: true }).waitFor();
    await shot("review");
    await btn("Øv igen").click();
    assert.equal(await stage.locator(".spoken").innerText(), first);
    await next();
    for (const check of await stage.locator("input").all()) await check.check();
    await next();
    await stage.getByText("Du kom hele vejen rundt", { exact: true }).waitFor();
    await back();
    if (all) {
      for (const uid of ["synthetic/A", "synthetic%2FA"]) {
        await waitSaved();
        await profile(uid);
        assert.equal(await stage.locator(".resume").count(), 1);
        assert((await stage.locator(".draw").innerText()).includes("Se din runde"));
        await visit(1);
        await btn("Praktik").click();
        assert.equal(await stage.locator("input").first().isChecked(), true);
        await back();
      }
    }
    for (const s of stations.filter((s) => s.no !== 1 && (all || [7, 9, 11].includes(s.no)))) {
      await visit(s.no);
      await fit();
      if (s.no === 9) {
        await btn("Praktik").click();
        const pacing = p.getByTestId("skills-pacing");
        await pacing.locator("summary").first().click();
        for (const [i, expected] of ["afledning", "elektrisk capture", "perfusion"].entries()) {
          await pacing.locator(".choices button").first().click();
          assert.match(await pacing.getByRole("status").innerText(), new RegExp(expected, "i"));
          await fit();
          await pacing.locator("button.link").click();
          if (i === 2) await pacing.getByText("Situation 1 af 3", { exact: true }).waitFor();
        }
        await btn("Teori").click();
      }
      if (all) {
        for (const [i, o] of s.oral.entries()) {
          await stage.getByText(o[1], { exact: true }).waitFor();
          await fit();
          if (["burn9", "capno-shape", "gi-digestive", "locomotor-bone", "rhythm-sinus"].includes(o[5]))
            await shot(o[5]);
          if (s.no === 8 && i === 0) await shot("law");
          if (s.no === 6 && i === 9) {
            await btn("Vis kodeord").click();
            const initials = (await stage.locator(".radio [role=status]").innerText())
              .split(" · ")
              .map((w) => w[0])
              .join(" ");
            assert.equal(initials, await stage.locator(".code").innerText());
            await btn("Ny kode").click();
            await fit();
          }
          if (o[5] === "capno-phases" || o[5]?.startsWith("rhythm-")) await shot(o[5]);
          await next();
        }
      } else await btn("Opgaver").click();
      for (const t of s.tasks) {
        if (t.visual) await shot("quiz-" + t.visual);
        await answer(t);
      }
      await stage.getByText(/rigtige i første forsøg/).waitFor();
      await back();
      console.log(width, s.no);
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
  const browser = await (process.env.WEBKIT ? webkit : chromium).launch(process.env.WEBKIT ? {} : { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH });
  try {
    await check(browser, 320, 640, !process.env.WEBKIT);
    if (!production) await assertEncounters(browser,origin);
    if (!production) await check(browser, 1366, 800, false);
  } finally {
    await browser.close();
  }
} finally {
  server.close();
}
