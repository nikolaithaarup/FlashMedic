import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { groups, stations } from "../src/features/skills/catalogue";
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
  saveCard,
  type RecordCard,
} from "../src/features/skills/engine";
import type { Option, Task } from "../src/features/skills/model";

const map = readFileSync("docs/SKILLS_CURRICULUM.md", "utf8");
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
assert.equal(new Set(stations.map((s) => s.id)).size, stations.length);
assert.equal(groups.length, 6);
assert.equal(groups.flatMap((g) => g.items).length, stations.length);
const seen = new Set<string>();
for (const s of stations) {
  assert(map.includes("`" + s.id + "`"));
  assert(s.tasks.length >= 4 && s.tasks.some((t) => t.recovery) && s.tasks.some((t) => t.kind === "say"));
  assert(s.checklist.length >= 3 && s.patient && s.goal && s.kit && s.limits);
  assert(
    s.sources.length >= 2 && s.sources.every(([label, url]) => label && new URL(url).protocol === "https:"),
  );
  for (const t of s.tasks) {
    counts[t.kind] = (counts[t.kind] ?? 0) + 1;
    assert(t.title && t.prompt && t.why && t.guide && t.scene);
    if (t.visual) {
      seen.add(t.visual);
      const v = visuals[t.visual];
      assert(v?.alt && v.credit && v.changes && v.license && v.title, t.visual);
      if (v.credit !== "FlashMedic") assert(v.url && v.licenseUrl);
    }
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
        if (!good.picks.includes(id)) assert(reason || t.kind === "spot", s.id + " " + id);
    }
    assert(evaluate(t, good, items).correct, s.id);
    assert(!evaluate(t, bad, items).correct, s.id);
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
      raw = saveCard(raw, stations, s.id, c, next);
      c = decode(raw, stations).cards[s.id];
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
    assert.throws(() => saveCard(raw, stations, s.id, blankCard(), blankCard()));
    commit({ ...c, results: [] });
    assert.equal(cursor(s, c).index, 0);
    assert.equal(c.rounds, 1);
  }
}
assert.deepEqual(seen, new Set(Object.keys(visuals)));
assert.throws(() => decode('{"cards":{"mask":{"results":[{}]}}}', stations));
assert.equal(new Set(["guest:local-guest", "account:a/b", "account:a%2Fb"].map(progressKey)).size, 3);
for (const batch of [stations, stations.filter((s) => ["mask", "pvk", "capno", "ekg12"].includes(s.id))]) {
  const tasks: Task[] = batch.flatMap((s) => s.tasks);
  const closed =
    tasks.filter((t) => t.kind === "choice" || t.kind === "tray").length +
    tasks.filter((t) => t.recovery).length;
  assert(closed < tasks.filter((t) => t.kind !== "choice" && t.kind !== "tray").length);
}
// Clinically consequential anchors independent of the content's supplied keys.
for (const [id, index, pick] of [
  ["mask", 1, "mask"],
  ["capno", 1, "c"],
  ["ekg12", 3, "b"],
  ["spo2", 2, "c"],
  ["label", 1, "strength"],
] as const) {
  const t = stations.find((s) => s.id === id)!.tasks[index];
  assert(
    t.kind === "spot" && evaluate(t, { ...emptyDraft(), picks: [pick] }, visuals[t.visual].options!).correct,
  );
}
console.log("Skills checks passed", stations.length, counts, { branches, figures: seen.size });
