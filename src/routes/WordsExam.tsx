import { useEffect, useState } from "react";
import { Navigate, useOutletContext } from "react-router-dom";
import { Arrow } from "../components/Arrow";
import { ExamPassed } from "../components/ExamPassed";
import { ExamWordInput } from "../components/ExamWordInput";
import { MemorizeStep } from "../components/MemorizeStep";
import { PracticeResult } from "../components/PracticeResult";
import { ReversePause } from "../components/ReversePause";
import { SpellDancerMedal } from "../components/SpellDancerMedal";
import { EXAM_SECONDS, LIST_SIZE } from "../config";
import { SKILLS } from "../content/catalog";
import { strings } from "../content/strings";
import { useStore } from "../hooks/useStore";
import { lastAttemptOfKind } from "../lib/attempts";
import { finishExam, generateList, startExam } from "../lib/exam";
import { courseFinished, examPassed, MEDAL_TIERS } from "../lib/flow";
import { scrollToTop } from "../lib/scroll";
import { storage } from "../lib/storage";

const t = strings.words.exam;
const modes = strings.words.practice.modes;
const medalName = SKILLS.find((skill) => skill.id === "words-memorization")?.medalName ?? "";

const reverseLabel = (i: number) => String(LIST_SIZE - i).padStart(2, "0");

// The try is already stored as failed; only its answers wait in component state,
// so a reload or leaving midway ends it where it stands.
type Phase =
  | { name: "intro" }
  | { name: "memorize"; attemptId: string; words: string[] }
  | { name: "forward"; attemptId: string; words: string[] }
  | { name: "pause"; attemptId: string; words: string[]; forward: string[] }
  | { name: "reverse"; attemptId: string; words: string[]; forward: string[] }
  | { name: "result"; words: string[]; forward: string[]; reverse: string[] };

/** Words Master, step four: what passing is worth, then the Exam itself, and the Medal once it is passed. */
export function WordsExam() {
  const store = useStore();
  const setRunning = useOutletContext<(running: boolean) => void>();
  const [phase, setPhase] = useState<Phase>({ name: "intro" });
  const running = phase.name !== "intro" && phase.name !== "result";

  // Tells the top bar to warn before leaving a try that is under way.
  useEffect(() => {
    setRunning(running);
    return () => setRunning(false);
  }, [running, setRunning]);

  if (!courseFinished(store)) return <Navigate to="/words" replace />;
  if (store.medal) {
    return <ExamPassed medal={store.medal} attempts={store.attempts} justPassed={phase.name === "result"} />;
  }

  const go = (next: Phase) => {
    setPhase(next);
    scrollToTop();
  };

  const start = () => {
    const list = generateList(store.usedWords);
    storage.update((s) => startExam(s, list, new Date().toISOString()));
    const attempt = lastAttemptOfKind(storage.getStore().attempts, "exam");
    if (attempt) go({ name: "memorize", attemptId: attempt.id, words: attempt.words });
  };

  if (phase.name === "memorize") {
    const { attemptId, words } = phase;
    return (
      <MemorizeStep words={words} seconds={EXAM_SECONDS} onDone={() => go({ name: "forward", attemptId, words })} />
    );
  }

  if (phase.name === "forward") {
    const { attemptId, words } = phase;
    return (
      <section className="words-screen">
        <h1>{modes.forward}</h1>
        <ExamWordInput
          key="forward"
          submitLabel={t.next}
          lastLabel={t.next}
          onSubmit={(forward) => go({ name: "pause", attemptId, words, forward })}
        />
      </section>
    );
  }

  if (phase.name === "pause") {
    const { attemptId, words, forward } = phase;
    return <ReversePause onDone={() => go({ name: "reverse", attemptId, words, forward })} />;
  }

  if (phase.name === "reverse") {
    const { attemptId, words, forward } = phase;
    const submit = (reverse: string[]) => {
      storage.update((s) => finishExam(s, attemptId, { forward, reverse }, medalName, new Date().toISOString()));
      go({ name: "result", words, forward, reverse });
    };
    return (
      <section className="words-screen">
        <h1>{modes.reverse}</h1>
        {/* The key clears the in-order answers: reverse recall must never show them. */}
        <ExamWordInput key="reverse" submitLabel={t.next} lastLabel={t.submit} onSubmit={submit} labelFor={reverseLabel} />
      </section>
    );
  }

  if (phase.name === "result") {
    return (
      <section className="words-screen">
        <p className="words-lead exam-not-passed">{t.notPassed}</p>
        <PracticeResult words={phase.words} forward={phase.forward} reverse={phase.reverse}>
          <div className="words-actions">
            <button type="button" className="button-ink" onClick={() => go({ name: "intro" })}>
              {t.backToExam} <Arrow />
            </button>
          </div>
        </PracticeResult>
      </section>
    );
  }

  return (
    <section className="words-screen">
      <h1>{t.title}</h1>
      <div className="course-phrases">
        {t.disclaimer(LIST_SIZE).map((line) => (
          <p key={line} className="words-lead">
            {line}
          </p>
        ))}
      </div>
      <ul className="exam-medals">
        {MEDAL_TIERS.map((tier) => (
          <li key={tier}>
            <SpellDancerMedal tier={tier} />
            <span className="exam-medal-try">{t.tiers[tier]}</span>
          </li>
        ))}
      </ul>
      {examPassed(store) ? null : (
        <div className="words-actions">
          <button type="button" className="button-ink" onClick={start}>
            {t.take} <Arrow />
          </button>
        </div>
      )}
    </section>
  );
}
