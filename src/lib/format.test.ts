import { describe, expect, it } from "vitest";
import { formatCount } from "./format";

describe("formatCount", () => {
  it("groups thousands", () => {
    expect(formatCount(7)).toBe("7");
    expect(formatCount(1234567)).toBe("1,234,567");
  });
});
