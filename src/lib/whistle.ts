import {
  WHISTLE_FLOOR_DB,
  WHISTLE_GAP_MS,
  WHISTLE_MAX_HZ,
  WHISTLE_MIN_HZ,
  WHISTLE_PEAK_WIDTH_HZ,
  WHISTLE_PROMINENCE_DB,
  WHISTLE_PURITY_DB,
  WHISTLE_SILENCE_MS,
} from "../config";

/** Loudness of one frame of samples (-1..1) as RMS in dBFS, never below the meter's floor. */
export function levelDb(samples: ArrayLike<number>): number {
  if (samples.length === 0) return WHISTLE_FLOOR_DB;
  let sum = 0;
  for (let i = 0; i < samples.length; i++) {
    const s = samples[i] ?? 0;
    sum += s * s;
  }
  const rms = Math.sqrt(sum / samples.length);
  return rms > 0 ? Math.max(WHISTLE_FLOOR_DB, 20 * Math.log10(rms)) : WHISTLE_FLOOR_DB;
}

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)] ?? -Infinity;
}

/**
 * The pitch of a whistle in one spectrum (dB per bin, as an AnalyserNode gives it), or null when
 * there is none. A whistle is close to a pure tone: one peak in the whistle band that stands far
 * above the band's typical level, with nothing else near it in strength anywhere in the spectrum.
 * Blowing air is broadband and has no such peak; a voice has a row of harmonics of similar strength.
 */
export function whistleTone(spectrum: ArrayLike<number>, sampleRate: number, fftSize: number): number | null {
  const binHz = sampleRate / fftSize;
  const first = Math.max(1, Math.ceil(WHISTLE_MIN_HZ / binHz));
  const last = Math.min(spectrum.length - 1, Math.floor(WHISTLE_MAX_HZ / binHz));
  if (last <= first) return null;

  let peak = first;
  const band: number[] = [];
  for (let i = first; i <= last; i++) {
    const db = spectrum[i] ?? -Infinity;
    band.push(db);
    if (db > (spectrum[peak] ?? -Infinity)) peak = i;
  }
  const peakDb = spectrum[peak] ?? -Infinity;
  if (!Number.isFinite(peakDb) || peakDb - median(band) < WHISTLE_PROMINENCE_DB) return null;

  const width = Math.max(1, Math.round(WHISTLE_PEAK_WIDTH_HZ / binHz));
  for (let i = 1; i < spectrum.length; i++) {
    if (Math.abs(i - peak) <= width) continue;
    if ((spectrum[i] ?? -Infinity) > peakDb - WHISTLE_PURITY_DB) return null;
  }
  return peak * binHz;
}

/**
 * A level as the meter shows it: decibels above the meter's floor, so silence reads 0 and the
 * loudest the microphone can report reads -WHISTLE_FLOOR_DB. Relative to this microphone, not a
 * calibrated sound level.
 */
export function displayDb(db: number): number {
  return Math.round(Math.min(0, Math.max(WHISTLE_FLOOR_DB, db)) - WHISTLE_FLOOR_DB);
}

/** One reading of the meter. `at` is a timestamp in ms. */
export type MeterFrame = { at: number; db: number; tone: number | null };

/** The current run of whistling above the line, and the longest run so far. */
export type HoldState = { since: number | null; lastOk: number | null; bestMs: number };

export const EMPTY_HOLD: HoldState = { since: null, lastOk: null, bestMs: 0 };

/** True when a frame counts: a whistle at or above the line. */
export function frameCounts(frame: MeterFrame, threshold: number): boolean {
  return frame.tone !== null && frame.db >= threshold;
}

/**
 * Moves the hold on by one frame. Time comes from the frames' timestamps, never from counting
 * frames. A run survives a dropout shorter than WHISTLE_GAP_MS; a longer one ends it.
 */
export function advanceHold(state: HoldState, frame: MeterFrame, threshold: number): HoldState {
  const gapOver = state.lastOk === null || frame.at - state.lastOk > WHISTLE_GAP_MS;
  if (!frameCounts(frame, threshold)) {
    return gapOver && state.since !== null ? { ...state, since: null } : state;
  }
  const since = state.since === null || gapOver ? frame.at : state.since;
  const bestMs = Math.max(state.bestMs, frame.at - since);
  return { since, lastOk: frame.at, bestMs };
}

/** How long the current run has lasted, in ms. */
export function heldMs(state: HoldState): number {
  return state.since === null || state.lastOk === null ? 0 : state.lastOk - state.since;
}

/** Whether sound has been heard since recording began, and since when it has been silent. */
export type EndState = { heard: boolean; quietSince: number | null };

export const EMPTY_END: EndState = { heard: false, quietSince: null };

/**
 * Moves the end of a try on by one frame. Silence is the meter's floor (0 on the meter). Silence
 * before any sound does not count, so a try never ends before the student has whistled.
 */
export function advanceEnd(state: EndState, frame: { at: number; db: number }): EndState {
  if (frame.db > WHISTLE_FLOOR_DB) return { heard: true, quietSince: null };
  if (!state.heard || state.quietSince !== null) return state;
  return { heard: true, quietSince: frame.at };
}

/** True once sound has been heard and has then stayed silent for WHISTLE_SILENCE_MS. */
export function tryEnded(state: EndState, at: number): boolean {
  return state.heard && state.quietSince !== null && at - state.quietSince >= WHISTLE_SILENCE_MS;
}
