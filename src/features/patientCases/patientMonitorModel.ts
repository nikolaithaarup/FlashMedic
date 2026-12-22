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
// Keep observations not supported by the defibrillator (e.g. glucose) in the case.
export function otherCaseObservations(vitals: Record<string,string>): [string,string][] {
  return Object.entries(vitals).filter(([key]) => !Object.values(aliases).some(names => names.includes(normalize(key))));
}
export type MonitorReadout = { primary:string; secondary?:string; unit?:string; qualifier?:string };
export function monitorReadout(field:MonitorField,value?:string):MonitorReadout {
  const defaultUnits:Partial<Record<MonitorField,string>>={pulse:'/min',pressure:'mmHg',saturation:'%',respiration:'/min',temperature:'°C'};
  if(!value) return {primary:'—',unit:defaultUnits[field]};
  if(field==='pressure'){
    const match=value.match(/^(\d+)\s*\/\s*(\d+)(?:\s*(mmHg))?(?:\s+(.+))?$/i);
    if(match) return {primary:match[1],secondary:match[2],unit:match[3],qualifier:match[4]};
  }
  const match=value.match(/^(\d+(?:[.,]\d+)?)\s*(\/\s*min|bpm|min⁻¹|%|mmHg|kPa|°C)(?:\s+(.+))?$/i);
  if(match) return {primary:match[1],unit:match[2],qualifier:match[3]};
  return {primary:value};
}
// Do not turn a separate comparison ECG into the patient's rhythm.
export function monitorRhythm(caseId: string, step: Step): RhythmId | undefined {
  if (step.id === 'mobitz-reference' ||
      (caseId==='pacing-01' && step.id==='q3') ||
      (caseId==='trauma-01' && step.id==='compensation-strip')) return undefined;
  return liveRhythmForStep(caseId, step);
}
// Only unambiguous positive measured rates can drive schematic waveforms.
export function measuredRate(value: string | undefined): number | undefined {
  const match = value?.trim().match(/^(\d+(?:[.,]\d+)?)\s*(?:\/\s*min|bpm|min⁻¹)?$/i);
  if (!match) return undefined;
  const rate = Number(match[1].replace(',', '.'));
  return Number.isFinite(rate) && rate > 0 && rate <= 350 ? rate : undefined;
}
