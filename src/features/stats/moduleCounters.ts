import type { ModuleProgress, TrainingModule } from "./moduleProgress";
export type Counter = { correct: number; total: number };
export type DeviceCounters = { version: 1; deviceId: string } & Record<TrainingModule, Counter>;
const modules: TrainingModule[] = ["drug", "ekg", "vgas", "cases"];
export function deviceCounters(deviceId: string, progress: ModuleProgress): DeviceCounters {
  const zero = () => ({ correct: 0, total: 0 });
  return { version: 1, deviceId, drug: progress.drug ?? zero(), ekg: progress.ekg ?? zero(), vgas: progress.vgas ?? zero(), cases: progress.cases ?? zero() };
}
export function dominates(next: DeviceCounters, old: DeviceCounters): boolean {
  return modules.every(module => next[module].correct >= old[module].correct && next[module].total-next[module].correct >= old[module].total-old[module].correct);
}
export function sumDeviceCounters(devices: DeviceCounters[]): ModuleProgress {
  const sum: ModuleProgress = {};
  const unique = new Map<string, DeviceCounters>();
  for (const device of devices) {
    const previous = unique.get(device.deviceId);
    if (!previous || dominates(device, previous)) unique.set(device.deviceId, device);
  }
  for (const device of unique.values()) for (const module of modules) {
    const counter = device[module];
    if (!Number.isSafeInteger(counter?.total) || !Number.isSafeInteger(counter?.correct) || counter.correct < 0 || counter.total < counter.correct) throw new Error("Invalid cloud module counter");
    if (counter.total === 0) continue;
    const previous = sum[module] ?? { correct: 0, total: 0 };
    sum[module] = { correct: previous.correct + counter.correct, total: previous.total + counter.total };
  }
  return sum;
}
