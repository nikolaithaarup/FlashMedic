import { auth, db } from "../firebase/firebase";
import { appStorage } from "../storage/appStorage";
import { createProgressSync } from "./progressService";

export { foldProgressEvents } from "./progressEvents";
export type { ProgressEvent, SyncedProgress } from "./progressEvents";
export { progressOwner, type ProgressSyncState } from "./progressService";

export const progressSync = createProgressSync(auth, db, appStorage);
