import { useCallback, useEffect, useRef, useState } from "react";
import { appStorage } from "../../../storage/appStorage";
import { applyProgressAction, decodeLearningProgress, emptyProgress, learningProgressKey, type ProgressAction } from "./progress";
import type { LearningProgress } from "./types";
import type { learningConnector, SyncStatus } from "./learningSync";

type Connector = ReturnType<typeof learningConnector>;
export function useLearningProgress(owner: string | null, connect?: Connector) {
  return useProgressRecord(owner ? learningProgressKey(owner) : null, connect, owner);
}

/** Specialist courses can share the atomic local lifecycle without joining the theory sync catalogue. */
export function useProgressRecord(key: string | null, connect?: Connector, syncOwner?: string | null) {
  const sync = useRef<ReturnType<Connector> | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("local");
  const [record, setRecord] = useState<{ key: string | null; progress: LearningProgress; status: "loading" | "ready" | "error" }>({ key, progress: emptyProgress(), status: "loading" });
  const [saveError, setSaveError] = useState(false);
  const [retry, setRetry] = useState(0);
  const epoch = useRef(0);
  const currentKey = useRef(key);
  currentKey.current = key;
  useEffect(() => {
    const generation = ++epoch.current;
    setRecord({ key, progress: emptyProgress(), status: "loading" });
    setSaveError(false);
    setSyncStatus("local");
    if (!key) return;
    appStorage.getItem(key).then(raw => {
      if (epoch.current !== generation) return;
      const current = () => epoch.current === generation && currentKey.current === key;
      const show = (value: string | null) => {
        if (current()) setRecord({ key, progress: decodeLearningProgress(value), status: "ready" });
      };
      show(raw);
      if (connect && syncOwner && current()) sync.current = connect(syncOwner, appStorage, show, value => {
        if (current()) setSyncStatus(value);
      });
    }).catch(() => {
      if (epoch.current === generation) setRecord({ key, progress: emptyProgress(), status: "error" });
    });
    return () => {
      epoch.current = generation + 1;
      sync.current?.stop();
      sync.current = null;
    };
  }, [key, retry, connect, syncOwner]);
  const status = record.key === key ? record.status : "loading";
  const progress = record.key === key ? record.progress : emptyProgress();
  const generation = epoch.current;
  const save = useCallback(async (action: ProgressAction): Promise<boolean> => {
    if (!key || status !== "ready" || epoch.current !== generation || currentKey.current !== key) return false;
    try {
      const raw = await appStorage.updateItem(key, current => applyProgressAction(current, action));
      if (epoch.current === generation && currentKey.current === key) {
        setRecord({ key, progress: decodeLearningProgress(raw), status: "ready" });
        setSaveError(false);
        sync.current?.saved();
      }
      return epoch.current === generation && currentKey.current === key;
    } catch {
      if (epoch.current === generation && currentKey.current === key) setSaveError(true);
      return false;
    }
  }, [key, status, generation]);
  const visibleSync: SyncStatus = record.key === key ? syncStatus : "local";
  return { progress, status, syncStatus: visibleSync, saveError, save, reload: () => setRetry(value => value + 1) };
}
