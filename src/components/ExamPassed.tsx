import { useState } from "react";
import { Link } from "react-router-dom";
import { SKILLS } from "../content/catalog";
import { strings } from "../content/strings";
import { medalTier } from "../lib/flow";
import type { Attempt, Medal } from "../lib/storage";
import { Arrow } from "./Arrow";
import { SpellDancerMedal } from "./SpellDancerMedal";

const t = strings.words.exam;
const medalLine = SKILLS.find((skill) => skill.id === "words-memorization")?.medalLine;

type Props = {
  medal: Medal;
  attempts: readonly Attempt[];
  /** The Exam was passed just now: the words appear, then the Medal. It never plays again after that. */
  justPassed: boolean;
};

/**
 * The Exam step once it is passed: the Medal earned, in its tier, and the way to the Cabinet. It cannot be retaken.
 * A tap on the Medal plays its turn again, on any visit.
 */
export function ExamPassed({ medal, attempts, justPassed }: Props) {
  const [turns, setTurns] = useState(0);
  return (
    <section className={`words-screen exam-passed${justPassed ? " is-reveal" : ""}`}>
      <h1>{t.passed}</h1>
      <button
        type="button"
        className={`medal-tap${turns > 0 ? " is-replay" : ""}`}
        aria-label={t.turnMedal}
        onClick={() => setTurns((n) => n + 1)}
      >
        {/* The key remounts the Medal, so each tap restarts the turn from the start. */}
        <SpellDancerMedal key={turns} tier={medalTier(attempts, medal.examAttemptId)} turning={justPassed || turns > 0} />
      </button>
      <strong className="exam-passed-name">{medal.name}</strong>
      <p className="words-lead">{medalLine}</p>
      <div className="words-actions">
        <Link className="button-ink" to="/cabinet">
          {t.toCabinet} <Arrow />
        </Link>
      </div>
    </section>
  );
}
