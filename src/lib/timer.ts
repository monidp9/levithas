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
