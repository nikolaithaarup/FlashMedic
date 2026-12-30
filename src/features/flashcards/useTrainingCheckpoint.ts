import { useCallback, useEffect, useRef, useState } from "react";
import { appStorage } from "../../storage/appStorage";
import { createKeyedSerialExecutor } from "../../sync/serialExecutor";
import { parseTrainingCheckpoint, type TrainingCheckpoint } from "./trainingCheckpoint";
const serialize = createKeyedSerialExecutor();
const keyFor = (owner: string) => "flashmedic:training-checkpoint:v1:" + encodeURIComponent(owner);
export function useTrainingCheckpoint(owner: string | null) {
  const [state, setState] = useState<{ owner: string; value: TrainingCheckpoint | null; error: boolean } | null>(null);
  const generation = useRef(0);
  const invalidate = useCallback(() => { generation.current++; }, []);
  useEffect(() => {
    const current = ++generation.current;
    if (!owner) return;
    void serialize(keyFor(owner), async () => {
      const value = parseTrainingCheckpoint(await appStorage.getItem(keyFor(owner)));
      if (generation.current === current) setState({ owner, value, error: false });
    }).catch(() => { if (generation.current === current) setState({ owner, value: null, error: true }); });
    return invalidate;
  }, [owner, invalidate]);
  const write = useCallback((value: TrainingCheckpoint | null) => {
    if (!owner) return;
    const current = ++generation.current;
    setState({ owner, value, error: false });
    void serialize(keyFor(owner), async () => {
      if (value) await appStorage.setItem(keyFor(owner), JSON.stringify(value));
      else await appStorage.removeItem(keyFor(owner));
    }).catch(() => { if (generation.current === current) setState({ owner, value, error: true }); });
  }, [owner]);
  const hasPause = useCallback(async () => {
    if (!owner || (state?.owner === owner && state.error)) throw Error("Unknown checkpoint");
    const key = keyFor(owner);
    // Another tab may have paused since this screen was mounted. Wait for
    // this tab's queued writes before checking the current durable value.
    return serialize(key, async () => (await appStorage.getItem(key)) !== null);
  }, [owner, state]);
  const clear = useCallback(() => write(null), [write]);
  return { value: state?.owner === owner ? state.value : null, error: state?.owner === owner ? state.error : false, save: write, clear, hasPause };
}
