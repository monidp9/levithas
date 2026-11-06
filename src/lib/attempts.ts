import { uuid } from "./id";
import type { Attempt, AttemptKind } from "./storage";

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

export function lastAttemptOfKind(attempts: readonly Attempt[], kind: AttemptKind): Attempt | null {
  for (let i = attempts.length - 1; i >= 0; i--) {
    const a = attempts[i];
    if (a && a.kind === kind) return a;
  }
  return null;
}
