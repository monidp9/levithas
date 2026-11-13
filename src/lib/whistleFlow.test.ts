import { describe, expect, it } from "vitest";
import { WHISTLE_COURSE_STEP_COUNT, WHISTLE_EXAM_HOLD_MS } from "../config";
import { medalTier } from "./flow";
import { createEmptyStore, signPact, type Store } from "./storage";
import {
  completeWhistleSlide,
  continueWhistlesRoute,
  createWhistleMedal,
  finishWhistleExam,
  startWhistleExam,
  stopWhistleCourse,
  whistleClockStopped,
  whistleCourseFinished,
  whistleExamPassed,
  whistleSlideIndex,
  whistlesState,
  whistleStepOpen,
} from "./whistleFlow";

const NOW = "2026-11-12T10:00:00.000Z";
const NAME = "Song Caller";

function store(courseStep = 0): Store {
  const s = signPact(createEmptyStore(NOW), NOW);
  return { ...s, whistles: { ...s.whistles, courseStep } };
}

const finished = () => store(WHISTLE_COURSE_STEP_COUNT);

function lastAttemptId(s: Store): string {
  return s.whistles.attempts[s.whistles.attempts.length - 1]?.id ?? "";
}

describe("Course", () => {
  it("records slides without ever going back", () => {
    let s = completeWhistleSlide(store(), 0);
    expect(s.whistles.courseStep).toBe(1);
    s = completeWhistleSlide(s, 2);
    s = completeWhistleSlide(s, 0);
    expect(s.whistles.courseStep).toBe(3);
    expect(completeWhistleSlide(s, 99).whistles.courseStep).toBe(WHISTLE_COURSE_STEP_COUNT);
  });

  it("opens a finished Course again from the first slide", () => {
    expect(whistleSlideIndex(2)).toBe(2);
    expect(whistleSlideIndex(WHISTLE_COURSE_STEP_COUNT)).toBe(0);
    expect(whistleSlideIndex(-1)).toBe(0);
  });

  it("drops an unfinished Course to slide 1 on Home, and keeps a finished one", () => {
    expect(stopWhistleCourse(store(3)).whistles.courseStep).toBe(0);
    const done = finished();
    expect(stopWhistleCourse(done)).toBe(done);
  });

  it("does not touch Words Master progress", () => {
    const s = store();
    expect(completeWhistleSlide(s, 0).progress).toBe(s.progress);
  });
});

describe("steps and state", () => {
  it("opens Practice and the Exam only after the Course", () => {
    expect(whistleStepOpen(store(), "course")).toBe(true);
    expect(whistleStepOpen(store(4), "practice")).toBe(false);
    expect(whistleStepOpen(store(4), "exam")).toBe(false);
    expect(whistleStepOpen(finished(), "practice")).toBe(true);
    expect(whistleStepOpen(finished(), "exam")).toBe(true);
    expect(whistleCourseFinished(finished())).toBe(true);
  });

  it("leads Continue to the step the student is on", () => {
    expect(continueWhistlesRoute(store())).toBe("/whistles/course");
    expect(continueWhistlesRoute(finished())).toBe("/whistles/practice");
  });

  it("reads new, in progress and medal", () => {
    expect(whistlesState(store())).toBe("new");
    expect(whistlesState(store(1))).toBe("inProgress");
    const s = startWhistleExam(finished(), NOW);
    const passed = finishWhistleExam(s, lastAttemptId(s), WHISTLE_EXAM_HOLD_MS, NAME, NOW);
    expect(whistlesState(passed)).toBe("medal");
    expect(continueWhistlesRoute(passed)).toBe("/whistles/exam");
  });
});

describe("Exam", () => {
  it("stores a try as failed the moment it starts", () => {
    const s = startWhistleExam(finished(), NOW);
    expect(s.whistles.attempts).toHaveLength(1);
    expect(s.whistles.attempts[0]).toMatchObject({ kind: "exam", passed: false, holdMs: null });
    expect(whistleExamPassed(s)).toBe(false);
  });

  it("does not start before the Course is finished", () => {
    const s = store(2);
    expect(startWhistleExam(s, NOW)).toBe(s);
  });

  it("fails a hold that is too short, with no Medal", () => {
    let s = startWhistleExam(finished(), NOW);
    s = finishWhistleExam(s, lastAttemptId(s), WHISTLE_EXAM_HOLD_MS - 1, NAME, NOW);
    expect(s.whistles.attempts[0]).toMatchObject({ passed: false, holdMs: WHISTLE_EXAM_HOLD_MS - 1 });
    expect(s.whistles.medal).toBeNull();
  });

  it("awards the Medal on a pass, in the same write", () => {
    let s = startWhistleExam(finished(), NOW);
    const id = lastAttemptId(s);
    s = finishWhistleExam(s, id, WHISTLE_EXAM_HOLD_MS, NAME, NOW);
    expect(s.whistles.attempts[0]?.passed).toBe(true);
    expect(s.whistles.medal).toMatchObject({ name: NAME, examAttemptId: id, earnedAt: NOW });
    expect(s.medal).toBeNull();
  });

  it("ignores an unknown try, a try already ended, and anything after a pass", () => {
    let s = startWhistleExam(finished(), NOW);
    expect(finishWhistleExam(s, "nope", WHISTLE_EXAM_HOLD_MS, NAME, NOW)).toBe(s);
    const id = lastAttemptId(s);
    s = finishWhistleExam(s, id, 100, NAME, NOW);
    expect(finishWhistleExam(s, id, WHISTLE_EXAM_HOLD_MS, NAME, NOW)).toBe(s);
    s = startWhistleExam(s, NOW);
    s = finishWhistleExam(s, lastAttemptId(s), WHISTLE_EXAM_HOLD_MS, NAME, NOW);
    expect(startWhistleExam(s, NOW)).toBe(s);
  });

  it("never creates a Medal without a stored passing try", () => {
    let s = startWhistleExam(finished(), NOW);
    const id = lastAttemptId(s);
    expect(createWhistleMedal(s, id, NAME, NOW)).toBeNull();
    expect(createWhistleMedal(s, "nope", NAME, NOW)).toBeNull();
    s = finishWhistleExam(s, id, 10, NAME, NOW);
    expect(createWhistleMedal(s, id, NAME, NOW)).toBeNull();
  });

  it("gives the tier of the try it was passed on", () => {
    let s = finished();
    for (let i = 0; i < 2; i++) {
      s = startWhistleExam(s, NOW);
      s = finishWhistleExam(s, lastAttemptId(s), 0, NAME, NOW);
    }
    s = startWhistleExam(s, NOW);
    s = finishWhistleExam(s, lastAttemptId(s), WHISTLE_EXAM_HOLD_MS, NAME, NOW);
    expect(medalTier(s.whistles.attempts, s.whistles.medal?.examAttemptId ?? "")).toBe("standard");

    let first = startWhistleExam(finished(), NOW);
    first = finishWhistleExam(first, lastAttemptId(first), WHISTLE_EXAM_HOLD_MS, NAME, NOW);
    expect(medalTier(first.whistles.attempts, first.whistles.medal?.examAttemptId ?? "")).toBe("shiny");
  });
});

describe("time on Cheerful Whistles", () => {
  it("marks the skill as started once any time is spent", () => {
    const s = store();
    expect(whistlesState({ ...s, whistles: { ...s.whistles, timeSpentMs: 1 } })).toBe("inProgress");
  });

  it("stops for good once the Exam is passed", () => {
    const s = startWhistleExam(finished(), NOW);
    expect(whistleClockStopped(s)).toBe(false);
    expect(whistleClockStopped(finishWhistleExam(s, lastAttemptId(s), WHISTLE_EXAM_HOLD_MS, NAME, NOW))).toBe(true);
  });
});
