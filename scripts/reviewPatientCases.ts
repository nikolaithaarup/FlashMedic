/**
 * Local QA export. No dialogue, answers, scripts, learner data or network calls.
 * Run via node --import tsx scripts/reviewPatientCases.ts > /tmp/review.json
 */
import { patientCases } from '../src/features/patientCases/cases';
import { monthEdition, monthlyCase } from '../src/features/patientCases/monthlyCase';
import { caseSegments, type SegmentKind } from '../src/features/patientCases/caseJourney';
import { liveRhythmForStep } from '../src/features/patientCases/caseRhythms';
import { getPreviousCase } from '../src/features/patientCases/caseCheckpoint';
import { correctText } from '../src/features/patientCases/caseEngine';

const month = (n: number) => new Date(Date.UTC(2026, 10 + n, 15));
const count = <T extends string>(data: T[]) =>
  Object.fromEntries([...new Set(data)].map((k) => [k, data.filter((x) => x === k).length]));
const texts = new Map<string, string>();
const proposed = new Map<
  string,
  { segment: string; asset: string; kind: SegmentKind; after: number; length: number; editions: string[] }
>();
const rows = patientCases.map((c) => {
  const before = getPreviousCase(c);
  if (!c.review || !before) throw new Error('Review missing for ' + c.id);
  const variants = new Map<string, number>();
  const months = Array.from({ length: 12 }, (_, i) => month(i));
  for (const date of months) {
    const item = monthlyCase(c, date);
    const comparison = JSON.stringify({ ...item, edition: undefined });
    if (!variants.has(comparison)) variants.set(comparison, variants.size + 1);
    const variant = 'V' + variants.get(comparison);
    for (const seg of caseSegments(item)) {
      const key = seg.id + '#' + seg.assetId;
      const existing = texts.get(seg.assetId);
      if (existing !== undefined && existing !== seg.text) throw new Error('Asset collision');
      texts.set(seg.assetId, seg.text);
      if (!proposed.has(key))
        proposed.set(key, {
          segment: seg.id,
          asset: seg.assetId,
          kind: seg.kind,
          after: seg.after,
          length: Array.from(seg.text).length,
          editions: [],
        });
      const entry = proposed.get(key)!;
      if (!entry.editions.includes(variant)) entry.editions.push(variant);
    }
  }
  const edited = c.steps.filter((step, i) => JSON.stringify(before.steps[i]) !== JSON.stringify(step));
  const changed = c.steps.filter(
    (step, i) => step.kind !== before.steps[i].kind || correctText(step) !== correctText(before.steps[i]),
  );
  return {
    id: c.id,
    family: c.familyId ?? c.id,
    level: c.difficulty,
    title: c.title,
    originalTitle: before.title,
    dispatch: Boolean(c.dispatch),
    ...c.review,
    variants: variants.size,
    count: c.steps.length,
    formats: count(c.steps.map((s) => s.kind)),
    updates: c.steps.filter((s) => s.update).length,
    measurements: c.steps.filter((s) => s.vitalsUpdate).length,
    changed: changed.map((s) => s.id),
    edited: edited.length,
    media: [
      ...new Set(
        c.steps.flatMap((s) => [
          ...(s.imageKey ? [s.imageKey] : []),
          ...(liveRhythmForStep(c.id, s) ? ['EKG · simulation'] : []),
          ...(s.kind === 'hotspot' ? ['Figur · ' + s.diagram] : []),
          ...(s.kind === 'model' ? ['Model · ' + s.model] : []),
          ...((s.id === 'volume' && c.id.startsWith('target-dose-')) || (c.id === 'drug-02' && s.id === 'q3')
            ? ['Øvelsesampul og sprøjte']
            : []),
        ]),
      ),
    ],
    sources: c.sources,
  };
});
const segments = [...proposed.values()];
function volume(input: typeof segments) {
  const distinct = [...new Map(input.map((s) => [s.asset, s])).values()];
  const characters = distinct.reduce((sum, s) => sum + s.length, 0);
  return {
    placements: input.length,
    unique: distinct.length,
    characters,
    standard: characters,
    half: Math.ceil(characters * 0.5),
    saved: input.reduce((sum, s) => sum + s.length, 0) - characters,
  };
}
const core = segments.filter((s) => s.kind !== 'debrief');
const inventory = {
  core: volume(core),
  combined: volume(segments),
  perKind: Object.fromEntries(
    ['dispatch', 'arrival', 'update', 'debrief'].map((k) => [k, volume(segments.filter((s) => s.kind === k))]),
  ),
};
const stats = {
  cases: rows.length,
  encounters: new Set(rows.map((r) => r.family)).size,
  levels: count(rows.map((r) => r.level)),
  variants: rows.reduce((a, r) => a + r.variants, 0),
  rotating: rows.filter((r) => r.variants > 1).length,
  steps: rows.reduce((a, r) => a + r.count, 0),
  formats: count(patientCases.flatMap((c) => c.steps.map((s) => s.kind))),
  editions: Array.from({ length: 12 }, (_, i) => monthEdition(month(i)).key),
  references: new Set(rows.flatMap((r) => r.sources.map((s) => s.url))).size,
};
console.log(JSON.stringify({ stats, inventory, rows, segments }, null, 2));
