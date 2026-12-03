/** Serialize asynchronous mutations per storage key, even after a failed write. */
export function createKeyedSerialExecutor() {
  const pending = new Map<string, Promise<unknown>>();
  return <T>(key: string, operation: () => Promise<T>): Promise<T> => {
    const next = (pending.get(key) ?? Promise.resolve()).catch(() => undefined).then(operation);
    pending.set(key, next);
    const cleanup = () => { if (pending.get(key) === next) pending.delete(key); };
    void next.then(cleanup, cleanup);
    return next;
  };
}
