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

/** The Exam step once it is passed: the Medal earned, in its tier, and the way to the Cabinet. It cannot be retaken. */
export function ExamPassed({ medal, attempts, justPassed }: Props) {
  return (
    <section className={`words-screen exam-passed${justPassed ? " is-reveal" : ""}`}>
      <h1>{t.passed}</h1>
      <SpellDancerMedal tier={medalTier(attempts, medal.examAttemptId)} turning={justPassed} />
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
