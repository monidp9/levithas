import { useEffect, useRef, useState } from "react";
import { TICK_MS, remainingMs } from "../lib/timer";

/**
 * Remaining milliseconds until endsAt. Recomputed from the clock on every tick
 * and whenever the page becomes visible, so a locked screen cannot drift it.
 * onExpire runs once, as soon as the page sees that time is up.
 */
export function useCountdown(endsAt: number, onExpire: () => void): number {
  const [left, setLeft] = useState(() => remainingMs(endsAt));
  const onExpireRef = useRef(onExpire);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    let fired = false;
    const check = () => {
      const ms = remainingMs(endsAt);
      setLeft(ms);
      if (ms === 0 && !fired) {
        fired = true;
        onExpireRef.current();
      }
    };
    check();
    const id = window.setInterval(check, TICK_MS);
    const onVisibility = () => {
      if (document.visibilityState === "visible") check();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [endsAt]);

  return left;
}
