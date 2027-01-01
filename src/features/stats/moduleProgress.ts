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

function compareCounter(local: DeviceCounters, remote: DeviceCounters) {
  const coversLocal = dominates(remote, local);
  const coversRemote = dominates(local, remote);
  if (local.deviceId.startsWith("case-")) return coversLocal && coversRemote ? "same" : "conflict";
  return coversLocal ? "same" : coversRemote ? "update" : "conflict";
}

async function uploadModuleCounters(owner: string, rows?: DeviceCounters[]) {
  if (!canSync(owner)) throw new Error("Module sync unavailable");
  return syncSerial(owner, async () => {
    let conflict = false;
    if (!canSync(owner)) throw new Error("Account changed");
    for (const local of rows ?? await moduleDevices(owner)) {
      if (!canSync(owner)) throw new Error("Account changed");
      const ref = doc(db, "flashmedic_users", owner, "moduleDevices", local.deviceId);
      const outcome = await runTransaction(db, async tx => {
        const current = await tx.get(ref);
        if (!canSync(owner)) throw new Error("Account changed");
        if (current.exists()) {
          const state = compareCounter(local, current.data() as DeviceCounters);
          if (state !== "update") return state;
        }
        tx.set(ref, local);
        return "updated";
      });
      // A second device may have finished the same run between snapshot
      // and transaction. Preserve its score and still flush independent rows.
      if (outcome === "conflict") conflict = true;
    }
    return { conflict };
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
    let conflict = false;
    const pending = rows.filter(row => {
      const remote = known.get(row.deviceId);
      if (!remote) return modules.some(key => row[key].total > 0);
      const state = compareCounter(row, remote);
      if (state === "conflict") conflict = true;
      return state === "update";
    });
    if (pending.length) {
      const result = await uploadModuleCounters(owner, pending);
      if (result.conflict) conflict = true;
      snapshot = await getDocsFromServer(counters);
    }
    if (conflict || !canSync(owner)) return {progress: local, scope: "pending"};
    return { progress: sumDeviceCounters(snapshot.docs.map(item => item.data() as DeviceCounters)), scope: "cloud" };
  } catch {
    // Never discard local progress if cloud rules or connectivity are unavailable.
    return { progress: local, scope: "pending" };
  }
}
