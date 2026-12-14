import { useCallback, useEffect, useRef, useState } from "react";
import { appStorage } from "../../../storage/appStorage";
import { applyProgressAction, decodeLearningProgress, emptyProgress, learningProgressKey, type ProgressAction } from "./progress";
import type { LearningProgress } from "./types";

export function useLearningProgress(owner: string) {
  const [record, setRecord] = useState<{ owner: string; progress: LearningProgress; status: "loading" | "ready" | "error" }>({ owner, progress: emptyProgress(), status: "loading" });
  const [saveError, setSaveError] = useState(false);
  const [retry, setRetry] = useState(0);
  const epoch = useRef(0);
  const currentOwner = useRef(owner);
  currentOwner.current = owner;
  useEffect(() => {
    const generation = ++epoch.current;
    setRecord({ owner, progress: emptyProgress(), status: "loading" });
    setSaveError(false);
    appStorage.getItem(learningProgressKey(owner)).then(raw => {
      if (epoch.current === generation) setRecord({ owner, progress: decodeLearningProgress(raw), status: "ready" });
    }).catch(() => {
      if (epoch.current === generation) setRecord({ owner, progress: emptyProgress(), status: "error" });
    });
    return () => { epoch.current = generation + 1; };
  }, [owner, retry]);
  const status = record.owner === owner ? record.status : "loading";
  const progress = record.owner === owner ? record.progress : emptyProgress();
  const save = useCallback(async (action: ProgressAction): Promise<boolean> => {
    if (status !== "ready" || currentOwner.current !== owner) return false;
    const generation = epoch.current;
    try {
      const raw = await appStorage.updateItem(learningProgressKey(owner), current => applyProgressAction(current, action));
      if (epoch.current === generation && currentOwner.current === owner) {
        setRecord({ owner, progress: decodeLearningProgress(raw), status: "ready" });
        setSaveError(false);
      }
      return epoch.current === generation && currentOwner.current === owner;
    } catch {
      if (epoch.current === generation && currentOwner.current === owner) setSaveError(true);
      return false;
    }
  }, [owner, status]);
  return { progress, status, saveError, save, reload: () => setRetry(value => value + 1) };
}
