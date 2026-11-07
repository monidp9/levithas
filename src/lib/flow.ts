import { COURSE_STEP_COUNT } from "../config";
import type { Store } from "./storage";

export type HomeState = "new" | "inProgress" | "medal";

export function homeState(store: Store): HomeState {
  if (store.medal) return "medal";
  const p = store.progress;
  const started = p.coldTestDone || p.courseStep > 0 || store.attempts.length > 0;
  return started ? "inProgress" : "new";
}

/** True when an exam attempt has passed but no medal has been signed yet. */
export function hasUnsignedPass(store: Store): boolean {
  return !store.medal && store.attempts.some((a) => a.kind === "exam" && a.passed === true);
}

/** The route the single primary action on Home leads to. */
export function continueRoute(store: Store): string {
  const p = store.progress;
  if (store.medal) return "/words/exam";
  if (hasUnsignedPass(store)) return "/words/pact";
  if (!p.coldTestDone) return "/words/baseline";
  if (p.courseStep < COURSE_STEP_COUNT) return "/words/course";
  if (!p.practiceDone) return "/words/practice";
  return "/words/exam";
}
