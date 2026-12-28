// Run with node --import tsx scripts/testAuscultation.ts. No network, device,
// Firebase account or audio hardware is required.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  audioPath, clips, comparisonFor, examples, keyForOwner, makeDeck, practicePool, provenance, score, shuffle, trialFor,
} from "../src/features/auscultation/clips";
import { findingIds, findings } from "../src/features/auscultation/findings";
import {
  auscultationLessons as lessons, lessonFigureIds, lessonMaps, lessonSounds,
} from "../src/features/auscultation/lessons";
import { pointsFor, readyToAnswer, soundFor } from "../src/features/auscultation/listening";
import { listenSeconds } from "../src/features/auscultation/listenThresholds";
import { createPlayer, type Playback } from "../src/features/auscultation/playback";
import { scenarios } from "../src/features/auscultation/scenarios";
import { checkResult, courseSummary, moduleProgressKey, resumeIndex } from "../src/features/guidedModules/course";
import { lessonQuery, moduleLessonFromHash, routeLesson } from "../src/features/guidedModules/navigation";
import { outcome } from "../src/features/guidedModules/rounds";
import type { Answer } from "../src/features/patientCases/caseEngine";
import {
  applyProgressAction, decodeLearningProgress, learningProgressKey, type ProgressAction,
} from "../src/features/theory/learning/progress";

const unique = (values: unknown[]) => assert.equal(new Set(values).size, values.length, JSON.stringify(values));

test("guided lessons have working links, media references and source-backed answer keys", () => {
  const keys: Record<string, [Answer, Answer]> = {
    "aus-noise": [["skin", "still"], ["skin", "bone"]],
    "aus-airway-priority": ["airway", "saturation"],
    "aus-deterioration": ["failure", "relief"],
    "aus-sequence": [["s1", "systole", "s2", "diastole"], ["s1", "diastole", "s2", "systole"]],
    "aus-timing": [{ ejection: "sys", early: "dia", whole: "sys" }, { ejection: "sys", early: "sys", whole: "sys" }],
    "aus-ventilation": ["limited", "gas"],
  };
  const ids = lessons.flatMap(l => l.steps.map(step => step.id));
  unique([...ids, ...lessons.map(l => l.id)]);
  assert.deepEqual(new Set(Object.values(lessonMaps)), new Set(["front", "back", "heart"]));
  for (const id of [...Object.keys(lessonMaps), ...lessonFigureIds, ...Object.keys(lessonSounds)]) assert.ok(ids.includes(id), id);
  for (const sound of Object.values(lessonSounds).flat()) assert.ok(Object.hasOwn(findings, sound), sound);
  assert.ok(!lessonSounds["aus-quiet"]); // Silence alone is not a teaching recording.
  for (const lesson of lessons) {
    assert.ok(lesson.sources.length && lesson.sources.every(s => new URL(s.url).protocol === "https:"));
    assert.equal(lesson.practice.mode, "auscultation");
    for (const sound of lesson.practice.related) assert.ok(Object.hasOwn(findings, sound));
    const hash = "#/auskultation/teori" + lessonQuery(lesson);
    assert.equal(moduleLessonFromHash("auscultationLearn", hash), lesson);
    assert.equal(routeLesson("auscultationPractice", lesson.id), lesson);
    for (const screen of ["bloodGasLearn", "drugCalcLearn", "home"]) assert.equal(routeLesson(screen, lesson.id), undefined);
    for (const { check } of lesson.steps) {
      if (!check) continue;
      assert.ok("id" in check && check.id in keys);
      const [right, wrong] = keys[check.id];
      assert.equal(checkResult(check, null), null);
      assert.equal(checkResult(check, right), true, check.id);
      assert.equal(checkResult(check, wrong), false, check.id);
      assert.ok(check.explanation.trim());
      delete keys[check.id];
    }
  }
  assert.deepEqual(keys, {});
  assert.equal(moduleLessonFromHash("auscultationLearn", "#/auskultation/teori?lesson=gas-sample"), undefined);
});

test("guest and two synthetic accounts retain independent lesson and practice histories", () => {
  const owners = ["local-guest", "student:a", "student%3Aa"];
  unique(owners.flatMap(owner => [keyForOwner(owner), learningProgressKey(owner),
    moduleProgressKey("drug", owner), moduleProgressKey("vgas", owner)]));
  const now = "2026-12-25T10:00:00Z";
  const storage = new Map<string, string>();
  const load = (owner: string) => decodeLearningProgress(storage.get(keyForOwner(owner)) ?? null);
  const write = (owner: string, action: ProgressAction) => {
    const key = keyForOwner(owner);
    storage.set(key, applyProgressAction(storage.get(key) ?? null, action));
  };
  for (const [i, owner] of owners.entries()) {
    const lesson = lessons[i];
    const topicId = lesson.id;
    assert.equal(courseSummary(lessons, load(owner)).started, false);
    for (const [position, step] of lesson.steps.entries()) {
      const base = { topicId, stepId: step.id, now };
      write(owner, { ...base, kind: "view" });
      assert.equal(resumeIndex(lesson, load(owner).topics[topicId]), position);
      write(owner, { ...base, kind: "complete-step", check: step.check ? { id: "check", result: outcome(step, true) } : undefined });
    }
    const stepId = "clip-1";
    const answer = { kind: "complete-step" as const, topicId: "aus-practice", now, stepId,
      check: { id: "first", result: { questionId: stepId, revisitStepId: stepId, concept: "normal", correct: i === 1, selfAssessed: false } } };
    write(owner, answer);
    write(owner, answer); // Simulate retrying the same local update.
    assert.equal(courseSummary(lessons, load(owner)).count, 1);
    assert.throws(() => applyProgressAction('{"version":2}', answer));
  }
  for (const [i, owner] of owners.entries()) {
    const { topics } = load(owner);
    assert.deepEqual(Object.keys(topics), [lessons[i].id, "aus-practice"]);
    assert.equal(resumeIndex(lessons[i], topics[lessons[i].id]), lessons[i].steps.length);
    assert.deepEqual(topics["aus-practice"].attempts.flatMap(a => a.results.map(r => r.correct)), [i === 1]);
  }
});

test("the simulation preserves patient laterality, labelled sites and scenario-specific findings", () => {
  const cardiacSites = ["RUSB", "LUSB", "LLSB", "Apex"];
  for (const aspect of ["front", "back", "heart"] as const) {
    const points = pointsFor(aspect);
    const heart = aspect === "heart";
    assert.equal(points.length, heart ? 4 : 6);
    unique(points.map(p => p.id));
    unique(points.map(p => p.tag));
    unique(points.map(p => soundFor(aspect, p)?.id));
    for (const [i, point] of points.entries()) {
      const base = soundFor(aspect, point);
      assert.ok(base);
      assert.equal(base?.finding, heart ? "s1s2" : "normal");
      if (heart) {
        const murmur = soundFor(aspect, point, "murmur");
        assert.equal(base.kind, "patient");
        assert.equal(base.series, "heart-a");
        assert.equal(base.site, cardiacSites[i]);
        assert.equal(murmur?.site, cardiacSites[i]);
        assert.equal(murmur?.finding, point.id === "mitral" ? "systolic" : "s1s2");
      } else {
        assert.equal(point.x < 180, aspect === "front" ? i % 2 === 0 : i % 2 === 1);
        assert.equal(point.y, points[i ^ 1].y);
        const side = i % 2 === 0 ? /^Højre/ : /^Venstre/;
        assert.match(base.site, side);
        if (base.series) assert.equal(base.series, soundFor(aspect, points[i ^ 1])?.series);
        for (const id of ["wheeze", "bases"] as const) {
          const clip = soundFor(aspect, point, id);
          assert.ok(clip?.quiz);
          assert.match(clip.site, side);
          assert.equal(clip.kind, id === "wheeze" ? "paediatric" : "patient");
          if (id === "wheeze") assert.equal(clip.series, "spr-c");
          assert.equal(clip?.finding, id === "wheeze" ? "wheeze" : i >= 4 ? "crackles" : "normal");
        }
      }
    }
  }
});

test("scenarios require actual pairs or all four cardiac sites", () => {
  assert.deepEqual(scenarios.map(s => s.id).sort(), ["bases", "murmur", "wheeze"]);
  const expected = { wheeze: /Pibelyde på begge sider/, bases: /Krepitationer basalt på begge sider/, murmur: /systolen ved apex/ };
  for (const s of scenarios) {
    assert.match(s.choices[s.correct].text, expected[s.id]);
    assert.ok(s.choices.every(c => c.why && c.text) && s.history && s.vitals && s.prompt);
    assert.match(s.debrief, /ABCDE/);
    assert.equal(readyToAnswer(s.id, []), false);
  }
  assert.equal(readyToAnswer("wheeze", ["front0", "front0", "front3", "back1"]), false);
  assert.equal(readyToAnswer("wheeze", ["back3", "back2"]), true);
  assert.equal(readyToAnswer("bases", ["front0", "front1", "back4", "front5"]), false);
  assert.equal(readyToAnswer("bases", ["front4", "front5", "back0", "back1"]), true);
  const valves = pointsFor("heart").map(p => p.id);
  assert.deepEqual(valves, ["aortic", "pulmonary", "tricuspid", "mitral"]);
  for (const id of valves) assert.equal(readyToAnswer("murmur", valves.filter(v => v !== id)), false);
  assert.equal(readyToAnswer("murmur", valves), true);
});

// A seeded generator exercises distinct orderings without intermittent failures.
function random(seed: number) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
}

test("all clips have usable labels, answer choices and a listen gate", () => {
  assert.ok(clips.length);
  for (const sound of Object.values(lessonSounds).flat()) assert.ok(examples(sound).length, sound);
  unique(clips.map(c => c.id));
  unique(clips.map(audioPath));
  unique(findingIds.map(id => findings[id].title));
  for (const clip of clips) {
    assert.ok(findings[clip.finding] && examples(clip.finding).includes(clip));
    assert.match(provenance[clip.kind], { patient: /^Patient/, paediatric: /barn/, teaching: /Michigan/ }[clip.kind]);
    if (!clip.quiz) continue;
    for (const level of ["advanced", "intro"] as const) {
      const t = trialFor(clip, level, "name", random(20));
      const key = ["fine", "coarse"].includes(clip.finding) ? "crackles" : clip.finding;
      assert.equal(t.correct, key);
      assert.equal(t.choices.length, level === "intro" ? 3 : 4);
      unique(t.choices);
      unique(t.choices.map(id => findings[id].pattern));
      assert.ok(t.choices.every(id => findings[id].organ === findings[key].organ));
      if (t.choices.includes("crackles")) assert.ok(!t.choices.some(id => id === "fine" || id === "coarse"));
      assert.equal(score(t, key, false), null);
      assert.equal(score(t, undefined, true), null);
      assert.equal(score(t, findingIds.find(id => !t.choices.includes(id)), true), null);
      assert.equal(score(t, key, true), true);
      for (const wrong of t.choices.filter(id => id !== key)) assert.equal(score(t, wrong, true), false);
    }
  }
});

test("decks vary recordings and answers, preserve source order and avoid repeated clips", () => {
  const original = clips.map(c => c.id);
  for (const mode of ["lung", "heart", "mixed"] as const) {
    for (const level of ["intro", "advanced"] as const) {
      const orders = new Set<string>();
      const answerPositions = new Set<number>();
      let previous: string[] = [];
      for (let seed = 1; seed <= 20; seed++) {
        const deck = makeDeck(mode, level, [], previous, random(seed));
        assert.equal(deck.length, 6);
        previous = deck.map(t => t.clip.id);
        unique(previous);
        orders.add(previous.join(","));
        const organs = deck.map(t => findings[t.clip.finding].organ);
        if (mode === "mixed") assert.equal(organs.filter(organ => organ === "lung").length, 3);
        else assert.ok(organs.every(organ => organ === mode));
        assert.equal(deck.filter(t => t.task === "pattern").length, level === "advanced" ? 3 : 0);
        for (const trial of deck) {
          const { clip, choices, correct } = trial;
          assert.ok(clip.quiz && clip.finding !== "stridor" && clip.finding !== "reduced");
          assert.ok(level !== "intro" || clip.finding !== "mixed");
          assert.ok(choices.includes(correct));
          answerPositions.add(choices.indexOf(correct));
        }
      }
      assert.ok(orders.size > 1);
      assert.equal(answerPositions.size, level === "advanced" ? 4 : 3);
    }
  }
  assert.deepEqual(clips.map(c => c.id), original);
  assert.deepEqual(shuffle(original, random(3)).sort(), [...original].sort());
});

test("6, 12 and all cover the eligible pool without repeats or weak distractors", () => {
  for (const mode of ["lung", "heart", "mixed"] as const) {
    for (const level of ["intro", "advanced"] as const) {
      const pool = practicePool(mode, level);
      assert.ok(pool.length >= 12);
      assert.ok(pool.every(c => c.quiz && (level === "advanced" || !c.advancedOnly)));
      const previous: string[] = [];
      for (const length of [6, 6, 12, "all"] as const) {
        const round = makeDeck(mode, level, [], previous, random(19), length);
        const ids = round.map(t => t.clip.id);
        unique(ids);
        assert.equal(ids.length, length === "all" ? pool.length : length);
        assert.notEqual(ids[0], previous.at(-1));
        assert.ok(round.every(t => !t.choices.some(f => ["stridor", "fine", "coarse", "rub", "split", "reduced"].includes(f))));
        if (length === "all") assert.deepEqual(new Set(ids), new Set(pool.map(c => c.id)));
        if (length === 6) unique([...previous, ...ids]);
        previous.push(...ids);
      }
    }
  }
});

test("known patient series are separated within practice and across rounds", () => {
  for (const mode of ["lung", "heart", "mixed"] as const) {
    for (const level of ["intro", "advanced"] as const) {
      for (const length of [6, 12, "all"] as const) {
        for (let seed = 1; seed <= 20; seed++) {
          const rng = random(seed);
          const history: string[] = [];
          for (let round = 0; round < 3; round++) {
            const deck = makeDeck(mode, level, [], history, rng, length);
            const previous = clips.find(c => c.id === history.at(-1));
            const series = deck.map(t => t.clip.series);
            // Unheard clips can dominate a short round. In that case the
            // excess over the available gaps is the unavoidable minimum.
            const minimum = Math.max(0, ...series.filter(Boolean).map(s =>
              2 * series.filter(candidate => candidate === s).length - series.length - Number(s !== previous?.series)));
            const repeats = series.filter((s, i) => s && s === (i ? series[i - 1] : previous?.series)).length;
            assert.equal(repeats, minimum, [mode, level, length, seed, round, ...series].join(" "));
            assert.notEqual(deck[0].clip.id, history.at(-1));
            history.push(...deck.map(t => t.clip.id));
          }
        }
      }
    }
  }
});

test("sources, licences and matched pairs are explicit and complete", () => {
  const hf = clips.filter(c => c.simultaneous);
  assert.equal(hf.length, 2);
  assert.equal(hf[0].simultaneous, hf[1].simultaneous);
  assert.deepEqual(hf.map(c => [c.start, c.end, c.quiz]), [[1.07, 9.3, false], [1.07, 9.3, false]]);
  for (const c of clips) {
    assert.ok(!/^m|^l04$/.test(c.id));
    if (c.kind === "teaching") {
      assert.ok(c.originalTitle && c.archiveUrl?.startsWith("https://web.archive.org/"));
      assert.equal(c.license, "CC BY-SA 3.0");
      assert.ok(c.source.includes("open.umich.edu"));
    } else assert.equal(c.license, "CC BY 4.0");
  }
});

class TestAudio extends EventTarget {
  src = "";
  paused = true;
  ended = false;
  currentTime = 0;
  duration = 8;
  played = { length: 1, start: () => 0, end: () => this.currentTime };
  loads = 0;
  play() { this.paused = false; return Promise.resolve(); }
  pause() { this.paused = true; this.emit("pause"); }
  removeAttribute(name: string) { if (name === "src") this.src = ""; }
  load() { this.loads++; }
  emit(event: string, seconds = this.currentTime) {
    this.currentTime = seconds;
    if (event === "ended") this.paused = this.ended = true;
    this.dispatchEvent(new Event(event));
  }
}

function harness() {
  const states: Playback[] = [];
  const heard: string[] = [];
  let media: TestAudio;
  const controller = createPlayer(state => states.push(state), () => media as unknown as HTMLAudioElement, 1000);
  const start = (id: string, audio = new TestAudio(), threshold = 3) => {
    media = audio;
    controller.play(id, () => heard.push(id), threshold);
    return audio;
  };
  return { start, controller, states, heard, last: () => states.at(-1)! };
}

test("rapid A → B → A switches ignore stale errors, late clocks and obsolete play promises", async () => {
  const { start, last, heard, controller } = harness();
  let reject!: (err: Error) => void;
  const delayed = new TestAudio();
  delayed.play = () => new Promise<void>((_, fail) => { reject = fail; });
  const a = start("a", delayed);
  assert.equal(a.src, "a");
  assert.equal(last().status, "loading");
  const b = start("b");
  b.emit("playing", 0.1);
  const replay = start("a");
  for (const old of [a, b]) {
    assert.ok(old.paused && !old.src && old.loads === 1);
    old.emit("error");
    old.emit("ended", 8);
  }
  reject(new Error("obsolete"));
  await Promise.resolve();
  assert.equal(last().status, "loading");
  replay.emit("playing");
  replay.emit("timeupdate", 0.39);
  assert.deepEqual(heard, []);
  replay.emit("timeupdate", 0.4);
  assert.deepEqual(heard, []);
  replay.emit("timeupdate", 4);
  assert.deepEqual(last(), { status: "playing", fraction: 0.5 });
  replay.emit("ended", 8);
  assert.deepEqual(last(), { status: "ended", fraction: 1 });
  assert.deepEqual(heard, ["a"]);
  controller.interrupt();
  assert.equal(last().status, "ended");
});

test("slow loads, stalls, blocked playback and missing files recover on a new tap", async t => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const { start, heard, last } = harness();
  const slow = start("slow");
  t.mock.timers.tick(999);
  assert.equal(last().status, "loading");
  slow.emit("playing");
  t.mock.timers.tick(900);
  slow.emit("timeupdate", .1);
  t.mock.timers.tick(101);
  assert.equal(last().status, "playing");
  slow.emit("waiting");
  slow.emit("timeupdate", .1); // duplicated time cannot cancel the watchdog
  t.mock.timers.tick(1001);
  assert.equal(last().status, "error");
  assert.ok(slow.paused && !slow.src);
  start("missing").emit("error");
  assert.equal(last().status, "error");
  const denied = new TestAudio();
  denied.play = () => Promise.reject(new Error("interrupted"));
  start("denied", denied);
  await Promise.resolve();
  assert.equal(last().status, "error");
  const failure = new TestAudio();
  failure.play = () => { throw new Error("unavailable"); };
  start("failure", failure);
  assert.equal(last().status, "error");
  assert.deepEqual(heard, []);
  start("retry").emit("ended", 8);
  assert.equal(last().status, "ended");
  assert.deepEqual(heard, ["retry"]);
});

test("external pause, page interruption, manual stop and lesson disposal release the element", () => {
  const { start, states, heard, controller, last } = harness();
  start("a").pause();
  assert.equal(last().status, "interrupted");
  start("b");
  controller.interrupt();
  assert.equal(last().status, "interrupted");
  start("c").emit("playing");
  controller.stop();
  assert.deepEqual(last(), { status: "idle", fraction: 0 });
  const d = start("d");
  const count = states.length;
  controller.dispose();
  assert.ok(d.paused && !d.src);
  d.emit("ended", 8);
  assert.equal(states.length, count);
  assert.deepEqual(heard, []);
});

test("an uninterrupted representative cycle unlocks each clip once, never a tap, skip, gap or mute", () => {
  for (const clip of clips) {
    const target = listenSeconds(clip);
    assert.ok(target >= 2.4 && target < clip.end - clip.start, clip.id);
    const { start, heard } = harness();
    const skipped = start(clip.id, new TestAudio(), target);
    skipped.emit("seeking", target);
    skipped.emit("ended", 8);
    const partial = start(clip.id, new TestAudio(), target);
    partial.played.end = () => .4;
    partial.emit("timeupdate", target + 1);
    const muted = Object.assign(new TestAudio(), { muted: true });
    start(clip.id, muted, target).emit("volumechange");
    muted.emit("ended", 8);
    const real = start(clip.id, new TestAudio(), target);
    real.emit("playing", .4);
    real.emit("timeupdate", target - .01);
    assert.deepEqual(heard, []);
    real.emit("timeupdate", target);
    real.emit("timeupdate", target + .05);
    real.emit("ended", 8);
    assert.deepEqual(heard, [clip.id]);
  }
});

test("comparison pairs use the selected distractor and a real second recording", () => {
  for (const finding of findingIds) {
    const alt = comparisonFor(finding);
    if (finding === "reduced" || finding === "rub") { assert.equal(alt, undefined); continue; }
    assert.ok(alt);
    assert.notEqual(alt.finding, finding);
    assert.equal(findings[alt.finding].organ, findings[finding].organ);
    for (const clip of examples(finding).filter(item => item.quiz)) {
      for (const level of ["advanced", "intro"] as const) {
        const trial = trialFor(clip, level, "name");
        for (const choice of trial.choices) {
          const other = comparisonFor(trial.correct, choice);
          assert.ok(other);
          assert.notEqual(other.id, clip.id);
          if (choice !== trial.correct) assert.equal(other.finding, choice);
        }
      }
    }
  }
});
