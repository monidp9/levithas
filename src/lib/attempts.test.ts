import { describe, expect, it } from "vitest";
import { createAttempt, practiceStats } from "./attempts";

const WORDS = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"];
const round = (scores: { forwardScore?: number; reverseScore?: number }) =>
  createAttempt({ kind: "practice", words: WORDS, memorizeSeconds: 120, ...scores });

describe("practiceStats", () => {
  it("has no percentages before the first round", () => {
    expect(practiceStats([])).toEqual({
      forward: { rounds: 0, percent: null },
      reverse: { rounds: 0, percent: null },
    });
  });

  it("keeps the two directions separate", () => {
    const stats = practiceStats([round({ forwardScore: 8 }), round({ reverseScore: 3 })]);
    expect(stats.forward).toEqual({ rounds: 1, percent: 80 });
    expect(stats.reverse).toEqual({ rounds: 1, percent: 30 });
  });

  it("adds up the words across rounds and rounds the percentage", () => {
    const stats = practiceStats([round({ forwardScore: 10 }), round({ forwardScore: 7 }), round({ forwardScore: 0 })]);
    expect(stats.forward).toEqual({ rounds: 3, percent: 57 });
  });

  it("ignores the Baseline and the Exam", () => {
    const stats = practiceStats([
      createAttempt({ kind: "cold", words: WORDS, memorizeSeconds: 90, coldScore: 5 }),
      createAttempt({ kind: "exam", words: WORDS, memorizeSeconds: 120, forwardScore: 10, reverseScore: 10 }),
    ]);
    expect(stats.forward.rounds + stats.reverse.rounds).toBe(0);
  });
});
