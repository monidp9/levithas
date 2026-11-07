export const LIST_SIZE = 10;
export const COLD_SECONDS = 90;
export const PRACTICE_SECONDS = 120;
export const EXAM_SECONDS = 120;
export const PASS_FORWARD = 10;
export const PASS_REVERSE = 10;

export const COURSE_STEP_COUNT = 5;
export const NAME_MAX_LENGTH = 40;

/**
 * Temporary, for design and UX review: opening Words Master from Skills wipes
 * all stored data so every visit starts at the Baseline. Set to false (or remove) before release.
 */
export const RESET_WORDS_ON_OPEN = true;

/** Time on Words Master: how often the clock redraws and how often it is saved. */
export const CLOCK_TICK_MS = 1000;
export const TIME_SAVE_MS = 5000;

/**
 * Feedback form (Tally), opened in a new tab from the footer. The app never loads
 * anything from it. While empty, the footer shows no feedback link.
 */
export const FEEDBACK_URL = "https://tally.so/r/e5DYbo";

/** Slots in the Cabinet wallet; earned medals fill them, the rest stay empty. */
export const CABINET_SLOTS = 6;
