import type { RhythmId } from '../ekgTraining/game/rhythmModel';
import type { Step } from './caseEngine';
import { liveRhythmForStep } from './caseRhythms';

export type MonitorField = 'pulse' | 'pressure' | 'saturation' | 'respiration' | 'co2' | 'temperature';
const aliases: Record<MonitorField, readonly string[]> = {
  pulse: ['puls', 'hr', 'hf', 'hjertefrekvens'],
  pressure: ['bt', 'nibp', 'blodtryk'],
  saturation: ['spo2', 'saturation', 'iltmætning', 'sat'],
  respiration: ['rf', 'rr', 'respirationsfrekvens'],
  co2: ['etco2', 'petco2', 'et co2'],
  temperature: ['temp', 'temperatur', 'temperature'],
};
const normalize = (key: string) => key.normalize('NFKC').trim().toLowerCase();
export function monitorReadings(vitals: Record<string, string>): Record<MonitorField, string | undefined> {
  const values = Object.entries(vitals);
  return Object.fromEntries(Object.entries(aliases).map(([field, names]) => [
    field, [...values].reverse().find(([key]) => names.includes(normalize(key)))?.[1]?.trim() || undefined,
  ])) as Record<MonitorField, string | undefined>;
}
// Do not turn a separate comparison ECG into the patient's rhythm.
export function monitorRhythm(caseId: string, step: Step): RhythmId | undefined {
  if (step.id === 'mobitz-reference') return undefined;
  return liveRhythmForStep(caseId, step);
}
// Only unambiguous positive measured rates can drive schematic waveforms.
export function measuredRate(value: string | undefined): number | undefined {
  const match = value?.trim().match(/^(\d+(?:[.,]\d+)?)\s*(?:\/\s*min|bpm|min⁻¹)?$/i);
  if (!match) return undefined;
  const rate = Number(match[1].replace(',', '.'));
  return Number.isFinite(rate) && rate > 0 && rate <= 350 ? rate : undefined;
}
