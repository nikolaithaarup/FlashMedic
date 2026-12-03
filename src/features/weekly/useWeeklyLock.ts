// src/features/weekly/useWeeklyLock.ts
import { useEffect, useState } from "react";

import { appStorage } from "../../storage/appStorage";

const DEV_IGNORE_KEY = "weekly_dev_ignoreLocks";

type WeeklyLockOptions = {
  allowDevOverride?: boolean;
  refreshToken?: number;
  owner?: string | null;
};

export type WeeklyLockStorage = Pick<
  typeof appStorage,
  "getItem" | "setItem"
>;

export type WeeklyLockKind = "mcq" | "match" | "word";
export type WeeklyAttemptEvent = "view" | "start" | "complete" | "abandon";

export function getWeeklyLockKey(kind: WeeklyLockKind, weekKey: string) {
  return `weekly_lock_${kind}_${weekKey}`;
}

export function scopedWeeklyLockKey(storageKey: string, owner: string | null) {
  const scope = owner === null ? "guest" : "account:" + encodeURIComponent(owner);
  return "flashmedic:weekly-lock:v2:" + scope + ":" + storageKey;
}

export function applyWeeklyAttemptEvent(
  locked: boolean,
  event: WeeklyAttemptEvent,
) {
  return locked || event !== "view";
}

export function shouldIgnoreWeeklyLocks(
  allowDevOverride: boolean,
  storedDevOverride: boolean,
) {
  return allowDevOverride && storedDevOverride;
}

export async function readWeeklyAttemptLock(
  storage: WeeklyLockStorage,
  storageKey: string,
) {
  return (await storage.getItem(storageKey)) === "1";
}

export async function persistWeeklyAttemptLock(
  storage: WeeklyLockStorage,
  storageKey: string,
) {
  await storage.setItem(storageKey, "1");
}

export function useWeeklyLock(
  storageKey: string,
  { allowDevOverride = false, refreshToken = 0, owner = null }: WeeklyLockOptions = {},
) {
  const scopedKey = scopedWeeklyLockKey(storageKey, owner);
  const [result, setResult] = useState<{ key: string; locked: boolean }>();
  const [ignoreLocks, setIgnoreLocks] = useState(false);
  const loaded = result?.key === scopedKey;
  const rawLocked = loaded ? result.locked : false;

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [v, ig] = await Promise.all([
          readWeeklyAttemptLock(appStorage, scopedKey),
          appStorage.getItem(DEV_IGNORE_KEY),
        ]);
        if (!active) return;
        setResult({ key: scopedKey, locked: v });
        setIgnoreLocks(ig === "1");
      } catch {
        if (active) setResult({ key: scopedKey, locked: false });
      }
    })();
    return () => {
      active = false;
    };
  }, [refreshToken, scopedKey]);

  const effectiveIgnoreLocks = shouldIgnoreWeeklyLocks(
    allowDevOverride,
    ignoreLocks,
  );

  // ✅ In dev mode, locking is a no-op
  const lock = async () => {
    if (effectiveIgnoreLocks) return;
    setResult({ key: scopedKey, locked: true });
    await persistWeeklyAttemptLock(appStorage, scopedKey);
  };

  // ✅ Allow unlock always (useful for debugging)
  const unlock = async () => {
    setResult({ key: scopedKey, locked: false });
    await appStorage.removeItem(scopedKey);
  };

  const setIgnore = async (on: boolean) => {
    setIgnoreLocks(on);
    if (on) await appStorage.setItem(DEV_IGNORE_KEY, "1");
    else await appStorage.removeItem(DEV_IGNORE_KEY);
  };

  const locked = effectiveIgnoreLocks ? false : rawLocked;

  return {
    locked,
    rawLocked,
    ignoreLocks: effectiveIgnoreLocks,
    loaded,
    lock,
    unlock,
    setIgnore,
  };
}
