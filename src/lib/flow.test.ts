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
  examPassed,
  homeState,
  medalTier,
  stepOpen,
  stopCourse,
  WORDS_PHASES,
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

  it("opens a finished course again from the first slide", () => {
    expect(courseSlideIndex(COURSE_STEP_COUNT)).toBe(0);
  });

  it("handles out-of-range stored values", () => {
    expect(courseSlideIndex(-1)).toBe(0);
    expect(courseSlideIndex(COURSE_STEP_COUNT + 4)).toBe(0);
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

  it("Home sends an unfinished course back to the first slide and keeps the time and the baseline", () => {
    const s = stopCourse(store({ coldTestDone: true, courseStep: 2, timeSpentMs: 5000 }));
    expect(s.progress).toMatchObject({ coldTestDone: true, courseStep: 0, timeSpentMs: 5000 });
  });

  it("Home keeps a finished course finished", () => {
    const s = stopCourse(store({ coldTestDone: true, courseStep: COURSE_STEP_COUNT }));
    expect(s.progress.courseStep).toBe(COURSE_STEP_COUNT);
  });

  it("is finished only with the baseline and every slide done", () => {
    expect(courseFinished(store({ coldTestDone: true, courseStep: COURSE_STEP_COUNT }))).toBe(true);
    expect(courseFinished(store({ coldTestDone: true, courseStep: COURSE_STEP_COUNT - 1 }))).toBe(false);
    expect(courseFinished(store({ coldTestDone: false, courseStep: COURSE_STEP_COUNT }))).toBe(false);
  });

});

describe("stepOpen", () => {
  const open = (s: Store) => WORDS_PHASES.filter((phase) => stepOpen(s, phase));

  it("opens nothing before the Baseline is done", () => {
    expect(open(store())).toEqual([]);
  });

  it("opens only the Course until it is finished", () => {
    expect(open(store({ coldTestDone: true, courseStep: COURSE_STEP_COUNT - 1 }))).toEqual(["course"]);
  });

  it("opens the Course, Practice and the Exam once the Course is finished, never the Baseline", () => {
    expect(open(store({ coldTestDone: true, courseStep: COURSE_STEP_COUNT }))).toEqual([
      "course",
      "practice",
      "exam",
    ]);
  });
});

describe("examPassed", () => {
  it("can be retaken after a failure but not after a pass", () => {
    expect(examPassed(store({}, { attempts: [examAttempt(false)] }))).toBe(false);
    expect(examPassed(store({}, { attempts: [examAttempt(false), examAttempt(true)] }))).toBe(true);
  });

  it("cannot be retaken once the Medal exists", () => {
    const medal = { id: "m1", signedAt: NOW, createdAt: NOW, updatedAt: NOW } as Store["medal"];
    expect(examPassed(store({}, { medal }))).toBe(true);
  });
});

describe("medalTier", () => {
  const exams = ["a", "b", "c", "d"].map((id) => ({ ...examAttempt(id === "d"), id }));

  it("is shiny when the first Exam earned it", () => {
    expect(medalTier(exams, "a")).toBe("shiny");
  });

  it("is silver when the second Exam earned it", () => {
    expect(medalTier(exams, "b")).toBe("silver");
  });

  it("is standard from the third Exam on", () => {
    expect(medalTier(exams, "c")).toBe("standard");
    expect(medalTier(exams, "d")).toBe("standard");
  });

  it("does not count other attempts as tries", () => {
    const practice = { ...examAttempt(false), id: "p", kind: "practice" as const };
    expect(medalTier([practice, ...exams], "a")).toBe("shiny");
  });

  it("is standard when the attempt cannot be found", () => {
    expect(medalTier(exams, "missing")).toBe("standard");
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
