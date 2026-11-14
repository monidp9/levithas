# CLAUDE.md — Levithas

Levithas is a local-first, English-only, mobile-first web app for learning real skills and earning a medal for each. Four skills: Words Flow, Cheerful Whistles, Magic Trick, Essential Knots. Words Flow (Baseline, Course, Practice and Exam) and Cheerful Whistles (Course, Practice and Exam) are playable; the other two stay as locked cards with no playable flow yet.

**Source of truth:** the Figma Make design "App per Apprendere Skill" (file key `YcYrNW5JX4tkSFOIuUKmH5`) for structure and the Split Bone and Oxblood design (`design/levithas-logo-kit/`) for the visual style, both adapted by the user's instructions. There is no spec file. Do not add features, flows or copy the user has not asked for.

Logo and icons: the files the app loads are in `public/levithas-logo-kit/`; the rest of the kit and the design PDF are in `design/levithas-logo-kit/`, so they are not deployed.

Pages:
- `/` Welcome: the lockup, the slogan in two tones, a button (oxblood with a hard ink offset shadow) that reads SIGN and opens `/pact` until the Pact is signed, then reads JOIN and opens `/skills`. Under the button, the global count of Pact signatures, reading "x joined Levithas Club" in sentence case DM Mono as the user asked, shown to everyone (hidden when unavailable or zero; never subtracted by Give Up). A full-width ink band at the bottom holds `© <current year> LEVITHAS` on the left (there is no tagline); once the Pact is signed, it also holds on the right the date it was signed, as evidence, and a Give Up word right beside it. On phones that line runs across the top of the band, with the copyright under it. Give Up opens the signed Pact as a sheet, under a warning that cutting loses all progress, which the student cuts by dragging a pair of scissors across (`GiveUp.tsx`, `CutPact.tsx`, `lib/cut.ts`; Cancel backs out, and a tap can't trigger it). The cut wipes every local record, the Pact included, except the counted marker (`storage.resetAll`), and the popup disappears as the halves fall, leaving Welcome with no message. No header or nav.
- `/pact` The Pact: the student's word of honor to pursue the Levithas lifestyle, written as a manifest, shown after SIGN and accepted or declined once. Above the buttons, a notice says that progress is kept only in this browser and can be lost; unless Levithas is already installed (`lib/platform.ts`), it asks the student to choose before signing where they will use it (one browser on one device, or the Home Screen or Dock), since progress stays where they sign. Accepting stores the signed Pact (`store.pact`), clears anything stored before it, and returns to Welcome, where the button now reads JOIN. It then adds one to the global count without waiting (`lib/signatures.ts`), and the reply is saved as `pact.signerNumber`, which is not shown anywhere; if the request fails, signing still stands, with no number and no retry. To limit duplicates, a browser joins the count once: the marker under `levithas:v1:counted` (`storage.claimSignature`) is set before the request and outlives Give Up, so signing again adds nothing; and the app asks the browser to keep its data (`keepStorage`, at signing and on each open once signed). Without identity the count can still repeat across browsers, private windows or cleared data, and identity is out of scope; declining returns to Welcome with nothing stored. Every page behind JOIN redirects here until it is signed (enforced in `Layout.tsx`). Existing students are asked once too. No progress exists before the Pact: `storage.update` drops any write that leaves it unsigned. No header, nav or footer. Levithas is positioned as a lifestyle and a philosophy, not just software; copy should carry that.
- `/skills`: the skills as flip cards in a slider, `SKILLS_PER_VIEW` (3) at a time on desktop and one on phones, moved by swipe or Previous / Next (name and note on the front; description, medal and Start on the back). Locked skills don't flip. No sample progress. Once Words Flow has started, Start becomes Continue, for good. There is no Reset: only Give Up clears progress. Once the Exam is passed, the front reads COMPLETED with a check, where a locked card shows its lock, and the back shows the Medal in the tier earned instead of the shiny one.
- `/cabinet`: a minimal wallet of empty slots (`CABINET_SLOTS` in `src/config.ts`), with no share button. Unearned medals are never shown; a medal fills a slot only once it is earned from real stored data. Medals have fantasy names: Illusion Adept, Knot Weaver, Spell Dancer, Song Caller (Cheerful Whistles: the user's picture of its three tiers in gold, red and blue, source in `design/song-caller/`, each tier cut out with the bone made transparent and the labels removed, and the standard tier's flat gold body replaced by metallic bronze shaded like the silver tier, and the guard's gem made smaller so it sits inside its setting, as the user asked, in `src/assets/medals/song-caller-*.png`, same 760x1400 size as Spell Dancer; `SongCallerMedal.tsx` and `SpellDancerMedal.tsx` are thin wrappers over `PictureMedal.tsx`, so both share the same shine, sparkles and 3D turn; `WhistlesPassed.tsx` is its Exam-passed screen). Spell Dancer is a finished picture supplied by the user, in three tiers (`src/assets/medals/spell-dancer-*.png`, with the user's bone background cut to transparent so the animations can use them as masks; the standard tier's ink body is replaced by the same metallic bronze as Song Caller's). On both medals the gems take one colour per tier: ruby on the shiny, sapphire on the silver, emerald on the standard; the back of the Skill card shows the shiny one, animated, until a Medal is earned, then the earned tier. The other two are still drawn in CSS and SVG.
- `/manifesto`: five short paragraphs, in the user's words.
- `/thanks` (nav item Thanks): laid out like the Manifest, three lines on Levithas being independent with zero ads, then a Support link to Ko-fi and a Share feedback link to the user's Tally form, plain new-tab links that never load or embed anything (`SUPPORT_URL` and `FEEDBACK_URL` in `src/config.ts`; each hidden while empty).
- Footer: a full-width ink band with `© <current year> LEVITHAS` in DM Mono on the left (no lockup) and SKILLS ARE EARNED on the right, with no links.

The Words Flow engine lives in `src/lib/` (list generation, scoring, timers, storage) with its tests. Its UI lives under `/words`: `/words` sends the user to where they left off, `/words/baseline`, `/words/course`, `/words/practice` and `/words/exam` are built (unknown steps fall back to the Baseline). A round's result offers Go To Exam beside Again, which opens `/words/exam` (`WordsExam.tsx`, in focus mode): a disclaimer that the Exam is 10 words to remember in order and in reverse, can be taken anytime and can be interrupted, but an interruption counts as a failed try, and that the Medal is shiny on a pass at the first try, less shiny at the second and normal from the third, shown with the three Medals captioned First Try, Second Try and Later Tries, then Take the Exam; the timeline is the way back to Practice. A try shows a new list for `EXAM_SECONDS`, then In Order recall, a wait of `REVERSE_PAUSE_SECONDS` (20) that cannot be skipped (`ReversePause.tsx`), and In Reverse recall, one word at a time in sequence, where Back reopens only the word just given, to fix a typo, and cannot step further (`ExamWordInput.tsx`), so reverse recall cannot be filled in from the other end, and passes only with `PASS_FORWARD` and `PASS_REVERSE` right (10 of 10 in both). `startExam` in `exam.ts` stores the try as failed before the list appears, so a closed tab, a dead battery or leaving midway all count as a failed try; only `finishExam` can change that, and on a pass it awards the Medal in the same write (`createMedal`, the only way to make one, requires a stored passing Exam attempt). There is no Medal signing step, and `medal.declaration` stays empty. Home or the timeline during a try opens a warning first (`ExamLeave.tsx`). A failed try shows the scores and the list as in Practice, then goes back to the Exam page and can be retaken. Once passed, the Exam step shows the Medal earned and a link to the Cabinet (`ExamPassed.tsx`), and it cannot be retaken; it reads "Exam Passed!", and a tap on the Medal turns it again; at the moment of passing, the words appear first and the Medal then fades in while making one full 3D turn around its vertical axis, with an edge made of stacked copies of the picture (`turning` on `SpellDancerMedal.tsx`). The tier is computed from the Exam attempts, not stored (`medalTier` in `flow.ts`). `SpellDancerMedal.tsx` draws a tier with its animation, a fluid shine on the shiny one (kept off its ribbon) and sparkles on the silver one, and the Exam, the Cabinet and the Skill card share it.

Practice is plain, with no descriptions, and repeats as often as the student wants. Its start screen offers Skip Practice beside Show the words, which opens `/words/exam` directly. A round shows a new list for `PRACTICE_SECONDS`, then the In Order recall, the same 20-second wait as in the Exam, then the In Reverse recall, both one word at a time as in the Exam (`ExamWordInput.tsx`), then both scores and the list with a mark per direction (`PracticeResult.tsx`). Nothing is scored or saved until both recalls are in, because reverse recall must not reveal the list. Statistics (`PracticeStats.tsx`, shown once a round is scored) gives two success percentages, one per direction, computed from the stored attempts (`practiceStats` in `attempts.ts`); the Baseline is not part of them. `progress.practiceDone` is not written yet. The Course is five short slides (Memorize Anything, Where It Comes From, Why It Works, Four Steps, Four Words, One Room, the last a worked example set in the student's own room) with a simple drawing each, lightly colored from the palette, an optional Tips popup on the last (`CourseTips.tsx`), and no studies, numbers, statistics or source credits (copy in `strings.ts`, drawings in `CourseDrawing.tsx`), with progress in `progress.courseStep`. The Baseline, the Course, Practice and the Exam are in focus mode (`FOCUS_ROUTES` in `Layout.tsx`): no wordmark, nav or footer, so a screen's own actions and the top bar (the timeline, TIME and a Home button, icon only, that goes to `/skills`) are the only controls. In the Course those are Back on the left and a wider Next on the right, in a bar pinned to the bottom of the screen on phones. The method as the user defines it: pick one or more places you know perfectly, objects and furniture included (one room can be enough; more only for more complex material), then create a story set there that uses the words in order. The example words are kept out of the word pool. Finish leads on to Practice. Home sends an unfinished Course back to slide 1 (`stopCourse` in `flow.ts`; a reload keeps the student's place), and a finished Course stays finished and opens again from slide 1 for re-reading. The Baseline runs once, with no retry: its result shows once and leads only to the Course, and nothing leads back to it (its route redirects to the Course). Time on Skill is working time (`progress.timeSpentMs`): it counts while a Words Flow screen is open and visible, from the first Start until an Exam is passed, then stops for good (`clockStopped` in `flow.ts`). Home pauses it until Continue, and only Give Up clears it. It appears only in the top bar, on the back of a pill that reads TIME and flips on tap to show just the time; it is not shown on the Skill card. Words Flow's top bar shows its phases as a timeline (Baseline, Course, Practice, Exam; `WordsTimeline.tsx`) whose open steps are outlined ovals that switch between them, with the current step's oval filled (`stepOpen` in `flow.ts`): the Course once the Baseline is done, Practice and the Exam once the Course is finished, and never the Baseline. Switching away mid-round drops the round. Start and Continue still guide the student through the steps in order. The skill keeps the stored id `words-memorization`.

Cheerful Whistles lives under `/whistles` (`Whistles*.tsx` routes, `lib/whistle.ts` for the meter, `lib/whistleFlow.ts` for progress, stored in `store.whistles`, added in schema v5). The Course is five short slides on how to whistle (`WhistleDrawing.tsx`; the tongue and fingers drawings are traced from the user's sketches). Practice is the microphone meter, open-ended and unsaved. The Exam: hold a clear whistle (a pure tone in the whistle band, so air, voice and claps don't count) above `WHISTLE_EXAM_THRESHOLD_DB` for `WHISTLE_EXAM_HOLD_MS` (2.5 s), a higher line and a longer hold than Practice's (`WHISTLE_PRACTICE_*`). Otherwise the Exam looks like Practice, with no time limit. Take the Exam opens the live meter with a Rec button; nothing is stored before Rec. Rec stores the try as failed and starts counting; the try ends when sound has come and then stayed at 0 on the meter (the floor, `WHISTLE_FLOOR_DB`, roughly a quiet room) for `WHISTLE_SILENCE_MS`, and is judged then (`advanceEnd` and `tryEnded` in `whistle.ts`). Hiding the page or leaving also ends it, as failed. A try is stored as failed once the mic is listening, and a pass awards the Medal in the same write (`finishWhistleExam`), with tiers as in Words Flow. Levels are dBFS, not calibrated decibels: tune the line on a real phone. The meter shows no tone status; it shows the level bar with the line (unlabelled) and the level in dB above the meter's floor under it (`displayDb`, 0 for silence), then HOLD and BEST; the bar turns oxblood while a whistle counts. The mic (`useMicMeter.ts`) opens only on a tap, with call processing off, and closes on leaving or when the page is hidden; nothing is recorded or stored. Time on Skill works as in Words Flow (`whistles.timeSpentMs`, schema v6; `SkillClock` and `useTimeSpent` take the skill), stopping once the Exam is passed (`whistleClockStopped`).

## Commands

```
npm install          # install deps
npm run dev          # Vite dev server (use --host to test on phone via LAN)
npm run build        # type-check (tsc --noEmit) + production build
npm run preview      # serve the production build locally
npm run test         # Vitest, run once
npm run lint         # ESLint
```

Before declaring any task done: `npm run lint && npm run test && npm run build` must all pass.

## Stack (fixed, do not change without asking)

- Vite + React + TypeScript (strict mode on).
- `react-router-dom` with `HashRouter`.
- Plain CSS: the design lives in `src/design.css` (tokens scoped to `.app`); `src/styles.css` holds base rules. No Tailwind, no UI kits, no CSS-in-JS.
- Vitest for unit tests. No E2E framework in the MVP.
- **Runtime dependencies allowed:** react, react-dom, react-router-dom, `@fontsource/tinos`, `@fontsource/dm-mono` (fonts bundled locally). Adding any other runtime dependency requires asking first and justifying it.
- **Dev dependency `random-words` (third-party, MIT):** the source of `LIBRARY_WORDS` in `src/content/words.ts`, concrete and abstract nouns copied from its list and checked by a test. It must not be imported by app code: its generator uses `Math.random`.
- Any third-party library must have a free license such as MIT or Apache 2.0, and must be named as third-party when proposed.

- **Skill `ui-animation` (third-party, MIT, `mblode/agent-skills`):** installed in `.agents/skills/` for reviewing motion, with `skills-lock.json` recording its source. It is a development aid and never ships in the app.

## Hard constraints

1. **No network requests at runtime, with one exception: the Pact signature count.** `src/lib/signatures.ts` may read and increment it at `SIGNATURES_URL`, sending no progress or personal data; a failure must never block or break anything. Otherwise no analytics, no fonts from CDNs, no external scripts, no `fetch` to anywhere. Everything else is bundled. The microphone is allowed for the whistle meter only, analysed on the device and never recorded.
2. **No accounts, and no backend beyond that count.** `worker/` (one Cloudflare Worker and one D1 number) stores only the number. All other data lives in `localStorage` under the key `levithas:v1`.
3. **Storage goes through `src/lib/storage.ts` only.** No other file may touch `localStorage` directly. This is so it can be swapped for IndexedDB or a backend later.
4. **No streaks, reminders, notifications, daily goals, or punitive mechanics.** Ever. Reward accumulation, never punish absence.
5. **No service worker or offline mode yet.** The only PWA part is installing to the Home Screen or the Dock (`public/manifest.webmanifest` and the Apple tags in `index.html`), so Safari does not delete the student's data. Do not add `vite-plugin-pwa` until explicitly asked.
6. **English only.** All user-facing strings live in `src/content/strings.ts` (or `catalog.ts` / `words.ts`). No hardcoded UI text inside components.
7. **Tone of copy:** calm, direct, adult. No emoji, no cheerleading, and no exclamation marks except "Exam Passed!".
8. **Capitalization:** use Title Case for skill names (Magic Trick, Essential Knots, Words Flow), medal names (Illusion Adept, Knot Weaver, Spell Dancer), the slogan (Stop Consuming, Start Skilling.) and other named parts of the product (Cabinet, Manifest, The Pact, Baseline, Exam) and any term that carries real weight in a sentence. Ordinary sentences stay in sentence case. Overlines and labels set in DM Mono stay uppercase.

## Correctness rules (the product depends on these)

- **Timers are timestamp-based.** Store `endsAt` and compute remaining time from `Date.now()` on every tick. Never count ticks with `setInterval` alone. Must stay correct when the tab is hidden or the phone screen locks. Handle `visibilitychange`.
- **Screen Wake Lock** during memorize screens, released afterwards, failing silently when unsupported.
- **Randomness:** use `crypto.getRandomValues` (Fisher-Yates), never `Math.random`, for list generation.
- **Exam integrity:** the Medal cannot be created unless a passing attempt exists in the store. Enforce this in logic (`storage.ts` / `exam.ts`), not only by hiding buttons in the UI.
- **Reverse recall** must never show the original list or the user's forward answers.
- **No word reuse** across a user's lists until the pool cycles (`generateList` in `exam.ts`).
- Scoring logic (`exam.ts`) must be pure functions with unit tests: exact match, typo tolerance, wrong order, duplicates, reverse, empty input.

## Data model rules

- Schema is versioned (`schemaVersion`). Any change to the stored shape needs a migration function in `storage.ts` and a test.
- Every record has a UUID `id`, `createdAt` and `updatedAt` (ISO strings). Do not use array indexes as identity.
- Wrap `JSON.parse` of stored data in try/catch. On corrupt data: do not crash, keep a backup copy under `levithas:v1:corrupt` and start fresh.
- Never store derived values that can be recomputed (e.g. percentages).

## Code conventions

- Function components and hooks only. No class components.
- One component per file, named export matching the file name. Routes in `src/routes/`, reusable UI in `src/components/`.
- Keep game/logic code (`src/lib/*`) free of React imports so it is testable in isolation.
- Prefer small files and plain code over abstractions. No premature generalization: there is one skill now, but do not build a "skill engine" until a second skill exists.
- No `any`. No `// @ts-ignore`. No non-null assertions (`!`) unless justified in a comment.
- Constants and tunable numbers (timers, thresholds) live in `src/config.ts` only.
- No commented-out code, no TODOs left without an issue-style note in the PR/summary.

## UI conventions

- Mobile-first at 390px; desktop follows the Figma layout (1240px container, nav becomes a bottom bar under 850px).
- Bone background, ink text, oxblood accent, Tinos and DM Mono. Use the tokens in `src/design.css`; do not introduce new colors ad hoc. Mark any departure from the Figma file with a `deviation:` comment.
- Secondary actions are underlined text buttons, as in the design (the Course's Back is the exception, an outlined button paired with Next).
- Touch targets ≥ 44px. Visible focus states. Respect `prefers-reduced-motion`.
- Inputs for recall: `autocomplete="off"`, `autocapitalize="off"`, `autocorrect="off"`, `spellcheck={false}`.
- Motion as in the design: page fade-in, slogan reveal, medal lift on hover. All of it stops under reduced motion.

## Workflow

- **Finish one task, summarize what changed and how to test it, then wait for confirmation** before starting the next.
- Make small, reviewable changes. If a task touches more than ~8 files, stop and propose a plan first.
- When unsure about a product decision, ask. Do not invent flows, copy, or features.
- Do not refactor unrelated code while working on a task.
- After each task, state explicitly: what was built, what was tested (and how), and what is deliberately not done.
- Commit messages: imperative, one line, scoped (e.g. `exam: add reverse recall scoring`).

## Testing

- Unit-test everything in `src/lib/` (scoring, list generation, storage migration, timer helpers).
- A manual test checklist goes in each task summary; the human tests on a real phone. Do not claim a mobile behavior works (wake lock, locked-screen timer) unless it was verified on a device.

## Out of scope (do not build unless asked)

Accounts, sync, payments or paywall, push notifications, service worker or offline mode, card images, i18n, analytics, leaderboards, waitlist or email capture.

## Deploy

Static build (`dist/`) to Cloudflare Pages or Netlify, HTTPS. No server config required thanks to `HashRouter`. The signature count deploys separately from `worker/` with `npx wrangler@4 deploy`; its `ALLOWED_ORIGIN` must match the site. Do not add any other server-side code.