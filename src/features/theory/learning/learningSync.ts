import { collection, doc, onSnapshot, runTransaction, type Firestore } from "firebase/firestore";
import { learningProgressKey } from "./progress";
import { readLearningDocument, readLearningSnapshot, reconcileLearningProgress, type LearningDocuments } from "./learningSyncModel";

export type SyncStatus = "local" | "pending" | "synced" | "partial" | "unavailable";
type Storage = { updateItem(key: string, mutation: (raw: string | null) => string): Promise<string> };
type Identity = {
  uid: string;
  isAnonymous: boolean;
  getIdTokenResult(): Promise<{ claims: Record<string, unknown> }>;
};
class ConcurrentEdit extends Error {}

export function retryableLearningError(error: unknown) {
  if (error instanceof ConcurrentEdit) return true;
  const code = error && typeof error === "object" && "code" in error ? error.code : null;
  return typeof code === "string" && ["aborted", "unavailable", "deadline-exceeded", "internal",
    "cancelled", "unknown", "auth/network-request-failed"].includes(code);
}

export type LearningSession = {
  readonly currentUser: Identity | null;
  onIdTokenChanged(next: (user: Identity | null) => void): () => void;
};

// A specialist course has its own local record and private cloud collection.
// The main theory catalogue keeps its original location and behaviour.
type LearningScope = {
  records: (db: Firestore, owner: string) => ReturnType<typeof collection>;
  storageKey: (owner: string) => string;
  accepts: (topicId: string) => boolean;
  forkPrefix?: (id: string) => string;
};

export function learningConnector(auth: LearningSession, db: Firestore, scope?: LearningScope) {
  return (owner: string, storage: Storage, onProgress: (raw: string) => void, report: (state: SyncStatus) => void) => {
    let epoch = 0;
    let disposed = false;
    let unsubscribe: (() => void) | undefined;
    let retry: ReturnType<typeof setTimeout> | undefined;
    let retries = 0;
    let flush = () => {};

    function disconnect() {
      ++epoch;
      clearTimeout(retry);
      unsubscribe?.();
      unsubscribe = undefined;
      flush = () => {};
    }

    async function connect(user: Identity | null) {
      if (disposed) return;
      disconnect();
      if (!user || user.uid !== owner || user.isAnonymous || !owner || owner === "local-guest" || owner.includes("/")) {
        report("local");
        return;
      }
      const generation = epoch;
      const active = () => generation === epoch && auth.currentUser === user;
      const check = () => { if (!active()) throw new Error("Guided learning session changed"); };
      const failed = (error: unknown) => {
        if (!active()) return;
        disconnect();
        // Undeployed rules and incompatible schemas cannot be fixed by polling.
        if (!retryableLearningError(error) || retries >= 4) {
          report("unavailable");
          return;
        }
        report("pending");
        retry = setTimeout(() => void connect(auth.currentUser), 1000 * (2 ** retries++));
      };
      report("pending");
      try {
        const { claims } = await user.getIdTokenResult();
        if (!active()) return;
        if (claims.synapse_email_verified !== true || claims.synapse_portal_user_id !== owner) {
          report("local");
          return;
        }
        const records = scope ? scope.records(db, owner) : collection(db, "flashmedic_users", owner, "guidedLearning");
        const storageKey = scope ? scope.storageKey(owner) : learningProgressKey(owner);
        let remote: ReturnType<typeof readLearningSnapshot> | undefined;
        let running = false;
        let dirty = false;

        // The atomic local record itself is the durable outbox. A crash or
        // logout between save and upload needs no second flag to be recovered.
        async function reconcile() {
          if (running || !active() || !remote) return;
          running = true;
          try {
            while (active() && dirty && remote) {
              dirty = false;
              const baseline: ReturnType<typeof readLearningSnapshot> = remote;
              let changed: LearningDocuments = new Map();
              let previous: string | null = null;
              const raw = await storage.updateItem(storageKey, current => {
                check();
                previous = current;
                const next = reconcileLearningProgress(current, baseline.documents, scope?.forkPrefix);
                changed = next.changed;
                for (const key of baseline.blocked) changed.delete(key);
                for (const [key, data] of changed) {
                  if (baseline.blocked.has("t-" + data.topicId) || (scope && !scope.accepts(data.topicId))) {
                    changed.delete(key);
                    baseline.blocked.add(key);
                  }
                }
                return next.raw;
              });
              check();
              if (raw !== previous) onProgress(raw);
              if (!changed.size) {
                if (!dirty && remote === baseline) {
                  retries = 0;
                  report(baseline.blocked.size ? "partial" : "synced");
                }
                continue;
              }

              // Compare the actual server revision inside each transaction.
              // If it changed under us, pull again instead of replacing newer
              // answers or relying on a queued write after an account switch.
              const updates = [...changed];
              for (let index = 0; index < updates.length; index += 30) {
                const batch = updates.slice(index, index + 30);
                await runTransaction(db, async tx => {
                  check();
                  const snapshots = await Promise.all(batch.map(([id]) => tx.get(doc(records, id))));
                  check();
                  for (const [i, snapshot] of snapshots.entries()) {
                    const [id, data] = batch[i];
                    const current = snapshot.exists() ? readLearningDocument(id, snapshot.data()) : undefined;
                    if (JSON.stringify(current) !== JSON.stringify(baseline.documents.get(id))) {
                      throw new ConcurrentEdit();
                    }
                    tx.set(snapshot.ref, data);
                  }
                });
                check();
              }
              // Don't mark synced until the listener confirms a server snapshot.
            }
          } catch (error) { failed(error); }
          finally { running = false; }
        }
        flush = () => {
          if (!active()) return;
          report("pending");
          dirty = true;
          void reconcile();
        };
        unsubscribe = onSnapshot(records, { includeMetadataChanges: true }, snapshot => {
          if (!active()) return;
          if (snapshot.metadata.fromCache || snapshot.metadata.hasPendingWrites) {
            remote = undefined;
            report("pending");
            return;
          }
          try {
            remote = readLearningSnapshot(snapshot.docs.map(item => [item.id, item.data()] as const));
            if (scope) for (const [key, data] of remote.documents) {
              if (!scope.accepts(data.topicId)) {
                remote.documents.delete(key);
                remote.blocked.add(key);
              }
            }
            flush();
          } catch (error) { failed(error); }
        }, failed);
      } catch (error) { failed(error); }
    }

    const reconnect = (user: Identity | null) => { retries = 0; void connect(user); };
    const off = auth.onIdTokenChanged(reconnect);
    const online = () => reconnect(auth.currentUser);
    if (typeof window !== "undefined") window.addEventListener?.("online", online);
    return {
      saved: () => flush(),
      stop() {
        disposed = true;
        off();
        disconnect();
        if (typeof window !== "undefined") window.removeEventListener?.("online", online);
      },
    };
  };
}
