import assert from "node:assert/strict";
export async function assertRespirationPracticeBrowser(browser, origin, viewport) {
  const context = await browser.newContext({ viewport, serviceWorkers: "block", reducedMotion: "reduce" });
  await context.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
  const page = await context.newPage();
  try {
    await page.goto(origin);
    await page.getByRole("button", { name: "Fortsæt som gæst", exact: true }).click({ timeout: 30000 });
    await page.getByRole("button", { name: /^Faglig teori(?:\.|$)/ }).first().click();
    await page.getByTestId("theory-library").waitFor();
    await page.getByTestId("learning-subject-respiration").click();
    const open = async (id) => {
      await page.getByTestId("respiration-practice-open").click();
      await page.getByTestId("related-practice-topic-"+id).click();
      await page.getByTestId("related-practice-activities").waitFor();
      const dialog=await page.getByTestId("learning-library-dialog").boundingBox();
      assert.ok(dialog && dialog.x >= -1 && dialog.x+dialog.width <= viewport.width+1);
    };
    await open("resp-effective-ventilation");
    await page.getByTestId("related-practice-questions").click();
    await page.getByTestId("question-bank-session").waitFor();
    assert.match(await page.getByTestId("question-bank-session").innerText(),/1 \/ 8/);
    assert.equal(await page.getByTestId("question-bank-lesson-focus").innerText(),"Hvor meget luft når frem?");
    await page.getByRole("button", { name: "Afslut træning", exact: true }).click();
    await page.getByRole("button", { name: "Tilbage til lektion", exact: true }).click();
    await page.getByTestId("respiration-practice-open").waitFor();
    await open("resp-effective-ventilation");
    await page.getByTestId("related-practice-cards-easy").click();
    await page.getByRole("button",{name:"Vis svar",exact:true}).waitFor();
    assert.match(await page.locator("body").innerText(),/Respiration/);
    await page.getByRole("button",{name:"Afslut træningen",exact:true}).click();
    await page.getByTestId("respiration-practice-open").waitFor();
    await open("resp-effective-ventilation");
    await page.getByTestId("related-practice-cases").click();
    await page.getByTestId("patient-cases-screen").waitFor();
    await page.getByRole("button",{name:/^Behandler\./}).click();
    assert.match(await page.getByTestId("patient-cases-screen").innerText(),/Åndenød på trappen/);
    assert.doesNotMatch(await page.getByTestId("patient-cases-screen").innerText(),/Ulykke på byggepladsen/);
    await page.getByRole("button",{name:"Niveau",exact:true}).click();
    await page.getByTestId("patient-cases-screen").getByRole("button",{name:"Faglig teori",exact:true}).click();
    await page.getByTestId("respiration-practice-open").waitFor();
    await open("resp-oxygen-carbon-dioxide");
    await page.getByTestId("related-practice-gas-patterns").click();
    await page.getByText("Fire grundmønstre",{exact:true}).first().waitFor();
    // Browser Back from the precise guided lesson restores Respiration.
    await page.goBack();
    await page.getByTestId("respiration-practice-open").waitFor();
    await page.getByRole("button",{name:"Til alle fag",exact:true}).click();
    await page.getByTestId("learning-subject-heart").click();
    assert.equal(await page.getByTestId("respiration-practice-open").count(),0);
    console.log("Respiration practice browser passed", viewport.width);
  } finally { await context.close(); }
}
