import { firstImpression } from '../src/features/patientCases/firstImpression';
import assert from 'node:assert/strict';
import { patientCases } from '../src/features/patientCases/cases';
import {
  grade,
  ready,
  correctText,
  levels,
  parseNumber,
  type PatientCase,
  type Step,
} from '../src/features/patientCases/caseEngine';
import { caseSegments, sceneAt, presentStep, priorMeasurements } from '../src/features/patientCases/caseJourney';
import { clipFor, casePlayback } from '../src/features/patientCases/caseRecording';
import {
  monthEdition,
  monthlyCase,
  traumaPresets,
  respPresets,
  adrenalPresets,
} from '../src/features/patientCases/monthlyCase';
import { sciencePresets } from '../src/features/patientCases/scienceCases';
import {
  createCaseCheckpoint,
  parseCaseCheckpoint,
  restoreCaseCheckpoint,
} from '../src/features/patientCases/caseCheckpoint';
import { recordCompletion, filterProgress, progressForMonth } from '../src/features/patientCases/caseProgress';
import { monitorRhythm } from '../src/features/patientCases/patientMonitorModel';
import { syringeSpec, snapVolume } from '../src/features/drugCalc/syringeGeometry';

const idOf = (id: string) => patientCases.find((c) => c.id === id)!;
assert.equal(patientCases.length, 128);
assert.equal(new Set(patientCases.map((c) => c.id)).size, 128);
for (const level of levels) {
  const available = filterProgress(
    patientCases.filter((c) => c.difficulty === level),
    {},
    'Alle',
  );
  assert.equal(
    new Set(available.map((c) => c.title)).size,
    available.length,
    'Indistinguishable case titles at ' + level,
  );
}
const keys = new Map<string, string>();
let positions = 0;
for (const c of patientCases) {
  assert.ok(c.review?.change && c.intro.trim() && c.takeaway.trim() && c.sources.length, c.id);
  assert.ok(
    c.sources.every((s) => s.url.startsWith('https://') && s.title.trim()),
    c.id,
  );
  const pre = sceneAt(c, 'arrival');
  assert.equal(pre.current?.text, c.intro.normalize('NFC'));
  assert.deepEqual(pre.vitals, {});
  assert.equal(pre.hasMonitor, false);
  if (c.dispatch) {
    assert.ok(firstImpression(c)?.endsWith('?'), c.id);
    const first = sceneAt(c, 'dispatch');
    assert.equal(first.history.length, 0);
    assert.equal(first.current?.text, c.dispatch.normalize('NFC'));
    assert.deepEqual(first.vitals, {});
    assert.equal(first.hasMonitor, false);
    assert.deepEqual(pre.history, [first.current]);
  }
  for (let n = 0; n < 12; n++) {
    const date = new Date(Date.UTC(2026, 10 + n, 15));
    const edition = monthEdition(date).key;
    const item = { ...monthlyCase(c, date), edition };
    const segments = caseSegments(item);
    assert.equal(new Set(segments.map((s) => s.id)).size, segments.length, c.id);
    assert.deepEqual(
      segments.map((s) => s.id),
      caseSegments(c).map((s) => s.id),
    );
    assert.equal(item.dispatch, c.dispatch);
    assert.equal(item.title, c.title);
    for (const seg of segments) {
      assert.ok(seg.text.length > 0 && seg.text.length < 600, seg.id);
      assert.equal(clipFor(seg), undefined);
      assert.equal(keys.get(seg.assetId) ?? seg.text, seg.text, 'Distinct texts must never share audio');
      keys.set(seg.assetId, seg.text);
    }
    for (const briefing of item.dispatch ? (['dispatch', 'arrival'] as const) : (['arrival'] as const)) {
      const mark = createCaseCheckpoint(item, [], briefing);
      assert.equal(restoreCaseCheckpoint(mark, patientCases)?.briefing, briefing);
    }
    let readings = { ...item.vitals };
    const results: boolean[] = [];
    for (const [i, s] of item.steps.entries()) {
      const stage = sceneAt(item, i);
      assert.equal(s.id, c.steps[i].id);
      assert.equal(s.kind, c.steps[i].kind);
      readings = { ...readings, ...s.vitalsUpdate };
      assert.deepEqual(stage.vitals, readings);
      assert.deepEqual(
        stage.history,
        segments.filter(
          (seg) => seg.kind === 'dispatch' || seg.kind === 'arrival' || (seg.kind === 'update' && seg.after < i),
        ),
      );
      assert.equal(stage.current?.text, s.update?.trim().normalize('NFC'));
      assert.equal(stage.current?.stepId, s.update ? s.id : undefined);
      const question = presentStep(item, s);
      assert.deepEqual(presentStep(item, s), question);
      if (question.kind === 'order')
        assert.notDeepEqual(
          question.options.map((o) => o.id),
          question.correct,
        );
      if (question.kind === 'match')
        assert.notDeepEqual(
          question.right.map((o) => o.id),
          question.left.map((o) => question.correct[o.id]),
        );
      if ('options' in question)
        assert.equal(
          new Set(question.options.map((o) => o.text.trim())).size,
          question.options.length,
          item.id + '/' + s.id,
        );
      const answer = 'answer' in s ? s.answer : s.correct;
      assert.ok(
        ready(question, answer) &&
          grade(question, answer) &&
          correctText(question).trim() &&
          !grade(question, null),
        item.id + '/' + s.id,
      );
      if (s.kind === 'short')
        assert.ok(
          !s.prompt
            .toLocaleLowerCase('da-DK')
            .split(/[^\p{L}\p{N}]+/u)
            .includes(s.correct.toLocaleLowerCase('da-DK')),
          item.id + '/' + s.id + ' contains ' + s.correct,
        );
      if (s.kind === 'number') assert.equal(parseNumber(String(s.answer).replace('.', ',')), s.answer);
      if ((s.id === 'volume' && item.id.startsWith('target-dose-')) || (item.id === 'drug-02' && s.id === 'q3')) {
        assert.equal(snapVolume(syringeSpec(item.id === 'drug-02' ? 1 : 5), Number(answer)), answer);
      }
      const saved = createCaseCheckpoint(item, results);
      const resumed = restoreCaseCheckpoint(parseCaseCheckpoint(JSON.stringify(saved))!, patientCases);
      assert.equal(resumed?.case.edition, edition);
      assert.deepEqual(resumed?.results, results);
      results.push(i % 2 === 0);
      positions++;
    }
    const done = sceneAt(item, item.steps.length);
    assert.equal(done.current?.kind, 'debrief');
    assert.equal(done.current?.text, item.takeaway.normalize('NFC'));
    const progress = recordCompletion({}, item, results, date);
    assert.equal(progressForMonth(progress, edition)[item.id].first.total, item.steps.length);
    assert.equal(progress[item.id].first.correct, Math.ceil(item.steps.length / 2));
    checkValues(item, n);
  }
}
console.log(
  'Patientcases: ' +
    positions +
    ' steps in 12 months. All briefings, readings, keys, resumes, scores and segment dependencies passed.',
);

// Independently compute values from givens. Failing here requires reviewing
// either the vignette or the formula; do not generate these from answer keys.
function checkValues(c: PatientCase, n: number) {
  const t = traumaPresets[n % 4],
    r = respPresets[n % 4],
    a = adrenalPresets[n % 4];
  const p = sciencePresets.pe[n % 6],
    k = sciencePresets.renal[n % 6],
    ca = sciencePresets.calcium[n % 6];
  const map = (s: number, d: number) => Math.round((s + 2 * d) / 3);
  const checks: Record<string, number> = {
    'trauma-01/co': (t.hr * t.sv) / 1000,
    'trauma-01/map': map(t.s, t.d),
    'trauma-01-paramediciner/do2': 3 * 180,
    'resp-01/minute': (r.rf * r.tv) / 1000,
    'resp-01/alveolar': (r.rf * (r.tv - 150)) / 1000,
    'sepsis-01/map': map(88, 52),
    'dka-01/ag': 138 - 104 - 8,
    'neuro-01-paramediciner/cpp': 100 - 24,
    'pharm-01/concentration': 12 / 6,
    'resp-02/vent': ((400 - 150) * 10) / 1000,
    'cardiac-02/co': (120 * 30) / 1000,
    'pacing-01/q4': (34 * 70) / 1000,
    'adrenal-01/q4': map(a.s, a.d),
    'aorta-01/q4': 1.33,
    'head-01/q3': 100 - 25,
    'peds-02/q4': (100 * 48) / 1000,
    'cold-01/q4': 35 - 32.5,
    'obst-02/q4': 129.3,
    'drug-02/q3': 6 / 10,
    'ekg-af-paramediciner/score': 1 + 1,
    'ekg-block-behandler/co': (35 * 70) / 1000,
    'science-pe-paramediciner/index': Math.round((100 * p.hr) / p.s) / 100,
    'science-immune-paramediciner/anc': 1.2 * 0.25,
    'science-calcium-behandler/calcium': 1.15 - ca.ca,
    'science-renal-elev/balance': k.water - k.urine,
    'science-renal-behandler/map': map(k.s, k.d),
    'science-tdp-behandler/qtc': 480 / Math.sqrt(0.64),
    'target-cdiff-elev/balance': 1200 - 700,
    'target-cdiff-behandler/lossrate': 900 / 3,
    'target-cdiff-paramediciner/map': map(82, 50),
    'target-di-elev/balance': 2400 - 1500,
    'target-di-behandler/rate': 1800 / 4,
    'target-di-paramediciner/net': 3600 - 2100,
    'target-gi-elev/pulse': 108 - 88,
    'target-gi-behandler/map': map(104, 68),
    'target-gi-paramediciner/shock': 126 / 90,
    'target-dose-elev/amount': 2 * 4,
    'target-dose-elev/convert': 0.5 * 1000,
    'target-dose-elev/remaining': 10 - 3.5,
    'target-dose-behandler/weight': 0.2 * 60,
    'target-dose-behandler/volume': 12 / 4,
    'target-dose-behandler/dilute': 20 / 10,
    'target-dose-behandler/rate': 120 / 2,
    'target-dose-paramediciner/microgram': (5 * 80) / 1000,
    'target-dose-paramediciner/concentration': 2000 / 20,
    'target-dose-paramediciner/volume': 400 / 100,
    'target-dose-paramediciner/total': ((15 * 40) / 60) * 2,
  };
  for (const s of c.steps)
    if ('answer' in s) {
      const key = c.id + '/' + s.id;
      assert.ok(Math.abs(s.answer - checks[key]) < 1e-7, key + ' expected ' + checks[key] + ', got ' + s.answer);
    }
}

// Fixtures created from main af6ffd1, before the editorial pass.
for (const [caseId, fingerprint] of Object.entries({
  'trauma-01': '864f7b8b',
  'glucose-01': 'fd61d2fc',
  'ekg-block-paramediciner': '73c25411',
  'science-renal-elev': '69dab5f5',
})) {
  const mark = { version: 1 as const, caseId, edition: '2026-12', fingerprint, results: [true, false] };
  const resumed = restoreCaseCheckpoint(mark, patientCases);
  assert.equal(resumed?.legacyCount, 2, caseId);
  assert.deepEqual(resumed?.results, mark.results);
  assert.equal(restoreCaseCheckpoint({ ...mark, fingerprint: 'changed' }, patientCases), null);
}
for (const [id, step] of [
  ['trauma-01', 'compensation-strip'],
  ['pacing-01', 'q3'],
  ['ekg-block-behandler', 'mobitz-reference'],
]) {
  assert.equal(monitorRhythm(id, idOf(id).steps.find((s) => s.id === step) as Step), undefined);
}
const cardiac = idOf('cardiac-01');
assert.equal(priorMeasurements(cardiac, 0).length, 0);
assert.deepEqual(
  priorMeasurements(cardiac, 7).map((m) => m.values.find(([k]) => k === 'BT')?.[1]),
  ['148/86 mmHg', '122/74 mmHg'],
);
assert.equal(sceneAt(idOf('glucose-01'), 0).vitals.Glukose, undefined);

const clip = caseSegments(idOf('glucose-01'))[0];
assert.equal(clipFor(clip, { [clip.assetId]: { text: 'wrong edition', url: '/unavailable' } }), undefined);
const events: string[] = [];
const player = casePlayback(
  (url) => ({
    play: async () => {
      events.push('play ' + url);
    },
    pause: () => events.push('stop ' + url),
    removeAttribute: () => {},
    load: () => {},
    currentTime: 0,
    onended: null,
    onerror: null,
  }),
  (state) => events.push(state),
);
player.play('a');
player.play('a');
player.play('b');
player.stop();
player.stop();
assert.deepEqual(events, [
  'playing',
  'play a',
  'stop a',
  'playing',
  'play a',
  'stop a',
  'playing',
  'play b',
  'stop b',
]);
console.log(
  'Pre-review checkpoint compatibility, independent calculations, ECG separation and stubbed playback lifecycle passed.',
);
