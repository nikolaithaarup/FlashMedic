import assert from "node:assert/strict";
import { require as load } from "tsx/cjs/api";

const { scheduledPacks } = load("../src/services/weeklySeason.ts", import.meta.url);

async function back(page, approve, expected) {
  const asked = page.waitForEvent("dialog").then(async dialog => {
    const message = dialog.message();
    await (approve ? dialog.accept() : dialog.dismiss());
    return message;
  });
  await page.evaluate(() => history.back());
  assert.match(await asked, expected);
}

export async function assertGuardBrowser(browser, origin) {
  const viewport = { width: 390, height: 740 };
  const context = await browser.newContext({ viewport, hasTouch:true, serviceWorkers:"block", reducedMotion:"reduce" });
  await context.route("**/*",route=>new URL(route.request().url()).origin===origin ? route.continue() : route.abort());
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", e=>errors.push(e.message));
  page.setDefaultTimeout(15000);
  const button = name => page.getByRole("button",{ name, exact:typeof name==="string" }).first();
  const id = name => page.getByTestId(name);
  try {
    await page.clock.setFixedTime(new Date("2027-01-12T12:00Z"));
    await page.goto(origin);
    await button("Fortsæt som gæst").click();
    await id("flash-home-menu").waitFor();
    await page.addStyleTag({ content: ":root{--fm-safe-right:44px!important}body{font-size:125%}" });
    await context.setOffline(true);
    await button(/^Ugens udfordringer/).click();
    await id("weekly-open-mcq").click();
    await button("Start spil").click();
    const question = page.getByText(scheduledPacks("2027-W02").mcq.questions[0].text, { exact:true });
    await question.waitFor();
    const weekly = page.url();
    for (const hash of ["#/not-a-screen", "#/welcome"]) {
      const prompted = page.waitForEvent("dialog").then(async dialog => {
        await dialog.dismiss();
        return dialog.message();
      });
      await page.evaluate(value => { location.hash = value; }, hash);
      assert.match(await prompted, /Afslut spil/);
      await page.waitForURL(weekly);
      await question.waitFor();
    }
    await back(page,false,/Afslut spil/);
    await page.waitForURL(weekly);
    await question.waitFor();
    await back(page,true,/Afslut spil/);
    await id("weekly-home").getByText("1 af 3 forsøg brugt",{exact:true}).waitFor();
    assert.ok(await id("weekly-open-mcq").isDisabled());
    await button("Tilbage til forsiden").click();
    await button("Spørgsmålsbank").click();
    await button(/Hurtig træning/).click();
    const prompt = await id("question-bank-prompt").innerText();
    await id("question-bank-choice-0").click();
    const bank = page.url();
    await back(page,false,/øvelse/);
    await page.waitForURL(bank);
    assert.ok(await button("Tjek svar").isEnabled());
    await back(page,true,/øvelse/);
    await id("flash-home-menu").waitFor();
    await button("Spørgsmålsbank").click();
    await button(/Fortsæt runde/).waitFor();
    const replace=page.waitForEvent("dialog").then(async dialog=>{
      const message=dialog.message();
      await dialog.dismiss();
      return message;
    });
    await button(/Hurtig træning/).click();
    assert.match(await replace,/erstatte runden/);
    await button(/Fortsæt runde/).click();
    assert.equal(await id("question-bank-prompt").innerText(),prompt);
    await button("Tjek svar").click();
    await id("question-bank-feedback").waitFor();
    const buttonBox = await button("Næste spørgsmål").boundingBox();
    assert.ok(buttonBox && buttonBox.x+buttonBox.width<=viewport.width-43,JSON.stringify(buttonBox));
    await context.setOffline(false);
    await page.reload();
    await button(/Fortsæt runde/).click();
    assert.equal(await id("question-bank-prompt").innerText(),prompt);
    await id("question-bank-feedback").waitFor();
    await button("Næste spørgsmål").click();
    await page.getByRole("progressbar",{name:/Spørgsmål 2 af 10/}).waitFor();
    assert.deepEqual(errors,[]);
    console.log("Back cancel/confirm, offline weekly lock, Duo inset and reload without resubmission passed.");
  } catch(e) {
    console.error(page.url(),(await page.locator("body").innerText().catch(()=>"")).slice(-720));
    throw e;
  } finally { await context.close(); }
}
