import { appStorage } from "../../storage/appStorage";
import { auth, db } from "../../firebase/firebase";
import { collection, doc, getDocsFromServer, runTransaction } from "firebase/firestore";
import { deviceCounters, dominates, sumDeviceCounters, type DeviceCounters } from "./moduleCounters";
import { createKeyedSerialExecutor } from "../../sync/serialExecutor";
export type TrainingModule = "drug" | "ekg" | "vgas" | "cases";
type ModuleResult = { correct: number; total: number };
export type ModuleProgress = Partial<Record<TrainingModule, ModuleResult>>;
const modules: TrainingModule[] = ["drug", "ekg", "vgas", "cases"];
const serialize = createKeyedSerialExecutor();
const syncSerial = createKeyedSerialExecutor();
const deviceKeyFor = (owner: string) => "flashmedic:module-device:v1:" + encodeURIComponent(owner);
const canSync = (owner: string) => auth.currentUser?.uid === owner && !auth.currentUser.isAnonymous && (typeof navigator === "undefined" || navigator.onLine !== false);
const keyFor = (owner: string) => "flashmedic:module-results:v1:" + encodeURIComponent(owner);
function valid(value: unknown): value is ModuleResult {
  if (!value || typeof value !== "object") return false;
  const item = value as ModuleResult;
  return Number.isSafeInteger(item.correct) && Number.isSafeInteger(item.total) && item.total > 0 && item.correct >= 0 && item.correct <= item.total;
}
export async function loadModuleProgress(owner: string): Promise<ModuleProgress> {
  const raw = await appStorage.getItem(keyFor(owner));
  if (!raw) return {};
  const data = JSON.parse(raw);
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("Invalid module progress");
  const result: ModuleProgress = {};
  for (const module of modules) {
    if (data[module] === undefined) continue;
    if (!valid(data[module])) throw new Error("Invalid module result");
    result[module] = data[module];
  }
  return result;
}
export async function recordModuleResult(owner: string, module: TrainingModule, correct: number, total: number) {
  if (!owner || !modules.includes(module) || !valid({ correct, total })) return;
  await serialize(keyFor(owner), async () => {
    const progress = await loadModuleProgress(owner);
    const previous = progress[module] ?? { correct: 0, total: 0 };
    progress[module] = { correct: previous.correct + correct, total: previous.total + total };
    await appStorage.setItem(keyFor(owner), JSON.stringify(progress));
  });
  if (canSync(owner)) void uploadModuleCounters(owner).catch(() => undefined);
}

async function uploadModuleCounters(owner: string): Promise<void> {
  if (!canSync(owner)) throw new Error("Module sync unavailable");
  await syncSerial(owner, async () => {
    if (!canSync(owner)) throw new Error("Account changed");
    const { deviceId, local } = await (async () => {
      let deviceId = await appStorage.getItem(deviceKeyFor(owner));
      if (!deviceId) {
        deviceId = "device-" + (globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36) + "-" + Math.random().toString(36).slice(2));
        await appStorage.setItem(deviceKeyFor(owner), deviceId);
      }
      return { deviceId, local: deviceCounters(deviceId, await loadModuleProgress(owner)) };
    })();
    if (!canSync(owner)) throw new Error("Account changed");
    const ref = doc(db, "flashmedic_users", owner, "moduleDevices", deviceId);
    await runTransaction(db, async tx => {
      const current = await tx.get(ref);
      if (!canSync(owner)) throw new Error("Account changed");
      if (current.exists()) {
        const remote = current.data() as DeviceCounters;
        if (dominates(remote, local)) return;
        if (!dominates(local, remote)) throw new Error("Divergent device counters; local results preserved");
      }
      tx.set(ref, local);
    });
  });
}
export async function loadSyncedModuleProgress(owner: string): Promise<{ progress: ModuleProgress; scope: "local" | "cloud" | "pending" }> {
  const local = await loadModuleProgress(owner);
  if (!canSync(owner)) return { progress: local, scope: auth.currentUser?.uid === owner && !auth.currentUser.isAnonymous ? "pending" : "local" };
  try {
    await uploadModuleCounters(owner);
    if (!canSync(owner)) throw new Error("Account changed");
    const snapshot = await getDocsFromServer(collection(db, "flashmedic_users", owner, "moduleDevices"));
    if (!canSync(owner)) throw new Error("Account changed");
    return { progress: sumDeviceCounters(snapshot.docs.map(item => item.data() as DeviceCounters)), scope: "cloud" };
  } catch {
    // Never discard local progress if cloud rules or connectivity are unavailable.
    return { progress: local, scope: "pending" };
  }
}
