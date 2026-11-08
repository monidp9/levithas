import { describe, expect, it } from "vitest";
import { CUT_KEY_STEP, CUT_THRESHOLD } from "../config";
import { dragProgress, isCut, keyProgress } from "./cut";

describe("dragProgress", () => {
  it("follows the drag across the handle's run", () => {
    expect(dragProgress(0, 100, 200)).toBe(0.5);
    expect(dragProgress(0.5, -50, 200)).toBe(0.25);
  });

  it("stays between 0 and 1", () => {
    expect(dragProgress(0, -50, 200)).toBe(0);
    expect(dragProgress(0.9, 500, 200)).toBe(1);
  });

  it("does not move when there is no run to measure", () => {
    expect(dragProgress(0.3, 100, 0)).toBe(0.3);
    expect(dragProgress(0.3, 100, Number.NaN)).toBe(0.3);
  });
});

describe("keyProgress", () => {
  it("moves one step with the arrow keys", () => {
    expect(keyProgress(0.5, "ArrowRight")).toBeCloseTo(0.5 + CUT_KEY_STEP);
    expect(keyProgress(0.5, "ArrowUp")).toBeCloseTo(0.5 + CUT_KEY_STEP);
    expect(keyProgress(0.5, "ArrowLeft")).toBeCloseTo(0.5 - CUT_KEY_STEP);
    expect(keyProgress(0.5, "ArrowDown")).toBeCloseTo(0.5 - CUT_KEY_STEP);
  });

  it("stays between 0 and 1", () => {
    expect(keyProgress(0, "ArrowLeft")).toBe(0);
    expect(keyProgress(1, "ArrowRight")).toBe(1);
  });

  it("has no key that jumps to the end", () => {
    for (const key of ["End", "PageUp", "Enter", " "]) expect(keyProgress(0.2, key)).toBe(0.2);
  });
});

describe("isCut", () => {
  it("needs the scissors at the threshold", () => {
    expect(isCut(0)).toBe(false);
    expect(isCut(CUT_THRESHOLD - 0.01)).toBe(false);
    expect(isCut(CUT_THRESHOLD)).toBe(true);
    expect(isCut(1)).toBe(true);
  });

  it("takes several key presses, never one", () => {
    expect(isCut(keyProgress(0, "ArrowRight"))).toBe(false);
  });
});
