import { sha256 } from "@noble/hashes/sha2";
import { bytesToHex } from "@noble/hashes/utils";
import { deviceCounters } from "../stats/moduleCounters";
import type { CaseReceipt, Progress } from "./caseProgress";

// A restored checkpoint retains its attempt ID on a different device. Give
// that score its own stable counter in the existing private counter format.
// Neither case names, answered steps nor the raw attempt ID leave this device.
export function caseCounter(caseId: string, receipt: CaseReceipt) {
  const id = "case-" + bytesToHex(sha256(JSON.stringify([caseId, receipt.attemptId])));
  return deviceCounters(id, { cases: { correct: receipt.correct, total: receipt.total } });
}

export function caseCounters(progress: Progress) {
  return Object.entries(progress).flatMap(([caseId, record]) =>
    (record.receipts ?? []).map(row => caseCounter(caseId, row)));
}
