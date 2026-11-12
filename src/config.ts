export const LIST_SIZE = 10;
export const COLD_SECONDS = 90;
export const PRACTICE_SECONDS = 120;
export const EXAM_SECONDS = 120;
/** The wait between In Order and In Reverse recall, in Practice and the Exam. */
export const REVERSE_PAUSE_SECONDS = 20;
export const PASS_FORWARD = 10;
export const PASS_REVERSE = 10;

export const COURSE_STEP_COUNT = 5;
export const NAME_MAX_LENGTH = 40;

/** Sparkles on the silver Medal. Their places and timing are in design.css, one rule each. */
export const MEDAL_SPARKLES = 8;

/** Copies stacked half a pixel apart behind the Medal while it turns, so it has a solid edge. */
export const MEDAL_EDGE_LAYERS = 12;

/** Cutting the Pact: how far the scissors must travel, how far one arrow key moves them, and how long the halves fall. */
export const CUT_THRESHOLD = 0.95;
export const CUT_KEY_STEP = 0.1;
export const CUT_CLOSE_MS = 450;

/** Time on Words Master: how often the clock redraws and how often it is saved. */
export const CLOCK_TICK_MS = 1000;
export const TIME_SAVE_MS = 5000;

/**
 * Feedback form (Tally), opened in a new tab from the Thanks page. The app never loads
 * anything from it. While empty, the page shows no feedback link.
 */
export const FEEDBACK_URL = "https://tally.so/r/e5DYbo";

/**
 * Ko-fi page for supporting Levithas, opened in a new tab from the Thanks page. The app
 * never loads anything from it. While empty, the page shows no link.
 */
export const SUPPORT_URL = "https://ko-fi.com/levithasapp";

/**
 * The Worker holding the global Pact signature count (`worker/`). While empty, the app
 * makes no requests and shows no count. A request that takes longer than this is dropped.
 */
export const SIGNATURES_URL = "https://levithas-signatures.levithas.workers.dev";
export const SIGNATURES_TIMEOUT_MS = 5000;

/** Cheerful Whistles: Course slides. */
export const WHISTLE_COURSE_STEP_COUNT = 5;

/**
 * The whistle meter. Levels are dBFS (0 is the loudest the microphone can report), not calibrated
 * decibels, so the lines are starting values to tune on a real phone. A whistle counts when a clear
 * tone stays above the line long enough; dropouts shorter than WHISTLE_GAP_MS don't break it.
 * The Exam asks for more than Practice: a higher line and a longer hold.
 */
export const WHISTLE_PRACTICE_THRESHOLD_DB = -30;
export const WHISTLE_PRACTICE_HOLD_MS = 2000;
export const WHISTLE_EXAM_THRESHOLD_DB = -24;
export const WHISTLE_EXAM_HOLD_MS = 2500;
/** The bottom of the meter: anything quieter reads as silence, 0 on the meter. Roughly a quiet room. */
export const WHISTLE_FLOOR_DB = -55;
export const WHISTLE_GAP_MS = 150;
/** An Exam try ends once the level, having risen, stays at the floor (0 on the meter) this long. */
export const WHISTLE_SILENCE_MS = 500;
/** A whistle's pitch lies in this band. */
export const WHISTLE_MIN_HZ = 500;
export const WHISTLE_MAX_HZ = 4000;
/** How far the tone must stand above the band's typical level, and above any sound away from it (voices, noise). */
export const WHISTLE_PROMINENCE_DB = 30;
export const WHISTLE_PURITY_DB = 12;
/** Bins this close to the peak count as the tone itself. */
export const WHISTLE_PEAK_WIDTH_HZ = 150;
export const WHISTLE_FFT_SIZE = 2048;

/** Skill cards shown at a time on the Skills page on desktop; phones show one. */
export const SKILLS_PER_VIEW = 3;

/** Slots in the Cabinet wallet; earned medals fill them, the rest stay empty. */
export const CABINET_SLOTS = 6;
