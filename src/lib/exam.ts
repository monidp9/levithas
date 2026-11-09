import { LIST_SIZE } from "../config";
import { WORD_POOL, type PoolWord } from "../content/words";
import { cryptoRandomInt, shuffle, type RandomInt } from "./random";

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
