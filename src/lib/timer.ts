export const TICK_MS = 250;

export function deadline(seconds: number, now: number = Date.now()): number {
  return now + seconds * 1000;
}

export function remainingMs(endsAt: number, now: number = Date.now()): number {
  return Math.max(0, endsAt - now);
}

/** Whole seconds shown to the user: 89.2 s left reads as 90 until it drops below 89. */
export function displaySeconds(ms: number): number {
  return Math.ceil(ms / 1000);
}

/** Elapsed time as MM:SS, or H:MM:SS from one hour on. */
export function formatClock(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const two = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${two(m)}:${two(s)}` : `${two(m)}:${two(s)}`;
}
