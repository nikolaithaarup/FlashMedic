import AsyncStorage from "@react-native-async-storage/async-storage";
import { createKeyedSerialExecutor } from "../sync/serialExecutor";
const updateSerial = createKeyedSerialExecutor();

/** Node/test fallback. Metro selects appStorage.native.ts on iOS/Android. */
export const appStorage = {
  updateItem: (key: string, update: (current: string | null) => string) => updateSerial(key, async () => {
    const next = update(await AsyncStorage.getItem(key));
    await AsyncStorage.setItem(key, next);
    return next;
  }),
  getItem: (key: string) => AsyncStorage.getItem(key),
  setItem: (key: string, value: string) => AsyncStorage.setItem(key, value),
  setItems: (entries: readonly (readonly [string, string])[]) =>
    AsyncStorage.multiSet(
      entries.map(([key, value]) => [key, value] as [string, string]),
    ),
  removeItem: (key: string) => AsyncStorage.removeItem(key),
  getAllKeys: () => AsyncStorage.getAllKeys(),
};
