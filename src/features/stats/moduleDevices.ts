import { appStorage } from "../../storage/appStorage";
import type { ModuleProgress, TrainingModule } from "./moduleProgress";
import { deviceCounters, dominates, sumDeviceCounters, type DeviceCounters } from "./moduleCounters";

type ModuleResult = { correct: number; total: number };
const modules: TrainingModule[] = ["drug", "ekg", "vgas", "cases"];
export const deviceKeyFor = (owner: string) => "flashmedic:module-device:v1:" + encodeURIComponent(owner);
export const keyFor = (owner: string) => "flashmedic:module-results:v1:" + encodeURIComponent(owner);
export const archiveKeyFor = (owner: string) => "flashmedic:module-archive:v1:" + encodeURIComponent(owner);

export function valid(value: unknown): value is ModuleResult {
  if (!value || typeof value !== "object") return false;
  const item = value as ModuleResult;
  return Number.isSafeInteger(item.correct) && Number.isSafeInteger(item.total) && item.total > 0 && item.correct >= 0 && item.correct <= item.total;
}
export function decodeModuleProgress(raw: string | null): ModuleProgress {
  if (!raw) return {};
  const data = JSON.parse(raw);
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("Invalid module progress");
  if (Object.keys(data).some(key => !modules.includes(key as TrainingModule))) throw Error("Unknown module");
  const result: ModuleProgress = {};
  for (const module of modules) {
    if (data[module] === undefined) continue;
    if (!valid(data[module])) throw new Error("Invalid module result");
    result[module] = { correct: data[module].correct, total: data[module].total };
  }
  return result;
}

// A backup retains the original device counters. Replaying a combined total
// as this device's own would add already-synced answers a second time.
export function mergeDevices(...groups: DeviceCounters[][]) {
  const unique = new Map<string, DeviceCounters>();
  for (const list of groups) for (const value of list) {
    if (!value || value.version !== 1 || typeof value.deviceId !== "string"
      || !/^[a-zA-Z0-9-]{16,128}$/.test(value.deviceId) || Object.keys(value).length !== 6) {
      throw Error("Invalid module device");
    }
    for (const module of modules) {
      const row = value[module];
      if (!row || Object.keys(row).length !== 2 || row.total > 10_000_000 ||
          !((row.correct === 0 && row.total === 0) || valid(row))) throw Error("Invalid device result");
    }
    const previous = unique.get(value.deviceId);
    if (!previous || dominates(value, previous)) unique.set(value.deviceId, value);
    else if (!dominates(previous, value)) throw Error("Divergent device counters");
  }
  return [...unique.values()];
}

export function parseDevices(raw: string | null) {
  const parsed = JSON.parse(raw ?? "[]");
  if (!Array.isArray(parsed)) throw Error("Invalid module archive");
  return mergeDevices(parsed);
}

export async function moduleDevices(owner: string): Promise<DeviceCounters[]> {
  const deviceId = await appStorage.updateItem(deviceKeyFor(owner), existing => existing ??
    ("device-" + (globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36) + "-" + Math.random().toString(36).slice(2))));
  const [results, archive] = await Promise.all([appStorage.getItem(keyFor(owner)), appStorage.getItem(archiveKeyFor(owner))]);
  return mergeDevices([deviceCounters(deviceId, decodeModuleProgress(results))], parseDevices(archive));
}

export function restoreDevices(
  owner: string,
  current: ReadonlyMap<string, string | null>,
  imported: DeviceCounters[],
) {
  const active = current.get(deviceKeyFor(owner));
  if (!active) throw Error("Missing device identity");
  const all = mergeDevices(
    [deviceCounters(active, decodeModuleProgress(current.get(keyFor(owner)) ?? null))],
    parseDevices(current.get(archiveKeyFor(owner)) ?? null), imported,
  );
  return new Map([
    [keyFor(owner), JSON.stringify(sumDeviceCounters(all.filter(row => row.deviceId === active)))],
    [archiveKeyFor(owner), JSON.stringify(all.filter(row => row.deviceId !== active))],
  ]);
}
