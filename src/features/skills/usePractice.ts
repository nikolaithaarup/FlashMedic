import { useEffect, useRef, useState } from "react";
import { appStorage } from "../../storage/appStorage";
import { createKeyedSerialExecutor } from "../../sync/serialExecutor";
import { stations } from "./catalogue";
import { blankCard, decode, progressKey, saveCard, type Progress, type RecordCard } from "./engine";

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
  function save(id: string, card: RecordCard) {
    const before = current.current.cards[id] ?? blankCard();
    const next = { last: id, cards: { ...current.current.cards, [id]: card } };
    current.current = next;
    setData(next);
    if (!error)
      void enqueue(key, () =>
        appStorage.updateItem(key, (raw) => saveCard(raw, stations, id, before, card)),
      ).catch(() => setError(true));
  }
  return { data, error, save };
}
