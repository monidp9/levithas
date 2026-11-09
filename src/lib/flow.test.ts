import { describe, expect, it } from "vitest";
import { COURSE_STEP_COUNT } from "../config";
import { strings } from "../content/strings";
import { WORD_POOL } from "../content/words";
import {
  clockStopped,
  completeCourseSlide,
  continueRoute,
  courseFinished,
  courseSlideIndex,
  homeState,
  restartCourse,
  stopCourse,
} from "./flow";
import { createEmptyStore, type Attempt, type Store } from "./storage";

const NOW = "2026-11-06T10:00:00.000Z";

function store(patch: Partial<Store["progress"]> = {}, extra: Partial<Store> = {}): Store {
  const s = createEmptyStore(NOW);
  return { ...s, ...extra, progress: { ...s.progress, ...patch } };
}

function examAttempt(passed: boolean): Attempt {
  return {
    id: "a1",
    kind: "exam",
    words: [],
    memorizeSeconds: 120,
    forward: [],
    reverse: [],
    forwardScore: passed ? 10 : 4,
    reverseScore: passed ? 10 : 2,
    coldScore: null,
    passed,
    createdAt: NOW,
    updatedAt: NOW,
  };
}

describe("continueRoute", () => {
  it("starts a new user at the cold test", () => {
    expect(continueRoute(store())).toBe("/words/baseline");
  });

  it("goes to the course after the cold test", () => {
    expect(continueRoute(store({ coldTestDone: true, courseStep: 2 }))).toBe("/words/course");
  });

  it("recommends practice after the course", () => {
    expect(continueRoute(store({ coldTestDone: true, courseStep: COURSE_STEP_COUNT }))).toBe("/words/practice");
  });

  it("goes to the exam after practice", () => {
    const s = store({ coldTestDone: true, courseStep: COURSE_STEP_COUNT, practiceDone: true });
    expect(continueRoute(s)).toBe("/words/exam");
  });

  it("goes to the pact when an exam passed but nothing is signed", () => {
    const s = store({ coldTestDone: true }, { attempts: [examAttempt(true)] });
    expect(continueRoute(s)).toBe("/words/pact");
  });

  it("does not go to the pact after a failed exam", () => {
    const s = store(
      { coldTestDone: true, courseStep: COURSE_STEP_COUNT, practiceDone: true },
      { attempts: [examAttempt(false)] },
    );
    expect(continueRoute(s)).toBe("/words/exam");
  });
});

describe("clockStopped", () => {
  it("keeps the clock running through the Baseline, the Course and a failed Exam", () => {
    expect(clockStopped(store())).toBe(false);
    expect(clockStopped(store({ coldTestDone: true, courseStep: COURSE_STEP_COUNT }))).toBe(false);
    expect(clockStopped(store({ coldTestDone: true }, { attempts: [examAttempt(false)] }))).toBe(false);
  });

  it("stops the clock once an Exam is passed", () => {
    expect(clockStopped(store({ coldTestDone: true }, { attempts: [examAttempt(true)] }))).toBe(true);
  });

  it("keeps the clock stopped once the Medal exists", () => {
    const medal = { id: "m1", signedAt: NOW, createdAt: NOW, updatedAt: NOW } as Store["medal"];
    expect(clockStopped(store({}, { medal }))).toBe(true);
  });
});

describe("course progress", () => {
  it("has one slide for each course step", () => {
    expect(strings.words.course.slides).toHaveLength(COURSE_STEP_COUNT);
  });

  it("uses example words that never appear in a list", () => {
    const pool = new Set(WORD_POOL.map((p) => p.word));
    expect(strings.words.course.exampleWords.filter((word) => pool.has(word))).toEqual([]);
  });

  it("opens on the first unfinished slide", () => {
    expect(courseSlideIndex(0)).toBe(0);
    expect(courseSlideIndex(1)).toBe(1);
  });

  it("opens a finished course on its last slide", () => {
    expect(courseSlideIndex(COURSE_STEP_COUNT)).toBe(COURSE_STEP_COUNT - 1);
  });

  it("clamps out-of-range stored values", () => {
    expect(courseSlideIndex(-1)).toBe(0);
    expect(courseSlideIndex(COURSE_STEP_COUNT + 4)).toBe(COURSE_STEP_COUNT - 1);
  });

  it("records a finished slide", () => {
    expect(completeCourseSlide(store(), 0).progress.courseStep).toBe(1);
  });

  it("does not lower progress when an earlier slide is finished again", () => {
    expect(completeCourseSlide(store({ courseStep: 2 }), 0).progress.courseStep).toBe(2);
  });

  it("never records more than the slides that exist", () => {
    expect(completeCourseSlide(store(), COURSE_STEP_COUNT + 4).progress.courseStep).toBe(COURSE_STEP_COUNT);
  });

  it("restarts the course and keeps the time and the baseline", () => {
    const s = restartCourse(store({ coldTestDone: true, courseStep: 2, timeSpentMs: 5000 }));
    expect(s.progress).toMatchObject({ coldTestDone: true, courseStep: 0, timeSpentMs: 5000 });
  });

  it("is finished only with the baseline and every slide done", () => {
    expect(courseFinished(store({ coldTestDone: true, courseStep: COURSE_STEP_COUNT }))).toBe(true);
    expect(courseFinished(store({ coldTestDone: true, courseStep: COURSE_STEP_COUNT - 1 }))).toBe(false);
    expect(courseFinished(store({ coldTestDone: false, courseStep: COURSE_STEP_COUNT }))).toBe(false);
  });

  it("stopping an unfinished course sends it back to the first slide", () => {
    expect(stopCourse(store({ coldTestDone: true, courseStep: 2 })).progress.courseStep).toBe(0);
  });

  it("stopping a finished course keeps it finished", () => {
    const s = stopCourse(store({ coldTestDone: true, courseStep: COURSE_STEP_COUNT }));
    expect(s.progress.courseStep).toBe(COURSE_STEP_COUNT);
  });
});

describe("homeState", () => {
  it("is new before anything is done", () => {
    expect(homeState(store())).toBe("new");
  });

  it("is in progress as soon as any time is spent", () => {
    expect(homeState(store({ timeSpentMs: 1 }))).toBe("inProgress");
  });

  it("is in progress once the cold test is done", () => {
    expect(homeState(store({ coldTestDone: true }))).toBe("inProgress");
  });
});
