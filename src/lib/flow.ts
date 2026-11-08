import { COURSE_STEP_COUNT } from "../config";
import type { Store } from "./storage";

export type HomeState = "new" | "inProgress" | "medal";

export function homeState(store: Store): HomeState {
  if (store.medal) return "medal";
  const p = store.progress;
  const started = p.coldTestDone || p.courseStep > 0 || p.timeSpentMs > 0 || store.attempts.length > 0;
  return started ? "inProgress" : "new";
}

/** True when an exam attempt has passed but no medal has been signed yet. */
export function hasUnsignedPass(store: Store): boolean {
  return !store.medal && store.attempts.some((a) => a.kind === "exam" && a.passed === true);
}

/** True once the last Exam is passed: the time on the skill stops growing for good. */
export function clockStopped(store: Store): boolean {
  return store.medal !== null || hasUnsignedPass(store);
}

/** The slide to open for a stored courseStep (slides finished). A finished Course opens on its last slide. */
export function courseSlideIndex(courseStep: number): number {
  return Math.min(Math.max(courseStep, 0), COURSE_STEP_COUNT - 1);
}

/** Records a finished slide. Progress never goes down when the user moves back and forward again. */
export function completeCourseSlide(store: Store, index: number): Store {
  const courseStep = Math.max(store.progress.courseStep, Math.min(index + 1, COURSE_STEP_COUNT));
  return { ...store, progress: { ...store.progress, courseStep } };
}

/** True once every Course slide is finished: the student's status is now Practice. */
export function courseFinished(store: Store): boolean {
  return store.progress.coldTestDone && store.progress.courseStep >= COURSE_STEP_COUNT;
}

/** Sends the Course back to its first slide. Time spent and the Baseline are kept. */
export function restartCourse(store: Store): Store {
  return { ...store, progress: { ...store.progress, courseStep: 0 } };
}

/** Stopping drops an unfinished Course back to its first slide. A finished Course stays finished. */
export function stopCourse(store: Store): Store {
  return courseFinished(store) ? store : restartCourse(store);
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
