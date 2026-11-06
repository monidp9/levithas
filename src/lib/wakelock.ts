/**
 * Keeps the screen on until the returned function is called.
 * The browser drops the lock whenever the page is hidden, so it is requested
 * again on every return to the page. Fails silently where unsupported.
 */
export function holdWakeLock(): () => void {
  if (typeof navigator === "undefined" || !("wakeLock" in navigator)) return () => {};

  let sentinel: WakeLockSentinel | null = null;
  let active = true;

  const request = async () => {
    if (!active || document.visibilityState !== "visible") return;
    try {
      const s = await navigator.wakeLock.request("screen");
      if (active) sentinel = s;
      else void s.release();
    } catch {
      // Not allowed (low battery, permissions policy): ignore.
    }
  };

  const onVisibility = () => {
    if (document.visibilityState === "visible") void request();
  };

  document.addEventListener("visibilitychange", onVisibility);
  void request();

  return () => {
    active = false;
    document.removeEventListener("visibilitychange", onVisibility);
    if (sentinel) void sentinel.release().catch(() => {});
    sentinel = null;
  };
}
