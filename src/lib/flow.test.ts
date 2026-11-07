import { describe, expect, it } from "vitest";
import { COURSE_STEP_COUNT } from "../config";
import { continueRoute, homeState } from "./flow";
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

describe("homeState", () => {
  it("is new before anything is done", () => {
    expect(homeState(store())).toBe("new");
  });

  it("is in progress once the cold test is done", () => {
    expect(homeState(store({ coldTestDone: true }))).toBe("inProgress");
  });
});
