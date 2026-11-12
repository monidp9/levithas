import { useCallback, useEffect, useRef, useState } from "react";
import { Link, Navigate, useOutletContext } from "react-router-dom";
import { Arrow } from "../components/Arrow";
import { MedalPlaceholder } from "../components/MedalPlaceholder";
import { MicNotice } from "../components/MicNotice";
import { WhistleMeter } from "../components/WhistleMeter";
import { WHISTLE_EXAM_HOLD_MS, WHISTLE_EXAM_THRESHOLD_DB } from "../config";
import { SKILLS } from "../content/catalog";
import { strings } from "../content/strings";
import { micFailed, useMicMeter } from "../hooks/useMicMeter";
import { useStore } from "../hooks/useStore";
import { useWakeLock } from "../hooks/useWakeLock";
import { medalTier, MEDAL_TIERS } from "../lib/flow";
import { scrollToTop } from "../lib/scroll";
import { storage } from "../lib/storage";
import { finishWhistleExam, startWhistleExam, whistleCourseFinished, whistleExamPassed } from "../lib/whistleFlow";

const t = strings.whistles.exam;
const words = strings.words.exam;
const skill = SKILLS.find((s) => s.id === "cheerful-whistles");
const medalName = skill?.medalName ?? "";

// "starting" waits for the microphone: a try is stored, as failed, only once it is listening,
// so a refused permission never costs a try. A try stays open until it is passed, the page is
// hidden ("interrupted") or the student leaves; leaving keeps it stored as failed.
type Phase = { name: "intro" } | { name: "starting" } | { name: "try"; attemptId: string } | { name: "result" };

/**
 * Cheerful Whistles, step three: what passing is worth, then the Exam on the meter, as in Practice
 * but with a higher line and a longer hold, and the Medal once passed.
 */
export function WhistlesExam() {
  const store = useStore();
  const setRunning = useOutletContext<(running: boolean) => void>();
  const mic = useMicMeter(WHISTLE_EXAM_THRESHOLD_DB);
  const [phase, setPhase] = useState<Phase>({ name: "intro" });
  const running = phase.name === "starting" || phase.name === "try";
  useWakeLock(phase.name === "try");

  useEffect(() => {
    setRunning(running);
    return () => setRunning(false);
  }, [running, setRunning]);

  const go = (next: Phase) => {
    setPhase(next);
    scrollToTop();
  };

  const { stop } = mic;
  const finishing = useRef(false);
  const finish = useCallback(
    (attemptId: string, bestMs: number) => {
      if (finishing.current) return;
      finishing.current = true;
      storage.update((s) => finishWhistleExam(s, attemptId, bestMs, medalName, new Date().toISOString()));
      stop();
      setPhase({ name: "result" });
      scrollToTop();
    },
    [stop],
  );

  // The microphone is ready: the try begins, stored as failed until it is passed.
  // It depends on the status only, never on the hook's object: storing the try redraws the page at
  // once, and an effect that ran again on that redraw would store another try, in a loop.
  const { status, reset } = mic;
  useEffect(() => {
    if (phase.name !== "starting") return;
    if (status === "listening") {
      finishing.current = false;
      reset();
      const before = storage.getStore().whistles.attempts.length;
      storage.update((s) => startWhistleExam(s, new Date().toISOString()));
      const attempts = storage.getStore().whistles.attempts;
      const attempt = attempts.length > before ? attempts[attempts.length - 1] : undefined;
      setPhase(attempt ? { name: "try", attemptId: attempt.id } : { name: "intro" });
    } else if (micFailed(status) || status === "interrupted") {
      setPhase({ name: "intro" });
    }
  }, [phase.name, status, reset]);

  // Passed as soon as the hold is long enough; a hidden page ends the try where it stands.
  const best = mic.reading.bestMs;
  useEffect(() => {
    if (phase.name !== "try") return;
    if (best >= WHISTLE_EXAM_HOLD_MS || mic.status === "interrupted") finish(phase.attemptId, best);
  }, [phase, best, mic.status, finish]);

  if (!whistleCourseFinished(store)) return <Navigate to="/whistles" replace />;

  const medal = store.whistles.medal;
  if (medal) {
    const tier = medalTier(store.whistles.attempts, medal.examAttemptId);
    return (
      <section className={`words-screen exam-passed${phase.name === "result" ? " is-reveal" : ""}`}>
        <h1>{words.passed}</h1>
        <MedalPlaceholder />
        <strong className="exam-passed-name">{medal.name}</strong>
        <p className="exam-medal-try">{words.tiers[tier]}</p>
        <p className="words-lead">{skill?.medalLine}</p>
        <div className="words-actions">
          <Link className="button-ink" to="/cabinet">
            {words.toCabinet} <Arrow />
          </Link>
        </div>
      </section>
    );
  }

  if (phase.name === "try") {
    return (
      <section className="words-screen">
        <h1>{t.title}</h1>
        <p className="words-lead">{t.lead}</p>
        <WhistleMeter reading={mic.reading} thresholdDb={WHISTLE_EXAM_THRESHOLD_DB} holdMs={WHISTLE_EXAM_HOLD_MS} />
      </section>
    );
  }

  if (phase.name === "result") {
    return (
      <section className="words-screen">
        <h1>{t.title}</h1>
        <p className="words-lead exam-not-passed">{t.interrupted}</p>
        <div className="words-actions">
          <button type="button" className="button-ink" onClick={() => go({ name: "intro" })}>
            {words.backToExam} <Arrow />
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="words-screen">
      <h1>{t.title}</h1>
      <div className="course-phrases">
        {t.disclaimer(WHISTLE_EXAM_HOLD_MS / 1000).map((line) => (
          <p key={line} className="words-lead">
            {line}
          </p>
        ))}
      </div>
      <ul className="exam-medals">
        {MEDAL_TIERS.map((tier) => (
          <li key={tier}>
            <MedalPlaceholder />
            <span className="exam-medal-try">{words.tiers[tier]}</span>
          </li>
        ))}
      </ul>
      {whistleExamPassed(store) ? null : (
        <div className="words-actions">
          <button
            type="button"
            className="button-ink"
            disabled={phase.name === "starting"}
            onClick={() => {
              mic.start();
              setPhase({ name: "starting" });
            }}
          >
            {words.take} <Arrow />
          </button>
        </div>
      )}
      <MicNotice status={mic.status} />
    </section>
  );
}
