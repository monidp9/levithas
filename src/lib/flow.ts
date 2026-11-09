import { COURSE_STEP_COUNT } from "../config";
import type { Attempt, Store } from "./storage";

export type HomeState = "new" | "inProgress" | "medal";

export const WORDS_PHASES = ["baseline", "course", "practice", "exam"] as const;
export type WordsPhase = (typeof WORDS_PHASES)[number];

/** The Medal's tiers, in order: the first try, the second, then every try after. */
export const MEDAL_TIERS = ["shiny", "silver", "standard"] as const;
export type MedalTier = (typeof MEDAL_TIERS)[number];

/** A Medal's tier, computed from how many Exams it took to reach the attempt that earned it. */
export function medalTier(attempts: readonly Attempt[], examAttemptId: string): MedalTier {
  const exams = attempts.filter((a) => a.kind === "exam");
  const position = exams.findIndex((a) => a.id === examAttemptId);
  return (position >= 0 ? MEDAL_TIERS[position] : undefined) ?? "standard";
}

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

/** True once an Exam is passed. It cannot be taken again after that. */
export function examPassed(store: Store): boolean {
  return store.medal !== null || hasUnsignedPass(store);
}

/** True once the last Exam is passed: the time on the skill stops growing for good. */
export function clockStopped(store: Store): boolean {
  return examPassed(store);
}

/**
 * True when the timeline may lead to a step. The Baseline runs once, so nothing leads back to it;
 * the Course opens after the Baseline, and Practice and the Exam after the Course.
 */
export function stepOpen(store: Store, phase: WordsPhase): boolean {
  if (phase === "baseline") return false;
  if (phase === "course") return store.progress.coldTestDone;
  return courseFinished(store);
}

/** The slide to open for a stored courseStep (slides finished). A finished Course opens again from the start. */
export function courseSlideIndex(courseStep: number): number {
  return courseStep >= COURSE_STEP_COUNT ? 0 : Math.max(courseStep, 0);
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

/** Home drops an unfinished Course back to its first slide. A finished Course stays finished. */
export function stopCourse(store: Store): Store {
  if (courseFinished(store)) return store;
  return { ...store, progress: { ...store.progress, courseStep: 0 } };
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
