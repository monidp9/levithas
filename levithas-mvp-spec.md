# Levithas — MVP Build Spec (v0.1)

> Hand this file to the LLM as the single source of truth. Build in the phases listed in section 12. Do not add features that are not in this document.

## 1. Product in one paragraph

Levithas is a web app that replaces passive consumption with learning real skills. The MVP contains **one skill**: memorizing 10 words in order using the **method of loci** (memory palace), recalled forwards and backwards. The user goes through a short course, passes an exam that the app itself verifies, signs a personal declaration ("I can do this, and I answer for it"), and receives a medal. The medal is a personal word of honor, not a public credential. The point: your time can go into something that stays.

- **Tagline:** Stop consuming, start skilling.
- **Language:** English only. Keep all UI strings in one file (`src/content/strings.ts`).
- **Tone:** calm, direct, adult. No emoji, no exclamation marks, no cheerleading, no "Great job!".

## 2. Principles and non-goals

Principles:
1. Fast to result: a motivated user finishes the whole flow in about 30 to 40 minutes.
2. The app verifies, the user declares. The medal is only possible after the app has seen a pass.
3. Reward accumulation, never punish absence.

Non-goals (do NOT build):
- Streaks, daily goals, reminders, notifications, badges other than the one medal.
- Accounts, login, backend, analytics, third-party scripts, ads.
- Payments, paywall, social features, leaderboards, sharing to social networks.
- Multiple skills, card images, multi-language support, PWA/service worker (later).
- Long videos or academic theory. Instructions are short and actionable.

## 3. Tech stack

- **Vite + React + TypeScript**, plain CSS (CSS variables, no Tailwind, no UI library).
- Routing: `react-router-dom` with `HashRouter` (works on any static host).
- State: React state + a small custom hook over storage. No Redux/Zustand.
- Persistence: `localStorage`, accessed **only** through `src/lib/storage.ts`. Nothing else may touch `localStorage` directly (so it can be swapped for IndexedDB later).
- No runtime dependencies beyond react, react-dom, react-router-dom.
- Target: mobile-first (design at 390px width), works on desktop in a centered column (max-width 480px).
- Deploy: static build, hosted on Cloudflare Pages or Netlify.

Folder structure:
```
src/
  content/
    strings.ts        # all UI copy
    course.ts         # course steps (section 6)
    words.ts          # word pool (section 8)
  lib/
    storage.ts        # load/save/export, versioned schema
    exam.ts           # list generation, scoring, matching
    timer.ts          # timestamp-based countdown hook
    wakelock.ts       # Screen Wake Lock helper
  routes/
    Home.tsx
    ColdTest.tsx
    Course.tsx
    Practice.tsx
    Exam.tsx
    Pact.tsx
    Medal.tsx
    About.tsx
  components/         # Button, Screen, ProgressDots, WordInputList, Countdown
  App.tsx
  main.tsx
  styles.css
```

## 4. Data model (localStorage)

Single key `levithas:v1`, JSON, with `schemaVersion: 1`. All records get a UUID `id` and `createdAt` / `updatedAt` ISO timestamps (needed for future sync).

```ts
type Store = {
  schemaVersion: 1;
  profile: { id: string; name: string | null; createdAt: string };
  progress: {
    coldTestDone: boolean;
    courseStep: number;        // 0..N, last completed step index
    practiceDone: boolean;
  };
  attempts: Attempt[];
  medal: Medal | null;
  usedWords: string[];          // words already shown, for no-repeat logic
};

type Attempt = {
  id: string;
  kind: "cold" | "practice" | "exam" | "reexam";
  words: string[];              // the 10 words shown
  memorizeSeconds: number;      // time allowed
  forward: string[] | null;     // user's answers, in order
  reverse: string[] | null;     // user's answers, in order of reverse recall
  forwardScore: number | null;  // 0..10
  reverseScore: number | null;  // 0..10
  coldScore: number | null;     // only for kind "cold" (order-insensitive)
  passed: boolean | null;       // exam kinds only
  createdAt: string;
};

type Medal = {
  id: string;
  name: string;                 // as signed
  declaration: string;          // exact text signed
  signedAt: string;
  signature: string;            // SVG path data of the drawn signature, normalized to a 350x150 box
  baselineScore: number;        // cold test score
  examAttemptId: string;        // the passing attempt
  lastProvenAt: string;         // updated on every passed reexam
  proofs: { at: string; attemptId: string }[];
};
```

Also implement in `storage.ts`: `exportResults(): string` (see section 10) and a "Reset all data" action (with a confirm step).

## 5. User flow and screens

Routes: `/` Home, `/cold`, `/course`, `/practice`, `/exam`, `/pact`, `/medal`, `/about`.

Linear flow: **Home → Cold test → Course → Practice → Exam → Pact → Medal**. The user can leave and return; Home always shows the correct "Continue" target based on `progress`. No locked/greyed-out menus: Home shows one primary action only.

### 5.1 Home
- Wordmark "Levithas" set large (extra-bold), the tagline as the main headline on two lines ("Stop consuming." muted, "Start skilling." in full text colour), one primary button:
  - New user: **Begin**
  - In progress: **Continue**
  - Medal earned: shows the medal summary and **Prove it again**.
- Secondary text link: About.
- Copy for new users (one line):
  "One skill. Thirty minutes. Yours for good."
- A soft radial glow behind the headline (accent at about 10% opacity).

### 5.2 Cold test (baseline)
1. Intro: "First, a baseline. You will see 10 words for 90 seconds. Then write down as many as you can remember. Do not use any technique yet."
2. Memorize screen: 10 words in a list, countdown 90s (timestamp-based), a **Done early** button.
3. Recall screen: 10 empty text inputs, order does not matter. Button **Submit**.
4. Score: count of unique words correctly recalled (use matching rules in 8.3, ignore order). Save as `coldScore` and `progress.coldTestDone = true`.
5. Result screen: "You remembered X of 10. Keep this number. You will compare it later." Button **Start the course**.

### 5.3 Course
Five short steps (content in section 6), one per screen, with progress dots. Buttons **Back** / **Next**. Last step ends with **Practice**. Save `courseStep` after each step.

### 5.4 Practice
- Uses a new list of 10 words, 120s memorize time, then forward recall. No pass threshold, no penalty.
- Result: forward score only, with the correct words shown next to the user's answers so they see mistakes.
- Buttons: **Practice again** (new list) and **Take the exam**. Sets `practiceDone = true` on first completion.
- The user may skip practice and go straight to the exam (small text link "Skip to exam"), but Home recommends practice.

### 5.5 Exam
- New list of 10 words never used before by this user (see 8.2), **120 seconds** to memorize. A **Done early** button is allowed; the time limit itself never extends.
- Then **Forward recall**: 10 inputs, in the order the words were shown.
- Then **Reverse recall**: 10 inputs, from the last word to the first. The words and the user's forward answers must NOT be visible at this point.
- Pass condition: `forwardScore === 10 && reverseScore === 10` (position-exact, matching rules in 8.3).
- Pass: go to Pact. Fail: result screen showing the correct list vs. answers, text "Not yet. Review your route and try again with a new list." Button **Try again** (new list, no cooldown, no penalty, no limit on attempts).
- Do not show scores as percentages. Show "X / 10".

### 5.6 Pact (the emotional core)
Full screen, minimal. Sequence:
1. Heading: "Your word."
2. Text: "The app has seen you do it. What follows is your declaration. Nobody will check it but you."
3. Input: "Your name" (required, 1 to 40 chars).
4. Declaration rendered with the name:
   "I, {name}, can memorize ten items in order and recall them forwards and backwards using the method of loci. I know how to do this, and I answer for it."
5. **Hand signature:** a signature pad labelled "Sign with your finger", with a "Clear" text link and a "×" signing line. The user draws their signature with finger, pen or mouse (pointer events, canvas). This replaces a checkbox on purpose.
6. **Sign** button, disabled until the name is valid and something has been drawn. On press: create the `Medal` (including the signature), go to Medal screen.

### 5.7 Medal
- Medal graphic: inline SVG medallion: gold scalloped rim, dark disc with a thin gold ring, gold laurel branches on both sides, a small star above, the Levithas initial "L" in the middle, two navy ribbon tails below. Subtle one-time animation on first reveal, no confetti. The user's signature is shown under the name.
- Shows: name, signing date, "Baseline: X / 10 → Exam: 10 / 10, forwards and backwards", and **Last proven: {date}**.
- Text: "This medal has no authority except yours. Keep it true."
- Buttons: **Prove it again** (runs the exam flow with kind `reexam`; on pass updates `lastProvenAt` and appends to `proofs`; on fail changes nothing, no penalty) and **Copy my results** (see section 10).
- Below: a quiet note "More skills are coming." (no waitlist, no email field).

### 5.8 About
Three short paragraphs: what Levithas is, what the medal means (word of honor), and that all data stays on this device. Include "Reset all data".

## 6. Course content (course.ts)

Five steps. Keep each under ~80 words on screen. Use short paragraphs, no bullet walls.

1. **The idea.** Your memory is bad with lists and excellent with places and vivid scenes. The method of loci puts the list inside a place you already know. You are not memorizing words. You are walking through your home and meeting them.
2. **Build your route.** Choose 10 spots in a place you know by heart, in a fixed order. Example: front door, shoe rack, hallway mirror, kitchen door, fridge, table, sink, sofa, window, bed. Walk the route in your mind twice, always in the same direction. Do not continue until you can name all 10 spots without hesitation.
3. **Make the image.** For each word, create one image that is strange, exaggerated, moving and involves at least one sense beyond sight. Place it on its spot and let it do something to the spot. A giant umbrella opening inside your fridge and raining on the milk is better than an umbrella next to the fridge. Normal images are forgotten. Absurd ones stay.
4. **Walk and recall.** Do not repeat the words. Walk the route and look at each spot. The image will be there. For reverse recall, walk the same route from the last spot back to the first. This works because you built a place, not a chain.
5. **Before you practice.** Spend the 120 seconds like this: about 8 seconds of vivid imagery per word, then one fast walk through the route to check. If an image is weak, make it more ridiculous. A practice round is coming. Mistakes here cost nothing.

(The LLM may lightly polish wording but must keep the structure and the tone.)

## 7. Timer and device behavior (critical)

- **Countdown must be timestamp-based**: store `endsAt = Date.now() + seconds*1000` and compute remaining time on every animation frame / 250ms tick. Never count ticks. It must stay correct if the tab is backgrounded or the screen locks.
- When the memorize timer reaches zero, automatically advance to recall.
- If the page was hidden and the timer expired meanwhile, advance to recall on return.
- Request **Screen Wake Lock** (`navigator.wakeLock.request("screen")`) during memorize screens, release afterward, fail silently if unsupported. Re-request on `visibilitychange`.
- If the user reloads the page during memorize or recall, the in-progress attempt is discarded and they return to the screen's intro. Do not try to resume mid-attempt in the MVP.
- Disable text autocorrect/autocapitalize/spellcheck on recall inputs. `inputMode="text"`, `autoComplete="off"`.
- Enter key moves focus to the next recall input; last input Enter submits only after a confirm tap (avoid accidental submit).

## 8. Words and scoring logic

### 8.1 Word pool
Use the pool in section 13. Words are lowercase, concrete, easy to picture, 3 to 8 letters, singular, with no near-synonyms or confusable pairs inside a single list.

### 8.2 List generation (`exam.ts`)
- `generateList(kind, store): string[]` returns 10 distinct words.
- Never reuse a word already in `store.usedWords` while enough unused words remain (pool is ~125; one full cycle uses 30 words). If fewer than 10 unused words remain, reset `usedWords` but exclude the words of the user's most recent list.
- Shuffle with Fisher-Yates using `crypto.getRandomValues`.
- Append every shown word to `usedWords` when the list is generated.
- Within a list, avoid two words from the same obvious category (animals, fruits, instruments, etc.): tag every word in the pool with a `category` and pick at most 2 per category per list.

### 8.3 Matching and scoring
- Normalize input: trim, lowercase, collapse spaces, strip punctuation.
- A word counts as correct if it equals the target, **or** the Levenshtein distance is ≤ 1 and the target length is ≥ 5 (typo tolerance), **and** it is not closer to a different word in the same list.
- **Forward score**: number of positions i where answer[i] matches words[i].
- **Reverse score**: number of positions i where answer[i] matches words[9 - i].
- **Cold score**: number of distinct target words matched by any answer, order ignored.
- Empty inputs count as wrong. Write unit tests for these functions (Vitest): exact match, typo tolerance, wrong order, duplicates, reverse, empty.

## 9. Design

Direction: minimal, graphite (a lifted dark, not black), high contrast, zero distraction. Reference feel: Linear. Precision tool, not a toy.

```css
:root {
  --bg: #1c1d21;
  --surface: #25262b;
  --border: #34353b;
  --text: #f4f3ef;
  --muted: #8e8e96;
  --accent: #f4f3ef;      /* near-white, used sparingly */
  --ok: #7fd1a0;
  --bad: #e07a7a;
  --radius: 12px;
  /* medal only */
  --gold-hi: #f6e3a8;
  --gold: #c99a3e;
  --gold-lo: #8a6420;
  --ribbon: #2f4378;
  --ribbon-dark: #25365f;
}
```
- Font: system UI stack for body, one tabular/monospace font for timers and words (system `ui-monospace`). No web fonts, no external requests.
- One primary button per screen, full width, 52px tall. Secondary actions are text links.
- Large, centered word list during memorize (20 to 24px, generous spacing), countdown shown as a thin progress bar plus numeric seconds.
- Transitions: 150 to 250ms fades. The medal reveal is the only "expressive" animation.
- Respect `prefers-reduced-motion`.
- Accessibility: visible focus states, contrast AA, buttons ≥ 44px.
- Add `<meta name="viewport" content="width=device-width, initial-scale=1">`, `theme-color` `#1c1d21`, and a simple favicon.

## 10. Tester feedback without backend

On the Medal screen and in About, a **Copy my results** button copies this plain-text block to the clipboard:

```
LEVITHAS RESULTS
Cold: X/10
Course: completed step N
Attempts: [kind, forward/reverse score, memorize seconds, date] one per line
Exam attempts until pass: N
Total time (first open to medal): HH:MM
Medal signed: yes/no
```

Also record `firstOpenedAt` in the store to compute total time. Testers paste this into chat. No network requests anywhere in the app.

## 11. Acceptance criteria

1. A new user can complete Begin → Medal on a phone without any explanation.
2. Closing and reopening the browser preserves progress and medal.
3. Timer stays accurate when the phone screen locks mid-countdown.
4. The medal cannot be reached without a passing exam attempt recorded in the store.
5. No word appears in two different lists for the same user until the pool cycles.
6. Reverse recall never shows the original list or the forward answers.
7. No network requests after the initial page load (verify in devtools).
8. Unit tests for `exam.ts` pass.
9. Lighthouse mobile: Performance and Accessibility ≥ 90.

## 12. Build phases (confirm each before the next)

1. **Skeleton:** Vite + React + TS, router, styles, Home, storage.ts with schema and reset.
2. **Cold test:** list generation, memorize screen with robust timer, recall, scoring, result. Plus unit tests.
3. **Course + Practice:** the five steps, practice flow with result review.
4. **Exam:** forward and reverse recall, pass/fail, retry with new list.
5. **Pact + Medal:** hand signature, medal creation, reveal, Prove it again, Copy my results, About.
6. **Polish:** accessibility, reduced motion, wake lock, deploy config and README.

## 13. Word pool (words.ts)

Each entry: `{ word, category }`. Pool below (the LLM assigns categories; one category per word, e.g. animal, food, tool, clothing, vehicle, instrument, nature, household, object, fantasy, building).

anchor, apple, axe, balloon, banana, basket, bell, bicycle, book, bottle, bridge, broom, bucket, butterfly, button, cactus, camera, candle, carrot, castle, chair, cheese, clock, cloud, coin, compass, crown, cup, diamond, dolphin, door, dragon, drum, eagle, egg, elephant, envelope, feather, fence, fire, fish, flag, flute, fork, frog, ghost, giraffe, glove, guitar, hammer, hat, helmet, horse, house, ice, island, jacket, key, kite, ladder, lamp, lemon, lion, magnet, map, mirror, monkey, moon, mushroom, needle, nest, onion, owl, paint, parrot, pear, piano, pillow, pirate, pizza, plane, pumpkin, rabbit, rainbow, ring, robot, rocket, rope, saddle, scissors, shark, shoe, snail, snowman, spider, spoon, stairs, sword, table, tent, tiger, tooth, towel, tractor, train, tree, trumpet, turtle, umbrella, violin, volcano, wallet, whale, wheel, window, witch, wolf, zebra

## 14. Constants (keep in one `config.ts`, easy to tune after tests)

```ts
export const LIST_SIZE = 10;
export const COLD_SECONDS = 90;
export const PRACTICE_SECONDS = 120;
export const EXAM_SECONDS = 120;
export const PASS_FORWARD = 10;
export const PASS_REVERSE = 10;
```

These are the numbers to adjust after the first 5 to 8 observed test sessions (target: neither almost everyone nor almost nobody passes on the first attempt).
