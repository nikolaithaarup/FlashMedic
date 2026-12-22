import type { PatientCase } from './caseEngine';
import type { Briefing } from './caseJourney';
import { monthlyCase, monthEdition } from './monthlyCase';

export type CaseCheckpoint = {
  version: 1;
  caseId: string;
  edition: string;
  fingerprint: string;
  results: boolean[];
  briefing?: Briefing;
  legacyCount?: number;
};

// Register only the actual catalogue entries paired by the editorial pipeline.
// Never accept an arbitrary changed case based on ID, edition or length alone.
const predecessors = new WeakMap<PatientCase, PatientCase>();
export const getPreviousCase = (current: PatientCase) => predecessors.get(current);
export function registerPredecessor(current: PatientCase, previous: PatientCase) {
  if (
    previous.id !== current.id ||
    previous.steps.length !== current.steps.length ||
    previous.steps.some((step, i) => step.id !== current.steps[i].id)
  ) {
    throw new Error('Review changed checkpoint positions for ' + previous.id);
  }
  predecessors.set(current, previous);
}

function fingerprint(c: PatientCase): string {
  const value = JSON.stringify(c, (key, value) => (key === 'review' ? undefined : value));
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) hash = Math.imul(hash ^ value.charCodeAt(i), 16777619);
  return (hash >>> 0).toString(16);
}
export function createCaseCheckpoint(
  c: PatientCase,
  results: boolean[],
  briefing?: Briefing,
  legacyCount = 0,
): CaseCheckpoint {
  return {
    version: 1,
    caseId: c.id,
    edition: c.edition ?? monthEdition().key,
    fingerprint: fingerprint(c),
    results: [...results],
    briefing,
    legacyCount,
  };
}
export function parseCaseCheckpoint(raw: string | null): CaseCheckpoint | null {
  if (raw === null) return null;
  const x = JSON.parse(raw);
  if (
    !x ||
    x.version !== 1 ||
    typeof x.caseId !== 'string' ||
    typeof x.edition !== 'string' ||
    !/^\d{4}-(0[1-9]|1[0-2])$/.test(x.edition) ||
    typeof x.fingerprint !== 'string' ||
    !Array.isArray(x.results) ||
    x.results.length > 1000 ||
    !x.results.every((r: unknown) => typeof r === 'boolean') ||
    (x.briefing !== undefined && (x.results.length || !['dispatch', 'arrival'].includes(x.briefing))) ||
    (x.legacyCount !== undefined &&
      (!Number.isInteger(x.legacyCount) || x.legacyCount < 0 || x.legacyCount > x.results.length))
  )
    throw new Error('Invalid case checkpoint');
  return x;
}
export function restoreCaseCheckpoint(saved: CaseCheckpoint, cases: readonly PatientCase[]) {
  const original = cases.find((c) => c.id === saved.caseId);
  if (!original) return null;
  const date = new Date(saved.edition + '-15T12:00:00Z');
  if (!Number.isFinite(date.getTime())) return null;
  const c = { ...monthlyCase(original, date), edition: saved.edition };
  if (saved.results.length >= c.steps.length || (saved.briefing === 'dispatch' && !c.dispatch)) return null;
  let legacyCount = saved.legacyCount ?? 0;
  if (fingerprint(c) !== saved.fingerprint) {
    const old = predecessors.get(original);
    if (!old || fingerprint({ ...monthlyCase(old, date), edition: saved.edition }) !== saved.fingerprint)
      return null;
    legacyCount = saved.results.length;
  }
  return { case: c, results: [...saved.results], briefing: saved.briefing, legacyCount };
}
