const DATABASE_NAME = "flashmedic";
const DATABASE_VERSION = 1;
const STORE_NAME = "key-value";

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error("FlashMedic storage upgrade was blocked."));
  });
}

async function runRequest<T>(
  mode: IDBTransactionMode,
  operation: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const database = await openDatabase();
  return await new Promise<T>((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, mode);
    const request = operation(transaction.objectStore(STORE_NAME));
    let result: T;
    request.onsuccess = () => {
      result = request.result;
    };
    transaction.oncomplete = () => {
      database.close();
      resolve(result);
    };
    transaction.onerror = () => {
      database.close();
      reject(transaction.error ?? request.error ?? new Error("FlashMedic storage transaction failed."));
    };
    transaction.onabort = () => {
      database.close();
      reject(transaction.error ?? request.error ?? new Error("FlashMedic storage transaction was aborted."));
    };
  });
}

async function setItems(entries: readonly (readonly [string, string])[]) {
  if (entries.length === 0) return;
  const database = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    for (const [key, value] of entries) store.put(value, key);
    transaction.oncomplete = () => {
      database.close();
      resolve();
    };
    transaction.onerror = () => {
      database.close();
      reject(transaction.error ?? new Error("FlashMedic storage transaction failed."));
    };
    transaction.onabort = () => {
      database.close();
      reject(transaction.error ?? new Error("FlashMedic storage transaction was aborted."));
    };
  });
}

/** Migrate legacy values and update the database in the same transaction. */
async function updateStoredItem<T extends string | null>(
  key: string,
  update: (current: string | null) => T,
): Promise<T> {
  const database = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.get(key);
    let next: T;
    let cause: unknown;
    request.onsuccess = () => {
      try {
        const current = typeof request.result === "string" ? request.result : window.localStorage.getItem(key);
        next = update(current);
        if (next !== null) store.put(next, key);
      } catch (error) {
        cause = error;
        transaction.abort();
      }
    };
    transaction.oncomplete = () => {
      database.close();
      try { window.localStorage.removeItem(key); } catch { /* IndexedDB is authoritative. */ }
      resolve(next);
    };
    transaction.onerror = transaction.onabort = () => {
      database.close();
      reject(cause ?? transaction.error ?? new Error("Atomic storage update failed."));
    };
  });
}
// Backup import is a single transaction over an explicit owner-specific
// allowlist. A malformed record, changed account or full disk aborts it all.
async function updateItems(
  keys: readonly string[],
  merge: (current: ReadonlyMap<string, string | null>) => ReadonlyMap<string, string>,
) {
  if (!keys.length) return;
  if (new Set(keys).size !== keys.length) throw Error("Duplicate backup destination");
  const database = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    const current = new Map<string, string | null>();
    let changed: ReadonlyMap<string, string> | undefined;
    let cause: unknown;
    for (const key of new Set(keys)) {
      const request = store.get(key);
      request.onsuccess = () => {
        try {
          current.set(key, typeof request.result === "string" ? request.result : window.localStorage.getItem(key));
          if (current.size !== keys.length) return;
          changed = merge(current);
          for (const [name, value] of changed) {
            if (!current.has(name) || typeof value !== "string") throw Error("Unexpected backup destination");
            store.put(value, name);
          }
        } catch (error) {
          cause = error;
          transaction.abort();
        }
      };
    }
    transaction.oncomplete = () => {
      database.close();
      for (const key of changed?.keys() ?? []) {
        try { window.localStorage.removeItem(key); } catch { /* IndexedDB is authoritative. */ }
      }
      resolve();
    };
    transaction.onerror = transaction.onabort = () => {
      database.close();
      reject(cause ?? transaction.error ?? new Error("Atomic backup restore failed."));
    };
  });
}
export const appStorage = {
  updateItem: (key: string, update: (current: string | null) => string) => updateStoredItem(key, update),
  async getItem(key: string): Promise<string | null> {
    const stored = await runRequest<IDBValidKey | string | undefined>(
      "readonly",
      (store) => store.get(key),
    );
    if (typeof stored === "string") return stored;

    // AsyncStorage for web historically used localStorage. Migrate lazily so
    // existing web users keep their progress when moving to IndexedDB.
    return updateStoredItem(key, (current) => current);
  },

  async setItem(key: string, value: string) {
    await runRequest("readwrite", (store) => store.put(value, key));
  },

  setItems,
  updateItems,

  async removeItem(key: string) {
    await runRequest("readwrite", (store) => store.delete(key));
    window.localStorage.removeItem(key);
  },

  async getAllKeys(): Promise<readonly string[]> {
    const keys = await runRequest<IDBValidKey[]>("readonly", (store) => store.getAllKeys());
    return keys.filter((key): key is string => typeof key === "string");
  },
};
