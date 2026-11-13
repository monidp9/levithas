import { useEffect, useRef, useState } from "react";
import { CLOCK_TICK_MS, TIME_SAVE_MS } from "../config";
import { clockStopped } from "../lib/flow";
import { addTimeSpent, addWhistleTimeSpent, storage, type Store } from "../lib/storage";
import { whistleClockStopped } from "../lib/whistleFlow";
import { useStore } from "./useStore";

/** Where a skill keeps its time on skill, and when that time stops for good. */
export type SkillTime = {
  saved: (store: Store) => number;
  stopped: (store: Store) => boolean;
  add: (store: Store, ms: number) => Store;
};

export const WORDS_TIME: SkillTime = {
  saved: (store) => store.progress.timeSpentMs,
  stopped: clockStopped,
  add: addTimeSpent,
};

export const WHISTLES_TIME: SkillTime = {
  saved: (store) => store.whistles.timeSpentMs,
  stopped: whistleClockStopped,
  add: addWhistleTimeSpent,
};

/**
 * Total time spent on a skill, in ms, counting only while the page is visible.
 * The running session is measured from a timestamp, never by counting ticks, and is
 * saved every few seconds, when the page is hidden, and when the screen closes.
 * Once the last Exam is passed it stops for good and only the saved total remains.
 */
export function useTimeSpent(skill: SkillTime): number {
  const store = useStore();
  const saved = skill.saved(store);
  const stopped = skill.stopped(store);
  const since = useRef<number | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (stopped) return;
    const flush = () => {
      if (since.current === null) return;
      const t = Date.now();
      const elapsed = t - since.current;
      since.current = t;
      storage.update((s) => skill.add(s, elapsed));
    };
    const start = () => {
      if (since.current === null && document.visibilityState === "visible") {
        since.current = Date.now();
        setNow(since.current);
      }
    };
    const stop = () => {
      flush();
      since.current = null;
    };
    const onVisibility = () => (document.visibilityState === "visible" ? start() : stop());

    start();
    const tick = window.setInterval(() => setNow(Date.now()), CLOCK_TICK_MS);
    const save = window.setInterval(flush, TIME_SAVE_MS);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", stop);
    return () => {
      stop();
      window.clearInterval(tick);
      window.clearInterval(save);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", stop);
    };
  }, [skill, stopped]);

  const running = stopped || since.current === null ? 0 : Math.max(0, now - since.current);
  return saved + running;
}
