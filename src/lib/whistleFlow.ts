import { WHISTLE_COURSE_STEP_COUNT, WHISTLE_EXAM_HOLD_MS } from "../config";
import type { HomeState } from "./flow";
import { uuid } from "./id";
import type { Store, WhistleMedal, Whistles } from "./storage";

export const WHISTLE_PHASES = ["course", "practice", "exam"] as const;
export type WhistlePhase = (typeof WHISTLE_PHASES)[number];

const withWhistles = (store: Store, whistles: Whistles): Store => ({ ...store, whistles });

export function whistlesState(store: Store): HomeState {
  const w = store.whistles;
  if (w.medal) return "medal";
  return w.courseStep > 0 || w.timeSpentMs > 0 || w.attempts.length > 0 ? "inProgress" : "new";
}

/** True once every Course slide is finished: Practice and the Exam open. */
export function whistleCourseFinished(store: Store): boolean {
  return store.whistles.courseStep >= WHISTLE_COURSE_STEP_COUNT;
}

/** True when the timeline may lead to a step: the Course always, Practice and the Exam after the Course. */
export function whistleStepOpen(store: Store, phase: WhistlePhase): boolean {
  return phase === "course" || whistleCourseFinished(store);
}

/** The slide to open for a stored courseStep. A finished Course opens again from the start. */
export function whistleSlideIndex(courseStep: number): number {
  return courseStep >= WHISTLE_COURSE_STEP_COUNT ? 0 : Math.max(courseStep, 0);
}

/** Records a finished slide. Progress never goes down when the student moves back and forward again. */
export function completeWhistleSlide(store: Store, index: number): Store {
  const w = store.whistles;
  const courseStep = Math.max(w.courseStep, Math.min(index + 1, WHISTLE_COURSE_STEP_COUNT));
  return withWhistles(store, { ...w, courseStep });
}

/** Home drops an unfinished Course back to its first slide. A finished Course stays finished. */
export function stopWhistleCourse(store: Store): Store {
  if (whistleCourseFinished(store)) return store;
  return withWhistles(store, { ...store.whistles, courseStep: 0 });
}

/** True once the Exam is passed. It cannot be taken again after that. */
export function whistleExamPassed(store: Store): boolean {
  return store.whistles.medal !== null || store.whistles.attempts.some((a) => a.passed);
}

/** True once the Exam is passed: the time on the skill stops growing for good. */
export function whistleClockStopped(store: Store): boolean {
  return whistleExamPassed(store);
}

/** Where Start and Continue lead. */
export function continueWhistlesRoute(store: Store): string {
  if (whistleExamPassed(store)) return "/whistles/exam";
  if (!whistleCourseFinished(store)) return "/whistles/course";
  return "/whistles/practice";
}

/**
 * Stores a new try as failed before the meter opens, so a closed tab or leaving midway counts as a
 * failed try. Only finishWhistleExam can change that. Nothing starts once the Exam is passed.
 */
export function startWhistleExam(store: Store, now: string): Store {
  if (!whistleCourseFinished(store) || whistleExamPassed(store)) return store;
  const attempt = { id: uuid(), kind: "exam" as const, passed: false, holdMs: null, createdAt: now, updatedAt: now };
  return withWhistles(store, { ...store.whistles, attempts: [...store.whistles.attempts, attempt] });
}

/** Builds the Medal, or null unless the attempt is stored and passed. The only way to make one. */
export function createWhistleMedal(store: Store, attemptId: string, name: string, now: string): WhistleMedal | null {
  const attempt = store.whistles.attempts.find((a) => a.id === attemptId);
  if (attempt?.passed !== true) return null;
  return { id: uuid(), name, examAttemptId: attemptId, earnedAt: now, createdAt: now, updatedAt: now };
}

/**
 * Ends a try with its longest hold and, on a pass, awards the Medal in the same write.
 * A try that is unknown, already ended or follows a pass changes nothing.
 */
export function finishWhistleExam(store: Store, attemptId: string, holdMs: number, medalName: string, now: string): Store {
  const w = store.whistles;
  const attempt = w.attempts.find((a) => a.id === attemptId);
  if (!attempt || attempt.holdMs !== null || whistleExamPassed(store)) return store;
  const passed = holdMs >= WHISTLE_EXAM_HOLD_MS;
  const ended = { ...attempt, passed, holdMs: Math.max(0, Math.round(holdMs)), updatedAt: now };
  const next = withWhistles(store, { ...w, attempts: w.attempts.map((a) => (a.id === attemptId ? ended : a)) });
  return passed ? withWhistles(next, { ...next.whistles, medal: createWhistleMedal(next, attemptId, medalName, now) }) : next;
}
