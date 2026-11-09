import { Navigate } from "react-router-dom";
import { Arrow } from "../components/Arrow";
import { SpellDancerMedal } from "../components/SpellDancerMedal";
import { LIST_SIZE } from "../config";
import { strings } from "../content/strings";
import { useStore } from "../hooks/useStore";
import { courseFinished, examPassed, MEDAL_TIERS } from "../lib/flow";

const t = strings.words.exam;

/** Words Master, step four: what passing is worth, then the way into the Exam. */
export function WordsExam() {
  const store = useStore();

  if (!courseFinished(store)) return <Navigate to="/words" replace />;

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
      {/* The Exam itself is not built yet, so there is nowhere for this to lead. Once passed, it cannot be retaken. */}
      {examPassed(store) ? null : (
        <div className="words-actions">
          <button type="button" className="button-ink" disabled>
            {t.take} <Arrow />
          </button>
        </div>
      )}
    </section>
  );
}
