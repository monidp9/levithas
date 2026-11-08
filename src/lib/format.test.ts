import { describe, expect, it } from "vitest";
import { formatCount, formatOrdinal } from "./format";

describe("formatCount", () => {
  it("groups thousands", () => {
    expect(formatCount(7)).toBe("7");
    expect(formatCount(1234567)).toBe("1,234,567");
  });
});

describe("formatOrdinal", () => {
  it.each([
    [1, "1st"],
    [2, "2nd"],
    [3, "3rd"],
    [4, "4th"],
    [11, "11th"],
    [12, "12th"],
    [13, "13th"],
    [21, "21st"],
    [22, "22nd"],
    [23, "23rd"],
    [101, "101st"],
    [111, "111th"],
    [1421, "1,421st"],
  ])("%i is %s", (n, expected) => {
    expect(formatOrdinal(n)).toBe(expected);
  });
});
