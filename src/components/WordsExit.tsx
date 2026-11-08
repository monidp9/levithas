import { Link, useLocation } from "react-router-dom";
import { strings } from "../content/strings";
import { stopCourse } from "../lib/flow";
import { storage } from "../lib/storage";

const t = strings.words;

/**
 * Stops learning and goes back to the Skills page. Anything not yet submitted is dropped,
 * and stopping during an unfinished Course sends it back to its first slide.
 */
export function WordsExit() {
  const { pathname } = useLocation();
  const stop = () => {
    if (pathname === "/words/course") storage.update(stopCourse);
  };

  return (
    <Link className="words-exit" to="/skills" aria-label={t.exitLabel} onClick={stop}>
      <span className="words-exit-icon" aria-hidden="true" />
      {t.exit}
    </Link>
  );
}
