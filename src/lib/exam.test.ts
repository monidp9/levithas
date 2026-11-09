import * as randomWords from "random-words";
import { describe, expect, it } from "vitest";
import { LIST_SIZE } from "../config";
import { LIBRARY_WORDS, WORD_POOL, type PoolWord } from "../content/words";
import {
  MAX_PER_CATEGORY,
  generateList,
  levenshtein,
  markCold,
  markForward,
  markReverse,
  matchIndex,
  missedCold,
  normalize,
  scoreCold,
  scoreForward,
  scoreReverse,
} from "./exam";

const LIST = ["anchor", "lemon", "guitar", "cup", "dragon", "bridge", "owl", "camera", "ice", "jacket"];
const REVERSED = [...LIST].reverse();
const empty = () => Array<string>(LIST_SIZE).fill("");

describe("word pool", () => {
  it("has unique, lowercase, 3 to 9 letter words", () => {
    const words = WORD_POOL.map((p) => p.word);
    expect(new Set(words).size).toBe(words.length);
    for (const w of words) expect(w).toMatch(/^[a-z]{3,9}$/);
    expect(words.length).toBe(338); // 118 of our own plus 220 from random-words
  });

  it("takes its library words from the random-words list", () => {
    // random-words 2.0.1 exports wordList, but its types misname it wordsList.
    const { wordList } = randomWords as unknown as { wordList: string[] };
    const library = new Set(wordList);
    expect(library.size).toBeGreaterThan(0);
    const missing = Object.values(LIBRARY_WORDS).flat().filter((word) => !library.has(word));
    expect(missing).toEqual([]);
  });
});

describe("position marks", () => {
  it("marks each answer against its place in order", () => {
    const answers = [...LIST];
    answers[1] = "wrong";
    const marks = markForward(LIST, answers);
    expect(marks[0]).toBe(true);
    expect(marks[1]).toBe(false);
    expect(marks.filter(Boolean)).toHaveLength(LIST_SIZE - 1);
  });

  it("marks each answer against its place in reverse", () => {
    expect(markReverse(LIST, REVERSED).every(Boolean)).toBe(true);
    expect(markReverse(LIST, LIST).some(Boolean)).toBe(false);
  });

  it("marks empty answers as wrong", () => {
    expect(markForward(LIST, empty()).some(Boolean)).toBe(false);
    expect(markReverse(LIST, []).some(Boolean)).toBe(false);
  });
});

describe("normalize", () => {
  it("trims, lowercases, strips punctuation and collapses spaces", () => {
    expect(normalize("  Lemon. ")).toBe("lemon");
    expect(normalize("Ice   Cream!")).toBe("ice cream");
    expect(normalize("o'wl")).toBe("owl");
  });
});

describe("levenshtein", () => {
  it("counts edits", () => {
    expect(levenshtein("guitar", "guitar")).toBe(0);
    expect(levenshtein("guitar", "gutar")).toBe(1);
    expect(levenshtein("guitar", "guitarr")).toBe(1);
    expect(levenshtein("cup", "cap")).toBe(1);
    expect(levenshtein("kitten", "sitting")).toBe(3);
  });
});

describe("matchIndex", () => {
  it("matches exact words regardless of case and spacing", () => {
    expect(matchIndex(" Dragon ", LIST)).toBe(4);
  });

  it("allows one typo on words of 5 or more letters", () => {
    expect(matchIndex("gitar", LIST)).toBe(2);
    expect(matchIndex("camara", LIST)).toBe(7);
    expect(matchIndex("brigde", LIST)).toBe(-1); // transposition is two edits
  });

  it("allows no typo on short words", () => {
    expect(matchIndex("cap", LIST)).toBe(-1);
    expect(matchIndex("ow", LIST)).toBe(-1);
  });

  it("rejects a typo that is as close to another word in the list", () => {
    const list = ["candle", "handle"];
    expect(matchIndex("bandle", list)).toBe(-1);
    expect(matchIndex("candl", list)).toBe(0);
  });

  it("rejects empty input", () => {
    expect(matchIndex("", LIST)).toBe(-1);
    expect(matchIndex("  .  ", LIST)).toBe(-1);
  });
});

describe("scoreForward", () => {
  it("scores a perfect recall", () => {
    expect(scoreForward(LIST, LIST)).toBe(10);
  });

  it("scores by position, so wrong order loses points", () => {
    const swapped = [...LIST];
    swapped[0] = LIST[1] ?? "";
    swapped[1] = LIST[0] ?? "";
    expect(scoreForward(LIST, swapped)).toBe(8);
    expect(scoreForward(LIST, REVERSED)).toBe(0);
  });

  it("counts empty inputs as wrong", () => {
    expect(scoreForward(LIST, empty())).toBe(0);
    expect(scoreForward(LIST, [])).toBe(0);
  });

  it("accepts typos", () => {
    const answers = [...LIST];
    answers[2] = "gitar";
    expect(scoreForward(LIST, answers)).toBe(10);
  });

  it("counts a duplicated answer only where it is in place", () => {
    expect(scoreForward(LIST, Array<string>(LIST_SIZE).fill("anchor"))).toBe(1);
  });
});

describe("scoreReverse", () => {
  it("scores a perfect reverse recall", () => {
    expect(scoreReverse(LIST, REVERSED)).toBe(10);
  });

  it("gives nothing for the forward order", () => {
    expect(scoreReverse(LIST, LIST)).toBe(0);
  });

  it("counts empty inputs as wrong", () => {
    const answers = [...REVERSED];
    answers[3] = "";
    expect(scoreReverse(LIST, answers)).toBe(9);
  });
});

describe("scoreCold", () => {
  it("ignores order", () => {
    expect(scoreCold(LIST, REVERSED)).toBe(10);
  });

  it("counts duplicates once", () => {
    expect(scoreCold(LIST, ["owl", "owl", "OWL", "lemon"])).toBe(2);
  });

  it("ignores wrong and empty answers", () => {
    expect(scoreCold(LIST, ["owl", "", "banana", "gitar"])).toBe(2);
  });
});

describe("markCold", () => {
  it("marks each matching answer, in any order", () => {
    expect(markCold(LIST, ["owl", "anchor"])).toEqual([true, true]);
  });

  it("marks only the first of duplicate answers", () => {
    expect(markCold(LIST, ["owl", "OWL", "lemon"])).toEqual([true, false, true]);
  });

  it("marks wrong and empty answers false and allows one typo", () => {
    expect(markCold(LIST, ["banana", "", "gitar", "ow"])).toEqual([false, false, true, false]);
  });

  it("agrees with scoreCold", () => {
    const answers = ["owl", "owl", "", "dragon", "jackett"];
    expect(markCold(LIST, answers).filter(Boolean).length).toBe(scoreCold(LIST, answers));
  });
});

describe("missedCold", () => {
  it("lists the words no answer matched, in list order", () => {
    expect(missedCold(LIST, ["jacket", "anchor", "OWL", "banana"])).toEqual([
      "lemon", "guitar", "cup", "dragon", "bridge", "camera", "ice",
    ]);
  });

  it("is empty when every word was recalled, and the whole list for no answers", () => {
    expect(missedCold(LIST, REVERSED)).toEqual([]);
    expect(missedCold(LIST, empty())).toEqual(LIST);
  });
});

describe("generateList", () => {
  const categoryOf = new Map(WORD_POOL.map((p) => [p.word, p.category]));

  it("returns distinct words with at most two per category", () => {
    for (let n = 0; n < 50; n++) {
      const { words } = generateList([]);
      expect(words).toHaveLength(LIST_SIZE);
      expect(new Set(words).size).toBe(LIST_SIZE);
      const counts = new Map<string, number>();
      for (const w of words) counts.set(categoryOf.get(w) ?? "", (counts.get(categoryOf.get(w) ?? "") ?? 0) + 1);
      for (const c of counts.values()) expect(c).toBeLessThanOrEqual(MAX_PER_CATEGORY);
    }
  });

  it("appends shown words to usedWords", () => {
    const { words, usedWords } = generateList(["apple"]);
    expect(usedWords).toEqual(["apple", ...words]);
  });

  it("never repeats a word until the pool cycles", () => {
    let used: string[] = [];
    const seen = new Set<string>();
    const lists = Math.floor(WORD_POOL.length / LIST_SIZE) - 2;
    for (let n = 0; n < lists; n++) {
      const next = generateList(used);
      for (const w of next.words) {
        expect(seen.has(w)).toBe(false);
        seen.add(w);
      }
      used = next.usedWords;
    }
  });

  it("restarts the cycle without reusing the most recent list", () => {
    const pool: PoolWord[] = Array.from({ length: 25 }, (_, i) => ({
      word: `w${i}`,
      category: i % 2 === 0 ? "object" : "tool",
    }));
    // Only two categories: two per category means lists cannot be built.
    expect(() => generateList([], pool)).toThrow();

    const wide: PoolWord[] = pool.map((p, i) => ({ ...p, category: (["animal", "fruit", "food", "tool", "clothing", "vehicle", "instrument", "nature", "household", "object", "fantasy", "building", "vegetable"] as const)[i % 13] ?? "object" }));
    const first = generateList([], wide);
    const second = generateList(first.usedWords, wide);
    // 5 unused words remain, fewer than a list: cycle restarts.
    const third = generateList(second.usedWords, wide);
    expect(third.usedWords).toEqual(third.words);
    for (const w of third.words) expect(second.words).not.toContain(w);
  });

  it("uses the injected random source", () => {
    const zero = () => 0;
    expect(generateList([], WORD_POOL, zero).words).toEqual(generateList([], WORD_POOL, zero).words);
  });
});
