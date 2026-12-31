import assert from "node:assert/strict";
import { require as load } from "tsx/cjs/api";

const { questions } = load("../src/features/questionBank/questions.ts",import.meta.url);
const { learningTopics } = load("../src/features/theory/learning/catalogue.ts",import.meta.url);
const { topicPractice } = load("../src/features/theory/learning/topicPractice.ts",import.meta.url);
const { theoryPracticePath } = load("../src/features/theory/learning/practiceNavigation.ts",import.meta.url);

async function assertExamFeedback(page) {
  const button = name => page.getByRole("button", { name, exact: typeof name === "string" });
  const start = async () => {
    await button("Tilpas træning").click();
    const setup = page.getByTestId("question-bank-dialog");
    await setup.getByRole("button", { name: /^Eksamen/ }).click();
    await setup.getByRole("button", { name: /^10(?:\.|$)/ }).click();
    await button("Start 10 spørgsmål").click();
  };
  await button("Spørgsmålsbank").click();
  await start();
  await page.getByTestId("question-bank-choice-0").click();
  await button("Næste spørgsmål").click();
  await page.getByRole("progressbar", { name: "Spørgsmål 2 af 10" }).waitFor();
  const exit = page.waitForEvent("dialog").then(async dialog => {
    await dialog.accept();
    return dialog.message();
  });
  await button("Afslut træning").click();
  assert.match(await exit, /uden at gemme svarene/);
  await page.getByTestId("question-bank-setup").waitFor();
  await page.reload();
  await page.getByText("Ingen besvarelser endnu", { exact: true }).waitFor();

  // Miss one deliberately. Match the displayed question and answer text
  // because both the exam and its choices are shuffled independently.
  await start();
  let missed;
  const choose = choice => page.getByTestId("question-bank-options").getByRole("button", { name: choice, exact: true }).click();
  for (let i=1; i<=10; i++) {
    await page.getByRole("progressbar", { name: "Spørgsmål "+i+" af 10", exact:true }).waitFor();
    const prompt = await page.getByTestId("question-bank-prompt").innerText();
    const q = questions.find(q => q.prompt === prompt);
    assert.ok(q, prompt);
    if (i===1) missed=q;
    await choose(q.choices[i===1 ? (q.correct+1)%q.choices.length : q.correct]);
    assert.equal(await page.getByTestId("question-bank-feedback").count(), 0);
    await button(i===10 ? "Afslut eksamen" : "Næste spørgsmål").click();
  }
  await page.getByText("9 af 10 korrekte · Eksamen", { exact:true }).waitFor();
  await button("Ny træning").click();
  await page.reload();
  await page.getByText("90 % korrekte", { exact:true }).waitFor();
  await button("Gentag seneste fejl").click();
  assert.equal(await page.getByTestId("question-bank-prompt").innerText(), missed.prompt);
  await choose(missed.choices[missed.correct]);
  await button("Tjek svar").click();
  await button("Se resultat").click();
  await page.getByText("1 af 1 korrekte · Træning", { exact:true }).waitFor();
  await button("Ny træning").click();
  await button("Til forsiden").click();
  await button("Flashcards").click();
  await button(/Mundtlig prøve/).click();
  for (let i=0; i<20; i++) {
    await button("Vis svar").click();
    await page.getByText("Din selvvurdering gemmes først, når du har gennemført prøven.", { exact:true }).waitFor();
    assert.equal(await page.getByText(/Under faglig gennemgang/).count(), 0);
    await button(i===0 ? "Kunne ikke" : "Kunne").click();
  }
  await page.getByText("Mundtlig prøve gennemført", { exact:true }).waitFor();
  await page.getByText("95%", { exact:true }).first().waitFor();
  assert.ok(await button("Gentag de svære kort").isEnabled());
  console.log("Discarded incomplete exam, scored exam, targeted review after reload and oral self-assessment passed.");
}

export async function assertFocusedFeedback(browser, origin) {
  const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,serviceWorkers:"block",reducedMotion:"reduce"});
  await context.route("**/*",route=>new URL(route.request().url()).origin===origin ? route.continue() : route.abort());
  const page=await context.newPage();
  const id=name=>page.getByTestId(name);
  page.setDefaultTimeout(25000);
  try {
    await page.goto(origin);
    await page.getByRole("button",{name:"Fortsæt som gæst",exact:true}).click();
    await id("flash-home-menu").waitFor();
    await assertExamFeedback(page);
    for(const [name,questionId] of [
      ["pharm-ondansetron","far-41"],["pharm-beta-blockers","far-16"],
      ["pharm-fentanyl-naloxone","far-21"],["pharm-benzodiazepines","far-24"],
    ]){
      const topic=learningTopics.find(t=>t.id===name);
      const drill=topicPractice(topic);
      const q=questions.find(item=>item.id===questionId);
      assert.equal(drill.foundations,false);
      assert.ok(drill.ids.includes(questionId));
      const path=theoryPracticePath(drill.anchor,{view:"topic",subject:"pharmacology",topic:topic.id});
      await page.goto(origin+"/?drill="+name+path.slice(1));
      await id("question-bank-prompt").waitFor();
      const prompt=await id("question-bank-prompt").innerText();
      const shown=questions.find(item=>item.prompt===prompt);
      assert.ok(shown && drill.ids.includes(shown.id),name);
      if(drill.ids.length===1)assert.equal(prompt,q.prompt);
      await page.getByText(shown.choices[(shown.correct+1)%shown.choices.length],{exact:true}).first().click();
      await page.getByRole("button",{name:"Tjek svar",exact:true}).click();
      const feedback=id("question-bank-feedback");
      await feedback.getByRole("link",{name:"Åbn faglig kilde",exact:true}).waitFor();
      await feedback.getByRole("button",{name:"Læs om "+topic.title,exact:true}).click();
      await page.waitForURL(u=>u.hash.includes("topic="+name));
      assert.ok(page.url().includes("subject=pharmacology"));
    }
    console.log("Four distinct pharmacology practice topics and targeted reading after errors passed.");
  } finally { await context.close(); }
}
