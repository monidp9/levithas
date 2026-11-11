import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { Arrow } from "../components/Arrow";
import { MemorizeStep } from "../components/MemorizeStep";
import { PracticeResult } from "../components/PracticeResult";
import { PracticeStats } from "../components/PracticeStats";
import { ExamWordInput } from "../components/ExamWordInput";
import { ReversePause } from "../components/ReversePause";
import { LIST_SIZE, PRACTICE_SECONDS } from "../config";
import { strings } from "../content/strings";
import { useStore } from "../hooks/useStore";
import { createAttempt } from "../lib/attempts";
import { generateList, scoreForward, scoreReverse } from "../lib/exam";
import { courseFinished } from "../lib/flow";
import { scrollToTop } from "../lib/scroll";
import { storage } from "../lib/storage";

const t = strings.words.practice;

const reverseLabel = (i: number) => String(LIST_SIZE - i).padStart(2, "0");

// The in-progress list lives only in component state: a reload or Stop drops the round,
// and nothing is saved until both recalls are in.
type Phase =
  | { name: "start" }
  | { name: "memorize"; words: string[] }
  | { name: "forward"; words: string[] }
  | { name: "pause"; words: string[]; forward: string[] }
  | { name: "reverse"; words: string[]; forward: string[] }
  | { name: "result"; words: string[]; forward: string[]; reverse: string[] };

/** Words Master, step three: rounds of in-order then reverse recall, as many as the student wants. */
export function WordsPractice() {
  const store = useStore();
  const [phase, setPhase] = useState<Phase>({ name: "start" });

  if (!courseFinished(store)) return <Navigate to="/words" replace />;

  const go = (next: Phase) => {
    setPhase(next);
    scrollToTop();
  };

  const start = () => {
    const list = generateList(store.usedWords);
    storage.update((s) => ({ ...s, usedWords: list.usedWords }));
    go({ name: "memorize", words: list.words });
  };

  if (phase.name === "memorize") {
    const { words } = phase;
    return <MemorizeStep words={words} seconds={PRACTICE_SECONDS} onDone={() => go({ name: "forward", words })} />;
  }

  if (phase.name === "forward") {
    const { words } = phase;
    return (
      <section className="words-screen">
        <h1>{t.modes.forward}</h1>
        <ExamWordInput
          key="forward"
          submitLabel={t.next}
          lastLabel={t.next}
          onSubmit={(forward) => go({ name: "pause", words, forward })}
        />
      </section>
    );
  }

  if (phase.name === "pause") {
    const { words, forward } = phase;
    return <ReversePause onDone={() => go({ name: "reverse", words, forward })} />;
  }

  if (phase.name === "reverse") {
    const { words, forward } = phase;
    const submit = (reverse: string[]) => {
      const attempt = createAttempt({
        kind: "practice",
        words,
        memorizeSeconds: PRACTICE_SECONDS,
        forward,
        reverse,
        forwardScore: scoreForward(words, forward),
        reverseScore: scoreReverse(words, reverse),
      });
      storage.update((s) => ({ ...s, attempts: [...s.attempts, attempt] }));
      go({ name: "result", words, forward, reverse });
    };
    return (
      <section className="words-screen">
        <h1>{t.modes.reverse}</h1>
        {/* The key clears the in-order answers: reverse recall must never show them. */}
        <ExamWordInput key="reverse" submitLabel={t.next} lastLabel={t.submit} onSubmit={submit} labelFor={reverseLabel} />
      </section>
    );
  }

  const stats = <PracticeStats attempts={store.attempts} />;
  const startButton = (label: string) => (
    <button type="button" className="button-ink" onClick={start}>
      {label} <Arrow />
    </button>
  );

  if (phase.name === "result") {
    return (
      <section className="words-screen">
        <div className="practice-top">{stats}</div>
        <PracticeResult words={phase.words} forward={phase.forward} reverse={phase.reverse}>
          <div className="words-actions">
            {startButton(t.again)}
            <Link className="text-button" to="/words/exam">
              {t.goToExam}
            </Link>
          </div>
        </PracticeResult>
      </section>
    );
  }

  return (
    <section className="words-screen">
      <div className="practice-top">
        <h1>{t.title}</h1>
        {stats}
      </div>
      <div className="words-actions">
        {startButton(t.start)}
        <Link className="text-button" to="/words/exam">
          {t.skipPractice}
        </Link>
      </div>
    </section>
  );
}
