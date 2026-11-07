import { useEffect } from "react";
import { holdWakeLock } from "../lib/wakelock";

export function useWakeLock(active: boolean): void {
  useEffect(() => (active ? holdWakeLock() : undefined), [active]);
}
