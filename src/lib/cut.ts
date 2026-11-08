import { CUT_KEY_STEP, CUT_THRESHOLD } from "../config";

const clamp = (value: number) => Math.min(Math.max(value, 0), 1);

/** How far a drag has moved the scissors, from 0 to 1. `travel` is the handle's full run in pixels. */
export function dragProgress(start: number, deltaX: number, travel: number): number {
  if (!(travel > 0)) return clamp(start);
  return clamp(start + deltaX / travel);
}

/** The arrow keys move the scissors one step. Any other key changes nothing, so no key jumps to the end. */
export function keyProgress(current: number, key: string): number {
  if (key === "ArrowRight" || key === "ArrowUp") return clamp(current + CUT_KEY_STEP);
  if (key === "ArrowLeft" || key === "ArrowDown") return clamp(current - CUT_KEY_STEP);
  return current;
}

export function isCut(progress: number): boolean {
  return progress >= CUT_THRESHOLD;
}
