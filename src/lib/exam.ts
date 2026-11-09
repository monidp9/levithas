import { EXAM_SECONDS, LIST_SIZE, PASS_FORWARD, PASS_REVERSE } from "../config";
import { WORD_POOL, type PoolWord } from "../content/words";
import { createAttempt, lastAttemptOfKind } from "./attempts";
import { examPassed } from "./flow";
import { uuid } from "./id";
import { cryptoRandomInt, shuffle, type RandomInt } from "./random";
import type { Medal, Store } from "./storage";

export const MAX_PER_CATEGORY = 2;
const TYPO_MIN_LENGTH = 5;

// ---- list generation ----

export type GeneratedList = {
  words: string[];
  /** The store's usedWords after this list was shown. */
  usedWords: string[];
};

function pickList(candidates: readonly PoolWord[], randomInt: RandomInt): string[] | null {
  const counts = new Map<string, number>();
  const picked: string[] = [];
  for (const { word, category } of shuffle(candidates, randomInt)) {
    const n = counts.get(category) ?? 0;
    if (n >= MAX_PER_CATEGORY) continue;
    counts.set(category, n + 1);
    picked.push(word);
    if (picked.length === LIST_SIZE) return picked;
  }
  return null;
}

/**
 * Returns LIST_SIZE distinct words not yet shown to this user.
 * When the unused part of the pool can no longer fill a list, the cycle restarts,
 * excluding only the most recent list (the last LIST_SIZE entries of usedWords).
 */
export function generateList(
  usedWords: readonly string[],
  pool: readonly PoolWord[] = WORD_POOL,
  randomInt: RandomInt = cryptoRandomInt,
): GeneratedList {
  const used = new Set(usedWords);
  const fresh = pickList(
    pool.filter((p) => !used.has(p.word)),
    randomInt,
  );
  if (fresh) return { words: fresh, usedWords: [...usedWords, ...fresh] };

  const recent = new Set(usedWords.slice(-LIST_SIZE));
  const words = pickList(
    pool.filter((p) => !recent.has(p.word)),
    randomInt,
  );
  if (!words) throw new Error("Word pool is too small to build a list.");
  return { words, usedWords: words };
}

// ---- matching ----

export function normalize(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row[j] = Math.min((prev[j] ?? 0) + 1, (row[j - 1] ?? 0) + 1, (prev[j - 1] ?? 0) + cost);
    }
    prev = row;
  }
  return prev[b.length] ?? 0;
}

/**
 * Index of the list word this answer stands for, or -1.
 * Exact match wins. Otherwise a single typo is allowed on words of 5+ letters,
 * but only when no other list word is as close or closer.
 */
export function matchIndex(answer: string, list: readonly string[]): number {
  const a = normalize(answer);
  if (!a) return -1;
  const exact = list.indexOf(a);
  if (exact !== -1) return exact;

  let best = -1;
  let bestDistance = Infinity;
  let tie = false;
  list.forEach((word, i) => {
    const d = levenshtein(a, word);
    if (d < bestDistance) {
      best = i;
      bestDistance = d;
      tie = false;
    } else if (d === bestDistance) {
      tie = true;
    }
  });
  const target = list[best];
  if (tie || target === undefined || bestDistance > 1 || target.length < TYPO_MIN_LENGTH) return -1;
  return best;
}

// ---- scoring ----

/** For each position, whether answers[i] matches list[i]. */
export function markForward(list: readonly string[], answers: readonly string[]): boolean[] {
  return list.map((_, i) => matchIndex(answers[i] ?? "", list) === i);
}

/** For each position, whether answers[i] matches list[last - i]. */
export function markReverse(list: readonly string[], answers: readonly string[]): boolean[] {
  const last = list.length - 1;
  return list.map((_, i) => matchIndex(answers[i] ?? "", list) === last - i);
}

export function scoreForward(list: readonly string[], answers: readonly string[]): number {
  return markForward(list, answers).filter(Boolean).length;
}

export function scoreReverse(list: readonly string[], answers: readonly string[]): number {
  return markReverse(list, answers).filter(Boolean).length;
}

// ---- the exam ----

/**
 * Opens a try. It is stored as failed from the start, so a closed tab, a dead battery or
 * leaving midway all count as a failed try. Only `finishExam` can change that.
 */
export function startExam(store: Store, list: GeneratedList, now: string): Store {
  if (examPassed(store)) return store;
  const attempt = createAttempt(
    { kind: "exam", words: list.words, memorizeSeconds: EXAM_SECONDS, passed: false },
    now,
  );
  return { ...store, usedWords: list.usedWords, attempts: [...store.attempts, attempt] };
}

/** The Medal for a stored, passing Exam attempt, or null when there is none. This is the only way to make one. */
export function createMedal(store: Store, attemptId: string, name: string, now: string): Medal | null {
  const attempt = store.attempts.find((a) => a.id === attemptId);
  if (attempt?.kind !== "exam" || attempt.passed !== true) return null;
  return {
    id: uuid(),
    name,
    declaration: "",
    signedAt: now,
    baselineScore: lastAttemptOfKind(store.attempts, "cold")?.coldScore ?? 0,
    examAttemptId: attemptId,
    lastProvenAt: now,
    proofs: [{ at: now, attemptId }],
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * Scores a try from its stored words and, on a pass, awards the Medal in the same write.
 * A try that is unknown, already answered or follows a pass changes nothing.
 */
export function finishExam(
  store: Store,
  attemptId: string,
  answers: { forward: string[]; reverse: string[] },
  medalName: string,
  now: string,
): Store {
  const attempt = store.attempts.find((a) => a.id === attemptId);
  if (attempt?.kind !== "exam" || attempt.forward !== null || examPassed(store)) return store;

  const forwardScore = scoreForward(attempt.words, answers.forward);
  const reverseScore = scoreReverse(attempt.words, answers.reverse);
  const passed = forwardScore >= PASS_FORWARD && reverseScore >= PASS_REVERSE;
  const finished = { ...attempt, ...answers, forwardScore, reverseScore, passed, updatedAt: now };
  const next = { ...store, attempts: store.attempts.map((a) => (a.id === attemptId ? finished : a)) };
  return passed ? { ...next, medal: createMedal(next, attemptId, medalName, now) } : next;
}

/**
 * For each answer, whether it counts toward the cold score: it matches a list
 * word that no earlier answer already matched. Order is ignored.
 */
export function markCold(list: readonly string[], answers: readonly string[]): boolean[] {
  const hit = new Set<number>();
  return answers.map((answer) => {
    const i = matchIndex(answer, list);
    if (i === -1 || hit.has(i)) return false;
    hit.add(i);
    return true;
  });
}

/** Distinct list words matched by any answer, order ignored. */
export function scoreCold(list: readonly string[], answers: readonly string[]): number {
  return markCold(list, answers).filter(Boolean).length;
}

/** List words that no answer matched, in list order. */
export function missedCold(list: readonly string[], answers: readonly string[]): string[] {
  const hit = new Set(answers.map((a) => matchIndex(a, list)));
  return list.filter((_, i) => !hit.has(i));
}
