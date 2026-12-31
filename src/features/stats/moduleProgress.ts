import { caseCounter, caseCounters } from "../patientCases/caseCounters";
import { decodeProgress, progressKey, type CaseReceipt } from "../patientCases/caseProgress";
import { appStorage } from "../../storage/appStorage";
import { auth, db } from "../../firebase/firebase";
import { collection, doc, getDocsFromServer, runTransaction } from "firebase/firestore";
import { dominates, sumDeviceCounters, type DeviceCounters } from "./moduleCounters";
import { decodeModuleProgress, keyFor, moduleDevices, valid } from "./moduleDevices";
import { createKeyedSerialExecutor } from "../../sync/serialExecutor";
export type TrainingModule = "drug" | "ekg" | "vgas" | "cases";
type ModuleResult = { correct: number; total: number };
export type ModuleProgress = Partial<Record<TrainingModule, ModuleResult>>;
const modules: TrainingModule[] = ["drug", "ekg", "vgas", "cases"];
const syncSerial = createKeyedSerialExecutor();
const canSync = (owner: string) => auth.currentUser?.uid === owner && !auth.currentUser.isAnonymous && (typeof navigator === "undefined" || navigator.onLine !== false);
async function localCounters(owner: string) {
  const [devices, cases] = await Promise.all([moduleDevices(owner), appStorage.getItem(progressKey(owner))]);
  return [...devices, ...caseCounters(decodeProgress(cases))];
}

export async function loadModuleProgress(owner: string): Promise<ModuleProgress> {
  return sumDeviceCounters(await localCounters(owner));
}
export async function recordModuleResult(owner: string, module: TrainingModule, correct: number, total: number) {
  if (!owner || !modules.includes(module) || !valid({ correct, total })) return;
  await appStorage.updateItem(keyFor(owner), raw => {
    const progress = decodeModuleProgress(raw);
    const previous = progress[module] ?? { correct: 0, total: 0 };
    progress[module] = { correct: previous.correct + correct, total: previous.total + total };
    return JSON.stringify(progress);
  });
  if (canSync(owner)) void uploadModuleCounters(owner).catch(() => undefined);
}

// Upload only the new contribution. A later statistics refresh reconciles
// offline or unacknowledged writes, without replaying the old totals.
export function syncCaseReceipt(owner: string, caseId: string, receipt: CaseReceipt) {
  if (canSync(owner)) void uploadModuleCounters(owner, [caseCounter(caseId, receipt)]).catch(() => undefined);
}

async function uploadModuleCounters(owner: string, rows?: DeviceCounters[]): Promise<void> {
  if (!canSync(owner)) throw new Error("Module sync unavailable");
  await syncSerial(owner, async () => {
    if (!canSync(owner)) throw new Error("Account changed");
    for (const local of rows ?? await moduleDevices(owner)) {
      if (!canSync(owner)) throw new Error("Account changed");
      const ref = doc(db, "flashmedic_users", owner, "moduleDevices", local.deviceId);
      await runTransaction(db, async tx => {
        const current = await tx.get(ref);
        if (!canSync(owner)) throw new Error("Account changed");
        if (current.exists()) {
          const remote = current.data() as DeviceCounters;
          if (local.deviceId.startsWith("case-") && !dominates(local, remote)) throw Error("Conflicting case result");
          if (dominates(remote, local)) return;
          if (local.deviceId.startsWith("case-")) throw Error("Conflicting case result");
          if (!dominates(local, remote)) throw new Error("Divergent device counters; local results preserved");
        }
        tx.set(ref, local);
      });
    }
  });
}
export async function loadSyncedModuleProgress(owner: string): Promise<{ progress: ModuleProgress; scope: "local" | "cloud" | "pending" }> {
  const rows = await localCounters(owner);
  const local = sumDeviceCounters(rows);
  if (!canSync(owner)) return { progress: local, scope: auth.currentUser?.uid === owner && !auth.currentUser.isAnonymous ? "pending" : "local" };
  try {
    const counters = collection(db, "flashmedic_users", owner, "moduleDevices");
    let snapshot = await getDocsFromServer(counters);
    if (!canSync(owner)) throw new Error("Account changed");
    const known = new Map(snapshot.docs.map(item => [item.id, item.data() as DeviceCounters]));
    const pending = rows.filter(row => {
      const remote = known.get(row.deviceId);
      if (!remote) return Object.values(row).some(value => typeof value === "object" && value.total > 0);
      if (row.deviceId.startsWith("case-") && !dominates(row, remote)) throw Error("Conflicting case result");
      return !dominates(remote, row);
    });
    if (pending.length) {
      await uploadModuleCounters(owner, pending);
      snapshot = await getDocsFromServer(counters);
    }
    if (!canSync(owner)) throw new Error("Account changed");
    return { progress: sumDeviceCounters(snapshot.docs.map(item => item.data() as DeviceCounters)), scope: "cloud" };
  } catch {
    // Never discard local progress if cloud rules or connectivity are unavailable.
    return { progress: local, scope: "pending" };
  }
}
