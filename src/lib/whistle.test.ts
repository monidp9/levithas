import { describe, expect, it } from "vitest";
import {
  WHISTLE_FLOOR_DB,
  WHISTLE_GAP_MS,
  WHISTLE_SILENCE_MS,
  WHISTLE_PRACTICE_HOLD_MS as WHISTLE_HOLD_MS,
  WHISTLE_PRACTICE_THRESHOLD_DB as WHISTLE_THRESHOLD_DB,
} from "../config";
import {
  advanceEnd,
  advanceHold,
  displayDb,
  EMPTY_END,
  EMPTY_HOLD,
  heldMs,
  levelDb,
  tryEnded,
  whistleTone,
  type HoldState,
} from "./whistle";

const RATE = 48000;
const FFT = 2048;
const BIN_HZ = RATE / FFT;
const BINS = FFT / 2;

/** A spectrum at a flat noise level, with peaks of the given strength at the given frequencies. */
function spectrum(noiseDb: number, peaks: { hz: number; db: number }[] = []): Float32Array {
  const s = new Float32Array(BINS).fill(noiseDb);
  for (const { hz, db } of peaks) {
    const bin = Math.round(hz / BIN_HZ);
    // A real tone leaks into the bins beside it.
    s[bin - 1] = db - 6;
    s[bin] = db;
    s[bin + 1] = db - 6;
  }
  return s;
}

function sine(amplitude: number, hz: number, length = FFT): Float32Array {
  return Float32Array.from({ length }, (_, i) => amplitude * Math.sin((2 * Math.PI * hz * i) / RATE));
}

describe("levelDb", () => {
  it("reads a full-scale sine as about -3 dBFS", () => {
    expect(levelDb(sine(1, 1000))).toBeCloseTo(-3.01, 1);
  });

  it("reads a sine at a tenth of full scale about 20 dB lower", () => {
    expect(levelDb(sine(0.1, 1000))).toBeCloseTo(-23.01, 1);
  });

  it("reads a sound under the floor as the floor", () => {
    expect(levelDb(sine(10 ** ((WHISTLE_FLOOR_DB - 10) / 20), 1000))).toBe(WHISTLE_FLOOR_DB);
  });

  it("reads silence and an empty frame as the floor", () => {
    expect(levelDb(new Float32Array(FFT))).toBe(WHISTLE_FLOOR_DB);
    expect(levelDb([])).toBe(WHISTLE_FLOOR_DB);
  });

  it("never reads below the floor", () => {
    expect(levelDb(sine(1e-9, 1000))).toBe(WHISTLE_FLOOR_DB);
  });
});

describe("displayDb", () => {
  it("reads silence as 0 and full scale as the floor's depth", () => {
    expect(displayDb(WHISTLE_FLOOR_DB)).toBe(0);
    expect(displayDb(0)).toBe(-WHISTLE_FLOOR_DB);
  });

  it("rounds, and never leaves the meter's range", () => {
    expect(displayDb(WHISTLE_FLOOR_DB + 41.6)).toBe(42);
    expect(displayDb(-Infinity)).toBe(0);
    expect(displayDb(6)).toBe(-WHISTLE_FLOOR_DB);
  });
});

describe("whistleTone", () => {
  it("finds a clear tone in the whistle band", () => {
    const hz = whistleTone(spectrum(-90, [{ hz: 1500, db: -30 }]), RATE, FFT);
    expect(hz).not.toBeNull();
    expect(Math.abs((hz ?? 0) - 1500)).toBeLessThan(BIN_HZ);
  });

  it("allows a faint overtone", () => {
    const s = spectrum(-90, [
      { hz: 1500, db: -30 },
      { hz: 3000, db: -55 },
    ]);
    expect(whistleTone(s, RATE, FFT)).not.toBeNull();
  });

  it("finds nothing in silence or flat noise, like blowing air", () => {
    expect(whistleTone(spectrum(-Infinity), RATE, FFT)).toBeNull();
    expect(whistleTone(spectrum(-40), RATE, FFT)).toBeNull();
  });

  it("rejects noise with uneven bins but no clear tone", () => {
    const s = Float32Array.from({ length: BINS }, (_, i) => -50 + (i % 7) * 2);
    expect(whistleTone(s, RATE, FFT)).toBeNull();
  });

  it("rejects a tone outside the whistle band", () => {
    expect(whistleTone(spectrum(-90, [{ hz: 200, db: -30 }]), RATE, FFT)).toBeNull();
    expect(whistleTone(spectrum(-90, [{ hz: 8000, db: -30 }]), RATE, FFT)).toBeNull();
  });

  it("rejects a voice: harmonics of similar strength", () => {
    const voice = spectrum(
      -90,
      [200, 400, 600, 800, 1000, 1200].map((hz) => ({ hz, db: -35 })),
    );
    expect(whistleTone(voice, RATE, FFT)).toBeNull();
  });

  it("rejects a band tone drowned by a louder sound elsewhere", () => {
    const s = spectrum(-90, [
      { hz: 1500, db: -30 },
      { hz: 150, db: -25 },
    ]);
    expect(whistleTone(s, RATE, FFT)).toBeNull();
  });
});

describe("advanceHold", () => {
  const loud = WHISTLE_THRESHOLD_DB + 10;
  const quiet = WHISTLE_THRESHOLD_DB - 10;

  /** Feeds frames every 20 ms from `from` to `to` inclusive. */
  function run(state: HoldState, from: number, to: number, db: number, tone: number | null = 1500): HoldState {
    let s = state;
    for (let at = from; at <= to; at += 20) s = advanceHold(s, { at, db, tone }, WHISTLE_THRESHOLD_DB);
    return s;
  }

  it("builds a hold from timestamps", () => {
    const s = run(EMPTY_HOLD, 1000, 1000 + WHISTLE_HOLD_MS, loud);
    expect(heldMs(s)).toBe(WHISTLE_HOLD_MS);
    expect(s.bestMs).toBe(WHISTLE_HOLD_MS);
  });

  it("counts time, not frames, when frames arrive unevenly", () => {
    let s = advanceHold(EMPTY_HOLD, { at: 0, db: loud, tone: 1500 }, WHISTLE_THRESHOLD_DB);
    s = advanceHold(s, { at: 100, db: loud, tone: 1500 }, WHISTLE_THRESHOLD_DB);
    s = advanceHold(s, { at: 140, db: loud, tone: 1500 }, WHISTLE_THRESHOLD_DB);
    expect(heldMs(s)).toBe(140);
  });

  it("does not count a quiet whistle or a loud sound with no tone", () => {
    expect(heldMs(run(EMPTY_HOLD, 0, 3000, quiet))).toBe(0);
    expect(heldMs(run(EMPTY_HOLD, 0, 3000, loud, null))).toBe(0);
  });

  it("counts against the line it is given", () => {
    const db = WHISTLE_THRESHOLD_DB + 3;
    expect(heldMs(run(EMPTY_HOLD, 0, 1000, db))).toBe(1000);
    let s = EMPTY_HOLD;
    for (let at = 0; at <= 1000; at += 20) s = advanceHold(s, { at, db, tone: 1500 }, WHISTLE_THRESHOLD_DB + 6);
    expect(heldMs(s)).toBe(0);
  });

  it("survives a short dropout", () => {
    let s = run(EMPTY_HOLD, 0, 1000, loud);
    s = run(s, 1020, 1000 + WHISTLE_GAP_MS - 20, quiet);
    s = run(s, 1000 + WHISTLE_GAP_MS, 1000 + WHISTLE_GAP_MS + 1400, loud);
    expect(heldMs(s)).toBe(WHISTLE_GAP_MS + 2400);
  });

  it("breaks on a longer dropout and keeps the best run", () => {
    let s = run(EMPTY_HOLD, 0, 1200, loud);
    s = run(s, 1220, 1220 + WHISTLE_GAP_MS * 2, quiet);
    expect(heldMs(s)).toBe(0);
    s = run(s, 2000, 2500, loud);
    expect(heldMs(s)).toBe(500);
    expect(s.bestMs).toBe(1200);
  });
});

describe("advanceEnd", () => {
  const loud = WHISTLE_FLOOR_DB + 30;
  const feed = (state = EMPTY_END, frames: [number, number][]) =>
    frames.reduce((s, [at, db]) => advanceEnd(s, { at, db }), state);

  it("never ends before any sound", () => {
    const s = feed(EMPTY_END, [
      [0, WHISTLE_FLOOR_DB],
      [5000, WHISTLE_FLOOR_DB],
    ]);
    expect(tryEnded(s, 5000)).toBe(false);
  });

  it("ends once sound falls back to silence long enough", () => {
    const s = feed(EMPTY_END, [
      [0, loud],
      [1000, loud],
      [1020, WHISTLE_FLOOR_DB],
    ]);
    expect(tryEnded(s, 1020 + WHISTLE_SILENCE_MS - 1)).toBe(false);
    expect(tryEnded(s, 1020 + WHISTLE_SILENCE_MS)).toBe(true);
  });

  it("starts the silence over when sound returns", () => {
    const s = feed(EMPTY_END, [
      [0, loud],
      [100, WHISTLE_FLOOR_DB],
      [300, loud],
      [400, WHISTLE_FLOOR_DB],
    ]);
    expect(tryEnded(s, 100 + WHISTLE_SILENCE_MS)).toBe(false);
    expect(tryEnded(s, 400 + WHISTLE_SILENCE_MS)).toBe(true);
  });
});
