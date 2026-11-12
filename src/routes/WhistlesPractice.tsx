import { Link, Navigate } from "react-router-dom";
import { Arrow } from "../components/Arrow";
import { MicNotice } from "../components/MicNotice";
import { WhistleMeter } from "../components/WhistleMeter";
import { WHISTLE_PRACTICE_HOLD_MS, WHISTLE_PRACTICE_THRESHOLD_DB } from "../config";
import { strings } from "../content/strings";
import { useMicMeter } from "../hooks/useMicMeter";
import { useStore } from "../hooks/useStore";
import { useWakeLock } from "../hooks/useWakeLock";
import { whistleCourseFinished } from "../lib/whistleFlow";

const t = strings.whistles.practice;

/** Cheerful Whistles, step two: the meter, open-ended, as often as the student wants. Nothing is saved. */
export function WhistlesPractice() {
  const store = useStore();
  const mic = useMicMeter(WHISTLE_PRACTICE_THRESHOLD_DB);
  const listening = mic.status === "listening";
  useWakeLock(listening);

  if (!whistleCourseFinished(store)) return <Navigate to="/whistles" replace />;

  const held = mic.reading.bestMs >= WHISTLE_PRACTICE_HOLD_MS;

  return (
    <section className="words-screen">
      <h1>{t.title}</h1>
      <p className="words-lead">{t.lead}</p>
      <WhistleMeter reading={mic.reading} thresholdDb={WHISTLE_PRACTICE_THRESHOLD_DB} holdMs={WHISTLE_PRACTICE_HOLD_MS} />
      <p className="words-lead whistle-held" aria-live="polite">
        {held ? t.held : ""}
      </p>
      <div className="words-actions">
        {listening ? null : (
          <button type="button" className="button-ink" onClick={mic.start} disabled={mic.status === "asking"}>
            {strings.whistles.mic.start} <Arrow />
          </button>
        )}
        {held ? (
          <button type="button" className="text-button" onClick={mic.reset}>
            {t.again}
          </button>
        ) : null}
        <Link className="text-button" to="/whistles/exam">
          {t.goToExam}
        </Link>
      </div>
      <MicNotice status={mic.status} />
    </section>
  );
}
