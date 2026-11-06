import { useSyncExternalStore } from "react";
import { storage, type Store } from "../lib/storage";

export function useStore(): Store {
  return useSyncExternalStore(storage.subscribe, storage.getStore);
}
