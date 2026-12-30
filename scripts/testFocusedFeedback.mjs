import assert from "node:assert/strict";
import { require as load } from "tsx/cjs/api";

const { questions } = load("../src/features/questionBank/questions.ts",import.meta.url);
const { learningTopics } = load("../src/features/theory/learning/catalogue.ts",import.meta.url);
const { topicPractice } = load("../src/features/theory/learning/topicPractice.ts",import.meta.url);
const { theoryPracticePath } = load("../src/features/theory/learning/practiceNavigation.ts",import.meta.url);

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
