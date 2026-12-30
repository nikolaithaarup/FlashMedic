import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "../../firebase/firebase";
import { appStorage } from "../../storage/appStorage";
import { loadPendingWeeklyResults } from "../../storage/weeklyPendingResults";
import {
  claimWeeklyAttempt, ownsWeeklyAttempt, parseWeeklyLockKey, persistWeeklyAttemptLock,
  readWeeklyAttemptLock, scopedWeeklyLockKey, shouldIgnoreWeeklyLocks,
} from "./weeklyLockModel";

export * from "./weeklyLockModel";

const DEV_IGNORE_KEY = "weekly_dev_ignoreLocks";
const currentOwner = () => auth.currentUser && !auth.currentUser.isAnonymous ? auth.currentUser.uid : null;

type WeeklyLockOptions = { allowDevOverride?: boolean; refreshToken?: number };
type Result = { key: string; locked: boolean; failed?: boolean };

export function useWeeklyLock(
  storageKey: string,
  { allowDevOverride = false, refreshToken = 0 }: WeeklyLockOptions = {},
) {
  // Like useWeeklySubmission, bind this run at mount. The parent keys the
  // screen by profile. A timer may render once between an Auth change and
  // unmount and must never acquire a lock for the next account.
  const [owner] = useState(() => currentOwner());
  const scopedKey = scopedWeeklyLockKey(storageKey, owner);
  const [result, setResult] = useState<Result>();
  const [ignoreLocks, setIgnoreLocks] = useState(false);
  const loaded = owner === currentOwner() && result?.key === scopedKey;
  const rawLocked = loaded && result.locked;

  useEffect(() => {
    let active = true;
    const stops: (() => void)[] = [];
    const current = () => active && owner === currentOwner();
    const publish = (locked: boolean, failed = false) => {
      if (current()) setResult({ key: scopedKey, locked, failed });
    };
    void (async () => {
      const [local, dev, pending] = await Promise.all([
        readWeeklyAttemptLock(appStorage, scopedKey),
        appStorage.getItem(DEV_IGNORE_KEY),
        owner ? loadPendingWeeklyResults() : [],
      ]);
      if (!current()) return;
      setIgnoreLocks(dev === "1");
      if (local) return publish(true);
      const recover = () => {
        publish(true);
        void persistWeeklyAttemptLock(appStorage, scopedKey).catch(() => publish(true, true));
      };
      if (ownsWeeklyAttempt(storageKey, owner, pending)) return recover();
      const parsed = parseWeeklyLockKey(storageKey);
      if (!owner || !parsed || allowDevOverride) return publish(false);

      // Server-owned leaderboard entries include a game even at zero points.
      // Keep listening across reconnects. A missing cache entry proves nothing.
      let resolved = false;
      const waiting = new Set(["weekly_leaderboards", "weekly_results"]);
      const available = () => {
        if (resolved) return;
        resolved = true;
        publish(false);
      };
      function checked(collection: string) {
        waiting.delete(collection);
        if (!waiting.size) available();
      }
      for (const collection of [...waiting]) {
        const ref = doc(db, collection, parsed.week, "users", owner);
        stops.push(onSnapshot(ref, { includeMetadataChanges: true }, snapshot => {
          if (!current() || snapshot.metadata.hasPendingWrites) return;
          const row = snapshot.data();
          if (ownsWeeklyAttempt(storageKey, owner, [],
            collection === "weekly_leaderboards" ? row : undefined,
            collection === "weekly_results" ? row : undefined,
          )) {
            resolved = true;
            recover();
          } else if (!snapshot.metadata.fromCache) checked(collection);
        }, () => checked(collection)));
      }
      // A network outage cannot prevent offline play. The score endpoint
      // independently enforces one accepted submission per account/week/game.
      if (typeof navigator !== "undefined" && navigator.onLine === false) available();
      const timeout = setTimeout(available, 3500);
      stops.push(() => clearTimeout(timeout));
    })().catch(() => publish(false, true));
    return () => {
      active = false;
      for (const stop of stops) stop();
    };
  }, [allowDevOverride, owner, refreshToken, scopedKey, storageKey]);

  const effectiveIgnoreLocks = shouldIgnoreWeeklyLocks(allowDevOverride, ignoreLocks);
  const lock = async (start = false) => {
    if (effectiveIgnoreLocks) return true;
    if (owner !== currentOwner()) return false;
    const won = start
      ? await claimWeeklyAttempt(appStorage, scopedKey, () => owner === currentOwner())
      : await persistWeeklyAttemptLock(appStorage, scopedKey).then(() => true);
    if (owner !== currentOwner()) return false;
    setResult({ key: scopedKey, locked: true });
    return won;
  };

  const unlock = async () => {
    if (!allowDevOverride || owner !== currentOwner()) return;
    await appStorage.removeItem(scopedKey);
    setResult({ key: scopedKey, locked: false });
  };

  const setIgnore = async (on: boolean) => {
    if (!allowDevOverride) return;
    setIgnoreLocks(on);
    if (on) await appStorage.setItem(DEV_IGNORE_KEY, "1");
    else await appStorage.removeItem(DEV_IGNORE_KEY);
  };

  return {
    locked: effectiveIgnoreLocks ? false : rawLocked, rawLocked, ignoreLocks: effectiveIgnoreLocks,
    loaded: loaded && !result.failed, failed: loaded && !!result.failed, lock, unlock, setIgnore,
  };
}
