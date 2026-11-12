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

// "starting" waits for the microphone, and "ready" shows the live meter so the student can check it.
// Nothing is stored until Rec: from then the try is stored as failed, and it ends when the student
// stops whistling and the meter falls back to 0, when the page is hidden, or when they leave.
type Phase =
  | { name: "intro" }
  | { name: "starting" }
  | { name: "ready" }
  | { name: "rec"; attemptId: string }
  | { name: "result"; bestMs: number; interrupted: boolean };

/**
 * Cheerful Whistles, step three: what passing is worth, then the Exam on the meter, as in Practice
 * but with a higher line, a longer hold and a Rec button, and the Medal once passed.
 */
export function WhistlesExam() {
  const store = useStore();
  const setRunning = useOutletContext<(running: boolean) => void>();
  const mic = useMicMeter(WHISTLE_EXAM_THRESHOLD_DB);
  const [phase, setPhase] = useState<Phase>({ name: "intro" });
  useWakeLock(phase.name === "ready" || phase.name === "rec");

  // Only a recording try warns before leaving: before Rec there is nothing to lose.
  const recording = phase.name === "rec";
  useEffect(() => {
    setRunning(recording);
    return () => setRunning(false);
  }, [recording, setRunning]);

  const go = (next: Phase) => {
    setPhase(next);
    scrollToTop();
  };

  const { status, reset, stop } = mic;
  const finishing = useRef(false);
  const finish = useCallback(
    (attemptId: string, bestMs: number, interrupted: boolean) => {
      if (finishing.current) return;
      finishing.current = true;
      storage.update((s) => finishWhistleExam(s, attemptId, bestMs, medalName, new Date().toISOString()));
      stop();
      setPhase({ name: "result", bestMs, interrupted });
      scrollToTop();
    },
    [stop],
  );

  // The microphone answered: show the live meter, or go back to the intro, which says why it failed.
  useEffect(() => {
    if (phase.name === "starting" && status === "listening") setPhase({ name: "ready" });
    else if ((phase.name === "starting" || phase.name === "ready") && (micFailed(status) || status === "interrupted")) {
      setPhase({ name: "intro" });
    }
  }, [phase.name, status]);

  // A recording try ends when sound has come and gone, or when the page is hidden.
  const { bestMs, ended } = mic.reading;
  useEffect(() => {
    if (phase.name !== "rec") return;
    if (ended || status === "interrupted") finish(phase.attemptId, bestMs, !ended);
  }, [phase, ended, bestMs, status, finish]);

  const rec = () => {
    const before = storage.getStore().whistles.attempts.length;
    storage.update((s) => startWhistleExam(s, new Date().toISOString()));
    const attempts = storage.getStore().whistles.attempts;
    const attempt = attempts.length > before ? attempts[attempts.length - 1] : undefined;
    if (!attempt) return;
    finishing.current = false;
    reset();
    setPhase({ name: "rec", attemptId: attempt.id });
  };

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

  if (phase.name === "ready" || phase.name === "rec") {
    const isRec = phase.name === "rec";
    return (
      <section className="words-screen">
        <h1>{t.title}</h1>
        <p className="words-lead">{isRec ? t.lead : t.ready}</p>
        <WhistleMeter
          reading={mic.reading}
          thresholdDb={WHISTLE_EXAM_THRESHOLD_DB}
          holdMs={WHISTLE_EXAM_HOLD_MS}
          counting={isRec}
        />
        {/* The button and the REC mark share one place, so nothing moves when recording starts. */}
        <div className="words-actions whistle-rec">
          {isRec ? (
            <p className="whistle-recording" role="status">
              <span className="whistle-recording-dot" aria-hidden="true" />
              <span className="overline">{t.recording}</span>
            </p>
          ) : (
            <button type="button" className="button-ink" onClick={rec}>
              {t.rec}
            </button>
          )}
        </div>
      </section>
    );
  }

  if (phase.name === "result") {
    return (
      <section className="words-screen">
        <h1>{t.title}</h1>
        <p className="words-lead exam-not-passed">
          {phase.interrupted ? t.interrupted : t.notPassed(strings.whistles.meter.seconds(phase.bestMs))}
        </p>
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
