import { uuid } from "./id";
import type { Attempt, AttemptKind } from "./storage";

export type { Attempt };

/** The direction of a Practice round. */
export type PracticeMode = "forward" | "reverse";

export type DirectionStats = {
  rounds: number;
  /** Share of words right across those rounds, 0 to 100; null before the first round. */
  percent: number | null;
};

export type PracticeStats = Record<PracticeMode, DirectionStats>;

type AttemptInput = {
  kind: AttemptKind;
  words: string[];
  memorizeSeconds: number;
} & Partial<
  Pick<Attempt, "forward" | "reverse" | "forwardScore" | "reverseScore" | "coldScore" | "passed">
>;

export function createAttempt(input: AttemptInput, now: string = new Date().toISOString()): Attempt {
  return {
    id: uuid(),
    forward: null,
    reverse: null,
    forwardScore: null,
    reverseScore: null,
    coldScore: null,
    passed: null,
    ...input,
    createdAt: now,
    updatedAt: now,
  };
}

function directionStats(scored: readonly { score: number; total: number }[]): DirectionStats {
  const right = scored.reduce((sum, round) => sum + round.score, 0);
  const total = scored.reduce((sum, round) => sum + round.total, 0);
  return { rounds: scored.length, percent: total > 0 ? Math.round((right / total) * 100) : null };
}

/** Success per direction, computed from the Practice rounds. Other attempts do not count. */
export function practiceStats(attempts: readonly Attempt[]): PracticeStats {
  const rounds = attempts.filter((a) => a.kind === "practice");
  const scored = (pick: (a: Attempt) => number | null) =>
    rounds.flatMap((a) => {
      const score = pick(a);
      return score === null ? [] : [{ score, total: a.words.length }];
    });
  return {
    forward: directionStats(scored((a) => a.forwardScore)),
    reverse: directionStats(scored((a) => a.reverseScore)),
  };
}

export function lastAttemptOfKind(attempts: readonly Attempt[], kind: AttemptKind): Attempt | null {
  for (let i = attempts.length - 1; i >= 0; i--) {
    const a = attempts[i];
    if (a && a.kind === kind) return a;
  }
  return null;
}
