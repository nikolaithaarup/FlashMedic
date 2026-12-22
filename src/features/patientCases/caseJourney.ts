import type { Option, PatientCase, Step } from './caseEngine';
import { currentVitals } from './caseEngine';
import { monitorReadings, monitorRhythm } from './patientMonitorModel';

export type Briefing = 'dispatch' | 'arrival';
export type SegmentKind = Briefing | 'update' | 'debrief';
export type CaseSegment = {
  id: string;
  kind: SegmentKind;
  assetId: string;
  text: string;
  /** Number of questions the learner must have left via Next. */
  after: number;
  stepId?: string;
};

// Stable across edits to neighbouring segments. A reviewed asset must ALSO
// match the exact text. Never resolve a recording by case/step ID alone.
function seedOf(text: string, seed = 2166136261) {
  let h = seed;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}
function segment(c: PatientCase, kind: SegmentKind, text: string, after: number, stepId?: string): CaseSegment {
  const clean = text.trim().normalize('NFC');
  return {
    id: [c.id, kind, stepId].filter(Boolean).join('/'),
    kind,
    text: clean,
    after,
    stepId,
    assetId: 'da-v1-' + seedOf(clean).toString(36) + '-' + seedOf(clean, 5381).toString(36),
  };
}
export function caseSegments(c: PatientCase): CaseSegment[] {
  return [
    ...(c.dispatch ? [segment(c, 'dispatch', c.dispatch, 0)] : []),
    segment(c, 'arrival', c.intro, 0),
    ...c.steps.flatMap((step, i) => (step.update ? [segment(c, 'update', step.update, i, step.id)] : [])),
    segment(c, 'debrief', c.takeaway, c.steps.length),
  ];
}

// The player gets only the unlocked segments for this page. The debrief
// remains a separate opt-in clip, even when case audio is enabled.
export function sceneAt(c: PatientCase, page: Briefing | number) {
  const segments = caseSegments(c);
  if (typeof page === 'string') {
    const current = segments.find((s) => s.kind === page);
    if (!current) throw new RangeError('Missing case briefing');
    return { current, history: segments.slice(0, segments.indexOf(current)), vitals: {}, hasMonitor: false };
  }
  if (!Number.isInteger(page) || page < 0 || page > c.steps.length) throw new RangeError('Invalid case position');
  const step = c.steps[page];
  const current = segments.find((s) => (step ? s.kind === 'update' && s.stepId === step.id : s.kind === 'debrief'));
  const history = segments.filter((s) => s.kind !== 'debrief' && s.after <= page && s !== current);
  const vitals = step ? currentVitals(c, page) : {};
  const hasMonitor = Boolean(
    step && (Object.values(monitorReadings(vitals)).some(Boolean) || monitorRhythm(c.id, step)),
  );
  return { current, history, vitals, hasMonitor };
}

// Keep options stationary while answering and on resume. Do not silently use
// the authored correct sequence as the initial order or line up every pair.
export function presentStep(c: PatientCase, step: Step): Step {
  let state = seedOf([c.id, step.id, c.edition].join('/'));
  function mix(options: Option[], aligned?: string[]) {
    const copy = [...options];
    for (let i = copy.length - 1; i > 0; i--) {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      const j = Math.floor((state / 4294967296) * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    if (aligned && copy.length > 1 && copy.every((o, i) => o.id === aligned[i])) copy.push(copy.shift()!);
    return copy;
  }
  switch (step.kind) {
    case 'match':
      return {
        ...step,
        right: mix(
          step.right,
          step.left.map((l) => step.correct[l.id]),
        ),
      };
    case 'choice':
    case 'multi':
    case 'clues':
    case 'order':
      return { ...step, options: mix(step.options, step.kind === 'order' ? step.correct : undefined) };
    default:
      return step;
  }
}

export function segmentLabel(c: PatientCase, s: CaseSegment) {
  if (s.kind === 'dispatch') return 'Melding';
  if (s.kind === 'arrival') return c.dispatch ? 'Ankomst' : 'Opgave';
  if (s.kind === 'debrief') return 'Afrunding';
  if (!c.dispatch) return 'Nye oplysninger';
  return c.steps[s.after]?.vitalsUpdate && s.after > 0 ? 'Nye fund' : 'Undersøgelse';
}

export function casePhase(c: PatientCase, index: number) {
  if (!c.dispatch) return 'Øvelse';
  const step = c.steps[index];
  if (
    index > 0 &&
    (Object.keys(step.vitalsUpdate ?? {}).some((key) => key in currentVitals(c, index - 1)) ||
      /reassess|recheck|response|flow-repeat|post-conversion|organized-after|flow-follow/.test(step.id))
  )
    return 'Revurdering';
  if (/handover|handoff/.test(step.id)) return 'Overlevering';
  if (step.kind === 'number' || step.kind === 'scale' || step.kind === 'model') return 'Beregning';
  if (step.kind === 'hotspot') return step.diagram === 'ecg' ? 'EKG' : 'Anatomi';
  if (step.imageKey) return 'EKG-vurdering';
  return index === 0 ? 'Undersøgelse' : 'Klinisk vurdering';
}

export type PriorMeasurement = { at: number; values: [string, string][] };
// Keep actual earlier observations, never a backfilled snapshot of later readings.
export function priorMeasurements(c: PatientCase, index: number): PriorMeasurement[] {
  const points = [
    { at: 0, values: { ...c.vitals, ...c.steps[0]?.vitalsUpdate } },
    ...c.steps.slice(1, index + 1).map((s, i) => ({ at: i + 1, values: s.vitalsUpdate ?? {} })),
  ]
    .map((p) => ({
      at: p.at,
      values: Object.entries(p.values).filter(([k, v]) => Object.values(monitorReadings({ [k]: v })).some(Boolean)),
    }))
    .filter((p) => p.values.length);
  return points.slice(0, -1);
}
