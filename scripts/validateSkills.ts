import assert from "node:assert/strict";

import { skillsProgress } from "../src/features/skills/progress";
import { stations } from "../src/features/skills/catalogue";
import { visuals } from "../src/features/skills/visuals";
import {
  blankCard,
  cursor,
  decode,
  emptyDraft,
  evaluate,
  progressKey,
  question,
  ready,
  record,
  update,
  drawFour,
  assess,
  criteria,
  repeatMissed,
  solo,
  type Progress,
  type RecordCard,
} from "../src/features/skills/engine";
import type { Option } from "../src/features/skills/model";

const checkIds = (items: Option[]) => {
  const ids = items.map(([id]) => id);
  assert(
    ids.every((id) => /^[a-z0-9-]+$/i.test(id)),
    ids.join(","),
  );
  assert.equal(new Set(ids).size, ids.length);
  assert(items.every(([, label]) => !!label.trim()));
  return ids;
};
const counts: Record<string, number> = {};
let branches = 0;

assert.deepEqual(
  stations.map((s) => s.no),
  Array.from({ length: 16 }, (_, i) => i + 1),
);
assert.deepEqual(
  stations.map((s) => s.oral.length),
  [7, 7, 8, 11, 12, 10, 9, 8, 8, 12, 7, 8, 8, 9, 14, 18],
);
const seen = new Set<string>();
const prompts = new Set<string>();
const checkVisual = (id: string) => {
  seen.add(id);
  const v = visuals[id];
  assert(v?.alt && v.credit && v.changes && v.license && v.title, id);
  if (v.credit !== "FlashMedic") assert(v.url && v.licenseUrl);
};
for (const s of stations) {
  assert(s.name && s.intro && s.limits);
  assert(s.tasks.length >= 4 && s.tasks.some((t) => t.recovery) && s.tasks.some((t) => t.kind === "choice"));
  assert(s.tasks.filter((t) => !["choice", "tray", "say"].includes(t.kind)).length >= 2);
  assert(!s.tasks.some((t) => t.kind === "say"));
  if (s.checklist) assert(s.checklist.length >= 3 && s.kit);
  assert(
    s.sources.length >= 2 && s.sources.every(([label, url]) => label && new URL(url).protocol === "https:"),
  );
  let oral = solo(s);
  for (const [title, prompt, answer, points, refs, visual] of s.oral) {
    assert(
      title && prompt && answer.length > 45 && points.length >= 2 && new Set(points).size === points.length,
      prompt,
    );
    assert(refs.length && refs.every((i) => Number.isInteger(i) && s.sources[i - 1]), prompt);
    assert(!prompts.has(prompt), prompt);
    prompts.add(prompt);
    if (visual) checkVisual(visual);
    oral = assess(oral, s, [0]);
  }
  assert.deepEqual(repeatMissed(oral), solo(s));
  for (const t of s.tasks) {
    counts[t.kind] = (counts[t.kind] ?? 0) + 1;
    assert(t.title && t.prompt && t.why && t.guide && t.scene);
    if (t.visual) checkVisual(t.visual);
    const items = t.kind === "spot" ? visuals[t.visual].options! : "options" in t ? t.options : [];
    const ids = checkIds(items);
    const good = emptyDraft(),
      bad = emptyDraft();
    if (t.kind === "say") {
      assert(t.rubric.length >= 2 && t.example && !t.recovery);
      assert.throws(() => evaluate(t, good, []));
      continue;
    }
    assert(!ready(t, good, items));
    if (t.kind === "measure") {
      assert(t.min <= t.max && t.unit && t.answer);
      good.number = String(t.min).replace(".", ",");
      bad.number = String(t.max + 1);
      assert(!ready(t, { ...good, number: "12mg" }, []));
      assert(evaluate(t, { ...good, number: String(t.max) }, []).correct);
    } else if (t.kind === "order") {
      for (const order of t.orders) {
        assert.deepEqual([...order].sort(), [...ids].sort());
        assert(evaluate(t, { ...good, picks: order }, []).correct);
      }
      good.picks = t.orders[0];
      bad.picks = [...good.picks].reverse();
    } else if (t.kind === "match") {
      const targets = checkIds(t.targets);
      assert.deepEqual(Object.keys(t.pairs).sort(), [...ids].sort());
      good.matches = t.pairs;
      bad.matches = { ...t.pairs, [ids[0]]: targets.find((x) => x !== t.pairs[ids[0]])! };
    } else {
      good.picks = t.kind === "tray" ? [...t.correct].reverse() : [t.correct];
      bad.picks = [ids.find((x) => !good.picks.includes(x))!];
      for (const [id, , reason] of items)
        if (!good.picks.includes(id)) assert(reason || t.kind === "spot", s.name + " " + id);
    }
    assert(evaluate(t, good, items).correct, s.name);
    assert(!evaluate(t, bad, items).correct, s.name);
    if (t.recovery) {
      branches++;
      assert(t.recovery.scene && t.recovery.prompt && t.recovery.why);
      assert(checkIds(t.recovery.options).includes(t.recovery.correct));
      for (const [id, , why] of t.recovery.options) assert(id === t.recovery.correct || why);
    }
  }
  for (const miss of [false, true]) {
    let c = blankCard(),
      raw: string | null = null;
    const commit = (next: RecordCard) => {
      const prev = decode(raw, stations);
      raw = update(raw, stations, prev, { cards: { [s.no]: next } }, s.no);
      c = decode(raw, stations).cards[s.no];
    };
    for (let i = 0; i < s.tasks.length; i++) {
      const task = s.tasks[i];
      assert.equal(cursor(s, c).index, i);
      commit(
        record(
          s,
          c,
          task.kind === "say"
            ? { kind: "reflection", revisit: miss ? [0] : [] }
            : { kind: "decision", correct: !miss },
        ),
      );
      if (miss && task.recovery) {
        const repair = question(s, c);
        assert.equal(repair.scene, task.recovery.scene);
        assert(cursor(s, c).repair);
        for (const [id] of task.recovery.options)
          assert.equal(
            evaluate(repair, { ...emptyDraft(), picks: [id] }, []).correct,
            id === task.recovery.correct,
          );
        commit(record(s, c, { kind: "decision", correct: true }));
        assert.deepEqual(c.results[i], { kind: "decision", correct: false, recovery: true });
      }
    }
    assert(cursor(s, c).done && c.rounds === 1);
    assert.throws(() => update(raw, stations, { cards: {} }, { cards: {} }, s.no));
    commit({ ...c, results: [] });
    assert.equal(cursor(s, c).index, 0);
    assert.equal(c.rounds, 1);
  }
}

assert.equal(prompts.size, 156);
assert.throws(() => decode('{"cards":{"1":{"results":[{}]}}}', stations));
assert.equal(new Set(["guest:local-guest", "account:a/b", "account:a%2Fb"].map(progressKey)).size, 3);
for (const all of [false, true])
  for (let n = 0; n < 16; n++) {
    const chosen = Array.from({ length: 4 }, (_, i) => 1 + ((n + i) % 16));
    const d = drawFour(stations, all, chosen);
    assert.deepEqual(d.numbers, chosen);
    let data: Progress = { cards: {}, draw: { ...d, started: true } };
    let raw = JSON.stringify(data);
    for (const [i, p] of d.run.prompts.entries()) {
      const s = stations[p.no - 1];
      const run = assess(data.draw!.run, s, i === 0 ? [] : criteria(s, p.index).map((_, j) => j));
      raw = update(raw, stations, data, { ...data, draw: { ...data.draw!, run } });
      data = decode(raw, stations);
      assert.equal(data.draw!.run.revisit.length, i + 1);
    }
    const retry = repeatMissed(data.draw!.run);
    assert.deepEqual(retry.prompts, d.run.prompts.slice(0, 1));
    const after = { ...data, draw: { ...data.draw!, retry: true, run: retry } };
    assert.deepEqual(decode(update(raw, stations, data, after), stations), after);
    assert.throws(() => update(raw, stations, after, data));
    assert.throws(() =>
      decode(JSON.stringify({ cards: {}, draw: { ...d, numbers: [1, 1, 1, 2] } }), stations),
    );
    assert.throws(() =>
      decode(
        JSON.stringify({ cards: {}, draw: { ...d, started: true, run: { ...d.run, revisit: [[999]] } } }),
        stations,
      ),
    );
    const random = drawFour(stations);
    assert.equal(new Set(random.numbers).size, 4);
  }
assert(
  counts.match + counts.order + counts.spot + counts.measure + prompts.size >
    counts.choice + counts.tray + branches,
);
console.log("Skills checks passed", stations.length, counts, {
  oral: prompts.size,
  branches,
  figures: seen.size,
});


// A completed first attempt survives a partial replay. A practical checklist,
// a self-assessed oral answer and a recovery never increase the quiz score.
const local = {
  cards: { 1: { ...blankCard(), checks: [0], read: [0], rounds: 1,
    results: [{ kind: "decision", correct: false, recovery: true }],
    oral: assess(solo(stations[0]), stations[0], [0]) } },
  last: 1,
  draw: drawFour(stations),
};
const imported = {
  cards: {
    1: { ...blankCard(), rounds: 3, read: [1], results: [{ kind: "decision", correct: true }] },
    2: { ...blankCard(), results: [{ kind: "decision", correct: true }] },
  },
  last: 2,
  draw: drawFour(stations),
};
const incoming = skillsProgress.parse(JSON.stringify(imported));
const joined = skillsProgress.merge(skillsProgress.parse(JSON.stringify(local)), incoming);
assert.deepEqual(skillsProgress.merge(joined, incoming), joined);
assert.deepEqual(joined.draw, local.draw);
assert.equal(joined.last, 1);
assert.deepEqual(joined.cards[1].read, [0, 1]);
assert.equal(joined.cards[1].rounds, 3);
assert.deepEqual(skillsProgress.summary(JSON.stringify(joined)), {
  completed: 1, total: 16, answered: 2, correct: 1, reflections: 1, revisitStations: [1],
});
// A draw and the solo guide may both revisit one prompt. Practical checklists
// and questions with every criterion ticked never become oral recommendations.
const repeated = drawFour(stations, true, [1, 2, 3, 4]);
repeated.started = true;
for (const prompt of repeated.run.prompts) {
  const station = stations[prompt.no - 1];
  const missed = prompt.index < 0 || (prompt.index === 0 && prompt.no <= 2);
  repeated.run = assess(repeated.run, station, missed ? [] : criteria(station, prompt.index).map((_, i) => i));
}
const combined = skillsProgress.summary(JSON.stringify({ ...joined, draw: repeated }));
assert.equal(combined.reflections, 2);
assert.deepEqual(combined.revisitStations, [1, 2]);
assert.equal(combined.answered, 2);
const complete = assess(solo(stations[0]), stations[0], criteria(stations[0], 0).map((_, i) => i));
const satisfied = skillsProgress.summary(JSON.stringify({ cards: { 1: { ...blankCard(), oral: complete } } }));
assert.equal(satisfied.reflections, 0);
assert.deepEqual(satisfied.revisitStations, []);
assert.notEqual(skillsProgress.key("student", false), skillsProgress.key("student", true));
assert.notEqual(skillsProgress.key("student/1", false), skillsProgress.key("student%2F1", false));
for (const malformed of [
  { ...local, uid: "other-account" },
  { ...local, draw: { ...local.draw, owner: "other-account" } },
  { cards: { 1: { ...blankCard(), name: "test" } } },
  { cards: { 1: { ...blankCard(), results: [{ kind: "decision", correct: true, uid: "other-account" }] } } },
]) assert.throws(() => skillsProgress.parse(JSON.stringify(malformed)));
