import { useState } from "react";
import { Link } from "react-router-dom";
import { AnswerList } from "../components/AnswerList";
import { Arrow } from "../components/Arrow";
import { MemorizeStep } from "../components/MemorizeStep";
import { MissedWords } from "../components/MissedWords";
import { ScoreMeter } from "../components/ScoreMeter";
import { WordInputList } from "../components/WordInputList";
import { COLD_SECONDS, LIST_SIZE } from "../config";
import { strings } from "../content/strings";
import { useStore } from "../hooks/useStore";
import { createAttempt, lastAttemptOfKind } from "../lib/attempts";
import { generateList, markCold, missedCold, scoreCold } from "../lib/exam";
import { scrollToTop } from "../lib/scroll";
import { storage } from "../lib/storage";

const t = strings.words.baseline;

// The in-progress list lives only in component state: a reload drops it and
// the user starts again from the intro.
type Phase = { name: "intro" } | { name: "memorize"; words: string[] } | { name: "recall"; words: string[] };

/** Words Master, step one: a one-time baseline with no technique. */
export function WordsBaseline() {
  const store = useStore();
  const [phase, setPhase] = useState<Phase>({ name: "intro" });
  const done = lastAttemptOfKind(store.attempts, "cold");

  const start = () => {
    const list = generateList(store.usedWords);
    storage.update((s) => ({
      ...s,
      usedWords: list.usedWords,
      progress: { ...s.progress, coldTestDone: false },
    }));
    setPhase({ name: "memorize", words: list.words });
    scrollToTop();
  };

  // A retry keeps the earlier attempt in history; the newest one is the result shown.
  const retry = start;

  if (store.progress.coldTestDone && done) {
    const answers = done.forward ?? [];
    const score = done.coldScore ?? 0;
    return (
      <section className="words-screen">
        <span className="overline">{t.overline}</span>
        <h1 className="visually-hidden">{t.resultTitle(score, LIST_SIZE)}</h1>
        <ScoreMeter score={score} total={LIST_SIZE} />
        <p className="words-lead">{t.result}</p>
        <AnswerList answers={answers} marks={markCold(done.words, answers)} />
        <MissedWords words={missedCold(done.words, answers)} />
        <div className="words-actions">
          <Link className="button-ink" to="/words/course">
            {t.startCourse} <Arrow />
          </Link>
          <button type="button" className="text-button" onClick={retry}>
            {t.retry}
          </button>
        </div>
      </section>
    );
  }

  if (phase.name === "memorize") {
    const { words } = phase;
    return <MemorizeStep words={words} seconds={COLD_SECONDS} onDone={() => setPhase({ name: "recall", words })} />;
  }

  if (phase.name === "recall") {
    const submit = (answers: string[]) => {
      const attempt = createAttempt({
        kind: "cold",
        words: phase.words,
        memorizeSeconds: COLD_SECONDS,
        forward: answers,
        coldScore: scoreCold(phase.words, answers),
      });
      storage.update((s) => ({
        ...s,
        attempts: [...s.attempts, attempt],
        progress: { ...s.progress, coldTestDone: true },
      }));
    };
    return (
      <section className="words-screen">
        <span className="overline">{t.overline}</span>
        <h1>{t.recallTitle}</h1>
        <p className="words-lead">{t.recallHint}</p>
        <WordInputList submitLabel={t.submit} onSubmit={submit} />
      </section>
    );
  }

  return (
    <section className="words-screen">
      <span className="overline">{t.overline}</span>
      <h1>{t.introTitle}</h1>
      <p className="words-lead">{t.intro(LIST_SIZE, COLD_SECONDS)}</p>
      <div className="words-actions">
        <button type="button" className="button-ink" onClick={start}>
          {t.start} <Arrow />
        </button>
      </div>
    </section>
  );
}
