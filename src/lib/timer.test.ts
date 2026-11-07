import { describe, expect, it } from "vitest";
import { deadline, displaySeconds, formatClock, remainingMs } from "./timer";

describe("timer", () => {
  it("computes the deadline from a timestamp", () => {
    expect(deadline(90, 1_000)).toBe(91_000);
  });

  it("derives remaining time from the clock, not from ticks", () => {
    const endsAt = deadline(120, 0);
    expect(remainingMs(endsAt, 30_000)).toBe(90_000);
    // A locked screen skips many ticks; the clock is still right.
    expect(remainingMs(endsAt, 119_999)).toBe(1);
  });

  it("never goes below zero", () => {
    expect(remainingMs(deadline(10, 0), 60_000)).toBe(0);
  });

  it("rounds displayed seconds up", () => {
    expect(displaySeconds(90_000)).toBe(90);
    expect(displaySeconds(89_001)).toBe(90);
    expect(displaySeconds(89_000)).toBe(89);
    expect(displaySeconds(1)).toBe(1);
    expect(displaySeconds(0)).toBe(0);
  });

  it("formats elapsed time as a clock", () => {
    expect(formatClock(0)).toBe("00:00");
    expect(formatClock(59_999)).toBe("00:59");
    expect(formatClock(61_000)).toBe("01:01");
    expect(formatClock(3_600_000)).toBe("1:00:00");
    expect(formatClock(3_725_000)).toBe("1:02:05");
    expect(formatClock(-5)).toBe("00:00");
  });
});
