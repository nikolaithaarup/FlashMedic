import { useEffect, useRef, useState } from "react";
import { appStorage } from "../../storage/appStorage";
import { createKeyedSerialExecutor } from "../../sync/serialExecutor";
import { stations } from "./catalogue";
import { decode, progressKey, update, type Progress, type Draw, type RecordCard } from "./engine";

const enqueue = createKeyedSerialExecutor();

// The host remounts this hook on every owner change. Pending transactions carry
// their original key even if a different account opens the page before commit.
export function usePractice(owner: string) {
  const key = progressKey(owner);
  const [data, setData] = useState<Progress>();
  const [error, setError] = useState(false);
  const current = useRef<Progress>({ cards: {} });
  useEffect(() => {
    let alive = true;
    enqueue(key, async () => decode(await appStorage.getItem(key), stations))
      .then((saved) => {
        if (alive) {
          current.current = saved;
          setData(saved);
        }
      })
      .catch(() => {
        if (alive) {
          setError(true);
          setData(current.current);
        }
      });
    return () => {
      alive = false;
    };
  }, [key]);
  function commit(next: Progress, no?: number) {
    const before = current.current;
    current.current = next;
    setData(next);
    if (!error)
      void enqueue(key, () =>
        appStorage.updateItem(key, (raw) => update(raw, stations, before, next, no)),
      ).catch(() => setError(true));
  }
  function save(no: number, card: RecordCard) {
    commit({ ...current.current, last: no, cards: { ...current.current.cards, [no]: card } }, no);
  }
  function saveDraw(draw: Draw) {
    commit({ ...current.current, draw });
  }
  return { data, error, save, saveDraw };
}
