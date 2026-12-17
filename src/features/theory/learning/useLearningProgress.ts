import { useCallback, useEffect, useRef, useState } from "react";
import { appStorage } from "../../../storage/appStorage";
import { applyProgressAction, decodeLearningProgress, emptyProgress, learningProgressKey, type ProgressAction } from "./progress";
import type { LearningProgress } from "./types";
import type { learningConnector, SyncStatus } from "./learningSync";

type Connector = ReturnType<typeof learningConnector>;
export function useLearningProgress(owner: string | null, connect?: Connector) {
  const sync = useRef<ReturnType<Connector> | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("local");
  const [record, setRecord] = useState<{ owner: string | null; progress: LearningProgress; status: "loading" | "ready" | "error" }>({ owner, progress: emptyProgress(), status: "loading" });
  const [saveError, setSaveError] = useState(false);
  const [retry, setRetry] = useState(0);
  const epoch = useRef(0);
  const currentOwner = useRef(owner);
  currentOwner.current = owner;
  useEffect(() => {
    const generation = ++epoch.current;
    setRecord({ owner, progress: emptyProgress(), status: "loading" });
    setSaveError(false);
    setSyncStatus("local");
    if (!owner) return;
    appStorage.getItem(learningProgressKey(owner)).then(raw => {
      if (epoch.current !== generation) return;
      const current = () => epoch.current === generation && currentOwner.current === owner;
      const show = (value: string | null) => {
        if (current()) setRecord({ owner, progress: decodeLearningProgress(value), status: "ready" });
      };
      show(raw);
      if (connect && current()) sync.current = connect(owner, appStorage, show, value => {
        if (current()) setSyncStatus(value);
      });
    }).catch(() => {
      if (epoch.current === generation) setRecord({ owner, progress: emptyProgress(), status: "error" });
    });
    return () => {
      epoch.current = generation + 1;
      sync.current?.stop();
      sync.current = null;
    };
  }, [owner, retry, connect]);
  const status = record.owner === owner ? record.status : "loading";
  const progress = record.owner === owner ? record.progress : emptyProgress();
  const generation = epoch.current;
  const save = useCallback(async (action: ProgressAction): Promise<boolean> => {
    if (!owner || status !== "ready" || epoch.current !== generation || currentOwner.current !== owner) return false;
    try {
      const raw = await appStorage.updateItem(learningProgressKey(owner), current => applyProgressAction(current, action));
      if (epoch.current === generation && currentOwner.current === owner) {
        setRecord({ owner, progress: decodeLearningProgress(raw), status: "ready" });
        setSaveError(false);
        sync.current?.saved();
      }
      return epoch.current === generation && currentOwner.current === owner;
    } catch {
      if (epoch.current === generation && currentOwner.current === owner) setSaveError(true);
      return false;
    }
  }, [owner, status, generation]);
  const visibleSync: SyncStatus = record.owner === owner ? syncStatus : "local";
  return { progress, status, syncStatus: visibleSync, saveError, save, reload: () => setRetry(value => value + 1) };
}
