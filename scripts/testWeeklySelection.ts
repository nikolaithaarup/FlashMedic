import assert from "node:assert/strict";
import { getRawScoreLimit } from "../src/services/weeklyCompetition";
import { scheduledPacks } from "../src/services/weeklySeason";
import { selectWeeklyGame } from "../src/services/weeklySelection";
import { weeklyCandidatesForKey, type WeeklyGameKind } from "../src/services/weeklyKeyResolution";

async function check() {
  const key = "2026-W53";
  const scheduled = scheduledPacks(key)!;
  const docs = new Map<string, Record<string, unknown>>();
  const read = async (path: string) => docs.get(path) ?? null;
  const pick = <K extends WeeklyGameKind>(game: K, overrideWeekKey = "  special  ") =>
    selectWeeklyGame(key, game, { overrideWeekKey, weekKey: "2026-W28" }, read);
  const shortQuiz = {
    ...scheduled.mcq, weekKey: "special", questions: scheduled.mcq.questions.slice(0, 3),
  };
  docs.set("weekly_mcq_packs/2026-W28", shortQuiz);
  for (const game of ["mcq", "match", "word"] as const) {
    for (const override of ["missing", "  ", "../no", "__reserved__"]) {
      assert.deepEqual((await pick(game, override))?.pack, scheduled[game]);
    }
    const exact = "weekly_" + game + "_packs/" + key;
    docs.set(exact, { ...scheduled[game], isActive: false, topicTitle: "Disabled" });
    assert.deepEqual((await pick(game))?.pack, scheduled[game]);
    docs.set(exact, { isActive: true, rounds: [] });
    assert.deepEqual((await pick(game))?.pack, scheduled[game]);
    docs.set(exact, { ...scheduled[game], topicTitle: "Published" });
    assert.equal((await pick(game))?.pack.topicTitle, "Published");
    docs.delete(exact);
  }
  docs.set("weekly_mcq_packs/special", { pack: { ...shortQuiz, isActive: false } });
  assert.deepEqual((await pick("mcq"))?.pack, scheduled.mcq);
  docs.set("weekly_mcq_packs/special", { pack: shortQuiz });
  const special = (await pick("mcq"))!;
  assert.equal(special.resolution.contentKey, "special");
  assert.equal(special.resolution.resultKey, key);
  assert.equal(getRawScoreLimit("mcq", special.pack), 3000);
  assert.deepEqual((await pick("match"))?.pack, scheduled.match);
  assert.deepEqual((await pick("word"))?.pack, scheduled.word);
  const unavailable = async () => { throw new Error("offline"); };
  const pointer = { overrideWeekKey: "special" };
  assert.deepEqual((await selectWeeklyGame(key, "mcq", pointer, unavailable, true))?.pack, scheduled.mcq);
  await assert.rejects(selectWeeklyGame(key, "mcq", pointer, unavailable), /offline/);
  docs.set("weekly_mcq_packs/2026-W52", { ...shortQuiz, weekKey: "2026-W52", isActive: false });
  assert.equal((await selectWeeklyGame("2026-W52", "mcq", null, read))?.pack.questions.length, 3);
  assert.deepEqual((await pick("mcq", "2026-W52"))?.pack, scheduled.mcq);
  assert.deepEqual(weeklyCandidatesForKey(key, {overrideWeekKey: "  " + key, weekKey: key})
    .filter(c => c.key === key).length, 1);
  console.log("Validated per-game overrides, malformed and inactive packs, legacy W52 and offline fallback.");
}
void check();
