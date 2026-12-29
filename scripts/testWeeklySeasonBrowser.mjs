import assert from "node:assert/strict";
import { require as load } from "tsx/cjs/api";

const { scheduledPacks } = load("../src/services/weeklySeason.ts", import.meta.url);
const button = (root, name) => root.getByRole("button", { name, exact: typeof name === "string" });
const text = (root, value) => root.getByText(value, { exact: true });

// These Sundays in Los Angeles span the Danish Monday rollover. Reuse the
// same guest's storage across all three weeks to exercise per-week locks.
const dates = [
  ["2027-01-03T22:59:59Z", "2026-W53", "UGE 53 · 2026"],
  ["2027-01-03T23:00:00Z", "2027-W01", "UGE 1 · 2027"],
  ["2027-12-26T23:00:00Z", "2027-W52", "UGE 52 · 2027"],
];

async function checkWidth(page) {
  const overflow = await page.evaluate(() => {
    const controls = document.querySelectorAll('[role="button"],input');
    const clipped = [...controls].filter(el => {
      const box = el.getBoundingClientRect();
      return box.width && (box.left < -1 || box.right > innerWidth + 1);
    });
    return { document: document.documentElement.scrollWidth > innerWidth + 1, controls: clipped.map(el => el.innerText) };
  });
  assert.deepEqual(overflow, { document: false, controls: [] });
}

async function nextRound(page, round, total) {
  if (round === total) {
    await text(page, "Gæstespil · uden for ranglisten").waitFor();
    await button(page, "Afslut ugens spil").click();
  } else {
    await button(page, /^Næste runde/).click();
  }
}

async function playQuiz(page, { questions }) {
  for (const [index, question] of questions.entries()) {
    await text(page, question.text).waitFor();
    const correct = question.options.find(o => o.isCorrect);
    await button(page, correct.text).click();
    await text(page, "Korrekt svar").waitFor();
    await page.getByText(question.explanation).waitFor();
    await text(page, question.text).waitFor();
    await checkWidth(page);
    await button(page, index === questions.length - 1 ? "Se resultat" : "Næste spørgsmål").click();
  }
  await text(page, "Resultat · Ugens quiz").waitFor();
  await text(page, "6 / 6").waitFor();
  await text(page, "Gæstespil · uden for ranglisten").waitFor();
  await button(page, "Luk").click();
}

async function playMatch(page, { rounds }) {
  for (const { topic, pairs, round } of rounds) {
    await text(page, topic).waitFor();
    for (const { left, right } of pairs) {
      await button(page, left).click();
      await button(page, right).click();
    }
    await checkWidth(page);
    await button(page, "Aflever (4/4)").click();
    await text(page, "Resultat · Match parrene").waitFor();
    await text(page, "4 / 4").waitFor();
    await nextRound(page, round, rounds.length);
  }
}

async function playWord(page, { rounds }) {
  for (const { topic, words, round } of rounds) {
    await text(page, topic).waitFor();
    const field = page.getByTestId("weekly-word-guess");
    // Wait for the previous round’s modal to release focus before typing.
    await field.click();
    await field.fill(words[0].toLocaleLowerCase("da-DK"));
    await button(page, "Gæt ord").click();
    await text(page, "Korrekt ord").waitFor();
    await checkWidth(page);
    await button(page, "Vis svar").click();
    await text(page, "Resultat · Ugens ord").waitFor();
    await text(page, words[0]).waitFor();
    await nextRound(page, round, rounds.length);
  }
}

async function checkSeason(page, instant, weekKey, label) {
  await page.clock.setFixedTime(new Date(instant));
  const entry = button(page.getByTestId("flash-home-group-challenges"), /^Ugens udfordringer/);
  if (page.viewportSize().width < 700) await entry.tap();
  else await entry.click();
  const home = page.getByTestId("weekly-home");
  const packs = scheduledPacks(weekKey);
  await home.getByTestId("weekly-games").waitFor();
  assert.equal(await home.getByTestId("weekly-date").innerText(), label);
  await text(home, packs.mcq.topicTitle).waitFor();
  await text(home, "Ranglisten vises, når du er online igen.").waitFor();
  await text(home, "0 af 3 forsøg brugt").waitFor();
  await checkWidth(page);
  if (weekKey === "2027-W01") await page.screenshot({ path: "artifacts/weekly-" + page.viewportSize().width + ".png" });

  let played = 0;
  for (const [kind, length, play] of [
    ["mcq", "6 spørgsmål", playQuiz],
    ["match", "2 runder", playMatch],
    ["word", "3 runder", playWord],
  ]) {
    const card = home.getByTestId("weekly-open-" + kind);
    await text(card, length).waitFor();
    await card.click();
    await button(page, "Start spil").click();
    await play(page, packs[kind]);
    await text(home, ++played + " af 3 forsøg brugt").waitFor();
    await text(card, "Forsøg brugt").waitFor();
    assert.ok(await card.isDisabled(), "Played games must stay locked");
  }
  await button(home, "Tilbage til forsiden").click();
  await entry.waitFor();
}

export async function assertWeeklySeasonBrowser(browser, origin) {
  for (const viewport of [{ width: 390, height: 844 }, { width: 1280, height: 800 }]) {
    const context = await browser.newContext({
      viewport, hasTouch: viewport.width < 700, serviceWorkers: "block",
      timezoneId: "America/Los_Angeles", reducedMotion: "reduce",
    });
    await context.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    try {
      await page.goto(origin);
      await button(page, "Fortsæt som gæst").click();
      await page.getByTestId("flash-home-menu").waitFor();
      // Exercise the real weekly view with synthetic same-origin rankings before
      // the offline calendar checks. No live Firebase or learner data.
      await page.clock.setFixedTime(new Date(dates[0][0]));
      await context.route("**/api/weekly-score?*", async route => {
        assert.equal(route.request().method(), "POST");
        const scope = new URL(route.request().url()).searchParams.get("scope");
        assert.ok(!route.request().headers().authorization);
        await route.fulfill({ json: { top: [{ rank: 1, label: scope === "week" ? "Spiller 1" : "Spiller 2", totalPoints: 1000, isMe: false }], current: null } });
      });
      const entry = button(page.getByTestId("flash-home-group-challenges"), /^Ugens udfordringer/);
      await entry.click();
      const home = page.getByTestId("weekly-home");
      await text(home, "Spiller 1").waitFor();
      await home.getByRole("tab", { name: "Alle tider" }).click();
      await text(home, "Spiller 2").waitFor();
      await home.getByRole("tab", { name: "Denne uge" }).click();
      await text(home, "Spiller 1").waitFor();
      await checkWidth(page);
      await button(home, "Tilbage til forsiden").click();
      await context.setOffline(true);
      for (const date of dates) await checkSeason(page, ...date);
      assert.deepEqual(errors, []);
      console.log("Weekly season passed at", viewport.width, "px for 2026-W53 and 2027-W01/W52.");
    } finally {
      await context.close();
    }
  }
}
