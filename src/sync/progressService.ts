import { onAuthStateChanged, type Auth, type User } from "firebase/auth";
import {
  collection, doc, getDocsFromServer, onSnapshot, writeBatch,
  type Firestore, type Unsubscribe,
} from "firebase/firestore";
import { createProgressRecords, projectProgress, type ProgressOwner, type ProgressRecord, type ProgressStorage } from "../storage/progressRecords";
import type { Flashcard } from "../types/Flashcard";
import type { FlashcardTrainingMode } from "../types/Learning";
import { createProgressEventCache } from "./progressEventCache";
import type { ProgressEvent, SyncedProgress } from "./progressEvents";

export type ProgressSyncState = {
  status: "guest" | "pending" | "syncing" | "synced" | "offline" | "error";
  pendingCount: number;
  lastSyncedAt: string | null;
};

type ProgressView = {
  owner: ProgressOwner;
  ready: boolean;
  progress: SyncedProgress;
  sync: ProgressSyncState;
};

type Session = {
  owner: ProgressOwner;
  revision: number;
  remote: ReturnType<typeof createProgressEventCache>;
  unsubscribe?: Unsubscribe;
  timer?: ReturnType<typeof setTimeout>;
  task?: Promise<void>;
  retry: boolean;
  force: boolean;
  lastConfirmation: number;
};

const DEVICE_ID = "flashmedic_sync_device_id_v1";
const INITIAL_VIEW: ProgressView = {
  owner: null, ready: false, progress: { stats: {}, mistakes: [] },
  sync: { status: "guest", pendingCount: 0, lastSyncedAt: null },
};

export function progressOwner(user: Pick<User, "uid" | "isAnonymous"> | null): ProgressOwner {
  return user && !user.isAnonymous ? user.uid : null;
}

function offline() {
  return typeof navigator !== "undefined" && navigator.onLine === false;
}

function newId() {
  return `${Date.now()}-${globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2)}`;
}

function eventBase(
  type: ProgressEvent["type"],
  deviceId: string,
  occurredAt: string,
  card?: Pick<Flashcard, "id" | "subject" | "topic" | "subtopic">,
): ProgressEvent {
  return {
    schemaVersion: 1, eventId: `${type}-${deviceId}-${newId()}`, type, deviceId,
    cardId: card?.id ?? null, subject: card?.subject ?? null,
    topic: card?.topic ?? null, subtopic: card?.subtopic ?? null,
    occurredAt, known: null, mode: null, seen: null, correct: null, incorrect: null,
    lastSeen: null, mistakeAddedAt: null, mistakeLastReviewedAt: null,
    mistakeIncorrectCount: null, mistakeReviewStatus: null,
  };
}

function baselineEvents(progress: SyncedProgress, deviceId: string, generation: string, occurredAt: string) {
  const mistakes = new Map(progress.mistakes.map(item => [item.cardId, item]));
  const cardIds = new Set([...Object.keys(progress.stats), ...mistakes.keys()]);
  return [...cardIds].map(cardId => {
    const stats = progress.stats[cardId];
    const mistake = mistakes.get(cardId);
    return {
      ...eventBase("baseline", deviceId, stats?.lastSeen ?? mistake?.lastReviewedAt ?? mistake?.addedAt ?? occurredAt, {
        id: cardId, subject: mistake?.subject ?? "Ukendt", topic: mistake?.topic, subtopic: mistake?.subtopic,
      }),
      eventId: `baseline-${deviceId}-${generation}-${encodeURIComponent(cardId)}`,
      seen: stats?.seen ?? 0, correct: stats?.correct ?? 0, incorrect: stats?.incorrect ?? 0,
      lastSeen: stats?.lastSeen ?? null, mistakeAddedAt: mistake?.addedAt ?? null,
      mistakeLastReviewedAt: mistake?.lastReviewedAt ?? null,
      mistakeIncorrectCount: mistake?.incorrectCount ?? null, mistakeReviewStatus: mistake?.reviewStatus ?? null,
    };
  });
}

export function createProgressSync(auth: Auth, db: Firestore, storage: ProgressStorage) {
  const records = createProgressRecords(storage);
  const subscribers = new Set<() => void>();
  let view = INITIAL_VIEW;
  let active: Session | null = null;
  let stopAuth: Unsubscribe | undefined;
  let interval: ReturnType<typeof setInterval> | undefined;
  let channel: BroadcastChannel | undefined;
  let lastActionTime = 0;

  const isCurrent = (session: Session) => active === session && progressOwner(auth.currentUser) === session.owner;
  const eventsRef = (uid: string) => collection(db, "flashmedic_users", uid, "progressEvents");

  function setView(next: ProgressView) {
    view = next;
    for (const subscriber of subscribers) subscriber();
  }

  function publish(session: Session, record: ProgressRecord, sync?: Partial<ProgressSyncState>) {
    if (!isCurrent(session) || record.revision < session.revision) return;
    const updated = record.revision !== session.revision;
    session.revision = record.revision;
    setView({
      owner: session.owner, ready: true,
      progress: updated ? projectProgress(record) : view.progress,
      sync: { ...view.sync, pendingCount: record.pending.length, ...sync },
    });
  }

  function report(session: Session, status: ProgressSyncState["status"]) {
    if (isCurrent(session)) setView({ ...view, sync: { ...view.sync, status } });
  }

  function announce(session: Session, record: ProgressRecord, sync?: Partial<ProgressSyncState>) {
    channel?.postMessage({ owner: session.owner });
    publish(session, record, sync);
  }

  function schedule(session: Session) {
    if (!isCurrent(session) || session.timer !== undefined || session.owner === null) return;
    session.timer = setTimeout(() => {
      session.timer = undefined;
      if (isCurrent(session)) void synchronize(false).catch(() => undefined);
    }, 750);
  }

  function detach(session: Session) {
    const { unsubscribe, owner } = session;
    session.unsubscribe = undefined;
    unsubscribe?.();
    if (owner !== null) session.remote.disconnect(owner);
  }

  function listen(session: Session, owner: string) {
    if (session.unsubscribe) return;
    let authoritative = false;
    const unsubscribe = onSnapshot(eventsRef(owner), { includeMetadataChanges: true }, snapshot => {
      if (!isCurrent(session) || session.unsubscribe !== unsubscribe) return;
      if (snapshot.metadata.fromCache) {
        authoritative = false;
        session.remote.disconnect(owner);
        return;
      }
      if (snapshot.metadata.hasPendingWrites) {
        authoritative = false;
        return;
      }
      const initial = !authoritative;
      authoritative = true;
      const changed = initial ? snapshot.docs : snapshot.docChanges()
        .filter(change => change.type !== "removed").map(change => change.doc);
      const events = changed.map(item => item.data() as ProgressEvent);
      const now = Date.now();
      session.remote.confirmLive(owner, events, now);
      session.lastConfirmation = now;
      if (initial || events.length > 0) {
        void records.confirm(owner, events).then(record => announce(session, record, {
          lastSyncedAt: new Date(now).toISOString(),
          ...(record.pending.length === 0 && !session.task ? { status: "synced" as const } : {}),
        })).catch(() => report(session, "error"));
      }
    }, () => {
      if (session.unsubscribe !== unsubscribe) return;
      detach(session);
    });
    session.unsubscribe = unsubscribe;
  }

  async function runSync(session: Session, owner: string, force: boolean) {
    let record = await records.load(owner);
    if (!isCurrent(session)) return;
    if (offline()) {
      if (session.unsubscribe) detach(session);
      publish(session, record, { status: "offline" });
      return;
    }

    listen(session, owner);
    let contacted = false;
    if (force || record.confirmed === null || session.remote.needsRefresh(owner, Date.now())) {
      const revision = session.remote.revision();
      const snapshot = await getDocsFromServer(eventsRef(owner));
      if (!isCurrent(session)) return;
      const events = snapshot.docs.map(item => item.data() as ProgressEvent);
      session.remote.replace(owner, events, Date.now(), revision);
      record = await records.confirm(owner, events);
      announce(session, record);
      contacted = true;
    }

    // Local confirmation and queue acknowledgement share a transaction. A tab
    // can finish its Firebase write after logout without touching the new owner.
    for (let chunk = record.pending.slice(0, 200); chunk.length > 0; chunk = record.pending.slice(0, 200)) {
      if (!isCurrent(session)) return;
      const batch = writeBatch(db);
      for (const event of chunk) batch.set(doc(eventsRef(owner), event.eventId), event);
      await batch.commit();
      record = await records.confirm(owner, chunk);
      announce(session, record);
      contacted = true;
    }
    const lastSyncedAt = contacted ? new Date().toISOString()
      : session.lastConfirmation ? new Date(session.lastConfirmation).toISOString() : view.sync.lastSyncedAt;
    publish(session, record, { status: "synced", lastSyncedAt });
  }

  async function synchronize(force = true): Promise<void> {
    const session = active;
    const owner = session?.owner;
    if (!session || owner == null || !isCurrent(session)) return;
    if (session.task) {
      session.retry = true;
      session.force ||= force;
      return session.task;
    }

    session.task = (async () => {
      let refresh = force;
      do {
        session.retry = false;
        session.force = false;
        report(session, offline() ? "offline" : "syncing");
        try {
          await runSync(session, owner, refresh);
        } catch (error) {
          report(session, offline() ? "offline" : "error");
          throw error;
        }
        refresh = session.force;
      } while (session.retry && isCurrent(session));
    })();
    try {
      await session.task;
    } finally {
      session.task = undefined;
    }
  }

  function deactivate() {
    const previous = active;
    active = null;
    if (!previous) return;
    detach(previous);
    if (previous.timer !== undefined) clearTimeout(previous.timer);
  }

  function switchOwner(user: User | null) {
    const owner = progressOwner(user);
    if (active?.owner === owner) return;
    deactivate();
    const session: Session = {
      owner, revision: -1, remote: createProgressEventCache(60_000),
      retry: false, force: false, lastConfirmation: 0,
    };
    active = session;
    setView({ ...INITIAL_VIEW, owner, sync: { ...INITIAL_VIEW.sync, status: owner === null ? "guest" : "syncing" } });
    void records.load(owner)
      .then(record => {
        publish(session, record);
        if (owner !== null && isCurrent(session)) return synchronize(false);
      })
      .catch(() => report(session, "error"));
  }

  const online = () => void synchronize(true).catch(() => undefined);

  function start() {
    if (stopAuth) return;
    stopAuth = onAuthStateChanged(auth, switchOwner);
    interval = setInterval(() => void synchronize(false).catch(() => undefined), 30_000);
    if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
      window.addEventListener("online", online);
      if (typeof BroadcastChannel !== "undefined") {
        channel = new BroadcastChannel("flashmedic-progress");
        channel.onmessage = ({ data }) => {
          const session = active;
          if (!session || data?.owner !== session.owner || !isCurrent(session)) return;
          void records.load(session.owner).then(record => publish(session, record, {
            ...(record.pending.length > 0 && !session.task
              ? { status: offline() ? "offline" as const : "pending" as const } : {}),
          })).catch(() => report(session, "error"));
        };
      }
    }
  }

  function stop() {
    stopAuth?.();
    stopAuth = undefined;
    if (interval !== undefined) clearInterval(interval);
    if (typeof window !== "undefined" && typeof window.removeEventListener === "function") {
      window.removeEventListener("online", online);
    }
    channel?.close();
    channel = undefined;
    deactivate();
    setView(INITIAL_VIEW);
  }

  async function deviceId() {
    return await storage.getItem(DEVICE_ID) ?? await storage.updateItem(DEVICE_ID, raw => raw ?? newId());
  }

  async function saveAction(
    owner: ProgressOwner,
    action: (device: string, occurredAt: string) => ProgressEvent[],
  ) {
    const session = active;
    if (!session || session.owner !== owner || !isCurrent(session)) return;
    // Capture the owner and the answer time before touching asynchronous storage.
    lastActionTime = Math.max(lastActionTime + 1, Date.now());
    const time = new Date(lastActionTime).toISOString();
    try {
      const record = await records.append(owner, action(await deviceId(), time));
      announce(session, record, { status: owner === null ? "guest" : offline() ? "offline" : "pending" });
      schedule(session);
    } catch (error) {
      report(session, "error");
      throw error;
    }
  }

  return {
    start, stop, synchronize,
    view: () => view,
    initialView: () => INITIAL_VIEW,
    subscribe(listener: () => void) {
      subscribers.add(listener);
      return () => { subscribers.delete(listener); };
    },
    recordAttempt(owner: ProgressOwner, card: Flashcard, known: boolean, mode: FlashcardTrainingMode) {
      return saveAction(owner, (device, time) => [{ ...eventBase("attempt", device, time, card), known, mode }]);
    },
    reset(owner: ProgressOwner) {
      return saveAction(owner, (device, time) => [eventBase("reset", device, time)]);
    },
    clearMistakes(owner: ProgressOwner, ids: readonly string[]) {
      return saveAction(owner, (device, time) => ids.map(id =>
        eventBase("mistake_clear", device, time, { id, subject: "Ukendt" })));
    },
    async exportProgress(owner: ProgressOwner) {
      const session = active;
      if (!session || session.owner !== owner || !isCurrent(session)) throw new Error("Account changed");
      const record = await records.load(owner);
      if (!isCurrent(session)) throw new Error("Account changed");
      return projectProgress(record);
    },
    async importProgress(owner: ProgressOwner, scope: SyncedProgress, identity: { generation: string; occurredAt: string }) {
      const session = active;
      if (!session || session.owner !== owner || !isCurrent(session)) throw new Error("Account changed");
      const events = baselineEvents(scope, "backup-import-v2", identity.generation, identity.occurredAt);
      const record = owner === null ? await records.importGuest(identity.generation, events) : await records.append(owner, events);
      announce(session, record);
      schedule(session);
    },
  };
}
